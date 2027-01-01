import {useEffect,useRef,useCallback} from 'react';
import {useStore} from '../store/worldStore.js';
import {renderWorld,drawTile,drawObject} from '../engine/renderer.js';
import {T} from '../engine/biomes.js';

export const TIME_TINT={morning:'rgba(255,214,150,.10)',afternoon:'rgba(0,0,0,0)',sunset:'rgba(255,120,60,.22)',night:'rgba(10,16,60,.42)'};

export default function WorldCanvas(){
 const ref=useRef(null),wrapRef=useRef(null);
 const view=useRef({scale:1,ox:0,oy:0,fit:1});
 const pointers=useRef(new Map());const drag=useRef(null);const painting=useRef(false);
 const world=useStore(s=>s.world),tool=useStore(s=>s.tool),grid=useStore(s=>s.grid);
 const stateRef=useRef({});stateRef.current={world,tool,grid};

 const fit=useCallback(()=>{const c=ref.current,w=wrapRef.current;if(!c||!w)return;const r=w.getBoundingClientRect();const dpr=Math.min(2,devicePixelRatio||1);c.width=r.width*dpr;c.height=r.height*dpr;c.style.width=r.width+'px';c.style.height=r.height+'px';
  const n=stateRef.current.world.size;const fitScale=Math.min(r.width,r.height)/n;view.current.fit=fitScale;if(!view.current.init){const z=fitScale*(r.width>r.height?1.18:1);view.current.scale=z;view.current.ox=(r.width-n*z)/2;view.current.oy=(r.height-n*z)/2;view.current.init=true}},[]);

 useEffect(()=>{fit();const ro=new ResizeObserver(fit);ro.observe(wrapRef.current);return()=>ro.disconnect()},[fit]);
 useEffect(()=>{view.current.init=false;fit()},[world.size,fit]);

 useEffect(()=>{ // render loop
  let raf,frame=0;const c=ref.current,ctx=c.getContext('2d');
  const particles=Array.from({length:140},(_,i)=>({x:Math.random(),y:Math.random(),s:0.5+Math.random()}));
  const draw=()=>{frame++;const {world:w,grid:g}=stateRef.current;const dpr=Math.min(2,devicePixelRatio||1);
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;
   ctx.fillStyle=w.biome==='volcanic'?'#2a1a20':w.biome==='desert'?'#0e4a63':'#0d3a5c';ctx.fillRect(0,0,c.width/dpr,c.height/dpr);
   ctx.fillStyle='rgba(255,255,255,.10)';for(let i=0;i<260;i++){const px=((i*137)%Math.max(1,c.width/dpr)),py=((i*89)%Math.max(1,c.height/dpr));ctx.fillRect(px,py,5,2)}
   const v=view.current;ctx.translate(v.ox,v.oy);ctx.scale(v.scale,v.scale);
   // render world at 16px/tile into cached offscreen, redrawn when world/frame-bucket changes
   const animate=useStore.getState().animate;const bucket=animate?Math.floor(frame/14):0;
   if(!draw.cache||draw.cache.w!==w||draw.cache.bucket!==bucket||draw.cache.grid!==g||draw.cache.animate!==animate){
    const off=document.createElement('canvas');off.width=off.height=w.size*16;const octx=off.getContext('2d');
    renderWorld(octx,w,16,{grid:g,frame:animate?frame:30,animate});draw.cache={w,bucket,grid:g,off,animate};
   }
   ctx.drawImage(draw.cache.off,0,0,w.size,w.size);
   const sel=useStore.getState().selected;
   if(sel){ctx.strokeStyle='#8BCF8A';ctx.lineWidth=2/v.scale;ctx.strokeRect(sel.x,sel.y,1,1)}
   ctx.setTransform(dpr,0,0,dpr,0,0);
   ctx.fillStyle=TIME_TINT[w.time]||'transparent';ctx.fillRect(0,0,c.width/dpr,c.height/dpr);
   if(w.weather==='cloudy'){ctx.fillStyle='rgba(120,130,145,.20)';ctx.fillRect(0,0,c.width/dpr,c.height/dpr)}
   if(w.weather==='rain'||w.weather==='snow'){const W=c.width/dpr,H=c.height/dpr;
    for(const p of particles){p.y+=w.weather==='rain'?0.02*p.s:0.004*p.s;p.x+=w.weather==='rain'?0.004:Math.sin(frame/30+p.s*9)*0.0006;if(p.y>1){p.y=0;p.x=Math.random()}if(p.x>1)p.x=0;
     if(w.weather==='rain'){ctx.strokeStyle='rgba(170,210,255,.65)';ctx.beginPath();ctx.moveTo(p.x*W,p.y*H);ctx.lineTo(p.x*W-3,p.y*H+11);ctx.stroke()}
     else{ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(p.x*W,p.y*H,3,3)}}}
   raf=requestAnimationFrame(draw)};
  raf=requestAnimationFrame(draw);return()=>cancelAnimationFrame(raf);
 },[]);

 const toTile=e=>{const r=ref.current.getBoundingClientRect();const v=view.current;const x=Math.floor((e.clientX-r.left-v.ox)/v.scale),y=Math.floor((e.clientY-r.top-v.oy)/v.scale);return{x,y}};
 const applyTool=(x,y,first)=>{
  const s=useStore.getState(),w=s.world,n=w.size;if(x<0||y<0||x>=n||y>=n)return;
  if(s.tool==='select'){const o=w.objects.find(o=>o.x===x&&o.y===y);s.select(o?{...o}:{x,y,terrain:w.terrain[y*n+x]});return}
  if(first)s.pushHistory();
  const terrain=[...w.terrain];let objects=w.objects.map(o=>({...o}));
  const r=(s.tool==='brush'||s.tool==='eraser'||s.tool==='water')?(s.brushSize||1)-1:0;
  for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=n||yy>=n)continue;
   const removeAt=()=>{objects=objects.filter(o=>!(o.x===xx&&o.y===yy))};
   if(s.tool==='brush'){terrain[yy*n+xx]=s.brushTerrain}
   else if(s.tool==='eraser'){if(objects.some(o=>o.x===xx&&o.y===yy))removeAt();else terrain[yy*n+xx]=T.GRASS}
   else if(s.tool==='water'){terrain[yy*n+xx]=T.WATER;removeAt()}
   else{const type={tree:'tree',rock:'rock',flower:'flower',structure:'house'}[s.tool];if(type){removeAt();objects.push({id:type+'-'+xx+'-'+yy+'-'+Date.now(),type,x:xx,y:yy,v:Math.floor(Math.random()*3),r:s.rotation||0})}}}
  s.applyEdit(terrain,objects);
 };
 const onPointerDown=e=>{ref.current.setPointerCapture(e.pointerId);pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.current.size===2){const p=[...pointers.current.values()];drag.current={pinch:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),scale:view.current.scale};return}
  const s=useStore.getState();
  if(s.tool==='select'||e.button===1||e.shiftKey){drag.current={x:e.clientX,y:e.clientY,ox:view.current.ox,oy:view.current.oy,moved:false};const t=toTile(e);if(s.tool==='select')applyTool(t.x,t.y,true)}
  else{painting.current=true;const t=toTile(e);applyTool(t.x,t.y,true)}
 };
 const onPointerMove=e=>{const t=toTile(e);dispatchEvent(new CustomEvent('seedisle-cursor',{detail:{...t,zoom:Math.round(view.current.scale/view.current.fit*100)}}));if(!pointers.current.has(e.pointerId))return;pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.current.size===2&&drag.current?.pinch){const p=[...pointers.current.values()];const d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);zoomAt((p[0].x+p[1].x)/2,(p[0].y+p[1].y)/2,drag.current.scale*(d/drag.current.pinch));return}
  if(drag.current&&!drag.current.pinch){view.current.ox=drag.current.ox+(e.clientX-drag.current.x);view.current.oy=drag.current.oy+(e.clientY-drag.current.y);drag.current.moved=true}
  else if(painting.current){const t=toTile(e);applyTool(t.x,t.y,false)}
 };
 const endPointer=e=>{pointers.current.delete(e.pointerId);if(pointers.current.size<2)drag.current=null;painting.current=false};
 const zoomAt=(cx,cy,newScale)=>{const r=ref.current.getBoundingClientRect();const v=view.current;const clamped=Math.max(v.fit*0.5,Math.min(v.fit*14,newScale));const wx=(cx-r.left-v.ox)/v.scale,wy=(cy-r.top-v.oy)/v.scale;v.scale=clamped;v.ox=cx-r.left-wx*clamped;v.oy=cy-r.top-wy*clamped};
 const zoomBy=f=>{const r=ref.current.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,view.current.scale*f)};
 useEffect(()=>{const h=e=>{if(e.detail==='in')zoomBy(1.3);if(e.detail==='out')zoomBy(1/1.3);if(e.detail==='fit'){view.current.init=false;fit()}};addEventListener('seedisle-zoom',h);return()=>removeEventListener('seedisle-zoom',h)},[fit]);
 const onWheel=e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,view.current.scale*(e.deltaY<0?1.12:1/1.12))};

 return <div ref={wrapRef} className="absolute inset-0 overflow-hidden">
  <canvas ref={ref} data-testid="world-canvas" className="touch-none cursor-crosshair" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endPointer} onPointerCancel={endPointer} onWheel={onWheel}/>
 </div>;
}
export const zoomEvent=d=>dispatchEvent(new CustomEvent('seedisle-zoom',{detail:d}));
