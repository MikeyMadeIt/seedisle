// Layered procedural generation:
// 1 shape (domain-warped island silhouette) 2 terrain/elevation (ridged noise)
// 3 coherent moisture/biome regions 4 clustered vegetation + clearings
// 5 environmental detail 6 village + dirt paths + polish. Deterministic.
import {createNoise2D} from 'simplex-noise';
import {rngFrom,tileHash} from '../utils/random.js';
import {T,BIOMES,worldName} from './biomes.js';
import {canPlace} from './placement.js';

export const DEFAULT_SETTINGS={size:64,biome:'forest',genType:'island',islandSize:65,variation:55,waterLevel:42,vegetation:64,rocks:35,randomness:50,preset:''};

export const PRESETS={
 forgotten:{name:'Forgotten Island',desc:'Quiet shores, old stones',settings:{biome:'forest',genType:'island',islandSize:60,variation:58,waterLevel:44,vegetation:66,rocks:34,randomness:62}},
 whispering:{name:'Whispering Woods',desc:'Deep forest, mushrooms, clearings',settings:{biome:'forest',genType:'forest',islandSize:78,variation:62,waterLevel:36,vegetation:94,rocks:26,randomness:58}},
 tropical:{name:'Tropical Escape',desc:'Palms, turquoise shallows',settings:{biome:'tropical',genType:'archipelago',islandSize:58,variation:48,waterLevel:46,vegetation:74,rocks:14,randomness:50}},
 frozen:{name:'Frozen Frontier',desc:'Ice, snow pines, hard rock',settings:{biome:'snow',genType:'continent',islandSize:80,variation:58,waterLevel:38,vegetation:64,rocks:55,randomness:50}},
 oasis:{name:'Desert Oasis',desc:'Dunes around rare water',settings:{biome:'desert',genType:'lake',islandSize:76,variation:44,waterLevel:52,vegetation:40,rocks:42,randomness:45}},
 valley:{name:'Lost Valley',desc:'Mountains ring a green valley',settings:{biome:'plains',genType:'mountain',islandSize:82,variation:70,waterLevel:34,vegetation:58,rocks:76,randomness:55}},
 volcanic:{name:'Volcanic Haven',desc:'Ash, lava pools, charred trees',settings:{biome:'volcanic',genType:'mountain',islandSize:72,variation:72,waterLevel:44,vegetation:22,rocks:70,randomness:65}},
 archipelago:{name:'Endless Archipelago',desc:'Islet after islet after islet',settings:{biome:'tropical',genType:'archipelago',islandSize:46,variation:66,waterLevel:52,vegetation:62,rocks:20,randomness:72}},
};

