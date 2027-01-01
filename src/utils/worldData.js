// World data export/import (JSON) + shareable info-card PNG.
import {renderWorld,thumbnail} from '../engine/renderer.js';
import {BIOMES} from '../engine/biomes.js';

export function worldToJSON(world){
 return JSON.stringify({app:'seedisle',version:2,exportedAt:new Date().toISOString(),
  world:{name:world.name,seed:world.seed,size:world.size,biome:world.biome,genType:world.genType,
   settings:world.settings,terrain:world.terrain,objects:world.objects,
   discoveries:world.discoveries||[],time:world.time,weather:world.weather}},null,1);
}
export function downloadJSON(world){
 const blob=new Blob([worldToJSON(world)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download=`seedisle-${world.seed}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
export function parseWorldJSON(text){
 const data=JSON.parse(text);const w=data.world||data;
 if(!w||!Array.isArray(w.terrain)||!Array.isArray(w.objects)||!w.size)throw new Error('Not a Seedisle world file');
 if(w.terrain.length!==w.size*w.size)throw new Error('Terrain size does not match map size');
 if(!BIOMES[w.biome])w.biome='forest';
 w.seed=String(w.seed??'imported');w.name=String(w.name||'Imported Isle').slice(0,60);
 w.time=w.time||'afternoon';w.weather=w.weather||'clear';w.discoveries=w.discoveries||[];
 w.settings=w.settings||{size:w.size,biome:w.biome,genType:w.genType||'island'};
 return w;
}
export function exportInfoCard(world){
 const W=1200,H=760,c=document.createElement('canvas');c.width=W;c.height=H;
 const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='#141a22';ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#06090d';ctx.lineWidth=10;ctx.strokeRect(5,5,W-10,H-10);
 ctx.strokeStyle='#3a4656';ctx.lineWidth=3;ctx.strokeRect(18,18,W-36,H-36);
 const img=new Image();
 img.onload=()=>{ctx.drawImage(img,44,44,672,672);
  ctx.strokeStyle='#06090d';ctx.lineWidth=6;ctx.strokeRect(44,44,672,672);
  ctx.fillStyle='#9bd65e';ctx.font='20px "Press Start 2P",monospace';ctx.fillText('SEEDISLE',756,110);
  ctx.fillStyle='#f4ecd8';ctx.font='34px "Pixelify Sans",sans-serif';
  const words=world.name.split(' ');let line='',y=176;
  for(const wd of words){if((line+' '+wd).length>17){ctx.fillText(line.trim(),756,y);y+=42;line=wd}else line+=' '+wd}
  ctx.fillText(line.trim(),756,y);
  ctx.fillStyle='#a9b4ac';ctx.font='24px "Silkscreen",monospace';
  const found=(world.discoveries||[]).filter(d=>d.found).length,total=(world.discoveries||[]).length;
  [`${BIOMES[world.biome].name} biome`,`Seed #${world.seed}`,`${world.size}×${world.size} tiles`,
   `${world.objects.length} objects`,total?`Discoveries ${found}/${total}`:'',
   '','Small worlds.','Endless possibilities.'].forEach((s,i)=>{if(s)ctx.fillText(s,756,y+64+i*40)});
  const a=document.createElement('a');a.download=`seedisle-card-${world.seed}.png`;
  a.href=c.toDataURL('image/png');a.click()};
 img.src=thumbnail(world,672);
}
