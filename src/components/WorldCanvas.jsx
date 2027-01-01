import {useEffect,useRef,useCallback} from 'react';
import {useStore} from '../store/worldStore.js';
import {renderWorld,drawTile,drawObject,drawPeak} from '../engine/renderer.js';
import {canStand,drawCharacter,nearestInteractable,discoveryAt,INTERACTABLES} from '../explore/explore.js';
import {T,TERRAIN_NAMES} from '../engine/biomes.js';
import {canPlace,pruneIncompatible} from '../engine/placement.js';
import {spawnNPCs,updateNPCs,NPC_LOOKS} from '../explore/npcs.js';
import {rngFrom} from '../utils/random.js';

export const TIME_TINT={morning:'rgba(255,214,150,.10)',afternoon:'rgba(0,0,0,0)',sunset:'rgba(255,120,60,.22)',night:'rgba(10,16,60,.42)'};

export default function WorldCanvas(){
 const ref=useRef(null),wrapRef=useRef(null);
 const view=useRef({scale:1,ox:0,oy:0,fit:1});
 const pointers=useRef(new Map());const drag=useRef(null);const painting=useRef(false);
 const keys=useRef(new Set());const joy=useRef({x:0,y:0});const target=useRef(null);
 const playerRef=useRef(null);const lastStep=useRef(0);const npcsRef=useRef({key:'',list:[]});const toastAt=useRef(0);
 const world=useStore(s=>s.world),tool=useStore(s=>s.tool),grid=useStore(s=>s.grid);
 const stateRef=useRef({});stateRef.current={world,tool,grid};

 const fit=useCallback(()=>{const c=ref.current,w=wrapRef.current;if(!c||!w)return;const r=w.getBoundingClientRect();const dpr=Math.min(2,devicePixelRatio||1);c.width=r.width*dpr;c.height=r.height*dpr;c.style.width=r.width+'px';c.style.height=r.height+'px';
  const n=stateRef.current.world.size;const fitScale=Math.min(r.width,r.height)/n;view.current.fit=fitScale;if(!view.current.init){const z=fitScale*(r.width>r.height?1.18:1);view.current.scale=z;view.current.ox=(r.width-n*z)/2;view.current.oy=(r.height-n*z)/2;view.current.init=true}},[]);

 useEffect(()=>{fit();const ro=new ResizeObserver(fit);ro.observe(wrapRef.current);return()=>ro.disconnect()},[fit]);
 useEffect(()=>{view.current.init=false;fit()},[world.size,fit]);

 useEffect(()=>{ // render loop
  let raf,frame=0;const c=ref.current,ctx=c.getContext('2d');
  const particles=Array.from({length:140},(_,i)=>({x:Math.random(),y:Math.random(),s:0.5+Math.random()}));
  const leaves=Array.from({length:36},(_,i)=>({x:Math.random(),y:Math.random(),s:0.4+Math.random(),ph:Math.random()*9}));
  let lastT=performance.now();
  const draw=(now)=>{frame++;const dt=Math.min(0.05,(now-lastT)/1000||0.016);lastT=now;
   const {world:w,grid:g}=stateRef.current;const st=useStore.getState();
   // ---- explore movement (keys / joystick / tap target), collision, camera
   if(st.mode==='explore'){
    if(!playerRef.current)playerRef.current={...(st.player||{x:w.size/2,y:w.size/2,dir:'down'}),moving:false};
    const pl=playerRef.current;let dx=joy.current.x,dy=joy.current.y;
    if(keys.current.has('a')||keys.current.has('arrowleft'))dx-=1;
    if(keys.current.has('d')||keys.current.has('arrowright'))dx+=1;
    if(keys.current.has('w')||keys.current.has('arrowup'))dy-=1;
    if(keys.current.has('s')||keys.current.has('arrowdown'))dy+=1;
    if(!dx&&!dy&&target.current){const tx=target.current.x-pl.x,ty=target.current.y-pl.y;
     if(Math.hypot(tx,ty)<0.18)target.current=null;else{dx=tx;dy=ty}}
    const len=Math.hypot(dx,dy);pl.moving=len>0.12;
    if(pl.moving){dx/=len;dy/=len;const sp=4.6*dt;
     if(Math.abs(dx)>Math.abs(dy))pl.dir=dx>0?'right':'left';else pl.dir=dy>0?'down':'up';
     if(canStand(w,pl.x+dx*sp,pl.y))pl.x+=dx*sp;else target.current=null;
     if(canStand(w,pl.x,pl.y+dy*sp))pl.y+=dy*sp;else target.current=null;
     if(frame-lastStep.current>22){lastStep.current=frame;dispatchEvent(new CustomEvent('seedisle-sfx',{detail:'step'}))}
     if(frame%6===0)st.setPlayer({x:pl.x,y:pl.y,dir:pl.dir});
    }
    // camera follows, clamped so world covers viewport where possible
    const v0=view.current,r0=wrapRef.current.getBoundingClientRect();
    const wantX=r0.width/2-pl.x*v0.scale,wantY=r0.height/2-pl.y*v0.scale;
    v0.ox+=(wantX-v0.ox)*Math.min(1,dt*7);v0.oy+=(wantY-v0.oy)*Math.min(1,dt*7);
    if(frame%10===0){
     const disc=discoveryAt(w,pl.x,pl.y);if(disc)st.markDiscovery(disc.id);
     const near=nearestInteractable(w,pl.x,pl.y);
     st.setNearby(near?{type:near.type,x:near.x,y:near.y,...INTERACTABLES[near.type]}:null);
    }
   } else playerRef.current=null;
   // ---- ambient NPC villagers (A* wander, walkable tiles only)
   const npcKey=w.seed+'/'+w.size+'/'+w.biome;
   if(npcsRef.current.key!==npcKey)npcsRef.current={key:npcKey,list:spawnNPCs(w,rngFrom(w.seed+'npcs'))};
   if(st.prefs.npcs&&!document.hidden)updateNPCs(w,npcsRef.current.list,dt,Math.random,playerRef.current);
   const dpr=Math.min(2,devicePixelRatio||1);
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
   if(st.prefs.npcs)for(const npc of [...npcsRef.current.list].sort((a,b)=>a.y-b.y))
    drawCharacter(ctx,npc.x,npc.y,1,npc.dir,npc.frame*6,npc.moving,NPC_LOOKS[npc.look]);
   const sel=useStore.getState().selected;
   if(sel){ctx.strokeStyle='#8BCF8A';ctx.lineWidth=2/v.scale;ctx.strokeRect(sel.x,sel.y,1,1)}
   if(st.mode==='explore'&&playerRef.current){const pl=playerRef.current;
    drawCharacter(ctx,pl.x,pl.y,1,pl.dir,frame,pl.moving);
    // y-sort: objects/peaks south of player draw over the character
    for(let yy=Math.floor(pl.y);yy<w.size;yy++)for(let xx=0;xx<w.size;xx++)
     if(w.terrain[yy*w.size+xx]===7)drawPeak(ctx,xx,yy,1,w.biome,w.seed);
    for(const o of w.objects)if(o.y>=Math.floor(pl.y))drawObject(ctx,o,1,w.biome,w.time,animate?frame:0);
   }
   ctx.setTransform(dpr,0,0,dpr,0,0);
   // falling leaves in green biomes
   if(animate&&((['forest','plains','tropical'].includes(w.biome)&&w.weather!=='rain'&&w.weather!=='snow')||w.weather==='wind')){
    const W=c.width/dpr,H=c.height/dpr;ctx.fillStyle='rgba(155,214,94,.75)';
    for(const lf of leaves){lf.y+=0.0016*lf.s;lf.x+=Math.sin(frame/40+lf.ph)*0.0007+(w.weather==='wind'?0.004:0.0004);
     if(lf.y>1){lf.y=-0.02;lf.x=Math.random()}if(lf.x>1)lf.x=0;
     ctx.fillRect(lf.x*W,lf.y*H,4,3)}}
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
  const type={tree:'tree',rock:'rock',flower:'flower',structure:'house',lily:'lily',bush:'bush'}[s.tool];
  if(type){ // smart placement: terrain + biome + occupancy validation
   const check=canPlace(w,type,x,y);
   if(!check.ok){const now=Date.now();
    if(now-toastAt.current>1400||toastAt.reason!==check.reason){toastAt.current=now;toastAt.reason=check.reason;s.toastMsg(check.reason)}
    dispatchEvent(new CustomEvent('seedisle-sfx',{detail:'interact'}));return}
   s.pushHistory();
   s.applyEdit([...w.terrain],[...w.objects.map(o=>({...o})),
    {id:type+'-'+x+'-'+y+'-'+Date.now(),type,x,y,v:Math.floor(Math.random()*3),r:s.rotation||0}]);
   dispatchEvent(new CustomEvent('seedisle-sfx',{detail:'place'}));return}
  if(first)s.pushHistory();
  const terrain=[...w.terrain];let objects=w.objects.map(o=>({...o}));
  const r=(s.tool==='brush'||s.tool==='eraser'||s.tool==='water')?(s.brushSize||1)-1:0;
  for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(s.brushShape==='circle'&&dx*dx+dy*dy>r*r+0.5)continue;const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=n||yy>=n)continue;
   const removeAt=()=>{objects=objects.filter(o=>!(o.x===xx&&o.y===yy))};
   if(s.tool==='brush'){terrain[yy*n+xx]=s.brushTerrain}
   else if(s.tool==='eraser'){if(objects.some(o=>o.x===xx&&o.y===yy))removeAt();else terrain[yy*n+xx]=T.GRASS}
   else if(s.tool==='water'){terrain[yy*n+xx]=T.WATER}}
  // terrain changed under objects: remove anything now incompatible
  const pruned=pruneIncompatible(w,terrain,objects);
  if(pruned.removed.length&&first)s.toastMsg(`Removed ${pruned.removed.length} object${pruned.removed.length>1?'s':''} that can't live on the new terrain`);
  s.applyEdit(terrain,pruned.objects);
 };
 const onPointerDown=e=>{ref.current.setPointerCapture(e.pointerId);pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.current.size===2){const p=[...pointers.current.values()];drag.current={pinch:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),scale:view.current.scale};return}
  const s=useStore.getState();
  if(s.mode==='explore'){const t=toTile(e);target.current={x:t.x+0.5,y:t.y+0.5};return}
  if(s.tool==='select'||e.button===1||e.shiftKey){drag.current={x:e.clientX,y:e.clientY,ox:view.current.ox,oy:view.current.oy,moved:false};const t=toTile(e);if(s.tool==='select')applyTool(t.x,t.y,true)}
  else{painting.current=true;const t=toTile(e);applyTool(t.x,t.y,true)}
 };
 const onPointerMove=e=>{const t=toTile(e);const cw=stateRef.current.world;dispatchEvent(new CustomEvent('seedisle-cursor',{detail:{...t,zoom:Math.round(view.current.scale/view.current.fit*100),terrain:(t.x>=0&&t.y>=0&&t.x<cw.size&&t.y<cw.size)?TERRAIN_NAMES[cw.terrain[t.y*cw.size+t.x]]:null}}));if(!pointers.current.has(e.pointerId))return;pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.current.size===2&&drag.current?.pinch){const p=[...pointers.current.values()];const d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);zoomAt((p[0].x+p[1].x)/2,(p[0].y+p[1].y)/2,drag.current.scale*(d/drag.current.pinch));return}
  if(drag.current&&!drag.current.pinch){view.current.ox=drag.current.ox+(e.clientX-drag.current.x);view.current.oy=drag.current.oy+(e.clientY-drag.current.y);drag.current.moved=true}
  else if(painting.current){const t=toTile(e);applyTool(t.x,t.y,false)}
 };
 const endPointer=e=>{pointers.current.delete(e.pointerId);if(pointers.current.size<2)drag.current=null;painting.current=false};
 const zoomAt=(cx,cy,newScale)=>{const r=ref.current.getBoundingClientRect();const v=view.current;const clamped=Math.max(v.fit*0.5,Math.min(v.fit*14,newScale));const wx=(cx-r.left-v.ox)/v.scale,wy=(cy-r.top-v.oy)/v.scale;v.scale=clamped;v.ox=cx-r.left-wx*clamped;v.oy=cy-r.top-wy*clamped};
 const zoomBy=f=>{const r=ref.current.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,view.current.scale*f)};
 useEffect(()=>{const h=e=>{if(e.detail==='in')zoomBy(1.3);if(e.detail==='out')zoomBy(1/1.3);if(e.detail==='fit'||e.detail==='reset'){view.current.init=false;fit()}if(e.detail==='center'){const r=ref.current.getBoundingClientRect(),n2=stateRef.current.world.size,v2=view.current;v2.ox=(r.width-n2*v2.scale)/2;v2.oy=(r.height-n2*v2.scale)/2}};addEventListener('seedisle-zoom',h);return()=>removeEventListener('seedisle-zoom',h)},[fit]);
 useEffect(()=>{const down=e=>{if(useStore.getState().mode!=='explore')return;
   const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'].includes(k)){keys.current.add(k);target.current=null;e.preventDefault()}};
  const up=e=>keys.current.delete(e.key.toLowerCase());
  const joyH=e=>{joy.current=e.detail;if(e.detail.x||e.detail.y)target.current=null};
  const intH=()=>{const st2=useStore.getState();if(st2.nearby){st2.toastMsg(st2.nearby.title+' — '+st2.nearby.desc);
   dispatchEvent(new CustomEvent('seedisle-sfx',{detail:'interact'}))}};
  addEventListener('keydown',down);addEventListener('keyup',up);
  addEventListener('seedisle-joy',joyH);addEventListener('seedisle-interact',intH);
  return()=>{removeEventListener('keydown',down);removeEventListener('keyup',up);
   removeEventListener('seedisle-joy',joyH);removeEventListener('seedisle-interact',intH)}},[]);
 const mode=useStore(s=>s.mode);
 useEffect(()=>{if(mode==='explore'){const v=view.current;v.scale=Math.max(v.scale,v.fit*3.4)}
  else{view.current.init=false;fit()}},[mode,fit]);
 const onWheel=e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,view.current.scale*(e.deltaY<0?1.12:1/1.12))};

 if(typeof window!=='undefined')window.__seedisle={store:useStore,getPlayer:()=>playerRef.current,getNPCs:()=>npcsRef.current.list,view:view.current};
 return <div ref={wrapRef} className="absolute inset-0 overflow-hidden">
  <canvas ref={ref} data-testid="world-canvas" className="touch-none cursor-crosshair" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endPointer} onPointerCancel={endPointer} onWheel={onWheel}/>
 </div>;
}
export const zoomEvent=d=>dispatchEvent(new CustomEvent('seedisle-zoom',{detail:d}));