export function generateWorld(seed,settings){
 const s={...DEFAULT_SETTINGS,...settings};const n=s.size;
 const rng=rngFrom(seed+'|'+s.biome+'|'+s.genType);
 const elevN=createNoise2D(rngFrom(seed+'elev')),moistN=createNoise2D(rngFrom(seed+'moist'));
 const warpN=createNoise2D(rngFrom(seed+'warp')),detailN=createNoise2D(rngFrom(seed+'detail'));
 const forestN=createNoise2D(rngFrom(seed+'forest')),clearN=createNoise2D(rngFrom(seed+'clear')),tempN=createNoise2D(rngFrom(seed+'temp'));
 const cx=(rngFrom(seed+'cx')()-0.5)*0.16,cy=(rngFrom(seed+'cy')()-0.5)*0.16;
 const freq=(2.0+s.variation/24)/n;
 const fallPow=s.genType==='continent'?0.7:s.genType==='archipelago'?0.45:1.55;
 const islandR=0.48+s.islandSize/100*0.62;
 const elev=new Float32Array(n*n),moist=new Float32Array(n*n),temp=new Float32Array(n*n);
 const fbm=(noise,x,y,oct=4)=>{let e=0,amp=1,f=1,norm=0;for(let o=0;o<oct;o++){e+=noise(x*f,y*f)*amp;norm+=amp;amp*=0.5;f*=2.1}return e/norm};

 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  // domain warp -> irregular, non-circular coastline
  const wx=x+warpN(x*freq*1.6,y*freq*1.6)*n*0.10*(0.5+s.randomness/100);
  const wy=y+warpN(x*freq*1.6+90,y*freq*1.6+90)*n*0.10*(0.5+s.randomness/100);
  const nx=wx/n-0.5-cx,ny=wy/n-0.5-cy,d=Math.sqrt(nx*nx+ny*ny)*2;
  let e=fbm(elevN,x*freq,y*freq)*0.5+0.5;
  const ridge=1-Math.abs(fbm(elevN,x*freq*1.3+40,y*freq*1.3+40,3)); // mountain ridges
  if(s.genType==='mountain')e=e*0.66+Math.pow(Math.max(0,ridge),2.2)*0.50;else if(s.rocks>70)e=e*0.8+Math.pow(Math.max(0,ridge),2.2)*0.3;
  if(s.genType==='archipelago')e=e*0.72+Math.max(0,fbm(elevN,x*freq*2.7+50,y*freq*2.7+50,3))*0.42;
  if(s.genType==='lake')e=e*0.78+Math.max(0,d-0.30)*0.5;
  const fall=Math.pow(Math.max(0,1-d/islandR),fallPow);
  e=(s.genType==='continent'||s.genType==='lake')?e*0.70+fall*0.44:e*0.38+fall*1.16;
  e+=detailN(x*0.32,y*0.32)*0.028*(s.randomness/50);
  elev[y*n+x]=e;
  moist[y*n+x]=fbm(moistN,x*freq*1.25,y*freq*1.25,3)*0.5+0.5;
  temp[y*n+x]=Math.max(0,Math.min(1,(fbm(tempN,x*freq*0.9+70,y*freq*0.9+70,3)*0.5+0.5)*0.72+(1-y/n)*0.28-e*0.22));
 }
 const sea=0.30+s.waterLevel/100*0.34;
 const terrain=new Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,e=elev[i],m=moist[i];let t;
  if(s.biome==='volcanic'&&e<sea-0.02&&e>sea-0.16&&m>0.58)t=T.LAVA;
  else if(e<sea-0.055)t=T.DEEP;
  else if(e<sea)t=(s.biome==='snow'&&tileHash(x,y,seed+'ice')>0.55)?T.ICE:T.WATER;
  else if(e<sea+0.032)t=T.SAND;
  else if(e>sea+0.74)t=s.biome==='volcanic'?T.MOUNTAIN:(temp[i]<0.62?T.SNOW:T.ROCK);
  else if(e>sea+0.60)t=T.MOUNTAIN;
  else if(e>sea+0.48)t=T.ROCK;
  else if(s.biome==='desert')t=e<sea+0.20?T.SAND:(m>0.80?T.GRASS:m>0.68?T.DIRT:T.SAND);
  else if(s.biome==='snow')t=temp[i]>0.66&&m>0.5?T.GRASS:(m>0.52?T.DARKGRASS:T.SNOW);
  else if(s.biome==='volcanic')t=m>0.6?T.DIRT:T.ROCK;
  else if(m>0.60||(s.genType==='forest'&&m>0.42))t=T.FOREST;
  else if(m>0.44)t=T.DARKGRASS;
  else t=T.GRASS;
  terrain[i]=t;
 }
 // ponds in low moist land (not desert/volcanic)
 if(s.biome!=='desert'&&s.biome!=='volcanic'){
  for(let y=2;y<n-2;y++)for(let x=2;x<n-2;x++){const i=y*n+x;
   if(terrain[i]===T.DARKGRASS&&moist[i]>0.78&&elev[i]<sea+0.10&&tileHash(x,y,seed+'pond')>0.55)terrain[i]=T.WATER;}
 }
 // rivers: downhill from high ground, widening near sea
 if(s.biome!=='desert'&&s.biome!=='volcanic'){
  const sources=[];
  for(let k=0;k<600&&sources.length<Math.max(2,Math.round(n/15));k++){
   const x=2+Math.floor(rng()*(n-4)),y=2+Math.floor(rng()*(n-4));
   if(elev[y*n+x]>sea+0.34)sources.push([x,y]);
  }
  for(const[sx,sy]of sources){let x=sx,y=sy;
   for(let step=0;step<n*2;step++){const i=y*n+x;
    if(terrain[i]===T.WATER||terrain[i]===T.DEEP)break;
    if(step>2)terrain[i]=T.WATER;
    let bx=x,by=y,best=elev[i];
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){
     const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=n||yy>=n)continue;
     if(elev[yy*n+xx]<best){best=elev[yy*n+xx];bx=xx;by=yy}}
    if(bx===x&&by===y)break;x=bx;y=by}}
 }
 // ---- objects: clustered vegetation, clearings, detail scatter
 const objects=[],occupied=new Set(),biome=BIOMES[s.biome];
 const vegD=s.vegetation/100*(s.genType==='forest'?1.45:1)*biome.veg;
 const rockD=s.rocks/100*(s.genType==='mountain'?1.5:1);
 const place=(type,x,y)=>{const k=y*n+x;if(occupied.has(k))return false;
  // terrain rules gate every generated object, same as manual editing
  if(!canPlace({size:n,terrain,objects:[],biome:s.biome},type,x,y,{ignoreOccupied:true}).ok)return false;
  occupied.add(k);
  objects.push({id:`${type}-${x}-${y}`,type,x,y,v:Math.floor(rng()*3),r:Math.floor(rng()*4)});return true};

 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,t=terrain[i];
  if(t===T.WATER||t===T.DEEP||t===T.LAVA||t===T.ICE)continue;
  const cluster=fbm(forestN,x*freq*2.1,y*freq*2.1,3)*0.5+0.5;      // forest clumps
  const clearing=fbm(clearN,x*freq*1.7+30,y*freq*1.7+30,2)*0.5+0.5; // open areas
  const r=tileHash(x,y,seed+'obj');
  const treeP=(
    t===T.FOREST?0.55+cluster*0.78:
    t===T.DARKGRASS?0.12+cluster*0.72:
    t===T.GRASS?cluster*0.44:
    (s.biome==='desert'&&t===T.SAND)?0.10:
    (s.biome==='snow'&&t===T.SNOW)?cluster*0.30:
    (s.biome==='volcanic'&&(t===T.ROCK||t===T.DIRT))?0.10:0
  )*vegD*(clearing>0.72?0.15:1);
  if(r<treeP){place('tree',x,y);continue}
  const r2=tileHash(x,y,seed+'obj2');
  if((t===T.ROCK||t===T.MOUNTAIN)&&r2<0.34*rockD+0.04)place('rock',x,y);
  else if((t===T.GRASS||t===T.DARKGRASS)&&s.biome!=='desert'&&s.biome!=='volcanic'&&clearing>0.5&&r2>0.90)place('flower',x,y);
  else if((t===T.GRASS||t===T.DARKGRASS||t===T.FOREST)&&r2>0.86&&r2<=0.90)place('bush',x,y);
  else if(t===T.FOREST&&r2>0.86&&r2<=0.89)place(r2>0.875?'log':'mushroom',x,y);
  else if(t===T.SAND&&s.biome==='desert'&&r2>0.94)place('rock',x,y);
  else if(t===T.SNOW&&r2>0.95)place('rock',x,y);
 }
 // ---- village + dirt path to the coast
 const houseCount=s.biome==='volcanic'?2:s.biome==='desert'?4:5+Math.floor(rng()*4);
 let vx=-1,vy=-1;
 for(let k=0;k<1200;k++){const x=3+Math.floor(rng()*(n-6)),y=3+Math.floor(rng()*(n-6));
  const t=terrain[y*n+x];
  if((t===T.GRASS||t===T.DARKGRASS||t===T.DIRT||(s.biome==='desert'&&t===T.SAND)||(s.biome==='snow'&&t===T.SNOW))&&elev[y*n+x]<sea+0.30){vx=x;vy=y;break}}
 if(vx>=0){
  // clear a small green, then houses around it
  for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
   const x=vx+dx,y=vy+dy;if(x<1||y<1||x>=n-1||y>=n-1)continue;
   const i=y*n+x;if(terrain[i]===T.FOREST)terrain[i]=T.GRASS;
   if((dx===0||dy===0)&&Math.abs(dx)<=1&&Math.abs(dy)<=1&&(terrain[i]===T.GRASS||terrain[i]===T.DARKGRASS))terrain[i]=T.DIRT;
  }
  for(let i=objects.length-1;i>=0;i--){const o=objects[i];
   if(Math.abs(o.x-vx)<=3&&Math.abs(o.y-vy)<=3){occupied.delete(o.y*n+o.x);objects.splice(i,1)}}
  let placed=0;
  for(let k=0;k<400&&placed<houseCount;k++){
   const a=rng()*Math.PI*2,rad=2+rng()*3.2;
   const x=Math.round(vx+Math.cos(a)*rad),y=Math.round(vy+Math.sin(a)*rad);
   if(x<1||y<1||x>=n-1||y>=n-1)continue;
   const t=terrain[y*n+x];
   if(t===T.GRASS||t===T.DARKGRASS||t===T.SAND||t===T.DIRT||t===T.SNOW)if(place('house',x,y))placed++;
  }
  if(placed>1)place('structure',vx,vy-2)||place('structure',vx+2,vy);
  // winding dirt path: village -> nearest coast (greedy downhill-ish walk)
  let px2=vx,py2=vy;const seen=new Set();
  for(let step=0;step<n*2;step++){
   const i=py2*n+px2;if(seen.has(i))break;seen.add(i);
   const t=terrain[i];
   if(t===T.WATER||t===T.DEEP||t===T.SAND)break;
   if(t===T.GRASS||t===T.DARKGRASS||t===T.FOREST)terrain[i]=T.DIRT;
   let bx=px2,by=py2,best=1e9;
   for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
    const xx=px2+dx,yy=py2+dy;if(xx<0||yy<0||xx>=n||yy>=n)continue;
    const score=elev[yy*n+xx]+tileHash(xx,yy,seed+'path')*0.05;
    if(score<best){best=score;bx=xx;by=yy}}
   if(bx===px2&&by===py2)break;px2=bx;py2=by;
  }
  // lighthouse on a sandy coast tile
  outer:for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){
   if(terrain[y*n+x]===T.SAND&&(terrain[y*n+x+1]===T.WATER||terrain[y*n+x-1]===T.WATER||terrain[(y+1)*n+x]===T.WATER)){
    if(place('lighthouse',x,y))break outer;
   }
  }
 }
 // ---- aquatic detail: lily pads on ponds, a boat anchored off shore
 if(s.biome!=='volcanic'&&s.biome!=='snow'){
  let lilies=0;
  for(let y=1;y<n-1&&lilies<8;y++)for(let x=1;x<n-1&&lilies<8;x++){
   if(terrain[y*n+x]!==T.WATER)continue;
   const nearLand=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>terrain[(y+dy)*n+x+dx]!==T.WATER&&terrain[(y+dy)*n+x+dx]!==T.DEEP);
   if(nearLand&&tileHash(x,y,seed+'lily')>0.86&&place('lily',x,y))lilies++;
  }
  outer2:for(let y=2;y<n-2;y++)for(let x=2;x<n-2;x++){
   if(terrain[y*n+x]===T.WATER&&tileHash(x,y,seed+'boat')>0.93){
    const nearSand=[[1,0],[-1,0],[0,1],[0,-1],[2,0],[0,2]].some(([dx,dy])=>terrain[(y+dy)*n+x+dx]===T.SAND);
    if(nearSand&&place('boat',x,y))break outer2;
   }
  }
 }
 // ---- landmarks, signs, rare flower + discovery points
 const discoveries=[];
 const freeLand=(pred)=>{for(let k=0;k<900;k++){const x=2+Math.floor(rng()*(n-4)),y=2+Math.floor(rng()*(n-4));
   if(!occupied.has(y*n+x)&&pred(x,y,terrain[y*n+x]))return[x,y]}return null};
 const signSpot=vx>=0?freeLand((x,y,t)=>Math.abs(x-vx)<=5&&Math.abs(y-vy)<=5&&(t===T.DIRT||t===T.GRASS)):null;
 if(signSpot)place('sign',signSpot[0],signSpot[1]);
 const rareSpot=freeLand((x,y,t)=>(t===T.FOREST||t===T.DARKGRASS||t===T.GRASS)&&elev[y*n+x]>sea+0.06);
 if(rareSpot){place('rareflower',rareSpot[0],rareSpot[1]);
  discoveries.push({id:'rare-flower',title:'Rare moonbloom',desc:'You found the pale flower that only opens on this island.',x:rareSpot[0],y:rareSpot[1],found:false})}
 const stoneSpot=freeLand((x,y,t)=>(t===T.GRASS||t===T.DARKGRASS||t===T.ROCK||t===T.SNOW)&&elev[y*n+x]>sea+0.10);
 if(stoneSpot){place('landmark',stoneSpot[0],stoneSpot[1]);
  discoveries.push({id:'stone-circle',title:'Old stone circle',desc:'Mossy stones, older than the village. The air feels still here.',x:stoneSpot[0],y:stoneSpot[1],found:false})}
 let peak=null,peakE=-1;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(terrain[y*n+x]===T.MOUNTAIN&&elev[y*n+x]>peakE){peakE=elev[y*n+x];peak=[x,y]}
 if(peak)discoveries.push({id:'peak',title:'The high peak',desc:'From here the whole island fits in one look. Wind, gulls, silence.',x:peak[0],y:peak[1],found:false});
 // hidden clearing: grass ringed by forest, far from village
 const clearSpot=freeLand((x,y,t)=>t===T.GRASS&&(vx<0||Math.hypot(x-vx,y-vy)>n*0.22));
 if(clearSpot)discoveries.push({id:'clearing',title:'Hidden clearing',desc:'Sunlight pools here and the forest noise drops away.',x:clearSpot[0],y:clearSpot[1],found:false});
 // small satellite island: land far from centre
 let islet=null;
 for(let y=1;y<n-1&&!islet;y++)for(let x=1;x<n-1;x++){
  const t=terrain[y*n+x];if(t===T.WATER||t===T.DEEP||t===T.LAVA)continue;
  if(Math.hypot(x/n-0.5,y/n-0.5)>0.40){islet=[x,y];break}}
 if(islet)discoveries.push({id:'islet',title:'Little sister isle',desc:'A scrap of land that refused to join the main island.',x:islet[0],y:islet[1],found:false});
 const lh=objects.find(o=>o.type==='lighthouse');
 if(lh)discoveries.push({id:'lighthouse',title:'The lighthouse',desc:'You reached the light at the edge of the island.',x:lh.x,y:lh.y,found:false});
 return {seed:String(seed),name:worldName(rngFrom(seed+'name')),size:n,biome:s.biome,genType:s.genType,
  settings:s,terrain,objects,discoveries,time:'afternoon',weather:'clear'};
}
export function worldHash(w){let h=0;for(let i=0;i<w.terrain.length;i++)h=(Math.imul(h^w.terrain[i]+i,2654435761))>>>0;
 for(const o of w.objects)h=(Math.imul(h^(o.x*131+o.y*17+o.type.length),2654435761))>>>0;return h.toString(16)}
