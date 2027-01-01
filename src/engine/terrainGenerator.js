import {createNoise2D} from 'simplex-noise';
import {rngFrom,tileHash} from '../utils/random.js';
import {T,BIOMES,worldName} from './biomes.js';

export const DEFAULT_SETTINGS={size:64,biome:'forest',genType:'island',islandSize:65,variation:55,waterLevel:42,vegetation:55,rocks:35,randomness:50};

export function generateWorld(seed,settings){
 const s={...DEFAULT_SETTINGS,...settings};const n=s.size;
 const rng=rngFrom(seed+'|'+s.biome+'|'+s.genType);
 const noise=createNoise2D(rngFrom(seed+'elev'));const moist=createNoise2D(rngFrom(seed+'moist'));const detail=createNoise2D(rngFrom(seed+'detail'));
 const freq=(2.2+s.variation/22)/n; // features across map
 const fallPow=s.genType==='continent'?0.7:s.genType==='archipelago'?0.4:1.6;
 const islandR=0.38+s.islandSize/100*0.62;
 const elev=new Float32Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const cx=(rngFrom(seed+'cx')()-0.5)*0.18,cy=(rngFrom(seed+'cy')()-0.5)*0.18;const nx=x/n-0.5-cx,ny=y/n-0.5-cy;const d=Math.sqrt(nx*nx+ny*ny)*2;
  let e=0,amp=1,f=freq;
  for(let o=0;o<4;o++){e+=noise(x*f,y*f)*amp;amp*=0.5;f*=2.1}
  e=e/1.875*0.5+0.5;
  if(s.genType==='archipelago'){e=e*0.75+Math.max(0,noise(x*freq*2.6+50,y*freq*2.6))*0.35}
  if(s.genType==='mountain'){e=Math.pow(e,0.72)}
  if(s.genType==='lake'){const ld=Math.sqrt(nx*nx+ny*ny)*2;e=e*0.8+Math.max(0,ld-0.25)*0.45}
  const fall=Math.pow(Math.max(0,1-d/islandR),fallPow);
  e=s.genType==='continent'||s.genType==='lake'?e*0.72+fall*0.38:e*0.42+fall*0.95;
  e+=(detail(x*0.35,y*0.35))*0.03*(s.randomness/50);
  elev[y*n+x]=e;
 }
 const sea=0.30+s.waterLevel/100*0.34;
 const terrain=new Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,e=elev[i],m=moist(x*freq*1.4,y*freq*1.4)*0.5+0.5;
  let t;
  if(s.biome==='volcanic'&&e<sea-0.14&&tileHash(x,y,seed+'lava')>0.45)t=T.LAVA;
  else if(e<sea-0.055)t=T.DEEP;
  else if(e<sea)t=(s.biome==='snow'&&tileHash(x,y,seed)>0.72)?T.ICE:T.WATER;
  else if(e<sea+0.035)t=T.SAND;
  else if(e>sea+0.64)t=T.SNOW;
  else if(e>sea+0.52)t=T.MOUNTAIN;
  else if(e>sea+0.42)t=T.ROCK;
  else if(s.biome==='desert')t=e<sea+0.16?T.SAND:(m>0.62?T.GRASS:T.DIRT);
  else if(s.biome==='snow')t=m>0.55?T.DARKGRASS:T.SNOW;
  else if(m>0.62||s.genType==='forest'&&m>0.45)t=T.FOREST;
  else if(m>0.45)t=T.DARKGRASS;
  else t=T.GRASS;
  terrain[i]=t;
 }
 // rivers: downhill from high points (not desert/volcanic)
 if(s.biome!=='desert'&&s.biome!=='volcanic'){
  const sources=[];for(let k=0;k<400&&sources.length<Math.max(2,n/16);k++){const x=2+Math.floor(rng()*(n-4)),y=2+Math.floor(rng()*(n-4));if(elev[y*n+x]>sea+0.36)sources.push([x,y])}
  for(const [sx,sy] of sources){let x=sx,y=sy;for(let step=0;step<n*2;step++){const i=y*n+x;if(terrain[i]===T.WATER||terrain[i]===T.DEEP)break;if(step>2)terrain[i]=T.WATER;let bx=x,by=y,best=elev[i];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=n||yy>=n)continue;if(elev[yy*n+xx]<best){best=elev[yy*n+xx];bx=xx;by=yy}}if(bx===x&&by===y)break;x=bx;y=by}}
 }
 // objects
 const objects=[];const biome=BIOMES[s.biome];
 const vegD=s.vegetation/100*(s.genType==='forest'?1.5:1)*biome.veg;
 const rockD=s.rocks/100*(s.genType==='mountain'?1.6:1);
 const occupied=new Set();
 const place=(type,x,y)=>{const k=y*n+x;if(occupied.has(k))return;occupied.add(k);objects.push({id:`${type}-${x}-${y}`,type,x,y,v:Math.floor(rng()*3)})};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,t=terrain[i],r=tileHash(x,y,seed+'obj');
  const land=t>=T.SAND&&t!==T.LAVA;
  if(!land)continue;
  if((t===T.FOREST&&r<0.62* vegD+0.18)||(t===T.DARKGRASS&&r<0.34*vegD)||(t===T.GRASS&&r<0.16*vegD)||(s.biome==='desert'&&t===T.SAND&&r<0.10*vegD+0.02))place('tree',x,y);
  else if((t===T.ROCK||t===T.MOUNTAIN)&&r<0.30*rockD+0.05)place('rock',x,y);
  else if((t===T.GRASS||t===T.DARKGRASS)&&r>0.94)place('flower',x,y);
  else if(t===T.GRASS&&r>0.90&&r<=0.94)place('bush',x,y);
 }
 // village: cluster of houses on grass near water
 const houseCount=s.biome==='volcanic'?2:5+Math.floor(rng()*4);
 let cx=-1,cy=-1;for(let k=0;k<800;k++){const x=3+Math.floor(rng()*(n-6)),y=3+Math.floor(rng()*(n-6));if(terrain[y*n+x]===T.GRASS||terrain[y*n+x]===T.DARKGRASS){cx=x;cy=y;break}}
 if(cx>=0){let placed=0;for(let k=0;k<300&&placed<houseCount;k++){const x=cx+Math.floor((rng()-0.5)*10),y=cy+Math.floor((rng()-0.5)*10);if(x<1||y<1||x>=n-1||y>=n-1)continue;const t=terrain[y*n+x];if(t===T.GRASS||t===T.DARKGRASS||t===T.SAND){const before=objects.length;place(placed===0?'house':'house',x,y);if(objects.length>before)placed++}}
  // lighthouse on coast
  outer:for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){if(terrain[y*n+x]===T.SAND&&(terrain[y*n+x+1]===T.WATER||terrain[y*n+x-1]===T.WATER)){place('lighthouse',x,y);break outer}}
 }
 return {seed:String(seed),name:worldName(rngFrom(seed+'name')),size:n,biome:s.biome,genType:s.genType,settings:s,terrain,objects,time:'afternoon',weather:'clear'};
}
export function worldHash(w){let h=0;for(let i=0;i<w.terrain.length;i++)h=(Math.imul(h^w.terrain[i]+i,2654435761))>>>0;for(const o of w.objects)h=(Math.imul(h^(o.x*131+o.y*17+o.type.length),2654435761))>>>0;return h.toString(16)}
