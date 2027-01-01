// Explore Mode: character sprite sheet (code-drawn, 16x16 frames),
// collision rules, spawn + discovery/interaction logic. Pure + testable.
import {T} from '../engine/biomes.js';

export const BLOCKING_OBJECTS=new Set(['tree','rock','house','structure','lighthouse','sign','landmark','boat']);
export const WALKABLE_TERRAIN=new Set([T.SAND,T.GRASS,T.DARKGRASS,T.FOREST,T.DIRT,T.SNOW,T.ICE,T.ROCK]);

export function tileWalkable(world,x,y){
 const n=world.size;if(x<0||y<0||x>=n||y>=n)return false;
 if(!WALKABLE_TERRAIN.has(world.terrain[y*n+x]))return false;
 return !world.objects.some(o=>o.x===x&&o.y===y&&BLOCKING_OBJECTS.has(o.type));
}
// position in tile coords (float, centre-based); check feet circle corners
export function canStand(world,px,py){
 const r=0.30;
 return tileWalkable(world,Math.floor(px-r),Math.floor(py))&&tileWalkable(world,Math.floor(px+r),Math.floor(py))
  &&tileWalkable(world,Math.floor(px),Math.floor(py+0.12));
}
export function findSpawn(world){
 const n=world.size;
 const house=world.objects.find(o=>o.type==='house');
 const tries=[];
 if(house)for(let r=1;r<7;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)tries.push([house.x+dx,house.y+dy]);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)tries.push([x,y]);
 // prefer dirt path / grass near centre
 tries.sort((a,b)=>0); // keep order: near village first
 for(const[x,y]of tries)if(tileWalkable(world,x,y))return{x:x+0.5,y:y+0.5,dir:'down'};
 return{x:n/2,y:n/2,dir:'down'};
}

export const INTERACTABLES={
 sign:{title:'Weathered sign',desc:'Carved arrows point to the shore, the village and “somewhere worth finding”.'},
 landmark:{title:'Old stone circle',desc:'Mossy stones hum faintly. Someone stood here long before the village.'},
 rareflower:{title:'Rare moonbloom',desc:'A pale flower that only opens on this island. You leave it growing.'},
 lighthouse:{title:'The lighthouse',desc:'Its lamp is polished and ready for nightfall.'},
 structure:{title:'Market stall',desc:'Crates of island fruit, shells and rope. Nobody is selling today.'},
 house:{title:'Village house',desc:'Warm windows, a tidy garden, and the smell of baked bread.'},
 tree:{title:'Old tree',desc:'Initials are carved low on the trunk, half grown over.'},
 rock:{title:'Mossy boulder',desc:'Warm from the sun. A good place to sit and look at the sea.'},
 mushroom:{title:'Mushroom ring',desc:'A perfect little ring. Best not to step inside, just in case.'},
 log:{title:'Fallen log',desc:'Beetles have turned it into a tiny apartment block.'},
 flower:{title:'Wildflowers',desc:'Bees drift between the blooms, in no hurry at all.'},
};
export function nearestInteractable(world,px,py,maxDist=1.6){
 let best=null,bd=maxDist;
 for(const o of world.objects){
  if(!INTERACTABLES[o.type])continue;
  const d=Math.hypot(o.x+0.5-px,o.y+0.5-py);
  if(d<bd){bd=d;best=o}
 }
 return best;
}
// Discoveries are generated with the world (see terrainGenerator) as
// {id,title,desc,x,y,found}. Trigger radius in tiles.
export function discoveryAt(world,px,py){
 return (world.discoveries||[]).find(d=>!d.found&&Math.hypot(d.x+0.5-px,d.y+0.5-py)<1.7)||null;
}

