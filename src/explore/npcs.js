// Ambient NPC villagers: A* pathfinding on walkable tiles only, wander /
// idle / direction changes, same collision rules as the player. Pure and
// testable — updateNPCs(world,npcs,dt,rng) advances the simulation.
import {tileWalkable} from './explore.js';

export const NPC_LOOKS=[
 {cloak:'#c94f42',cloakD:'#a03a30',hair:'#2b2b2b',skin:'#f2c894',hat:'#f2d492'},
 {cloak:'#3a6ea8',cloakD:'#2b5585',hair:'#5d3d27',skin:'#c98a5a',hat:'#8a6242'},
 {cloak:'#7a4a9e',cloakD:'#5d3880',hair:'#e8e4d8',skin:'#f2c894',hat:'#c94f42'},
 {cloak:'#d98a2b',cloakD:'#b06f1e',hair:'#2b2b2b',skin:'#8a5a3a',hat:'#3e9455'},
 {cloak:'#2b8a7a',cloakD:'#1f6b5e',hair:'#a03a30',skin:'#f2c894',hat:'#f4ecd8'},
 {cloak:'#8a6242',cloakD:'#6e4c32',hair:'#3a3a3a',skin:'#c98a5a',hat:'#3a6ea8'},
];

// A* over the tile grid (4-dir). Returns tile list excluding start, or null.
export function findPath(world,sx,sy,tx,ty,maxNodes=2600){
 const n=world.size;
 if(!tileWalkable(world,tx,ty))return null;
 if(sx===tx&&sy===ty)return[];
 const key=(x,y)=>y*n+x,open=new Map(),came=new Map(),gScore=new Map();
 const h=(x,y)=>Math.abs(x-tx)+Math.abs(y-ty);
 gScore.set(key(sx,sy),0);open.set(key(sx,sy),[sx,sy,h(sx,sy)]);
 let visited=0;
 while(open.size){
  let bestK=null,bestF=1e9,best=null;
  for(const[k,v]of open)if(v[2]<bestF){bestF=v[2];bestK=k;best=v}
  const[x,y]=best;open.delete(bestK);
  if(x===tx&&y===ty){
   const path=[];let k=key(x,y);
   while(came.has(k)){path.unshift([k%n,Math.floor(k/n)]);k=came.get(k)}
   return path;
  }
  if(++visited>maxNodes)return null;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+dx,ny=y+dy;
   if(!tileWalkable(world,nx,ny))continue;
   const nk=key(nx,ny),g=gScore.get(key(x,y))+1;
   if(g<(gScore.get(nk)??1e9)){gScore.set(nk,g);came.set(nk,key(x,y));open.set(nk,[nx,ny,g+h(nx,ny)])}
  }
 }
 return null;
}

export function spawnNPCs(world,rng=Math.random){
 const n=world.size;
 const walkable=[];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(tileWalkable(world,x,y))walkable.push([x,y]);
 // village folk: prefer near houses, count scales with walkable space
 const houses=world.objects.filter(o=>o.type==='house');
 let count=Math.min(8,Math.max(walkable.length>=80?2:0,Math.floor(walkable.length/130)));
 if(n<=32)count=Math.min(count,4);
 if(walkable.length<40)count=0;
 const npcs=[],used=new Set();
 for(let i=0;i<count;i++){
  let spot=null;
  for(let k=0;k<240&&!spot;k++){
   const base=houses.length?houses[Math.floor(rng()*houses.length)]:null;
   const x=base?base.x+Math.floor(rng()*13)-6:Math.floor(rng()*n);
   const y=base?base.y+Math.floor(rng()*13)-6:Math.floor(rng()*n);
   if(tileWalkable(world,x,y)&&!used.has(y*n+x))spot=[x,y];
  }
  if(!spot)break;
  used.add(spot[1]*n+spot[0]);
  npcs.push({id:'npc'+i,x:spot[0]+0.5,y:spot[1]+0.5,dir:'down',moving:false,
   look:i%NPC_LOOKS.length,path:[],idle:1+rng()*3,speed:1.5+rng()*0.7,frame:rng()*40});
 }
 return npcs;
}

function pickTarget(world,npc,rng){
 const n=world.size,cx=Math.floor(npc.x),cy=Math.floor(npc.y);
 for(let k=0;k<26;k++){
  const r=4+Math.floor(rng()*11),a=rng()*Math.PI*2;
  const tx=Math.round(cx+Math.cos(a)*r),ty=Math.round(cy+Math.sin(a)*r);
  if(tx<0||ty<0||tx>=n||ty>=n||!tileWalkable(world,tx,ty))continue;
  const path=findPath(world,cx,cy,tx,ty);
  if(path&&path.length>1)return path;
 }
 return null;
}

// Advance simulation dt seconds. NPCs only ever stand on walkable tiles:
// movement follows A* waypoints (tile centres) and re-checks walkability
// before each step, so edits that flood a tile stop/repath them safely.
export function updateNPCs(world,npcs,dt,rng=Math.random,player=null){
 for(const npc of npcs){
  npc.frame+=dt*9;
  const cx=Math.floor(npc.x),cy=Math.floor(npc.y);
  if(!tileWalkable(world,cx,cy)){npc.path=[];npc.moving=false;
   // nudged onto invalid ground by an edit: step to nearest walkable tile
   outer:for(let r=1;r<5;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)
    if(tileWalkable(world,cx+dx,cy+dy)){npc.x=cx+dx+0.5;npc.y=cy+dy+0.5;break outer}
   continue}
  if(npc.idle>0){npc.idle-=dt;npc.moving=false;
   if(npc.idle<=0){const p=pickTarget(world,npc,rng);
    if(p)npc.path=p;else npc.idle=1.5+rng()*2.5}
   continue}
  if(!npc.path.length){npc.idle=1.2+rng()*3.4;npc.moving=false;continue}
  const[tx,ty]=npc.path[0],gx=tx+0.5,gy=ty+0.5;
  if(!tileWalkable(world,tx,ty)){npc.path=[];npc.idle=0.4;continue}
  // don't crowd other NPCs or the player
  const blocked=npcs.some(o=>o!==npc&&Math.hypot(o.x-gx,o.y-gy)<0.62)
   ||(player&&Math.hypot(player.x-gx,player.y-gy)<0.62);
  if(blocked){npc.moving=false;npc.idle=Math.max(npc.idle,0.35);continue}
  const dx=gx-npc.x,dy=gy-npc.y,d=Math.hypot(dx,dy),step=npc.speed*dt;
  npc.moving=true;
  if(Math.abs(dx)>Math.abs(dy))npc.dir=dx>0?'right':'left';
  else if(Math.abs(dy)>0.01)npc.dir=dy>0?'down':'up';
  if(d<=step){npc.x=gx;npc.y=gy;npc.path.shift();
   if(!npc.path.length){npc.idle=1.2+rng()*3.6;npc.moving=false}}
  else{npc.x+=dx/d*step;npc.y+=dy/d*step}
 }
 return npcs;
}
