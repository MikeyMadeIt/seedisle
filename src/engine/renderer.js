// Seedisle world renderer — original code-drawn 16x16 top-down pixel art.
// Layers: base terrain -> autotile transitions -> ground detail -> shadows ->
// y-sorted peaks/objects -> highlights. Nearest-neighbor only.
import {T,BIOMES} from './biomes.js';
import {tileHash} from '../utils/random.js';

const rgb=hex=>{const n=parseInt(hex.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]};
export const shade=(hex,f)=>{const[r,g,b]=rgb(hex);const c=v=>Math.min(255,Math.max(0,Math.round(v*f)));return`rgb(${c(r)},${c(g)},${c(b)})`};
const mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`};
const isWater=t=>t===T.WATER||t===T.DEEP;
const isLand=t=>!isWater(t)&&t!==T.LAVA&&t!==T.ICE;
const GROUP=t=>isWater(t)?'water':t===T.LAVA?'lava':t===T.ICE?'ice':t===T.SAND?'sand':(t===T.ROCK||t===T.MOUNTAIN)?'rock':t===T.SNOW?'snow':t===T.DIRT?'dirt':'grass';
const pts=(x,y,seed,n,salt='')=>{const out=[];for(let k=0;k<n;k++)out.push([Math.floor(tileHash(x*13+k*7,y*11+k,salt+seed)*15),Math.floor(tileHash(x*5+k,y*17+k*3,salt+'b'+seed)*15),tileHash(x+k,y+k*2,salt+'c'+seed)]);return out};

export function drawTile(ctx,t,x,y,P,biome,seed,frame=0,nb=null){
 const pal=BIOMES[biome].palette,base=pal[t]||'#58b368',u=P/16,ox=x*P,oy=y*P;
 const h=tileHash(x,y,seed+'tile');
 const patch=tileHash(x>>2,y>>2,seed+'patch'),patch2=tileHash(x>>1,y>>1,seed+'patch2');
 const px=(a,b,w,hh,c)=>{ctx.fillStyle=c;ctx.fillRect(ox+a*u,oy+b*u,w*u,hh*u)};
 ctx.fillStyle=shade(base,isWater(t)?0.985+patch*0.03:0.97+patch*0.06+(patch2-0.5)*0.02);ctx.fillRect(ox,oy,P+0.5,P+0.5);
 const dark=shade(base,0.82),darker=shade(base,0.68),light=shade(base,1.16),lighter=shade(base,1.3);

 if(t===T.GRASS||t===T.DARKGRASS||t===T.FOREST){
  if(h<0.4)px(2+Math.floor(h*20)%10,3+Math.floor(h*30)%9,5,3,shade(base,1.07));
  for(const[sx,sy,r]of pts(x,y,seed,4,'g')){px(sx,sy,2,4,r<0.5?light:dark);px(sx+2,sy+1,1,3,r<0.5?lighter:dark)}
  const r2=tileHash(x,y,seed+'gdetail');
  if(r2>0.93){px(6,7,2,2,'#e8e4d8');px(7,6,1,1,'#c9c2ae')}
  else if(r2>0.86){const c=['#ff8fab','#ffd23f','#ffffff'][Math.floor(r2*40)%3];px(4,5,3,3,c);px(5,6,1,1,'#fff3b0');px(10,10,3,3,c);px(11,11,1,1,'#fff3b0');px(6,8,1,3,dark)}
  else if(r2<0.10){px(3,11,9,2,shade(base,0.88));px(5,10,5,1,shade(base,0.94))}
  if(t===T.FOREST){for(const[sx,sy]of pts(x,y,seed,4,'f'))px(sx,sy,2,1,darker);px(0,14,16,2,shade(base,0.8))}
 }
 else if(t===T.SAND){
  for(const[sx,sy,r]of pts(x,y,seed,3,'s'))px(sx,sy,4,2,r<0.5?dark:light);
  if(biome==='desert'){ctx.fillStyle=shade(base,0.9);for(let k=0;k<3;k++){const yy=3+k*5+Math.floor(h*2);ctx.fillRect(ox+((x+k*5)%6)*u,oy+yy*u,9*u,1*u)}}
  const r2=tileHash(x,y,seed+'sdetail');
  if(r2>0.9){px(7,7,3,2,shade(base,0.78));px(8,6,1,1,light)}
  else if(r2<0.08&&biome!=='desert'){px(4,9,1,3,'#3e9455');px(6,8,1,4,'#58b368');px(9,10,1,3,'#3e9455')}
 }
 else if(t===T.DIRT){
  px(2,2,12,12,shade(base,1.08));
  for(const[sx,sy,r]of pts(x,y,seed,4,'d'))px(sx,sy,3,2,r<0.5?dark:light);
  px(5,6,4,3,'#c9b18c');px(6,6,2,1,'#e2cfae');px(10,11,3,2,'#b89a72');
  const r2=tileHash(x,y,seed+'ddetail');
  if(r2>0.82){px(3,8,10,1,darker);px(7,8,1,4,darker);px(11,5,1,3,darker)}
  else if(r2<0.16){px(5,5,6,6,shade(base,1.1));px(6,6,2,2,light);px(10,9,2,2,light)}
 }
 else if(isWater(t)){
  const ph=Math.floor(frame/16+h*4)%4;
  for(const[sx,sy,r]of pts(x,y,seed,3,'w')){
   const yy=(sy+ph*2)%14;
   if(r<0.85){px(sx,yy,6+(r>0.4?3:0),2,t===T.DEEP?'rgba(175,225,255,.55)':'rgba(255,255,255,.65)');
    px(sx+2,yy+1,3,1,t===T.DEEP?'rgba(175,225,255,.30)':'rgba(255,255,255,.38)')}
  }
  if(h>0.88)px(6,6,4,2,'rgba(255,255,255,.6)');
  if(biome==='tropical'&&t===T.WATER&&h<0.3)px(3,10,9,3,'rgba(120,240,220,.20)');
 }
 else if(t===T.ICE){
  for(const[sx,sy]of pts(x,y,seed,3,'i'))px(sx,sy,4,1,'rgba(255,255,255,.8)');
  px(2,9,11,1,'rgba(90,150,190,.55)');px(8,9,1,5,'rgba(90,150,190,.45)');
 }
 else if(t===T.LAVA){
  const pulse=0.5+0.5*Math.sin(frame/22+h*9);
  px(0,0,16,16,shade(base,0.9+pulse*0.25));
  px(2,11,6,2,'#ffd23f');px(9,4,4,2,'#ffb347');px(5,6,2,2,'#fff3b0');
  for(const[sx,sy,r]of pts(x,y,seed,3,'l'))if(r<0.6)px(sx,sy,3,2,'rgba(60,30,30,.55)');
 }
 else if(t===T.SNOW){
  for(const[sx,sy,r]of pts(x,y,seed,3,'sn'))px(sx,sy,3,2,r<0.5?'rgba(255,255,255,.9)':'rgba(170,200,225,.5)');
  if(h>0.9)px(6,8,4,2,'rgba(190,215,240,.65)');
 }
 else if(t===T.ROCK||t===T.MOUNTAIN){
  for(let k=0;k<4;k++)px(0,3+k*4,16,1,shade(base,0.86+k*0.05));
  for(const[sx,sy,r]of pts(x,y,seed,3,'r'))px(sx,sy,3,2,r<0.5?darker:light);
  if(biome==='volcanic'&&h>0.55){px(4,12,7,1,'#ff6b1a');px(8,12,1,3,'#ffb347')}
  if(biome==='snow')px(2,2,11,2,'rgba(255,255,255,.85)');
 }
 // ---- autotile transitions
 if(nb){
  const foamPh=Math.floor(frame/14)%2;
  for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){
   const o=nb[dx+','+dy];if(o===undefined||o===t)continue;
   const ex=dx===-1?0:dx===1?13:0,ey=dy===-1?0:dy===1?13:0,ew=dx===0?16:3,eh=dy===0?16:3;
   if(isLand(t)&&isWater(o)){
    px(ex,ey,ew,eh,shade(pal[T.SAND],0.88));
    if(dy===1){px(0,14,16,2,'#8a5a3b');px(0,14,16,1,'#a9713f');
     for(let k=0;k<4;k++)px(1+k*4,15,2,1,'#6e452a')}
    ctx.fillStyle='rgba(255,255,255,.85)';
    if(dx===0)for(let k=foamPh;k<16;k+=4)ctx.fillRect(ox+k*u,oy+(dy===-1?0:15)*u,3*u,1*u);
    else for(let k=foamPh;k<16;k+=4)ctx.fillRect(ox+(dx===-1?0:15)*u,oy+k*u,1*u,3*u);
   }else if(isWater(t)&&isLand(o)){
    px(ex,ey,ew,eh,mix(base,'#bfeef5',0.45));
    ctx.fillStyle='rgba(255,255,255,.6)';
    if(dx===0)ctx.fillRect(ox,oy+(dy===-1?0:15)*u,16*u,1*u);else ctx.fillRect(ox+(dx===-1?0:15)*u,oy,1*u,16*u);
   }else if(GROUP(t)!==GROUP(o)){
    const nc=pal[o]||base;
    if(dx===0){px(0,dy===-1?0:14,16,2,shade(nc,0.97));px(2,dy===-1?2:13,5,1,shade(nc,0.97));px(10,dy===-1?2:13,4,1,shade(nc,0.97))}
    else{px(dx===-1?0:14,0,2,16,shade(nc,0.97));px(dx===-1?2:13,2,1,5,shade(nc,0.97));px(dx===-1?2:13,10,1,4,shade(nc,0.97))}
   }
   if((t===T.MOUNTAIN||t===T.ROCK)&&dy===1&&GROUP(o)!=='rock'){
    px(0,12,16,4,shade(base,0.62));px(0,12,16,1,shade(base,0.5));
    for(let k=0;k<4;k++)px(2+k*4,13,1,3,shade(base,0.45));
   }
  }
  for(const[dx,dy]of[[-1,-1],[1,-1],[-1,1],[1,1]]){
   const o=nb[dx+','+dy];if(o===undefined)continue;
   if(isLand(t)&&isWater(o))px(dx<0?0:14,dy<0?0:14,2,2,'rgba(255,255,255,.7)');
   if(isWater(t)&&isLand(o))px(dx<0?0:14,dy<0?0:14,2,2,mix(base,'#bfeef5',0.5));
  }
 }
}

export function drawPeak(ctx,x,y,P,biome,seed,hOverride){
 const pal=BIOMES[biome].palette,u=P/16,ox=x*P,oy=y*P,h=hOverride??tileHash(x,y,seed+'peak');
 const base=pal[T.MOUNTAIN],px=(a,b,w,hh,c)=>{ctx.fillStyle=c;ctx.fillRect(ox+a*u,oy+b*u,w*u,hh*u)};
 const peakY=h<0.33?0:h<0.66?1:2,spread=h<0.5?1:0;
 ctx.fillStyle='rgba(15,30,25,.30)';ctx.fillRect(ox+2*u,oy+14*u,12*u,2*u);
 for(let row=0;row<11-peakY;row++){
  const w=1+Math.floor(row*(0.72+spread*0.1)),yy=peakY+row;
  px(8-w,yy,w,1,shade(base,0.72+row*0.012));
  px(8,yy,w,1,shade(base,1.08-row*0.008));
 }
 px(7,peakY,2,2,shade(base,1.2));
 if(biome!=='desert'&&biome!=='volcanic'){
  px(6,peakY,4,2,'#ffffff');px(5,peakY+2,2,1,'#eef6fb');px(9,peakY+2,2,1,'#dbeaf5');px(7,peakY+3,2,1,'#ffffff');
 }
 if(biome==='volcanic'){px(7,peakY,2,3,'#ff6b1a');px(7,peakY+3,1,4,'#ffb347');px(9,peakY+5,1,3,'#ff6b1a')}
 for(const[sx,sy]of pts(x,y,seed,4,'pk'))px(3+sx%10,8+sy%6,2,1,shade(base,0.6));
}

export function drawObject(ctx,o,P,biome,time,frame=0){
 const u=P/16,ox=o.x*P,oy=o.y*P,v=o.v||0;
 const kind=o.type==='tree'&&biome==='forest'&&v===1?'round':o.type==='tree'&&biome==='plains'&&v===2?'pine':BIOMES[biome].tree;
 const flip=(o.r||0)%2===1;
 const px=(a,b,w,h,c)=>{ctx.fillStyle=c;const X=flip?16-a-w:a;ctx.fillRect(ox+X*u,oy+b*u,w*u,h*u)};
 const sway=frame?Math.round(Math.sin(frame/46+o.x*1.7+o.y)*0.9):0;
 const shadow=(w=11)=>{ctx.fillStyle='rgba(18,38,24,.30)';ctx.fillRect(ox+(8-w/2)*u,oy+14*u,w*u,2*u);ctx.fillStyle='rgba(18,38,24,.18)';ctx.fillRect(ox+(8-w/2-1)*u,oy+15*u,(w+2)*u,1*u)};
 const lit=time==='night'||time==='sunset';

 if(o.type==='lily'){
  const bob=frame?Math.round(Math.sin(frame/30+o.x*2+o.y)*0.6):0;
  px(2,6+bob,12,7,'#2e7d46');px(3,5+bob,10,2,'#3e9455');px(4,7+bob,4,2,'#58b368');
  px(10,9+bob,4,3,'#1f9d55');px(7,4+bob,3,3,'#ff8fab');px(8,3+bob,1,2,'#ffd23f');return}
 if(o.type==='boat'){
  const bob=frame?Math.round(Math.sin(frame/26+o.x+o.y*2)*0.7):0;
  ctx.fillStyle='rgba(10,40,60,.35)';ctx.fillRect(ox+2*u,oy+(13+bob)*u,12*u,2*u);
  px(2,10+bob,12,3,'#8a6242');px(3,13+bob,10,2,'#6e4c32');px(2,10+bob,12,1,'#a97c50');
  px(7,3+bob,1,8,'#5d3d27');px(8,3+bob,5,6,'#f4ecd8');px(8,3+bob,5,1,'#c94f42');px(9,5+bob,3,1,'#d8cfb8');return}
 if(o.type==='tree'){
  shadow(10+v*2);
  if(kind==='pine'||kind==='snowpine'){
   const c1=kind==='snowpine'?'#256b5c':'#1d6638',c2=kind==='snowpine'?'#2f8a72':'#27884a',c3=kind==='snowpine'?'#45ab8d':'#35a85c';
   px(6,12,3,4,'#4a2f1d');px(7,12,1,4,'#8a6242');
   [[2,10,12],[3,7,10],[4,4,8],[6,1,4]].forEach(([tx,ty,tw],i)=>{
    px(tx+sway,ty,tw,3,'#123d24');px(tx+1+sway,ty,tw-2,3,i%2?c2:c1);px(tx+1+sway,ty,tw-2,1,c3);
    px(tx+sway,ty+2,2,1,c1);px(tx+tw-2+sway,ty+2,2,1,c1);px(tx+3+sway,ty+1,2,1,c3);
    if(kind==='snowpine'){px(tx+sway,ty,tw,1,'#ffffff');px(tx+1+sway,ty+1,3,1,'#e6f2f8')}});
   if(v===2)px(7+sway,0,2,1,c3);
  }else if(kind==='palm'){
   px(7,7,2,8,'#8a6242');px(7,7,1,8,'#a97c50');px(6,13,4,2,'#6f4c2e');
   [[0,2,7,3],[9,2,7,3],[2,0,6,3],[8,0,6,3],[0,5,5,2],[11,5,5,2]].forEach(([fx,fy,fw,fh],i)=>{px(fx+sway,fy,fw,fh,'#0d6b38');px(fx+1+sway,fy,fw-2,1,i%2?'#22c46a':'#2ed47e')});
   px(6+sway,4,4,2,'#2ed47e');px(6,6,2,2,'#8a5a2b');px(9,6,2,2,'#75502a');
  }else if(kind==='cactus'){
   shadow(8);const g='#2e9d57',g2='#3fbc6e',gd='#22713f';
   px(7,3,3,12,g);px(7,3,1,12,g2);px(9,3,1,12,gd);
   px(3,6,2,5,g);px(3,6,4,2,g);px(3,6,1,5,g2);
   px(12,5,2,4,g);px(10,7,4,2,g);px(13,5,1,4,gd);
   px(7,2,3,1,'#ff7aa2');px(8,4,1,1,'#ffd23f');
   for(const[sx,sy]of[[8,6],[8,9],[4,8],[12,7]])px(sx,sy,1,1,'#d9f2c0');
  }else if(kind==='dead'){
   shadow(9);const c='#38303a',c2='#4d424e';
   px(7,6,2,9,c);px(7,6,1,9,c2);
   px(4,3,4,2,c);px(3,1,2,3,c);px(9,2,4,2,c);px(12,0,2,3,c);px(5,7,3,1,c);px(9,9,3,1,c);
   px(7,11,2,2,'#ff6b1a');px(8,10,1,1,'#ffd23f');
  }else{
   px(6,11,3,5,'#54371f');px(7,11,1,5,'#96684a');px(4,14,7,1,'#42301f');
   const c1='#1f7a3d',c2='#2f9e50',c3='#5fd47e';
   px(1+sway,3,14,8,'#123d24');px(3+sway,1,10,4,'#123d24');
   px(2+sway,4,12,6,c1);px(4+sway,2,8,3,c2);px(4+sway,2,6,2,c3);px(3+sway,5,4,2,c3);
   px(9+sway,7,4,3,c1);px(6+sway,8,3,2,'#176332');
   if(biome==='plains'||v===1){px(5+sway,6,1,1,'#ff8fab');px(10+sway,4,1,1,'#ffd23f');px(8+sway,8,1,1,'#ff8fab')}
   if(v===2){px(6+sway,7,1,1,'#e25822');px(10+sway,6,1,1,'#e25822')}
  }
 }
 else if(o.type==='bush'){
  shadow(10);const dry=biome==='desert';
  const c1=dry?'#a98a48':'#27884a',c2=dry?'#c4a355':'#3fbc6e';
  px(1,8,14,7,dry?'#7d6330':'#123d24');px(2,9,12,5,c1);px(4,6,8,4,'#123d24');px(5,7,6,3,c2);px(3,10,4,2,c2);px(10,11,3,2,c1);
  if(!dry){px(5,9,1,1,'#ff8fab');px(9,8,1,1,'#ffd23f');px(11,11,1,1,'#ff8fab')}
  else{px(5,7,1,3,c1);px(10,6,1,3,c1)}
 }
 else if(o.type==='rock'){
  shadow(11);const snow=biome==='snow',vol=biome==='volcanic';
  const c1=vol?'#4d424e':'#7d838a',c2=vol?'#655664':'#9aa0a6',c3=vol?'#7d6a78':'#c3c9ce';
  px(1,10,14,6,'#3c4248');px(2,11,12,4,c1);px(3,7,10,5,'#3c4248');px(4,8,8,4,c2);
  px(5,5,6,3,'#3c4248');px(6,6,4,2,c2);px(6,6,3,1,c3);px(4,10,4,1,c3);px(10,12,3,1,shade('#7d838a',0.62));
  if(snow){px(5,6,6,2,'#ffffff');px(4,8,3,1,'#eef6fb')}
  if(vol){px(7,10,1,4,'#ff6b1a');px(8,12,2,1,'#ffb347')}
  if(biome==='forest'&&v===1)px(4,9,3,1,'#35a85c');
 }
 else if(o.type==='flower'){
  const cols=['#ff6b9d','#ffd23f','#c084fc','#ff8c42','#ffffff'];
  const bob=frame?Math.round(Math.sin(frame/30+o.x*2)*0.6):0;
  for(let k=0;k<3;k++){const fx=1+k*5+(v%2),fy=6+(k%2)*2;
   px(fx+2,fy+4,1,5,'#1f7a3d');px(fx,fy+5,3,2,'#2f9e50');
   px(fx,fy+bob,5,5,'rgba(20,40,25,.55)');px(fx+1,fy+bob,3,4,cols[(v+k)%5]);
   px(fx,fy+1+bob,5,2,cols[(v+k)%5]);px(fx+2,fy+2+bob,1,1,'#fff3b0')}
  px(2,13,12,1,'rgba(39,136,74,.5)');
 }
 else if(o.type==='mushroom'){
  shadow(9);px(5,10,5,5,'#f3e5cf');px(2,5,12,6,'#8f2f24');px(3,6,10,4,'#c94f42');px(5,4,6,2,'#e06a55');
  px(6,7,2,1,'#fff');px(10,8,1,1,'#fff');px(11,11,3,3,'#e8dcc4');px(10,9,4,2,'#c94f42');
 }
 else if(o.type==='log'){
  shadow(12);px(2,10,12,4,'#7a5233');px(2,10,12,1,'#96684a');px(2,10,3,4,'#d9b98a');px(3,11,1,2,'#a97c50');
  px(8,9,4,1,'#35a85c');px(10,8,1,2,'#ff6b9d');
 }
 else if(o.type==='tuft'){
  const c=biome==='desert'?'#c4a355':biome==='snow'?'#aec9d8':'#35a85c';
  const s=frame?Math.round(Math.sin(frame/34+o.x+o.y)*0.7):0;
  px(4+s,9,1,5,c);px(7+s,7,1,7,c);px(10+s,9,1,5,c);px(6+s,10,1,4,'#27884a');px(9+s,11,1,3,c);
 }
 else if(o.type==='house'){
  shadow(14);const roofs=['#c94f42','#7c5cbf','#e08a3c','#3c7dc9','#2e9d8f'];
  const roof=roofs[(v+(o.r||0))%5],roofD=shade(roof.startsWith('#')?roof:'#c94f42',0.72);
  // stone foundation + wood-plank walls
  px(2,14,12,2,'#8a8d90');px(3,14,2,1,'#a8adb2');px(9,14,3,1,'#6f7479');
  px(2,9,12,5,'#e8d3ac');px(2,9,12,1,'#f3e5cf');
  for(let k=0;k<4;k++)px(3+k*3,10,1,4,'#c9ab7c');
  px(2,9,1,5,'#a97c50');px(13,9,1,5,'#a97c50');
  // shingled roof, three stepped rows with ridge highlight
  px(0,7,16,2,roof);px(0,8,16,1,roofD);
  px(2,5,12,2,roof);px(2,6,12,1,roofD);
  px(4,3,8,2,roof);px(5,3,6,1,'rgba(255,255,255,.35)');
  for(let k=0;k<5;k++){px(1+k*3,7,1,1,'rgba(0,0,0,.28)');px(3+k*3,5,1,1,'rgba(0,0,0,.28)')}
  // chimney + smoke
  px(11,0,3,4,'#8a8d90');px(11,0,3,1,'#6f7479');px(12,1,1,3,'#a8adb2');
  if(frame){const sy=-((Math.floor(frame/16)+o.x)%3);ctx.fillStyle='rgba(255,255,255,.55)';
   ctx.fillRect(ox+11*u,oy+(sy-1)*u,3*u,2*u)}
  // arched door + step
  px(7,11,3,3,'#5d3d27');px(7,10,3,1,'#6b4630');px(9,12,1,1,'#ffd23f');px(6,14,5,1,'#a97c50');
  // windows with cross frames + flower box
  const win=lit?'#ffd23f':'#9fd8ef';
  px(3,10,3,3,'#5d3d27');px(3,10,3,3,win);px(4,10,1,3,'#5d3d27');px(3,11,3,1,'#5d3d27');
  px(11,10,3,3,win);px(12,10,1,3,'#5d3d27');px(11,11,3,1,'#5d3d27');
  px(3,13,3,1,'#7a5233');px(3,12,1,1,'#ff6b9d');px(5,12,1,1,'#ffd23f');
  if(lit){ctx.fillStyle='rgba(255,210,90,.20)';ctx.fillRect(ox+2*u,oy+9*u,5*u,5*u);ctx.fillRect(ox+10*u,oy+9*u,5*u,5*u)}
  if(biome==='snow'){px(2,5,12,1,'#fff');px(4,3,8,1,'#fff');px(0,7,16,1,'#eef6fb')}
 }
 else if(o.type==='lighthouse'){
  shadow(9);px(6,5,4,11,'#f5f5f5');px(6,8,4,2,'#d64545');px(6,12,4,2,'#d64545');px(9,5,1,11,'rgba(0,0,0,.14)');
  px(5,3,6,2,'#374151');px(7,1,2,2,'#374151');px(7,4,2,1,lit?'#ffe066':'#cfe8f5');
  px(7,14,2,2,'#6b4630');
  if(time==='night'&&frame){ctx.save();ctx.globalAlpha=.16;ctx.fillStyle='#ffe066';const a=frame/90;
   ctx.beginPath();ctx.moveTo(ox+8*u,oy+4*u);
   ctx.lineTo(ox+8*u+Math.cos(a)*110*u,oy+4*u+Math.sin(a)*110*u-16*u);
   ctx.lineTo(ox+8*u+Math.cos(a)*110*u,oy+4*u+Math.sin(a)*110*u+16*u);ctx.fill();ctx.restore()}
 }
 else if(o.type==='sign'){
  shadow(8);px(7,7,2,8,'#6b4630');px(7,7,1,8,'#8a6242');
  px(2,2,12,6,'#a97c50');px(2,2,12,1,'#c49a68');px(2,7,12,1,'#7a5233');
  px(4,4,6,1,'#5d3d27');px(4,6,4,1,'#5d3d27');px(11,3,2,3,'#5d3d27');
  px(5,14,6,1,'#35a85c');
 }
 else if(o.type==='rareflower'){
  const bob=frame?Math.round(Math.sin(frame/26+o.x)*0.7):0;
  const glow=lit?0.30:0.16;ctx.fillStyle=`rgba(190,220,255,${glow})`;
  ctx.fillRect(ox+2*u,oy+(2+bob)*u,12*u,12*u);
  px(7,9,2,6,'#27884a');px(4,12,4,1,'#35a85c');px(9,11,4,1,'#35a85c');
  px(5,3+bob,6,6,'#dbeafe');px(3,5+bob,10,3,'#bfdbfe');px(6,2+bob,4,2,'#eff6ff');
  px(7,5+bob,2,2,'#ffd23f');px(4,4+bob,1,1,'#fff');px(11,7+bob,1,1,'#fff');
 }
 else if(o.type==='landmark'){
  shadow(13);const c1='#7d838a',c2='#9aa0a6',c3='#c3c9ce';
  px(2,8,3,7,c1);px(2,8,3,1,c3);px(11,8,3,7,c1);px(11,8,3,1,c3);
  px(6,5,4,10,c2);px(6,5,4,1,c3);px(7,8,2,3,'#35a85c');
  px(4,13,8,2,'#6f7479');px(7,11,2,2,lit?'#ffd23f':'#9bd65e');
  if(biome==='snow'){px(2,7,3,1,'#fff');px(11,7,3,1,'#fff');px(6,4,4,1,'#fff')}
 }
 else if(o.type==='structure'){
  shadow(13);px(3,10,10,6,'#a98a68');px(3,10,10,1,'#c4a87e');
  px(2,8,12,2,'#c94f42');px(2,8,3,2,'#f3e5cf');px(8,8,3,2,'#f3e5cf');
  px(3,6,1,3,'#6b4630');px(12,6,1,3,'#6b4630');
  px(5,12,2,2,'#ff8c42');px(8,12,2,2,'#ffd23f');px(11,12,1,2,'#7ee2a0');px(7,14,3,2,'#6b4630');
 }
}

// ---- layered rendering for smooth live canvas ---------------------------
// Static base (terrain + autotile + ground detail) is cached by callers and
// only rebuilt when the world changes. Objects/peaks come from a sprite
// atlas; water/foam/lava animation is a cheap continuous-time overlay.
export function renderBase(ctx,world,P,{grid=false}={}){
 const n=world.size;ctx.imageSmoothingEnabled=false;
 const at=(x,y)=>x<0||y<0||x>=n||y>=n?undefined:world.terrain[y*n+x];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const nb={};for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]])nb[dx+','+dy]=at(x+dx,y+dy);
  drawTile(ctx,world.terrain[y*n+x],x,y,P,world.biome,world.seed,0,nb);
 }
 const occupied=new Set(world.objects.map(o=>o.y*n+o.x));
 const houseAt=new Set(world.objects.filter(o=>o.type==='house').map(o=>o.y*n+o.x));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const t=world.terrain[y*n+x];if(occupied.has(y*n+x))continue;
  const r=tileHash(x,y,world.seed+'ground');
  if((t===T.GRASS||t===T.DARKGRASS)&&r>0.90)drawObject(ctx,{type:'tuft',x,y,v:0},P,world.biome,world.time,0);
  else if(t===T.FOREST&&r>0.93)drawObject(ctx,{type:'mushroom',x,y,v:0},P,world.biome,world.time,0);
  // picket fences flanking village houses
  if((t===T.GRASS||t===T.DARKGRASS)&&(houseAt.has(y*n+x-1)||houseAt.has(y*n+x+1))&&r>0.35){
   const u=P/16,ox=x*P,oy=y*P;
   ctx.fillStyle='#8a6242';
   for(let k=0;k<4;k++)ctx.fillRect(ox+(1+k*4)*u,oy+9*u,2*u,6*u);
   ctx.fillStyle='#a97c50';ctx.fillRect(ox,oy+10*u,16*u,1.6*u);ctx.fillRect(ox,oy+13*u,16*u,1.6*u);
   ctx.fillStyle='#c49a68';for(let k=0;k<4;k++)ctx.fillRect(ox+(1+k*4)*u,oy+8*u,2*u,1.4*u);
  }
 }
 if(grid){ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=1;ctx.beginPath();
  for(let i=0;i<=n;i++){ctx.moveTo(i*P+.5,0);ctx.lineTo(i*P+.5,n*P);ctx.moveTo(0,i*P+.5);ctx.lineTo(n*P,i*P+.5)}ctx.stroke()}
}
export function sortedItems(world){
 const n=world.size,items=[];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(world.terrain[y*n+x]===T.MOUNTAIN)items.push({peak:true,x,y});
 for(const o of world.objects)items.push(o);
 items.sort((a,b)=>(a.y-b.y)||((a.peak?0:1)-(b.peak?0:1)));
 return items;
}
// Precomputed animated tiles: water sparkles, shoreline foam, lava glow.
export function animatedTiles(world){
 const n=world.size,out=[];
 const at=(x,y)=>x<0||y<0||x>=n||y>=n?undefined:world.terrain[y*n+x];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const t=world.terrain[y*n+x];
  if(isWater(t)){
   const shore=[[0,-1],[0,1],[-1,0],[1,0]].some(([dx,dy])=>{const o=at(x+dx,y+dy);return o!==undefined&&isLand(o)});
   out.push({x,y,kind:shore?'shore':'water',deep:t===T.DEEP,h:tileHash(x,y,world.seed+'anim')});
  }else if(t===T.LAVA)out.push({x,y,kind:'lava',h:tileHash(x,y,world.seed+'anim')});
 }
 return out;
}
// Continuous-time overlay. ctx is in tile units (1 unit = 1 tile).
export function drawAnimatedOverlay(ctx,tiles,time,view,density=1){
 const x0=view?view.x0:-1e9,x1=view?view.x1:1e9,y0=view?view.y0:-1e9,y1=view?view.y1:1e9;
 for(const t of tiles){
  if(t.x<x0||t.x>x1||t.y<y0||t.y>y1)continue;
  const u=1/16,ox=t.x,oy=t.y;
  if(t.kind==='lava'){
   const pulse=0.5+0.5*Math.sin(time*2.2+t.h*9);
   ctx.fillStyle=`rgba(255,${140+Math.floor(pulse*80)},40,${0.16+pulse*0.20})`;
   ctx.fillRect(ox+2*u,oy+3*u,12*u,10*u);
   ctx.fillStyle='rgba(255,240,170,.75)';
   ctx.fillRect(ox+(4+t.h*6)*u,oy+(5+((time*3+t.h*8)%6))*u,3*u,1.4*u);
   continue;
  }
  if(t.kind==='water'&&t.h>density)continue;
  // drifting wave dashes: phase moves continuously, wraps inside the tile
  for(let k=0;k<(density<0.6?1:2);k++){
   const ph=(time*0.55+t.h*3+k*0.5)%1;
   const yy=oy+(2+((t.h*11+k*6+ph*5)%11))*u;
   const xx=ox+(1+((t.h*7+k*5+ph*4)%7))*u;
   const a=0.28+0.42*Math.sin(ph*Math.PI);
   ctx.fillStyle=t.deep?`rgba(175,225,255,${a})`:`rgba(255,255,255,${a})`;
   ctx.fillRect(xx,yy,(k?5:7)*u,1.3*u);
  }
  if(t.kind==='shore'){
   const a=0.35+0.35*Math.sin(time*2.6+t.h*12);
   ctx.fillStyle=`rgba(255,255,255,${a})`;
   const off=(Math.sin(time*2.6+t.h*12)*0.5+0.5)*2;
   ctx.fillRect(ox+off*u,oy+1*u,6*u,1.4*u);
   ctx.fillRect(ox+(8-off)*u,oy+13*u,6*u,1.4*u);
  }
 }
}
// Sprite atlas: each object variant rendered once at 48px, blitted per frame.
const atlas=new Map();
export function objectSprite(o,biome,time,px=48){
 const key=[o.type,o.v||0,o.r||0,biome,time==='night'||time==='sunset'?'lit':'day',px].join('|');
 let c=atlas.get(key);
 if(!c){c=document.createElement('canvas');c.width=c.height=px;
  const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  drawObject(x,{...o,x:0,y:0},px,biome,time,0);
  if(atlas.size>240)atlas.clear();
  atlas.set(key,c)}
 return c;
}
const peakAtlas=new Map();
export function peakSprite(x,y,biome,seed,px=48){
 const hv=tileHash(x,y,seed+'peak'),variant=hv<0.33?0:hv<0.66?1:2;
 const key=biome+'|'+variant+'|'+px;
 let c=peakAtlas.get(key);
 if(!c){c=document.createElement('canvas');c.width=c.height=px;
  const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
  drawPeak(ctx,0,0,px,biome,seed,[0.15,0.5,0.85][variant]);peakAtlas.set(key,c)}
 return c;
}

export function renderWorld(ctx,world,P,{grid=false,frame=0,caption=false,animate=true}={}){
 const n=world.size;ctx.imageSmoothingEnabled=false;
 const fr=animate?frame:0;
 const at=(x,y)=>x<0||y<0||x>=n||y>=n?undefined:world.terrain[y*n+x];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const nb={};for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]])nb[dx+','+dy]=at(x+dx,y+dy);
  drawTile(ctx,world.terrain[y*n+x],x,y,P,world.biome,world.seed,fr,nb);
 }
 const occupied=new Set(world.objects.map(o=>o.y*n+o.x));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const t=world.terrain[y*n+x];if(occupied.has(y*n+x))continue;
  const r=tileHash(x,y,world.seed+'ground');
  if((t===T.GRASS||t===T.DARKGRASS)&&r>0.90)drawObject(ctx,{type:'tuft',x,y,v:0},P,world.biome,world.time,fr);
  else if(t===T.FOREST&&r>0.93)drawObject(ctx,{type:'mushroom',x,y,v:0},P,world.biome,world.time,fr);
 }
 for(const it of sortedItems(world)){
  if(it.peak)drawPeak(ctx,it.x,it.y,P,world.biome,world.seed);
  else drawObject(ctx,it,P,world.biome,world.time,fr);
 }
 if(grid){ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=1;ctx.beginPath();
  for(let i=0;i<=n;i++){ctx.moveTo(i*P+.5,0);ctx.lineTo(i*P+.5,n*P);ctx.moveTo(0,i*P+.5);ctx.lineTo(n*P,i*P+.5)}ctx.stroke()}
 if(caption){const h=P*2.2;ctx.fillStyle='#141a22';ctx.fillRect(0,n*P,n*P,h);ctx.fillStyle='#E8E8E8';
  ctx.font=`${Math.max(14,P*0.9)}px 'Pixelify Sans',sans-serif`;
  ctx.fillText(`${world.name}  ·  Seed #${world.seed}  ·  Seedisle`,P*0.6,n*P+h*0.62)}
}
export function thumbnail(world,px=192){const c=document.createElement('canvas');c.width=c.height=px;
 const ctx=c.getContext('2d');renderWorld(ctx,{...world,time:'afternoon'},px/world.size,{animate:false});return c.toDataURL('image/png')}