// ---- character sprite sheet: 4 directions x (idle + 2 walk frames), 16x16
// Drawn from pixel maps so frames stay consistent; seed-green cloak + satchel.
const PAL={K:'#26303a',S:'#f2c894',H:'#5d3d27',C:'#3e9455',c:'#2e7d46',B:'#8a6242',P:'#4a5568',O:'#f2d492',R:'#c94f42'};
function frame(rows){return rows}
const DOWN_IDLE=frame([
'.....KKKKKK.....','....KOOOOOOK....','...KHHHHHHHHK...','...HHSSSSSSHH...','...HSKSSSSKSH...',
'...HSSSSSSSSH...','....SSSSSSSS....','...KRRRRRRRRK...','..KCCCCCCCCCCK..','..KCCCOCCCCCCK..',
'..ScCCCCCCCCcS..','..KCCCCCCCCCCK..','...KPPPPPPPPK...','...PPP....PPP...','...PP......PP...','..KKKK....KKKK..']);
const DOWN_W1=frame([
'.....KKKKKK.....','....KOOOOOOK....','...KHHHHHHHHK...','...HHSSSSSSHH...','...HSKSSSSKSH...',
'...HSSSSSSSSH...','....SSSSSSSS....','...KRRRRRRRRK...','..KCCCCCCCCCCK..','.SKCCCOCCCCCCK..',
'..KcCCCCCCCCc...','..KCCCCCCCCCCK..','...KPPPPPPPPK...','...PPP..PPP.....','..PPP.....PP....','.KKKK......KKK..']);
const DOWN_W2=frame([
'.....KKKKKK.....','....KOOOOOOK....','...KHHHHHHHHK...','...HHSSSSSSHH...','...HSKSSSSKSH...',
'...HSSSSSSSSH...','....SSSSSSSS....','...KRRRRRRRRK...','..KCCCCCCCCCCK..','..KCCCOCCCCCKS..',
'...cCCCCCCCCcK..','..KCCCCCCCCCCK..','...KPPPPPPPPK...','....PPPPPPPP....','....PP....PP....','...KKK....KKK...']);
const UP_IDLE=frame([
'.....KKKKKK.....','....KOOOOOOK....','...KHHHHHHHHK...','...HHHHHHHHHH...','...HHHHHHHHHH...',
'...HHHHHHHHHH...','....HHHHHHHH....','...KRRRRRRRRK...','..KCCCBBBBCCCK..','..KCCCBBBBCCCK..',
'..ScCCCBBCCCcS..','..KCCCCCCCCCCK..','...KPPPPPPPPK...','...PPP....PPP...','...PP......PP...','..KKKK....KKKK..']);
const SIDE_IDLE=frame([
'....KKKKKK......','...KOOOOOOK.....','..KHHHHHHHHK....','..HHHSSSSSSK....','..HHHSSSKSSK....',
'..HHHSSSSSS.....','...SSSSSSS......','..KRRRRRRRK.....','.KCCCCCCCCCK....','.KCCCCCCBBBK....',
'.KCCCCCCCcBS....','.KCCCCCCCCCK....','..KPPPPPPPPK....','..PPP....PPP....','..PP......PP....','.KKKK....KKKK...']);
const SIDE_W1=frame([
'....KKKKKK......','...KOOOOOOK.....','..KHHHHHHHHK....','..HHHSSSSSSK....','..HHHSSSKSSK....',
'..HHHSSSSSS.....','...SSSSSSS......','..KRRRRRRRK.....','.KCCCCCCCCCK....','SKCCCCCCBBBK....',
'.KCCCCCCCc......','.KCCCCCCCCCK....','..KPPPPPPPPK....','..PPP..PPP......','.PPP.....PP.....','KKKK......KKK...']);
const SIDE_W2=frame([
'....KKKKKK......','...KOOOOOOK.....','..KHHHHHHHHK....','..HHHSSSSSSK....','..HHHSSSKSSK....',
'..HHHSSSSSS.....','...SSSSSSS......','..KRRRRRRRK.....','.KCCCCCCCCCK....','.KCCCCCCBBKS....',
'.KCCCCCCCc......','.KCCCCCCCCCK....','..KPPPPPPPPK....','...PPPPPPPP.....','...PP....PP.....','..KKK....KKK....']);
export const CHARACTER_SHEET={
 down:[DOWN_IDLE,DOWN_W1,DOWN_W2],up:[UP_IDLE,UP_IDLE.map((r,i)=>i===13?'...PPP..PPP.....':i===14?'..PPP.....PP....':i===15?'.KKKK......KKK..':r),
 UP_IDLE.map((r,i)=>i===13?'....PPPPPPPP....':i===14?'....PP....PP....':i===15?'...KKK....KKK...':r)],
 right:[SIDE_IDLE,SIDE_W1,SIDE_W2],left:[SIDE_IDLE,SIDE_W1,SIDE_W2]};
const charAtlas=new Map();
function characterSprite(dir,frameIdx,look){
 const key=dir+'|'+frameIdx+'|'+(look?look.cloak+look.hair+look.skin+look.hat:'player');
 let c=charAtlas.get(key);
 if(!c){c=document.createElement('canvas');c.width=c.height=48;
  const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
  const pal=look?{...PAL,C:look.cloak,c:look.cloakD,H:look.hair,S:look.skin,O:look.hat}:PAL;
  const rows=(CHARACTER_SHEET[dir]||CHARACTER_SHEET.down)[frameIdx];
  const u=3;
  for(let y=0;y<16;y++){const row=rows[y];
   for(let x=0;x<16;x++){const ch=row[dir==='left'?15-x:x];if(ch==='.'||!pal[ch])continue;
    ctx.fillStyle=pal[ch];ctx.fillRect(x*u,y*u,u,u)}}
  if(charAtlas.size>120)charAtlas.clear();
  charAtlas.set(key,c)}
 return c;
}
export function drawCharacter(ctx,px,py,P,dir='down',frame=0,moving=false,look=null){
 // px,py = feet centre in tile coords; sprite is 1 tile wide, 1 tile tall, feet at py
 const frameIdx=moving?1+(Math.floor(frame/9)%2):0;
 const bob=moving?Math.abs(Math.sin(frame*0.35))*0.045:0;
 const ox=(px-0.5)*P,oy=(py-1-bob)*P;
 ctx.fillStyle='rgba(18,38,24,.34)';
 ctx.fillRect(ox+P*0.16,oy+P*0.93,P*0.68,P*0.09);
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(characterSprite(dir,frameIdx,look),ox,oy,P,P);
}
