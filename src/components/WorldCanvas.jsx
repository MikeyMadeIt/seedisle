import {useEffect,useRef,useCallback} from 'react';
import {useStore} from '../store/worldStore.js';
import {renderBase,sortedItems,animatedTiles,drawAnimatedOverlay,objectSprite,peakSprite} from '../engine/renderer.js';
import {canStand,drawCharacter,nearestInteractable,discoveryAt,INTERACTABLES} from '../explore/explore.js';
import {T,TERRAIN_NAMES} from '../engine/biomes.js';
import {canPlace,pruneIncompatible} from '../engine/placement.js';
import {spawnNPCs,updateNPCs,NPC_LOOKS} from '../explore/npcs.js';
import {rngFrom} from '../utils/random.js';

export const TIME_TINT={morning:'rgba(255,214,150,.10)',afternoon:'rgba(0,0,0,0)',sunset:'rgba(255,120,60,.22)',night:'rgba(10,16,60,.42)'};
const SWAY=new Set(['tree','bush','flower','tuft','lily','boat','rareflower']);

export default function WorldCanvas(){
 const ref=useRef(null),wrapRef=useRef(null);
 const view=useRef({scale:1,ox:0,oy:0,fit:1,targetScale:0});
 const pointers=useRef(new Map());const drag=useRef(null);const painting=useRef(false);
 const keys=useRef(new Set());const joy=useRef({x:0,y:0});const target=useRef(null);
 const playerRef=useRef(null);const playerWorld=useRef(null);const lastStep=useRef(0);const npcsRef=useRef({key:'',list:[]});const toastAt=useRef(0);
 const world=useStore(s=>s.world),tool=useStore(s=>s.tool),grid=useStore(s=>s.grid);
 const stateRef=useRef({});stateRef.current={world,tool,grid};

 const fit=useCallback(()=>{const c=ref.current,w=wrapRef.current;if(!c||!w)return;const r=w.getBoundingClientRect();const dpr=Math.min(2,devicePixelRatio||1);c.width=Math.round(r.width*dpr);c.height=Math.round(r.height*dpr);c.style.width=r.width+'px';c.style.height=r.height+'px';
  const n=stateRef.current.world.size;const fitScale=Math.min(r.width,r.height)/n;const v=view.current;
  if(!v.init){const z=r.width>r.height?fitScale*1.18:(r.width/n)*1.32;v.scale=z;v.targetScale=z;v.ox=(r.width-n*z)/2;v.oy=(r.height-n*z)/2;v.init=true}
  else if(v.fit&&Math.abs(fitScale-v.fit)>0.01){ // resize/rotate: keep same world point centred, scale proportionally
   const cx=(v.lastW/2-v.ox)/v.scale,cy=(v.lastH/2-v.oy)/v.scale;
   v.scale*=fitScale/v.fit;v.targetScale=v.scale;
   v.ox=r.width/2-cx*v.scale;v.oy=r.height/2-cy*v.scale}
  v.fit=fitScale;v.lastW=r.width;v.lastH=r.height},[]);

 useEffect(()=>{fit();const ro=new ResizeObserver(fit);ro.observe(wrapRef.current);return()=>ro.disconnect()},[fit]);
 useEffect(()=>{view.current.init=false;fit()},[world.size,fit]);

 useEffect(()=>{ // smooth render loop: cached static base + atlas sprites + continuous-time overlay
  let raf;const c=ref.current,ctx=c.getContext('2d');
  const particles=Array.from({length:140},(_,i)=>({x:Math.random(),y:Math.random(),s:0.5+Math.random()}));
  const leaves=Array.from({length:36},(_,i)=>({x:Math.random(),y:Math.random(),s:0.4+Math.random(),ph:Math.random()*9}));
  const base=document.createElement('canvas'); // reused, never recreated per frame
  let cache={world:null,grid:null,items:[],anim:[],ver:0};
  let lastT=performance.now(),elapsed=0,frame=0,nearTimer=0,playerTimer=0;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scaledBase=document.createElement('canvas');let scaledKey='';
  const draw=(now)=>{raf=requestAnimationFrame(draw);frame++;
   const dt=Math.min(0.05,Math.max(0.001,(now-lastT)/1000));lastT=now;elapsed+=dt;
   const {world:w,grid:g}=stateRef.current;const st=useStore.getState();
   const animate=st.animate&&!reducedMotion;
   const time=animate?elapsed:0;
   // ---- explore movement (keys / joystick / tap target), collision, camera
   if(st.mode==='explore'){
    const pwKey=w.seed+'/'+w.size+'/'+(w.savedId||'');
    if(playerWorld.current!==pwKey){playerWorld.current=pwKey;playerRef.current=null;target.current=null}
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
     if(elapsed-lastStep.current>0.34){lastStep.current=elapsed;dispatchEvent(new CustomEvent('seedisle-sfx',{detail:'step'}))}
     playerTimer+=dt;
     if(playerTimer>0.3){playerTimer=0;st.setPlayer({x:pl.x,y:pl.y,dir:pl.dir})}
    }
    // camera follows with frame-rate independent smoothing
    const v0=view.current,r0=wrapRef.current.getBoundingClientRect();
    const wantX=r0.width/2-pl.x*v0.scale,wantY=r0.height/2-pl.y*v0.scale;
    const k=1-Math.exp(-dt*7);
    v0.ox+=(wantX-v0.ox)*k;v0.oy+=(wantY-v0.oy)*k;
    nearTimer+=dt;
    if(nearTimer>0.15){nearTimer=0;
     const disc=discoveryAt(w,pl.x,pl.y);if(disc)st.markDiscovery(disc.id);
     const near=nearestInteractable(w,pl.x,pl.y);
     st.setNearby(near?{type:near.type,x:near.x,y:near.y,...INTERACTABLES[near.type]}:null);
    }
   } else playerRef.current=null;
   // ---- ambient NPC villagers (A* wander, walkable tiles only)
   const npcKey=w.seed+'/'+w.size+'/'+w.biome;
   if(npcsRef.current.key!==npcKey)npcsRef.current={key:npcKey,list:spawnNPCs(w,rngFrom(w.seed+'npcs'))};
   if(st.prefs.npcs&&!document.hidden)updateNPCs(w,npcsRef.current.list,dt,Math.random,playerRef.current);
   // ---- smooth zoom toward target (pinch/drag set scale directly)
   const v=view.current;
   if(v.targetScale&&Math.abs(v.targetScale-v.scale)>0.01&&st.mode!=='explore'){
    const r1=wrapRef.current.getBoundingClientRect();
    const cx=r1.width/2,cy=r1.height/2;
    const wx=(cx-v.ox)/v.scale,wy=(cy-v.oy)/v.scale;
    v.scale+=(v.targetScale-v.scale)*(1-Math.exp(-dt*14));
    v.ox=cx-wx*v.scale;v.oy=cy-wy*v.scale;
   }
   const dpr=Math.min(2,devicePixelRatio||1);
   const W=c.width/dpr,H=c.height/dpr;
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;
   ctx.fillStyle=w.biome==='volcanic'?'#2a1a20':w.biome==='desert'?'#0e4a63':'#0d3a5c';ctx.fillRect(0,0,W,H);
   // open-sea sparkle, continuous drift
   ctx.fillStyle='rgba(255,255,255,.10)';
   const drift=animate?(elapsed*7)%46:0;
   for(let i=0;i<260;i++){const px=((i*137+drift)%Math.max(1,W+46))-23,py=((i*89)%Math.max(1,H));ctx.fillRect(px,py,5,2)}
   ctx.translate(v.ox,v.oy);ctx.scale(v.scale,v.scale);
   // static base: rebuilt only when world/grid changes (edits swap world ref)
   if(cache.world!==w||cache.grid!==g){
    if(base.width!==w.size*16){base.width=base.height=w.size*16}
    renderBase(base.getContext('2d'),w,16,{grid:g});
    cache={world:w,grid:g,items:sortedItems(w),anim:animatedTiles(w),ver:cache.ver+1};
   }
   // pre-scale base near display size: software downscaling 1024px every frame is the hitch
   const bucket=Math.round(Math.log2(Math.max(1,v.scale*dpr))*2)/2;
   const sKey=cache.ver+'/'+bucket;
   if(scaledKey!==sKey){scaledKey=sKey;
    const px=Math.max(64,Math.round(w.size*Math.pow(2,bucket)));
    scaledBase.width=scaledBase.height=px;
    const sx=scaledBase.getContext('2d');sx.imageSmoothingEnabled=false;
    sx.drawImage(base,0,0,px,px)}
   ctx.drawImage(scaledBase,0,0,w.size,w.size);
   const vis={x0:Math.floor(-v.ox/v.scale)-1,x1:Math.ceil((W-v.ox)/v.scale)+1,
    y0:Math.floor(-v.oy/v.scale)-1,y1:Math.ceil((H-v.oy)/v.scale)+1};
   if(animate)drawAnimatedOverlay(ctx,cache.anim,time,vis,v.scale<v.fit*1.35?0.35:v.scale<v.fit*2.6?0.6:1);
   // objects/peaks from atlas, y-sorted with NPCs + player for correct depth
   const actors=[];
   if(st.prefs.npcs)for(const npc of npcsRef.current.list)actors.push({y:npc.y,npc});
   if(st.mode==='explore'&&playerRef.current)actors.push({y:playerRef.current.y,player:true});
   actors.sort((a,b)=>a.y-b.y);
   let ai=0;const spritePx=v.scale*dpr<20?16:v.scale*dpr<36?24:48;
   const drawActorsUpTo=(yy)=>{while(ai<actors.length&&actors[ai].y<=yy){const a=actors[ai++];
     if(a.player){const pl=playerRef.current;drawCharacter(ctx,pl.x,pl.y,1,pl.dir,elapsed*60,pl.moving)}
     else drawCharacter(ctx,a.npc.x,a.npc.y,1,a.npc.dir,a.npc.frame*6,a.npc.moving,NPC_LOOKS[a.npc.look])}};
   for(const it of cache.items){
    if(it.x<vis.x0||it.x>vis.x1||it.y<vis.y0||it.y>vis.y1)continue;
    drawActorsUpTo(it.y+0.55);
    if(it.peak)ctx.drawImage(peakSprite(it.x,it.y,w.biome,w.seed,spritePx),it.x,it.y,1,1);
    else{
     const sway=animate&&SWAY.has(it.type)?Math.sin(time*1.7+it.x*1.7+it.y)*0.035:0;
     const bob=animate&&(it.type==='lily'||it.type==='boat')?Math.sin(time*2.1+it.x*2+it.y)*0.03:0;
     ctx.drawImage(objectSprite(it,w.biome,w.time,spritePx),it.x+sway,it.y+bob,1,1);
    }
   }
   drawActorsUpTo(1e9);
   const sel=st.selected;
   if(sel){ctx.strokeStyle='#8BCF8A';ctx.lineWidth=2/v.scale;ctx.strokeRect(sel.x,sel.y,1,1)}
   ctx.setTransform(dpr,0,0,dpr,0,0);
   // falling leaves in green biomes (delta-time, frame-rate independent)
   if(animate&&((['forest','plains','tropical'].includes(w.biome)&&w.weather!=='rain'&&w.weather!=='snow')||w.weather==='wind')){
    ctx.fillStyle='rgba(155,214,94,.75)';
    for(const lf of leaves){lf.y+=dt*0.055*lf.s;lf.x+=Math.sin(elapsed*1.4+lf.ph)*dt*0.02+(w.weather==='wind'?dt*0.14:dt*0.014);
     if(lf.y>1){lf.y=-0.02;lf.x=Math.random()}if(lf.x>1)lf.x=0;
     ctx.fillRect(lf.x*W,lf.y*H,4,3)}}
   ctx.fillStyle=TIME_TINT[w.time]||'transparent';ctx.fillRect(0,0,W,H);
   if(w.weather==='cloudy'){ctx.fillStyle='rgba(120,130,145,.20)';ctx.fillRect(0,0,W,H)}
   if(w.weather==='rain'||w.weather==='snow'){
    for(const p of particles){
     if(w.weather==='rain'){p.y+=dt*0.85*p.s;p.x+=dt*0.17}
     else{p.y+=dt*0.16*p.s;p.x+=Math.sin(elapsed*1.8+p.s*9)*dt*0.02}
     if(p.y>1){p.y=0;p.x=Math.random()}if(p.x>1)p.x=0;
     if(w.weather==='rain'){ctx.strokeStyle='rgba(170,210,255,.65)';ctx.beginPath();ctx.moveTo(p.x*W,p.y*H);ctx.lineTo(p.x*W-3,p.y*H+11);ctx.stroke()}
     else{ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(p.x*W,p.y*H,3,3)}}}
  };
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
 const cursorSent=useRef('');
 const onPointerDown=e=>{try{ref.current.setPointerCapture(e.pointerId)}catch{}pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.current.size===2){const p=[...pointers.current.values()];drag.current={pinch:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),scale:view.current.scale};return}
  const s=useStore.getState();
  if(s.mode==='explore'){const t=toTile(e);target.current={x:t.x+0.5,y:t.y+0.5};return}
  if(s.tool==='select'||e.button===1||e.shiftKey){drag.current={x:e.clientX,y:e.clientY,ox:view.current.ox,oy:view.current.oy,moved:false};const t=toTile(e);if(s.tool==='select')applyTool(t.x,t.y,true)}
  else{painting.current=true;const t=toTile(e);applyTool(t.x,t.y,true)}
 };
 const onPointerMove=e=>{const t=toTile(e);const cw=stateRef.current.world;
  const detail={...t,zoom:Math.round(view.current.scale/view.current.fit*100),terrain:(t.x>=0&&t.y>=0&&t.x<cw.size&&t.y<cw.size)?TERRAIN_NAMES[cw.terrain[t.y*cw.size+t.x]]:null};
  const key=detail.x+','+detail.y+','+detail.zoom;
  if(key!==cursorSent.current){cursorSent.current=key;dispatchEvent(new CustomEvent('seedisle-cursor',{detail}))}
  if(!pointers.current.has(e.pointerId))return;pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.current.size===2&&drag.current?.pinch){const p=[...pointers.current.values()];const d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);zoomAt((p[0].x+p[1].x)/2,(p[0].y+p[1].y)/2,drag.current.scale*(d/drag.current.pinch),true);return}
  if(drag.current&&!drag.current.pinch){view.current.ox=drag.current.ox+(e.clientX-drag.current.x);view.current.oy=drag.current.oy+(e.clientY-drag.current.y);drag.current.moved=true}
  else if(painting.current){const t2=toTile(e);applyTool(t2.x,t2.y,false)}
 };
 const endPointer=e=>{pointers.current.delete(e.pointerId);if(pointers.current.size<2)drag.current=null;painting.current=false};
 const zoomAt=(cx,cy,newScale,direct=false)=>{const r=ref.current.getBoundingClientRect();const v=view.current;const clamped=Math.max(v.fit*0.5,Math.min(v.fit*14,newScale));
  if(direct){const wx=(cx-r.left-v.ox)/v.scale,wy=(cy-r.top-v.oy)/v.scale;v.scale=clamped;v.targetScale=clamped;v.ox=cx-r.left-wx*clamped;v.oy=cy-r.top-wy*clamped}
  else v.targetScale=clamped};
 const zoomBy=f=>{const r=ref.current.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,(view.current.targetScale||view.current.scale)*f)};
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
 useEffect(()=>{if(mode==='explore'){const v=view.current;v.scale=Math.max(v.scale,v.fit*3.4);v.targetScale=v.scale}
  else{view.current.init=false;fit()}},[mode,fit]);
 const onWheel=e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,(view.current.targetScale||view.current.scale)*(e.deltaY<0?1.12:1/1.12))};

 if(typeof window!=='undefined')window.__seedisle={store:useStore,getPlayer:()=>playerRef.current,getNPCs:()=>npcsRef.current.list,view:view.current};
 return <div ref={wrapRef} className="absolute inset-0 overflow-hidden">
  <canvas ref={ref} data-testid="world-canvas" className="touch-none cursor-crosshair" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endPointer} onPointerCancel={endPointer} onWheel={onWheel}/>
 </div>;
}
export const zoomEvent=d=>dispatchEvent(new CustomEvent('seedisle-zoom',{detail:d}));
