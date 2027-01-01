import {T,BIOMES} from './biomes.js';
import {tileHash} from '../utils/random.js';
const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16);let r=(n>>16)&255,g=(n>>8)&255,b=n&255;r=Math.min(255,Math.max(0,Math.round(r*f)));g=Math.min(255,Math.max(0,Math.round(g*f)));b=Math.min(255,Math.max(0,Math.round(b*f)));return`rgb(${r},${g},${b})`};
// Draw one tile at pixel size P (tile drawn in 16-unit space)
const isWater=t=>t===T.WATER||t===T.DEEP||t===T.LAVA;
export function drawTile(ctx,t,x,y,P,biome,seed,frame=0,nb=null){
 const pal=BIOMES[biome].palette;const base=pal[t]||'#58b368';const u=P/16;const ox=x*P,oy=y*P;
 const h=tileHash(x,y,seed+'tile');
 ctx.fillStyle=shade(base,0.94+h*0.12);ctx.fillRect(ox,oy,P,P);
 const px=(a,b,w,hh,c)=>{ctx.fillStyle=c;ctx.fillRect(ox+a*u,oy+b*u,w*u,hh*u)};
 // speckles / texture per terrain
 for(let k=0;k<5;k++){const sx=Math.floor(tileHash(x*7+k,y*3,seed)*14),sy=Math.floor(tileHash(x,y*7+k,seed)*14);
  if(t===T.GRASS||t===T.DARKGRASS||t===T.FOREST)px(sx,sy,1,2,shade(base,1.18));
  else if(t===T.SAND)px(sx,sy,2,1,shade(base,0.92));
  else if(t===T.ROCK||t===T.MOUNTAIN)px(sx,sy,2,1,shade(base,0.8));
  else if(t===T.SNOW||t===T.ICE)px(sx,sy,2,1,'rgba(255,255,255,.75)');
  else if(t===T.DIRT)px(sx,sy,2,1,shade(base,0.85));
 }
 if(t===T.WATER||t===T.DEEP||t===T.LAVA){
  const ph=(frame/28+h*6)%3;
  ctx.fillStyle=t===T.LAVA?'rgba(255,214,90,.7)':'rgba(255,255,255,.28)';if(h<0.55&&t!==T.LAVA){}else{
  const wy=3+Math.floor(ph)*4;ctx.fillRect(ox+(2+Math.floor(h*6))*u,oy+wy*u,5*u,1*u);
  ctx.fillRect(ox+(8-Math.floor(h*4))*u,oy+((wy+7)%14)*u,4*u,1*u);}
  if(t===T.LAVA){px(4,11,3,2,'#ffd23f');px(10,4,2,2,'#ffb347')}
 }
 if(t===T.MOUNTAIN||t===T.ROCK){ // peak shading
  ctx.fillStyle=shade(base,1.12);ctx.beginPath();ctx.moveTo(ox+8*u,oy+2*u);ctx.lineTo(ox+14*u,oy+14*u);ctx.lineTo(ox+8*u,oy+14*u);ctx.fill();
  ctx.fillStyle=shade(base,0.78);ctx.beginPath();ctx.moveTo(ox+8*u,oy+2*u);ctx.lineTo(ox+2*u,oy+14*u);ctx.lineTo(ox+8*u,oy+14*u);ctx.fill();
  if(t===T.MOUNTAIN){ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(ox+8*u,oy+2*u);ctx.lineTo(ox+11*u,oy+7*u);ctx.lineTo(ox+9*u,oy+6*u);ctx.lineTo(ox+7*u,oy+8*u);ctx.lineTo(ox+5*u,oy+7*u);ctx.fill()}
 }
 if(t===T.FOREST)px(2,12,12,2,shade(base,0.82));
 if(nb){const dirs=[[0,-1,0,0,16,2],[0,1,0,14,16,2],[-1,0,0,0,2,16],[1,0,14,0,2,16]];
  for(const[dx,dy,ex,ey,ew,eh]of dirs){const o=nb[dx+','+dy];if(o===undefined)continue;
   if(!isWater(t)&&isWater(o)){px(ex,ey,ew,eh,'rgba(255,255,255,.55)');} // shoreline foam on land edge
   else if(isWater(t)&&!isWater(o)){px(ex,ey,ew,eh,'rgba(255,255,255,.35)');}
   else if(t!==o&&(t===T.GRASS||t===T.DARKGRASS||t===T.FOREST)&&(o===T.SAND||o===T.DIRT)){px(ex,ey,ew,eh,shade(BIOMES[biome].palette[o],0.96));}
   else if((t===T.MOUNTAIN||t===T.ROCK)&&dy===1&&o!==T.MOUNTAIN&&o!==T.ROCK){px(0,14,16,2,'rgba(0,0,0,.28)');} // cliff shadow
  }}
}
export function drawObject(ctx,o,P,biome,time,frame=0){
 const u=P/16,ox=o.x*P,oy=o.y*P;const treeKind=BIOMES[biome].tree;
 const px=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(ox+a*u,oy+b*u,w*u,h*u)};
 const sway=Math.sin(frame/40+o.x)*0.4;
 if(o.type!=='flower'){ctx.fillStyle='rgba(20,40,20,.28)';ctx.fillRect(ox+3*u,oy+13.5*u,10*u,2*u)}
 if(o.type==='tree'){
  px(7,11,2,4,'#6b4630');
  if(treeKind==='pine'||treeKind==='snowpine'){const c=treeKind==='snowpine'?'#2f7d6b':'#22713f',c2=treeKind==='snowpine'?'#3f9d84':'#2e9d57';
   px(6+sway,7,4,3,c);px(5+sway,4,6,3,c2);px(7+sway,1,2,3,c);if(treeKind==='snowpine'){px(5+sway,4,6,1,'#fff');px(7+sway,1,2,1,'#fff')}}
  else if(treeKind==='palm'){px(7,6,2,6,'#8a6242');px(2+sway,2,5,2,'#1fbf6b');px(9+sway,2,5,2,'#17a857');px(5+sway,0,6,2,'#2ed47e');px(7,5,2,2,'#8a5a2b')}
  else if(treeKind==='cactus'){px(7,4,2,9,'#2e9d57');px(4,6,2,4,'#2e9d57');px(4,6,3,2,'#35b866');px(11,7,2,3,'#2e9d57');px(9,7,3,2,'#35b866');px(7,3,2,1,'#ff7aa2')}
  else if(treeKind==='dead'){px(7,5,2,8,'#3a3238');px(4,3,3,2,'#3a3238');px(10,2,3,2,'#3a3238');px(7,8,1,2,'#ff6b1a')}
  else{px(4+sway,3,8,6,'#2e9d57');px(6+sway,1,4,3,'#43c46e');px(5+sway,4,2,2,'#7ee2a0');px(10+sway,6,2,2,'#ff8fab')}
 }else if(o.type==='bush'){px(3,9,10,5,'#2e9d57');px(5,7,6,3,'#43c46e');px(5,9,1,1,'#ff8fab');px(10,10,1,1,'#ffd23f')}
 else if(o.type==='rock'){px(3,10,10,4,'#7d838a');px(5,7,6,4,'#9aa0a6');px(6,8,3,1,'#c3c9ce');if(biome==='snow')px(5,7,6,1,'#fff')}
 else if(o.type==='flower'){const cols=['#ff6b9d','#ffd23f','#c084fc','#ff8c42'];px(7,9,1,5,'#2e9d57');px(5,6,5,4,cols[o.v%4]);px(7,7,1,2,'#fff3b0');px(3,11,1,3,'#2e9d57');px(2,9,3,3,cols[(o.v+1)%4])}
 else if(o.type==='house'){const roofs=['#c94f42','#7c5cbf','#e08a3c','#3c7dc9'];px(3,8,10,7,'#f3e5cf');px(2,5,12,3,roofs[o.v%4]);px(4,3,8,2,roofs[o.v%4]);px(7,11,2,4,'#6b4630');px(4,10,2,2,time==='night'||time==='sunset'?'#ffd23f':'#9fd8ef');px(11,10,2,2,time==='night'||time==='sunset'?'#ffd23f':'#9fd8ef');px(11,2,2,3,'#8a8d90');
  if(frame){const sy=1-((frame/18+o.x)%3);ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(ox+11*u,oy+sy*u,2*u,2*u)}}
 else if(o.type==='lighthouse'){px(6,4,4,11,'#f5f5f5');px(6,7,4,2,'#d64545');px(6,11,4,2,'#d64545');px(5,2,6,2,'#374151');px(7,3,2,2,time==='night'?'#ffe066':'#cfe8f5');
  if(time==='night'&&frame){ctx.save();ctx.globalAlpha=.18;ctx.fillStyle='#ffe066';const a=frame/90;ctx.beginPath();ctx.moveTo(ox+8*u,oy+4*u);ctx.lineTo(ox+8*u+Math.cos(a)*90*u,oy+4*u+Math.sin(a)*90*u-14*u);ctx.lineTo(ox+8*u+Math.cos(a)*90*u,oy+4*u+Math.sin(a)*90*u+14*u);ctx.fill();ctx.restore()}}
 else if(o.type==='structure'){px(3,9,10,6,'#a98a68');px(2,7,12,2,'#6b4630');px(7,11,2,4,'#4a3220');px(4,4,2,4,'#8a6242');px(10,4,2,4,'#8a6242');px(3,3,10,1,'#c94f42')}
}
export function renderWorld(ctx,world,P,{grid=false,frame=0,caption=false}={}){
 const n=world.size;ctx.imageSmoothingEnabled=false;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const nb={};for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<n&&yy<n)nb[dx+','+dy]=world.terrain[yy*n+xx]}drawTile(ctx,world.terrain[y*n+x],x,y,P,world.biome,world.seed,frame,nb)}
 const objs=[...world.objects].sort((a,b)=>a.y-b.y);
 for(const o of objs)drawObject(ctx,o,P,world.biome,world.time,frame);
 if(grid){ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<=n;i++){ctx.moveTo(i*P+.5,0);ctx.lineTo(i*P+.5,n*P);ctx.moveTo(0,i*P+.5);ctx.lineTo(n*P,i*P+.5)}ctx.stroke()}
 if(caption){const h=P*2.2;ctx.fillStyle='#141a22';ctx.fillRect(0,n*P,n*P,h);ctx.fillStyle='#E8E8E8';ctx.font=`${Math.max(14,P*0.9)}px 'Pixelify Sans',sans-serif`;ctx.fillText(`${world.name}  ·  Seed #${world.seed}  ·  Seedisle`,P*0.6,n*P+h*0.62)}
}
export function thumbnail(world,px=192){const c=document.createElement('canvas');c.width=c.height=px;const ctx=c.getContext('2d');renderWorld(ctx,{...world,time:'afternoon'},px/world.size,{});return c.toDataURL('image/png')}
