import {useEffect,useRef,useState} from 'react';
import {Dices,Save,Download,Copy,Search,Trash2,FolderOpen,CopyPlus,Pencil,Home as HomeIcon,Sparkles,LayoutGrid,Info as InfoIcon,ZoomIn,ZoomOut,Maximize,Grid3x3,Undo2,Redo2,MousePointer2,Paintbrush,Eraser,Waves,Settings2,X,Check,Sun,CloudRain,CloudSnow,Cloud,Sunrise,Sunset,Moon,SunDim,Menu,ArrowLeft,Share2,Footprints,Hammer,BookOpen,Volume2,VolumeX,Upload,FileJson,ImagePlus,Wand2,Hand,Users,LocateFixed,Expand,Compass,Wind,RotateCcw,MapPin} from 'lucide-react';
import {useStore} from './store/worldStore.js';
import WorldCanvas,{zoomEvent} from './components/WorldCanvas.jsx';
import {BIOMES,GEN_TYPES,TERRAIN_NAMES,T} from './engine/biomes.js';
import {generateWorld,PRESETS} from './engine/terrainGenerator.js';
import {thumbnail,drawTile,drawObject,renderBase,sortedItems,animatedTiles,drawAnimatedOverlay,objectSprite,peakSprite} from './engine/renderer.js';
import {spawnNPCs,updateNPCs,NPC_LOOKS} from './explore/npcs.js';
import {drawCharacter} from './explore/explore.js';
import {rngFrom} from './utils/random.js';
import {allowedTerrain} from './engine/placement.js';
import {exportPNG} from './utils/export.js';
import {randomSeed} from './utils/random.js';
import {downloadJSON,parseWorldJSON,exportInfoCard} from './utils/worldData.js';
import {ambience} from './audio/ambience.js';

export function LogoMark({size=38}){return <img src="/logo.svg" width={size} height={size} alt="" aria-hidden className="pix border-[3px] border-[#06090d] shadow-[3px_3px_0_rgba(0,0,0,.5)] [image-rendering:pixelated]"/>}
function Wordmark({small}){return <span className="flex items-center gap-2.5 min-w-0"><LogoMark size={small?34:42}/>
 <span className="text-left leading-none"><span className="block font-pixel text-[13px] sm:text-[15px] text-[#f4ecd8] drop-shadow-[2px_2px_0_#06090d]">SEEDISLE</span>
 <span className="hidden sm:block font-silk text-[11px] text-[#9bd65e] mt-1.5">small worlds · endless possibilities</span></span></span>}

function SpriteIcon({kind,biome='forest',terrain,className='w-8 h-8'}){const ref=useRef(null);
 useEffect(()=>{const c=ref.current,ctx=c.getContext('2d');ctx.clearRect(0,0,32,32);ctx.imageSmoothingEnabled=false;
  drawTile(ctx,terrain??T.GRASS,0,0,32,biome,'icon',0);
  if(terrain===T.WATER||terrain===T.DEEP){ // bold wave glyph: readable even tiny
   ctx.fillStyle='rgba(255,255,255,.92)';
   ctx.fillRect(3,10,10,3);ctx.fillRect(16,10,9,3);ctx.fillRect(8,19,12,3);ctx.fillRect(23,19,6,3);
   ctx.fillStyle='rgba(180,230,255,.65)';ctx.fillRect(5,14,8,2);ctx.fillRect(18,23,9,2)}
  if(kind)drawObject(ctx,{type:kind,x:0,y:0,v:1},32,biome,'afternoon',0)},[kind,biome,terrain]);
 return <canvas ref={ref} width={32} height={32} aria-hidden className={`${className} [image-rendering:pixelated]`}/>}

function MiniWorld({seed,biome,genType,onClick,title,className=''}){const ref=useRef(null);
 useEffect(()=>{const w=generateWorld(seed,{size:48,biome,genType,islandSize:68,variation:55,waterLevel:40,vegetation:58,rocks:35,randomness:50});
  const img=new Image();img.onload=()=>{const c=ref.current;if(c){const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(img,0,0,c.width,c.height)}};img.src=thumbnail(w,384)},[seed,biome,genType]);
 return <button onClick={onClick} className={`text-left group pix panel overflow-hidden ${className}`}>
  <span className="block overflow-hidden"><canvas ref={ref} width={384} height={384} className="w-full aspect-square [image-rendering:pixelated] group-hover:scale-[1.03] transition-transform duration-150"/></span>
  <span className="block px-3 py-2.5 bg-[#141a22]"><span className="block font-silk text-[13px] truncate">{title}</span>
  <span className="block font-silk text-[11px] text-[#a9b4ac]">{BIOMES[biome].name} · seed #{seed}</span></span></button>}

const openSeed=(seed,biome,genType,mode='creator')=>{const s=useStore.getState();
 s.updateSettings({biome,genType});useStore.setState({mode,player:null,nearby:null});
 s.generate(seed,{...s.settings,biome,genType});s.setView('generator')};
const newWorld=()=>{const s=useStore.getState();useStore.setState({mode:'creator',player:null,nearby:null});
 s.generate();s.setView('generator')};

function TopNav(){const view=useStore(s=>s.view),setView=useStore(s=>s.setView);
 const [menu,setMenu]=useState(false);
 const nav=[['generator','Create',Sparkles],['explore','Explore',Compass],['myworlds','My Worlds',LayoutGrid],['about','How It Works',InfoIcon],['settings','Settings',Settings2]];
 const go=v=>{setMenu(false);setView(v)};
 return <header className="fixed top-0 inset-x-0 z-40">
  <div className="flex items-center gap-2 px-2.5 sm:px-5 py-2.5 sm:py-3.5 bg-[linear-gradient(180deg,rgba(10,14,19,.96),rgba(10,14,19,.9)_78%,rgba(10,14,19,.55))]">
   <button onClick={()=>go('home')} className="panel pix px-3 py-2" aria-label="Seedisle home"><Wordmark small/></button>
   <nav className="ml-auto hidden md:flex gap-2">{nav.map(([v,n,Icon])=>
    <button key={v} onClick={()=>go(v)} className={`pbtn pix ${view===v?'on':''}`}><Icon size={15}/>{n}</button>)}
    <button className="pbtn primary pix" onClick={newWorld}><Dices size={16}/>Create Your World</button></nav>
   <div className="ml-auto flex gap-2 md:hidden">
    <button className="pbtn primary pix" onClick={newWorld}><Dices size={16}/>Create</button>
    <button className="pbtn pix !px-3" aria-label="Menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}><Menu size={18}/></button></div>
  </div>
  {menu&&<nav className="md:hidden mx-2.5 panel pix p-1.5 grid gap-1.5 anim-pop">
   {[['home','Home',HomeIcon],...nav].map(([v,n,Icon])=>
    <button key={v} onClick={()=>go(v)} className={`pbtn pix justify-start !min-h-[48px] ${view===v?'on':''}`}><Icon size={16}/>{n}</button>)}
  </nav>}
 </header>}

function HeroIsland(){
 const ref=useRef(null);
 useEffect(()=>{ // living hero: cached base + atlas sprites + continuous animation (no stop-and-go redraws)
  const w=generateWorld('20270101',{size:64,biome:'forest',genType:'island',islandSize:72,variation:55,waterLevel:38,vegetation:60,rocks:35,randomness:50});
  const base=document.createElement('canvas');base.width=base.height=64*16;
  renderBase(base.getContext('2d'),w,16,{});
  const items=sortedItems(w),anim=animatedTiles(w);
  const houses=w.objects.filter(o=>o.type==='house');
  const hcx=houses.length?houses.reduce((a,o)=>a+o.x,0)/houses.length:32;
  const hcy=houses.length?houses.reduce((a,o)=>a+o.y,0)/houses.length:32;
  const npcs=spawnNPCs(w,rngFrom(w.seed+'npcs'));
  const clouds=Array.from({length:7},(_,i)=>({x:Math.random(),y:0.04+Math.random()*0.3,s:0.6+Math.random()}));
  const birds=Array.from({length:5},(_,i)=>({x:Math.random(),y:0.08+Math.random()*0.25,s:0.7+Math.random()*0.6,ph:Math.random()*9}));
  let raf,last=performance.now(),elapsed=0,visible=true;
  const io=new IntersectionObserver(e=>{visible=e[0].isIntersecting});if(ref.current)io.observe(ref.current);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw=now=>{raf=requestAnimationFrame(draw);
   const dt=Math.min(0.05,(now-last)/1000);last=now;
   if(!visible||document.hidden)return;
   if(!reduced)elapsed+=dt;
   const c=ref.current;if(!c)return;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
   const cw=c.clientWidth,ch=c.clientHeight;if(cw&&ch&&(c.width!==cw||c.height!==ch)){c.width=cw;c.height=ch}
   const W=c.width,H=c.height;if(!W||!H)return;
   x.fillStyle='#0d3a5c';x.fillRect(0,0,W,H);
   x.fillStyle='rgba(255,255,255,.10)';
   const drift=(elapsed*9)%52;
   for(let i=0;i<70;i++){x.fillRect(((i*149+drift)%(W+52))-26,(i*97)%H,10,3)}
   // crop into the village: big readable trees/houses/NPCs like a game scene
   const cx0=hcx,cy0=hcy;
   const viewTiles=W>H?30:24,sc=Math.max(W,H)/viewTiles*64;
   const ox=W*(W>H?0.68:0.5)-cx0*(sc/64),oy=H*(W>H?0.5:0.38)-cy0*(sc/64);
   x.save();x.translate(ox,oy);x.scale(sc/64,sc/64);
   x.drawImage(base,0,0,64,64);
   if(!reduced)drawAnimatedOverlay(x,anim,elapsed,null,0.4);
   if(!reduced)updateNPCs(w,npcs,dt,Math.random,null);
   const actors=[...npcs].sort((a,b)=>a.y-b.y);let ai=0;
   const vx0=cx0-viewTiles,vy0=cy0-viewTiles,vx1=cx0+viewTiles,vy1=cy0+viewTiles;
   for(const it of items){
    if(it.x<vx0||it.x>vx1||it.y<vy0||it.y>vy1)continue;
    while(ai<actors.length&&actors[ai].y<=it.y+0.55){const n=actors[ai++];
     drawCharacter(x,n.x,n.y,1,n.dir,n.frame*6,n.moving,NPC_LOOKS[n.look])}
    if(it.peak)x.drawImage(peakSprite(it.x,it.y,w.biome,w.seed,24),it.x,it.y,1,1);
    else{const sway=reduced?0:Math.sin(elapsed*1.7+it.x*1.7+it.y)*0.035;
     x.drawImage(objectSprite(it,w.biome,w.time,24),it.x+sway,it.y,1,1)}
   }
   while(ai<actors.length){const n=actors[ai++];
    drawCharacter(x,n.x,n.y,1,n.dir,n.frame*6,n.moving,NPC_LOOKS[n.look])}
   x.restore();
   // drifting pixel clouds + birds
   for(const cl of clouds){if(!reduced)cl.x+=dt*0.008*cl.s;if(cl.x>1.15)cl.x=-0.15;
    const cx=cl.x*W,cy=cl.y*H,u=7*cl.s;
    x.fillStyle='rgba(10,20,30,.14)';x.fillRect(cx+u,cy+2.4*u,6*u,0.9*u);
    x.fillStyle='rgba(244,248,251,.88)';
    x.fillRect(cx,cy+u,8*u,1.5*u);x.fillRect(cx+1.4*u,cy+0.2*u,5*u,1.2*u);x.fillRect(cx+2.8*u,cy-0.6*u,2.6*u,1*u);
    x.fillStyle='rgba(210,228,240,.8)';x.fillRect(cx+0.6*u,cy+2.1*u,6.8*u,0.7*u)}
   x.fillStyle='rgba(16,26,36,.85)';
   for(const bd of birds){if(!reduced)bd.x+=dt*0.02*bd.s;if(bd.x>1.05){bd.x=-0.05;bd.y=0.06+Math.random()*0.25}
    const bx=bd.x*W,by=bd.y*H+Math.sin(elapsed*2+bd.ph)*6,flap=Math.sin(elapsed*9+bd.ph)>0?0:4;
    x.fillRect(bx,by,7,3);x.fillRect(bx-7,by-flap,7,3);x.fillRect(bx+7,by-flap,7,3)}
  };
  raf=requestAnimationFrame(draw);
  return()=>{cancelAnimationFrame(raf);io.disconnect()}},[]);
 return <canvas ref={ref} className="absolute inset-0 w-full h-full [image-rendering:pixelated]" aria-hidden/>}

function Home(){const setView=useStore(s=>s.setView),saved=useStore(s=>s.saved),openWorld=useStore(s=>s.openWorld);
 const featured=[['777','tropical','island','Shellgarden Shores'],['20270101','forest','island','Amberhollow'],['4242','volcanic','mountain','Ember Peak'],['8888','snow','archipelago','Frost Isles']];
 const exploreSeed=(seed,biome,genType)=>openSeed(seed,biome,genType,'explore');
 return <main className="bg-[#0a0e13]">
  <section className="relative min-h-[100dvh] overflow-hidden">
   <HeroIsland/>
   <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,14,19,.88)_0%,rgba(10,14,19,.55)_42%,rgba(10,14,19,.08)_72%,transparent_88%)] max-sm:bg-[linear-gradient(180deg,rgba(10,14,19,.42)_0%,transparent_34%,rgba(10,14,19,.72)_72%,rgba(10,14,19,.94)_100%)]"/>
   <div className="relative z-10 min-h-[100dvh] flex items-end sm:items-center px-4 sm:px-10 lg:px-16 pt-24 pb-[104px] sm:pb-16">
    <div className="max-w-[600px] w-full anim-pop hero-copy">
     <p className="pchip pix inline-flex items-center gap-2 !text-[12px] text-[#9bd65e]"><Sparkles size={14}/>PROCEDURAL PIXEL WORLDS · NO ACCOUNT</p>
     <h1 className="font-pixel text-[26px] sm:text-[38px] lg:text-[44px] leading-[1.32] mt-5 text-[#f4ecd8] drop-shadow-[3px_3px_0_#06090d]">Create your own<br/>little world.</h1>
     <p className="text-[19px] sm:text-[21px] leading-snug text-[#e2e9d8] mt-4 max-w-[520px] drop-shadow-[2px_2px_0_rgba(0,0,0,.7)]">Generate, shape, and explore beautiful miniature pixel-art worlds. Villagers wander, water moves, every seed grows a different island.</p>
     <div className="flex flex-wrap gap-3 mt-7">
      <button className="pbtn primary pix !min-h-[56px] !px-6 !text-[15px]" onClick={newWorld}><Dices size={19}/>Create Your World</button>
      <button className="pbtn pix !min-h-[56px] !px-6 !text-[14px]" onClick={()=>setView('explore')}><Compass size={18}/>Explore Worlds</button></div>
     <div className="flex flex-wrap gap-2 mt-6">
      {['6 biomes','8 presets','Walkable islands','PNG export'].map(t=>
       <span key={t} className="pchip pix !text-[11px] text-[#d8dfd2]">{t}</span>)}
     </div>
     <p className="font-silk text-[12px] text-[#c3cec0] mt-5 drop-shadow-[1px_1px_0_#000]">Worlds save in your browser · same seed, same island</p>
    </div></div>
   <button onClick={()=>exploreSeed('20270101','forest','island')} className="pchip pix absolute bottom-6 right-8 z-10 hover:text-[#9bd65e] !py-2.5 hidden sm:block">Walk today's island · seed #20270101 →</button>
  </section>
  <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 sm:pt-12 pb-10 sm:pb-14">
   <p className="plabel">Featured worlds</p>
   <h2 className="font-pixel text-[16px] sm:text-[20px] mt-3">Islands worth keeping</h2>
   <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-6">{featured.map(([seed,b,g,t])=>
    <MiniWorld key={seed} seed={seed} biome={b} genType={g} title={t} onClick={()=>openSeed(seed,b,g)}/>)}</div>
   {saved.length>0&&<><h2 className="font-pixel text-[16px] mt-12">Recently created</h2>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-6">{saved.slice(0,4).map(w=>
     <button key={w.id} onClick={()=>openWorld(w)} className="text-left pix panel overflow-hidden group">
      <img src={w.thumb} alt="" className="w-full aspect-square [image-rendering:pixelated] group-hover:scale-[1.03] transition-transform"/>
      <span className="block px-3 py-2.5 bg-[#141a22]"><span className="block font-silk text-[13px] truncate">{w.name}</span>
      <span className="block font-silk text-[11px] text-[#a9b4ac]">seed #{w.seed}</span></span></button>)}</div></>}
   <p className="plabel mt-10 sm:mt-14">How it works</p>
   <div className="grid sm:grid-cols-3 gap-3 sm:gap-4 mt-4">
    {[['01 · GROW','Pick a biome, a preset and a seed. Layered noise grows a unique island — coastlines, rivers, forests, a village and its people.'],
      ['02 · SHAPE','Paint terrain and plant trees with smart placement rules: trees belong on land, lily pads on water. Undo anything.'],
      ['03 · EXPLORE','Walk your island as a tiny explorer. Meet the villagers, find the stone circle, the moonbloom, the high peak.']].map(([t,d])=>
     <div key={t} className="panel-solid pix p-5"><h3 className="font-pixel text-[11px] text-[#9bd65e]">{t}</h3>
      <p className="text-[17px] leading-snug text-[#d8dfd2] mt-3">{d}</p></div>)}
   </div>
   <p className="plabel mt-10 sm:mt-14">Six biomes, six personalities</p>
   <h2 className="font-pixel text-[16px] sm:text-[20px] mt-3">Explore different biomes</h2>
   <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mt-6">
    {[['forest','Whispering Woods'],['tropical','Tropical Escape'],['desert','Desert Oasis'],['snow','Frozen Frontier'],['plains','Lost Valley'],['volcanic','Volcanic Haven']].map(([b,t],i)=>
     <MiniWorld key={b} seed={String(3100+i*137)} biome={b} genType="island" title={t} onClick={()=>openSeed(String(3100+i*137),b,'island')}/>)}
   </div>
   <div className="panel-solid pix mt-10 sm:mt-14 p-5 sm:p-8 flex flex-wrap items-center gap-4 sm:gap-5">
    <LogoMark size={56}/>
    <div className="min-w-[220px] flex-1">
     <h2 className="font-pixel text-[14px] sm:text-[17px] leading-relaxed">Your island is one seed away.</h2>
     <p className="text-[17px] text-[#d8dfd2] mt-2">Generate it, shape it, walk it, export it as a poster.</p></div>
    <button className="pbtn primary pix !min-h-[52px] !px-6 !text-[15px]" onClick={newWorld}><Sparkles size={18}/>Create Your World</button>
   </div>
  </section></main>}

const TOOLS=[
 ['select','Select / pan',null,MousePointer2,'V'],['brush','Terrain brush',null,Paintbrush,'B'],['eraser','Eraser',null,Eraser,'E'],
 ['tree','Plant tree','tree',null,''],['rock','Place rock','rock',null,''],['flower','Plant flower','flower',null,''],
 ['water','Paint water',null,Waves,''],['structure','Build house','house',null,''],
 ['bush','Plant bush','bush',null,''],['lily','Lily pad (water)','lily',null,'']];

function Slider({name,k}){const settings=useStore(s=>s.settings),update=useStore(s=>s.updateSettings);
 return <label className="block"><span className="flex justify-between font-silk text-[13px]"><span>{name}</span><span className="text-[#9bd65e]">{settings[k]}</span></span>
 <input type="range" min={0} max={100} value={settings[k]} onChange={e=>update({[k]:+e.target.value})} aria-label={name}/></label>}

function EnvControls(){const world=useStore(s=>s.world),setEnv=useStore(s=>s.setEnv);
 const times=[['morning',Sunrise,'Morning'],['afternoon',SunDim,'Day'],['sunset',Sunset,'Sunset'],['night',Moon,'Night']];
 const weathers=[['clear',Sun,'Clear'],['cloudy',Cloud,'Cloudy'],['wind',Wind,'Wind'],['rain',CloudRain,'Rain'],['snow',CloudSnow,'Snow']];
 const row=(items,key)=><div className={`grid ${items.length>4?'grid-cols-5':'grid-cols-4'} gap-1.5 mt-2`}>{items.map(([v,Icon,n])=>
  <button key={v} data-tip={n} onClick={()=>setEnv({[key]:v})} className={`pbtn pix !px-1 flex-col !gap-1 !min-h-[52px] !text-[11px] ${world[key]===v?'on':''}`}><Icon size={17}/>{n}</button>)}</div>;
 const animate=useStore(s=>s.animate),toggleAnimate=useStore(s=>s.toggleAnimate);
 return <div className="space-y-4"><div><p className="plabel">Time of day</p>{row(times,'time')}</div>
 <div><p className="plabel">Weather</p>{row(weathers,'weather')}</div>
 <label className="flex items-center gap-2.5 font-silk text-[13px] cursor-pointer">
  <input type="checkbox" className="pcheck" checked={animate} onChange={toggleAnimate}/>
  Animated water &amp; trees</label>
  <NpcToggle/></div>}
function NpcToggle(){const prefs=useStore(s=>s.prefs),setPrefs=useStore(s=>s.setPrefs);
 return <label className="flex items-center gap-2.5 font-silk text-[13px] cursor-pointer">
  <input type="checkbox" className="pcheck" checked={prefs.npcs} onChange={e=>setPrefs({npcs:e.target.checked})}/>
  Villagers wandering</label>}

function AudioControls(){const prefs=useStore(s=>s.prefs),setPrefs=useStore(s=>s.setPrefs),world=useStore(s=>s.world);
 const apply=patch=>{const next={...prefs,...patch};setPrefs(patch);ambience.setPrefs(next);
  if(next.audioOn){ambience.start(next);ambience.setScene(world.biome,world.weather)}};
 return <div><p className="plabel">Ambience &amp; sound</p>
  <button className={`pbtn pix w-full mt-2.5 ${prefs.audioOn?'on':''}`}
   onClick={()=>apply({audioOn:!prefs.audioOn})}>{prefs.audioOn?<Volume2 size={16}/>:<VolumeX size={16}/>}
   {prefs.audioOn?'Ambience on':'Turn ambience on'}</button>
  <label className="block mt-3"><span className="flex justify-between font-silk text-[13px]"><span>Master volume</span><span className="text-[#9bd65e]">{Math.round(prefs.volume*100)}</span></span>
   <input type="range" min={0} max={100} value={Math.round(prefs.volume*100)} aria-label="Master volume"
    onChange={e=>apply({volume:+e.target.value/100})}/></label>
  <div className="flex gap-5 mt-1">
   <label className="flex items-center gap-2 font-silk text-[13px] cursor-pointer">
    <input type="checkbox" className="pcheck" checked={prefs.ambient} onChange={e=>apply({ambient:e.target.checked})}/>Ambient</label>
   <label className="flex items-center gap-2 font-silk text-[13px] cursor-pointer">
    <input type="checkbox" className="pcheck" checked={prefs.sfx} onChange={e=>apply({sfx:e.target.checked})}/>Sound effects</label>
  </div><p className="font-silk text-[11px] text-[#a9b4ac] mt-2">Procedural ocean, wind and rain. Never autoplays.</p></div>}

function GeneratePanel({onDone}){const settings=useStore(s=>s.settings),update=useStore(s=>s.updateSettings),world=useStore(s=>s.world);
 const [seedInput,setSeedInput]=useState(world.seed);useEffect(()=>setSeedInput(world.seed),[world.seed]);
 const regen=patch=>{const s=useStore.getState();s.generate(s.world.seed,{...s.settings,...patch})};
 return <div className="space-y-5">
  <div><p className="plabel">World presets</p><div className="grid grid-cols-2 gap-1.5 mt-2.5">{Object.entries(PRESETS).map(([k,pr])=>
   <button key={k} data-tip={pr.desc} onClick={()=>{const st=useStore.getState();st.generate(st.world.seed,{...st.settings,...pr.settings,preset:k});onDone?.()}}
    className={`pbtn pix justify-start !text-[12px] ${settings.preset===k?'on':''}`}>{pr.name}</button>)}</div></div>
  <div><p className="plabel">Seed</p><div className="flex gap-2 mt-2.5">
   <input className="pinput pix" value={seedInput} onChange={e=>setSeedInput(e.target.value)}
    onKeyDown={e=>{if(e.key==='Enter'){useStore.getState().generate(seedInput.trim()||randomSeed());onDone?.()}}} aria-label="World seed"/>
   <button className="pbtn primary pix" onClick={()=>{useStore.getState().generate(seedInput.trim()||randomSeed());onDone?.()}}>Grow</button>
   <button className="pbtn pix !px-3" data-tip="Copy seed link" aria-label="Copy seed link" onClick={()=>{navigator.clipboard?.writeText(location.origin+location.pathname+'?seed='+world.seed);useStore.getState().toastMsg('Seed link copied')}}><Copy size={15}/></button></div></div>
  <div><p className="plabel">Biome</p><div className="grid grid-cols-3 gap-1.5 mt-2.5">{Object.entries(BIOMES).map(([k,b])=>
   <button key={k} data-tip={b.desc} onClick={()=>regen({biome:k})} className={`pbtn pix !px-1 !text-[12px] ${settings.biome===k?'on':''}`}>{b.name}</button>)}</div></div>
  <div><p className="plabel">World type</p><div className="grid grid-cols-2 gap-1.5 mt-2.5">{Object.entries(GEN_TYPES).map(([k,g])=>
   <button key={k} data-tip={g.desc} onClick={()=>regen({genType:k})} className={`pbtn pix justify-start !text-[12px] ${settings.genType===k?'on':''}`}>{g.name}</button>)}</div></div>
  <div><p className="plabel">Map size</p><div className="flex gap-1.5 mt-2.5">{[32,64,100].map(n=>
   <button key={n} onClick={()=>regen({size:n})} className={`pbtn pix flex-1 ${settings.size===n?'on':''}`}>{n}×{n}</button>)}</div></div>
  <div className="space-y-2.5"><p className="plabel">Shape the land</p>
   <Slider name="Island size" k="islandSize"/><Slider name="Terrain complexity" k="variation"/><Slider name="Water level" k="waterLevel"/>
   <Slider name="Vegetation" k="vegetation"/><Slider name="Mountain density" k="rocks"/><Slider name="Randomness" k="randomness"/>
   <button className="pbtn primary pix w-full !min-h-[48px]" onClick={()=>{useStore.getState().generate(world.seed);onDone?.()}}><Sparkles size={16}/>Generate world</button>
   <button className="pbtn pix w-full" onClick={()=>{useStore.getState().generate();onDone?.()}}><Dices size={16}/>Random seed</button>
   <button className="pbtn pix w-full" onClick={()=>{useStore.getState().surprise();onDone?.()}}><Wand2 size={16}/>Surprise me</button></div>
  <EnvControls/><AudioControls/>
 </div>}

function Modal({title,onClose,children,wide}){useEffect(()=>{const h=e=>e.key==='Escape'&&onClose();addEventListener('keydown',h);return()=>removeEventListener('keydown',h)},[onClose]);
 return <div className="fixed inset-0 z-[70] bg-black/55 anim-fade flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
  <div className={`panel pix w-full ${wide?'sm:max-w-[560px]':'sm:max-w-[440px]'} max-h-[88dvh] overflow-y-auto anim-pop`} onClick={e=>e.stopPropagation()}>
   <div className="flex items-center justify-between px-4 py-3 bg-[#141a22] border-b-[3px] border-[#06090d] sticky top-0 z-10">
    <h2 className="font-pixel text-[11px] text-[#f4ecd8]">{title}</h2>
    <button className="pbtn pix !px-2 !min-h-[36px]" onClick={onClose} aria-label="Close"><X size={15}/></button></div>
   <div className="p-4">{children}</div></div></div>}

function ExploreDock({nearby}){
 const joyRef=useRef(null);const [knob,setKnob]=useState({x:0,y:0});
 const send=(dx,dy)=>dispatchEvent(new CustomEvent('seedisle-joy',{detail:{x:dx,y:dy}}));
 const onMove=e=>{const r=joyRef.current.getBoundingClientRect();
  let dx=(e.clientX-(r.left+r.width/2))/(r.width/2),dy=(e.clientY-(r.top+r.height/2))/(r.height/2);
  const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}setKnob({x:dx,y:dy});send(dx,dy)};
 const end=()=>{setKnob({x:0,y:0});send(0,0)};
 return <div className="absolute bottom-3 sm:bottom-5 inset-x-0 z-20 pointer-events-none">
  {nearby&&<div className="panel pix px-3.5 py-2.5 mx-auto w-fit max-w-[92vw] mb-3 anim-pop pointer-events-auto text-center">
   <p className="font-silk text-[13px] text-[#9bd65e]">{nearby.title}</p>
   <p className="text-[16px] leading-snug text-[#e6ecdd]">{nearby.desc}</p></div>}
  <div className="flex items-end justify-between px-3 sm:px-6">
   <div ref={joyRef} role="application" aria-label="Virtual joystick"
    className="panel pix w-[118px] h-[118px] relative pointer-events-auto touch-none select-none"
    onPointerDown={e=>{try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}onMove(e)}}
    onPointerMove={e=>{if(e.buttons)onMove(e)}} onPointerUp={end} onPointerCancel={end}>
    <span className="absolute left-1/2 top-1/2 w-11 h-11 -ml-[22px] -mt-[22px] bg-[#9bd65e] border-[3px] border-[#06090d] pix"
     style={{transform:`translate(${knob.x*30}px,${knob.y*30}px)`}}/>
    <span className="absolute inset-x-0 -bottom-6 text-center font-silk text-[10px] text-[#d8dfd2] drop-shadow-[1px_1px_0_#000]">move</span>
   </div>
   <div className="flex flex-col items-center gap-2 pointer-events-auto">
    <span className="pchip pix hidden sm:block">WASD / arrows · tap to walk · E interact</span>
    <button className="pbtn primary pix !min-h-[56px] !px-5 !text-[14px]" disabled={!nearby}
     onClick={()=>dispatchEvent(new CustomEvent('seedisle-interact'))}><Hand size={18}/>Interact</button>
   </div>
  </div></div>}


function LoadingScreen({loading,bootProg=null}){
 const canvasRef=useRef(null);
 const step=loading?loading.step:0;
 const bootMsgs=['Preparing your little world…','Growing the island…','Planting the trees…','Waking the villagers…','Almost ready…'];
 const msg=loading?loading.msg:bootMsgs[Math.min(bootMsgs.length-1,Math.floor((bootProg||0)*bootMsgs.length))];
 const targetRef=useRef(0);targetRef.current=bootProg!==null?bootProg:Math.min(1,(step+1)/4);
 useEffect(()=>{ // pixel island grows tile by tile; progress lerps smoothly to real step
  const c=canvasRef.current,x=c.getContext('2d');x.imageSmoothingEnabled=false;
  let raf,last=performance.now(),prog=0,t=0;
  const tiles=[];
  for(let gy=0;gy<9;gy++)for(let gx=0;gx<13;gx++){
   const d=Math.hypot(gx-6,(gy-4)*1.35);
   if(d<4.6)tiles.push({gx,gy,d})}
  tiles.sort((a,b)=>a.d-b.d);
  const draw=now=>{raf=requestAnimationFrame(draw);
   const dt=Math.min(0.05,(now-last)/1000);last=now;t+=dt;
   prog+=(targetRef.current-prog)*(1-Math.exp(-dt*5));if(targetRef.current>=1&&prog>0.985)prog=1;
   const W=c.width,H=c.height,u=16,ox=(W-13*u)/2,oy=18;
   x.clearRect(0,0,W,H);
   // sea
   x.fillStyle='#14507e';x.fillRect(0,oy+6*u,W,H-oy-6*u);
   x.fillStyle='rgba(255,255,255,.55)';
   for(let i=0;i<14;i++){const wx=((i*53+t*22)%W),wy=oy+(6.6+(i%3)*0.9)*u;x.fillRect(wx,wy,14,3)}
   // island tiles pop in as progress grows
   const shown=Math.floor(prog*tiles.length);
   tiles.forEach((tl,i)=>{if(i>=shown)return;
    const pop=i>shown-4?0.6+0.4*((shown-i)/4):1;
    const col=tl.d>3.9?'#e8d29a':tl.d>3.1?'#7cc95e':tl.d>1.8?'#58b368':'#3e9455';
    x.fillStyle=col;
    const s2=u*pop;x.fillRect(ox+tl.gx*u+(u-s2)/2,oy+tl.gy*u+(u-s2)/2,s2,s2);
    if(tl.d<=3.1&&(tl.gx*7+tl.gy*3)%5===0){x.fillStyle='rgba(255,255,255,.35)';
     x.fillRect(ox+tl.gx*u+3,oy+tl.gy*u+4,3,3)}});
   // sprout -> tree grows with progress, gentle sway
   if(prog>0.35){const g=Math.min(1,(prog-0.35)/0.6),sway=Math.sin(t*2.2)*2;
    const bx=W/2,by=oy+4.4*u;
    x.fillStyle='#54371f';x.fillRect(bx-3,by-26*g,6,26*g);
    x.fillStyle='#123d24';x.fillRect(bx-20*g+sway,by-26*g-30*g,40*g,26*g);
    x.fillStyle='#2f9e50';x.fillRect(bx-16*g+sway,by-26*g-26*g,32*g,20*g);
    x.fillStyle='#5fd47e';x.fillRect(bx-12*g+sway,by-26*g-26*g,16*g,8*g);
    x.fillStyle='#ff8fab';x.fillRect(bx+8*g+sway,by-26*g-16*g,5,5)}
   // sun + clouds
   x.fillStyle='#ffd94d';x.fillRect(W-58,14,26,26);
   x.fillStyle='rgba(255,217,77,.35)';x.fillRect(W-64,8,38,38);
   x.fillStyle='rgba(244,248,251,.92)';
   const cx=((t*16)%(W+90))-60;
   x.fillRect(cx,26,52,12);x.fillRect(cx+12,16,30,12);
   // smooth progress bar
   const bw=240,bx2=(W-bw)/2,by2=H-26;
   x.fillStyle='#10141b';x.fillRect(bx2-3,by2-3,bw+6,18);
   x.fillStyle='#232d3a';x.fillRect(bx2,by2,bw,12);
   x.fillStyle='#9bd65e';x.fillRect(bx2,by2,Math.max(6,bw*prog),12);
   x.fillStyle='rgba(255,255,255,.35)';x.fillRect(bx2,by2,Math.max(6,bw*prog),4);
  };
  raf=requestAnimationFrame(draw);return()=>cancelAnimationFrame(raf)},[]);
 return <div className="fixed inset-0 z-[90] bg-[#0a0e13] dither grid place-items-center anim-fade px-4" role="status" aria-label={msg}>
  <div className="panel pix px-5 sm:px-8 py-6 text-center max-w-[420px] w-full anim-pop">
   <div className="flex items-center justify-center gap-3"><LogoMark size={44}/>
    <span className="text-left leading-none"><span className="block font-pixel text-[14px] text-[#f4ecd8]">SEEDISLE</span>
    <span className="block font-silk text-[11px] text-[#9bd65e] mt-1.5">small worlds · endless possibilities</span></span></div>
   <canvas ref={canvasRef} width={320} height={210} className="w-full max-w-[320px] mx-auto mt-4 [image-rendering:pixelated]" aria-hidden/>
   <p className="font-silk text-[14px] text-[#e2e9d8] mt-3 min-h-[20px]">{msg}</p>
  </div></div>}

function ExplorePage(){const setView=useStore(s=>s.setView),saved=useStore(s=>s.saved),openWorld=useStore(s=>s.openWorld);
 const worlds=[['777','tropical','island','Shellgarden Shores','Palms, turquoise shallows and a lighthouse point.'],
  ['20270101','forest','island','Amberhollow','Dense woods, a village green and a hidden clearing.'],
  ['4242','volcanic','mountain','Ember Peak','Charred trees and glowing lava cracks.'],
  ['8888','snow','archipelago','Frost Isles','Frozen lakes and snow-pine islets.'],
  ['5150','desert','island','Dune Oasis','Cacti, dunes and one stubborn oasis.'],
  ['6060','plains','lake','Meadowmere','Flower fields around a great lake.']];
 const walk=(seed,b,g)=>openSeed(seed,b,g,'explore');
 return <main className="min-h-dvh dither pt-24 sm:pt-28 pb-28 md:pb-16 px-4 sm:px-6">
  <div className="max-w-[1200px] mx-auto">
   <p className="plabel">Explore</p>
   <h1 className="font-pixel text-[18px] sm:text-[22px] mt-2.5">Walk a little world</h1>
   <p className="text-[18px] text-[#d8dfd2] mt-3 max-w-[640px]">Every island hides discoveries — a moonbloom, a stone circle, a high peak. Pick one and go for a walk.</p>
   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-7">
    {worlds.map(([seed,b,g,t,d])=><div key={seed} className="panel-solid pix overflow-hidden anim-pop">
     <MiniWorld seed={seed} biome={b} genType={g} title={t} className="!border-0 w-full" onClick={()=>walk(seed,b,g)}/>
     <div className="p-3.5 bg-[#141a22] -mt-1">
      <p className="text-[16px] text-[#c8d2c2] leading-snug">{d}</p>
      <div className="flex gap-1.5 mt-3">
       <button className="pbtn primary pix flex-1" onClick={()=>walk(seed,b,g)}><Footprints size={15}/>Explore</button>
       <button className="pbtn pix flex-1" onClick={()=>openSeed(seed,b,g)}><Hammer size={15}/>Edit</button></div>
     </div></div>)}
   </div>
   {saved.length>0&&<><h2 className="font-pixel text-[15px] mt-12">Your saved worlds</h2>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-5">{saved.slice(0,8).map(w=>
     <button key={w.id} onClick={()=>openWorld(w,'explore')}
      className="text-left pix panel overflow-hidden group">
      <img src={w.thumb} alt="" className="w-full aspect-square [image-rendering:pixelated] group-hover:scale-[1.03] transition-transform"/>
      <span className="block px-3 py-2.5 bg-[#141a22]"><span className="block font-silk text-[13px] truncate">{w.name}</span>
      <span className="block font-silk text-[11px] text-[#a9b4ac]">{BIOMES[w.biome]?.name} · {(w.discoveries||[]).filter(d=>d.found).length}/{(w.discoveries||[]).length} discoveries</span></span></button>)}</div></>}
  </div></main>}

function SettingsPage(){const prefs=useStore(s=>s.prefs),setPrefs=useStore(s=>s.setPrefs);
 const animate=useStore(s=>s.animate),toggleAnimate=useStore(s=>s.toggleAnimate);
 const grid=useStore(s=>s.grid),toggleGrid=useStore(s=>s.toggleGrid);
 const [confirmReset,setConfirmReset]=useState(false);
 const row=(label,desc,checked,onChange)=><label className="flex items-start gap-3 py-3 border-b-2 border-[#232d3a] cursor-pointer">
  <input type="checkbox" className="pcheck mt-1" checked={checked} onChange={onChange}/>
  <span><span className="block font-silk text-[14px]">{label}</span>
  <span className="block text-[16px] text-[#a9b4ac] leading-snug">{desc}</span></span></label>;
 return <main className="min-h-dvh dither pt-24 sm:pt-28 pb-28 md:pb-16 px-4">
  <div className="panel-solid pix max-w-[720px] mx-auto p-5 sm:p-8 anim-pop">
   <p className="plabel">Settings</p>
   <h1 className="font-pixel text-[16px] sm:text-[19px] mt-2.5">Make it yours</h1>
   <div className="mt-4">
    {row('Environmental animation','Animated water, swaying trees, falling leaves and weather particles.',animate,toggleAnimate)}
    {row('Villagers (NPCs)','Tiny people wander paths and villages using real pathfinding.',prefs.npcs,e=>setPrefs({npcs:e.target.checked}))}
    {row('Coordinates','Show cursor tile coordinates in the editor status bar.',prefs.coords,e=>setPrefs({coords:e.target.checked}))}
    {row('Terrain information','Show the terrain name under your cursor.',prefs.terrainInfo,e=>setPrefs({terrainInfo:e.target.checked}))}
    {row('Grid by default','Show the tile grid overlay in the editor.',grid,toggleGrid)}
   </div>
   <div className="mt-6"><AudioControls/></div>
   <div className="mt-7"><p className="plabel">Controls</p>
    <p className="font-silk text-[12px] text-[#a9b4ac] leading-relaxed mt-2.5">
     Creator — B brush · E eraser · V select · R rotate · G grid · +/− zoom · Ctrl+S save · Ctrl+Z undo<br/>
     Explore — WASD / arrows walk · tap to walk · E interact · joystick on touch screens</p></div>
   <div className="mt-7 pt-5 border-t-2 border-[#232d3a]">
    <p className="plabel">Reset</p>
    {!confirmReset?<button className="pbtn danger pix mt-3" onClick={()=>setConfirmReset(true)}>Reset preferences &amp; saved worlds…</button>
    :<div className="flex flex-wrap gap-2 mt-3">
      <button className="pbtn pix" onClick={()=>setConfirmReset(false)}>Keep everything</button>
      <button className="pbtn danger pix !bg-[#7a322b] text-[#ffd9d2]" onClick={()=>{
       try{localStorage.removeItem('seedisle_prefs');localStorage.removeItem('seedisle_worlds_v1')}catch{}
       useStore.setState({saved:[],prefs:{volume:.7,ambient:true,sfx:true,audioOn:false,npcs:true,coords:true,terrainInfo:true}});
       setConfirmReset(false);useStore.getState().toastMsg('Reset done')}}>Yes, reset all</button></div>}
   </div>
  </div></main>}

function Generator(){const world=useStore(s=>s.world),tool=useStore(s=>s.tool),setTool=useStore(s=>s.setTool);
 const grid=useStore(s=>s.grid),toggleGrid=useStore(s=>s.toggleGrid),brushTerrain=useStore(s=>s.brushTerrain),setBrush=useStore(s=>s.setBrushTerrain);
 const brushSize=useStore(s=>s.brushSize),setBrushSize=useStore(s=>s.setBrushSize),brushShape=useStore(s=>s.brushShape),rotation=useStore(s=>s.rotation),selected=useStore(s=>s.selected),dirty=useStore(s=>s.dirty);
 const setView=useStore(s=>s.setView),exportOpts=useStore(s=>s.exportOpts),setExportOpts=useStore(s=>s.setExportOpts);
 const [modal,setModal]=useState(null);const [cursor,setCursor]=useState(null);const [controlsOpen,setControlsOpen]=useState(false);
 const prefs=useStore(s=>s.prefs),setPrefs=useStore(s=>s.setPrefs);
 const mode=useStore(s=>s.mode),nearby=useStore(s=>s.nearby);
 const found=(world.discoveries||[]).filter(d=>d.found).length,totalDisc=(world.discoveries||[]).length;
 useEffect(()=>{const h=e=>setCursor(e.detail);addEventListener('seedisle-cursor',h);return()=>removeEventListener('seedisle-cursor',h)},[]);
 const [name,setName]=useState(world.name);useEffect(()=>setName(world.name),[world.name]);
 const toolBtn=([t,n,sprite,Icon,key])=><button key={t} data-tip={n+(key?` (${key})`:'')} data-tip-pos="right" aria-label={n} onClick={()=>setTool(t)}
   className={`pbtn pix !p-1.5 !min-h-[46px] w-[46px] ${tool===t?'on':''}`}>{t==='water'?<SpriteIcon terrain={T.WATER} biome={world.biome}/>:sprite?<SpriteIcon kind={sprite} biome={world.biome}/>:<Icon size={20}/>}</button>;
 return <main className="fixed inset-0 overflow-hidden bg-[#0d3a5c]">
  <WorldCanvas/>
  {/* mobile top bar: logo icon + full world name always visible */}
  <div className="absolute top-2.5 inset-x-2.5 z-20 sm:hidden">
   <div className="panel pix flex items-center gap-2 px-2 py-1.5">
    <button onClick={()=>setView('home')} className="shrink-0" aria-label="Home"><LogoMark size={36}/></button>
    <div className="flex-1 min-w-0">
     <input value={name} onChange={e=>setName(e.target.value)} onBlur={()=>useStore.getState().rename(name.trim()||world.name)}
      aria-label="World name" className="bg-transparent font-pixel text-[11px] text-[#f4ecd8] outline-none w-full py-0.5"/>
     <p className="font-silk text-[11px] text-[#a9b4ac] truncate">seed #{world.seed} · {BIOMES[world.biome].name}{dirty?' · unsaved':''}</p>
    </div>
    <button className="pbtn pix !px-2.5 shrink-0" data-tip="Save world" aria-label="Save world" onClick={()=>useStore.getState().saveCurrent()}><Save size={17}/></button>
    <button className="pbtn pix !px-2.5 shrink-0" data-tip="Menu" aria-label="Menu" onClick={()=>setModal('menu')}><Menu size={17}/></button>
   </div>
   <div className="flex items-center gap-1.5 mt-2">
    <div className="panel pix p-1 flex gap-1">
     <button onClick={()=>useStore.getState().setMode('creator')} aria-label="Creator mode"
      className={`pbtn pix !min-h-[38px] !px-2 !text-[12px] ${mode==='creator'?'on':''}`}><Hammer size={14}/>Create</button>
     <button onClick={()=>useStore.getState().setMode('explore')} aria-label="Explore mode"
      className={`pbtn pix !min-h-[38px] !px-2 !text-[12px] ${mode==='explore'?'on':''}`}><Footprints size={14}/>Explore</button>
     <button onClick={()=>setModal('journal')} aria-label="Discovery journal"
      className="pbtn pix !min-h-[38px] !px-2 !text-[12px]"><BookOpen size={14}/>{found}/{totalDisc}</button>
    </div>
    <div className="ml-auto flex gap-1.5">
     <button className="pbtn pix !px-2" data-tip="Export PNG" aria-label="Export PNG" onClick={()=>setModal('export')}><Download size={16}/></button>
     <button className="pbtn pix !px-2" data-tip="World settings" aria-label="World settings" onClick={()=>setModal('settings')}><Settings2 size={16}/></button>
    </div>
   </div>
  </div>
  {/* desktop top-left: logo + world name */}
  <div className="absolute top-4 left-4 z-20 hidden sm:flex items-stretch gap-2">
   <button onClick={()=>setView('home')} className="panel pix px-2.5 py-2" aria-label="Home"><Wordmark small/></button>
   <div className="panel pix px-3 py-1.5 min-w-[190px]">
    <input value={name} onChange={e=>setName(e.target.value)} onBlur={()=>useStore.getState().rename(name.trim()||world.name)}
     aria-label="World name" className="bg-transparent font-pixel text-[11px] text-[#f4ecd8] outline-none w-full min-w-0 py-1"/>
    <p className="font-silk text-[11px] text-[#a9b4ac] truncate">seed #{world.seed} · {BIOMES[world.biome].name}{dirty?' · unsaved':''}</p>
   </div></div>
  {/* desktop top-center mode toggle */}
  <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 hidden sm:flex gap-1.5 panel pix p-1.5">
   <button onClick={()=>useStore.getState().setMode('creator')} data-tip="Creator mode" aria-label="Creator mode"
    className={`pbtn pix !min-h-[40px] !px-3 ${mode==='creator'?'on':''}`}><Hammer size={15}/><span>Create</span></button>
   <button onClick={()=>useStore.getState().setMode('explore')} data-tip="Explore mode — walk your island" aria-label="Explore mode"
    className={`pbtn pix !min-h-[40px] !px-3 ${mode==='explore'?'on':''}`}><Footprints size={15}/><span>Explore</span></button>
   <button onClick={()=>setModal('journal')} data-tip="Discovery journal" aria-label="Discovery journal"
    className="pbtn pix !min-h-[40px] !px-3"><BookOpen size={15}/>{found}/{totalDisc}</button>
  </div>
  {/* desktop top-right actions */}
  <div className="absolute top-4 right-4 z-20 hidden sm:flex gap-2">
   <button className="pbtn pix !px-3" data-tip="New random world" aria-label="New random world" onClick={()=>useStore.getState().generate()}><Dices size={17}/><span className="hidden xl:inline">Random</span></button>
   <button className="pbtn pix !px-3" data-tip="Save world (Ctrl+S)" aria-label="Save world (Ctrl+S)" onClick={()=>useStore.getState().saveCurrent()}><Save size={17}/><span className="hidden xl:inline">Save</span></button>
   <button className="pbtn pix !px-3" data-tip="Export PNG" aria-label="Export PNG" onClick={()=>setModal('export')}><Download size={17}/><span className="hidden xl:inline">Export</span></button>
   <button className="pbtn pix !px-3" data-tip="World settings" aria-label="World settings" onClick={()=>setModal('settings')}><Settings2 size={17}/></button>
   <button className="pbtn pix !px-3" data-tip="Menu" aria-label="Menu" onClick={()=>setModal('menu')}><Menu size={17}/></button>
  </div>
  {/* left tools (desktop) */}
  {mode==='creator'&&<div className="absolute left-4 top-1/2 -translate-y-1/2 z-20 hidden md:flex flex-col gap-1.5 panel pix p-1.5">
   {TOOLS.slice(0,3).map(toolBtn)}
   <div className="h-[3px] bg-[#06090d] mx-1 my-0.5"/>
   {TOOLS.slice(3).map(toolBtn)}
  </div>}
  {/* right map controls (collapsible) */}
  <div className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-1.5 panel pix p-1.5">
   <button className="pbtn pix !p-2 w-[42px]" data-tip="Zoom in (+)" onClick={()=>zoomEvent('in')} aria-label="Zoom in"><ZoomIn size={17}/></button>
   <button className="pbtn pix !p-2 w-[42px]" data-tip="Zoom out (−)" onClick={()=>zoomEvent('out')} aria-label="Zoom out"><ZoomOut size={17}/></button>
   <button className="pbtn pix !p-2 w-[42px]" data-tip="Fit world" onClick={()=>zoomEvent('fit')} aria-label="Fit world"><Maximize size={17}/></button>
   <button className={`pbtn pix !p-2 w-[42px] ${controlsOpen?'on':''}`} data-tip="Map controls" aria-expanded={controlsOpen}
    onClick={()=>setControlsOpen(!controlsOpen)} aria-label="Map controls"><Settings2 size={17}/></button>
   {controlsOpen&&<>
   <button className="pbtn pix !p-2 w-[42px]" data-tip="Center map" onClick={()=>zoomEvent('center')} aria-label="Center map"><LocateFixed size={17}/></button>
   <button className="pbtn pix !p-2 w-[42px]" data-tip="Reset zoom" onClick={()=>zoomEvent('reset')} aria-label="Reset zoom"><RotateCcw size={17}/></button>
   <button className={`pbtn pix !p-2 w-[42px] ${grid?'on':''}`} data-tip="Grid (G)" onClick={toggleGrid} aria-label="Toggle grid"><Grid3x3 size={17}/></button>
   <button className={`pbtn pix !p-2 w-[42px] ${prefs.coords?'on':''}`} data-tip="Coordinates" onClick={()=>setPrefs({coords:!prefs.coords})} aria-label="Toggle coordinates"><MapPin size={17}/></button>
   <button className={`pbtn pix !p-2 w-[42px] ${prefs.terrainInfo?'on':''}`} data-tip="Terrain info" onClick={()=>setPrefs({terrainInfo:!prefs.terrainInfo})} aria-label="Toggle terrain info"><InfoIcon size={17}/></button>
   <button className={`pbtn pix !p-2 w-[42px] ${prefs.npcs?'on':''}`} data-tip="Villagers" onClick={()=>setPrefs({npcs:!prefs.npcs})} aria-label="Toggle villagers"><Users size={17}/></button>
   <button className="pbtn pix !p-2 w-[42px]" data-tip="Full screen" aria-label="Full screen"
    onClick={()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.()}}><Expand size={17}/></button>
   </>}
   <div className="h-[3px] bg-[#06090d] mx-1 my-0.5"/>
   <button className="pbtn pix !p-2 w-[42px]" data-tip="Undo (Ctrl+Z)" onClick={()=>useStore.getState().undo()} aria-label="Undo"><Undo2 size={17}/></button>
   <button className="pbtn pix !p-2 w-[42px]" data-tip="Redo (Ctrl+Shift+Z)" onClick={()=>useStore.getState().redo()} aria-label="Redo"><Redo2 size={17}/></button>
  </div>
  {/* contextual bottom bar */}
  {mode==='explore'&&<ExploreDock nearby={nearby}/>}
  {mode==='creator'&&<div className="absolute bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100vw-16px)] sm:w-[min(880px,calc(100vw-32px))]">
   {selected&&<div className="panel pix px-3 py-2 mb-2 mx-auto w-fit font-silk text-[12px] anim-pop">
    {selected.type?`${selected.type} · tile ${selected.x}, ${selected.y}`:`${TERRAIN_NAMES[selected.terrain]} · tile ${selected.x}, ${selected.y}`}
    <button className="ml-2 text-[#a9b4ac] hover:text-white" onClick={()=>useStore.getState().select(null)} aria-label="Close selection"><X size={13}/></button></div>}
   <div className="panel pix px-2.5 py-2.5 w-full">
    {/* mobile tool dock: full-width grid, every tool visible, no scrolling */}
    <div className="grid grid-cols-10 gap-1 md:hidden mb-2">{TOOLS.map(([t,n,sprite,Icon])=>
     <button key={t} aria-label={n} title={n} onClick={()=>setTool(t)} className={`pbtn pix !p-0.5 !min-h-[42px] w-full ${tool===t?'on':''}`}>
      {t==='water'?<SpriteIcon terrain={T.WATER} biome={world.biome} className="w-full max-w-[30px] aspect-square"/>:sprite?<SpriteIcon kind={sprite} biome={world.biome} className="w-full max-w-[30px] aspect-square"/>:<Icon size={19}/>}</button>)}</div>
    {(tool==='brush')&&<div className="mb-2">
      <p className="font-silk text-[11px] text-[#a9b4ac] mb-1.5">Terrain tile — <span className="text-[#9bd65e]">{TERRAIN_NAMES[brushTerrain]}</span></p>
      <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 w-full">{TERRAIN_NAMES.map((n,i)=>
       <button key={i} data-tip={n} aria-label={n} title={n} onClick={()=>setBrush(i)}
        className={`pix border-[3px] w-full aspect-square p-0 overflow-hidden ${brushTerrain===i?'border-[#9bd65e] shadow-[0_0_0_2px_#16240f,3px_3px_0_rgba(0,0,0,.5)]':'border-[#06090d]'}`}>
        <SpriteIcon terrain={i} biome={world.biome} className="w-full h-full block"/></button>)}</div></div>}
    <div className="flex items-center gap-2 flex-wrap justify-center">
     <span className="font-silk text-[12px] text-[#9bd65e] hidden sm:inline">{TOOLS.find(t=>t[0]===tool)?.[1]}</span>
     {(tool==='brush'||tool==='eraser'||tool==='water')&&<div className="flex items-center gap-1">
       <span className="font-silk text-[11px] text-[#a9b4ac]">brush</span>
       {[1,2,3].map(n=><button key={n} onClick={()=>setBrushSize(n)} className={`pbtn pix !px-2.5 !min-h-[34px] ${brushSize===n?'on':''}`}>{n}</button>)}
       {['square','circle'].map(sh=><button key={sh} data-tip={sh+' brush'} aria-label={sh+' brush'}
        onClick={()=>useStore.getState().setBrushShape(sh)}
        className={`pbtn pix !px-2.5 !min-h-[34px] ${brushShape===sh?'on':''}`}>{sh==='square'?'■':'●'}</button>)}</div>}
     {['tree','rock','flower','structure','bush','lily'].includes(tool)&&<>
       <span className="pix border-[3px] border-[#9bd65e] shrink-0" data-tip="Placement preview">
        <SpriteIcon kind={tool==='structure'?'house':tool} biome={world.biome}/></span>
       <button className="pbtn pix !px-2.5 !min-h-[36px]" data-tip="Rotate / flip placement (R)"
        onClick={()=>useStore.getState().rotate()}>Rotate {rotation*90}°</button>
       <span className="font-silk text-[12px] text-[#a9b4ac] hidden sm:inline">grows on {allowedTerrain(tool==='structure'?'house':tool,world.biome).map(i=>TERRAIN_NAMES[i].toLowerCase()).join(', ')}</span></>}
     {tool==='select'&&<span className="font-silk text-[12px] text-[#a9b4ac]">drag to pan · tap a tile to inspect</span>}
     {tool==='eraser'&&<span className="font-silk text-[12px] text-[#a9b4ac]">tap objects or terrain to clear</span>}
     {tool==='water'&&<><span className="pix border-[3px] border-[#9bd65e] shrink-0"><SpriteIcon terrain={T.WATER} biome={world.biome}/></span><span className="font-silk text-[12px] text-[#a9b4ac]">paint water — objects that can't swim are removed</span></>}
     <span className="font-silk text-[11px] text-[#a9b4ac] ml-auto hidden md:inline">
      zoom {cursor?cursor.zoom+'%':'100%'}{prefs.coords?` · ${cursor&&cursor.x>=0&&cursor.y>=0&&cursor.x<world.size&&cursor.y<world.size?`${cursor.x}, ${cursor.y}`:'—, —'}`:''}{prefs.terrainInfo&&cursor?.terrain?` · ${cursor.terrain}`:''} · grid {grid?'on':'off'}</span>
    </div></div></div>}
  {modal==='settings'&&<Modal title="WORLD SETTINGS" wide onClose={()=>setModal(null)}><GeneratePanel onDone={()=>setModal(null)}/></Modal>}
  {modal==='export'&&<Modal title="EXPORT & SHARE" onClose={()=>setModal(null)}>
   <div className="flex justify-center mb-4"><img src={thumbnail(world,256)} alt="" className="w-44 h-44 pix border-[3px] border-[#06090d] [image-rendering:pixelated]"/></div>
   <label className="flex items-center gap-2.5 font-silk text-[13px]"><input type="checkbox" className="pcheck" checked={exportOpts.grid} onChange={e=>setExportOpts({grid:e.target.checked})}/>Include grid</label>
   <label className="flex items-center gap-2.5 font-silk text-[13px] mt-3"><input type="checkbox" className="pcheck" checked={exportOpts.caption} onChange={e=>setExportOpts({caption:e.target.checked})}/>Name + seed caption</label>
   <button className="pbtn primary pix w-full mt-5 !min-h-[48px]" onClick={()=>{exportPNG(world,exportOpts);useStore.getState().toastMsg('PNG exported');setModal(null)}}><Download size={16}/>Download PNG</button>
   <label className="flex items-center gap-2.5 font-silk text-[13px] mt-3"><input type="checkbox" className="pcheck" checked={exportOpts.hiRes} onChange={e=>setExportOpts({hiRes:e.target.checked})}/>High resolution</label>
   <label className="flex items-center gap-2.5 font-silk text-[13px] mt-3"><input type="checkbox" className="pcheck" checked={exportOpts.labels} onChange={e=>setExportOpts({labels:e.target.checked})}/>Discovery labels</label>
   <button className="pbtn pix w-full mt-2" onClick={()=>{exportInfoCard(world);useStore.getState().toastMsg('Info card exported')}}><ImagePlus size={15}/>Export info card</button>
   <button className="pbtn pix w-full mt-2" onClick={()=>{downloadJSON(world);useStore.getState().toastMsg('World data exported')}}><FileJson size={15}/>Export world data (JSON)</button>
   <button className="pbtn pix w-full mt-2" onClick={()=>{navigator.clipboard?.writeText(location.origin+location.pathname+'?seed='+world.seed);useStore.getState().toastMsg('Seed link copied')}}><Share2 size={15}/>Copy seed link</button>
  </Modal>}
  {modal==='journal'&&<Modal title="DISCOVERY JOURNAL" onClose={()=>setModal(null)}>
   <p className="font-silk text-[12px] text-[#a9b4ac]">Walk in Explore mode. {found} of {totalDisc} found on {world.name}.</p>
   <div className="grid gap-2 mt-4">{(world.discoveries||[]).map(d=>
    <div key={d.id} className={`pix border-[3px] border-[#06090d] p-3 ${d.found?'bg-[#1d2b1e]':'bg-[#10141b] opacity-70'}`}>
     <p className="font-silk text-[14px]">{d.found?'★ ':'☆ '}{d.found?d.title:'Undiscovered'}</p>
     <p className="text-[16px] text-[#c8d2c2] leading-snug mt-1">{d.found?d.desc:'Somewhere on this island…'}</p>
    </div>)}
   {totalDisc===0&&<p className="text-[17px]">No discoveries on this world yet. Generate a new island.</p>}
   </div></Modal>}
  {modal==='menu'&&<Modal title="MENU" onClose={()=>setModal(null)}>
   <div className="grid gap-2">
    {[['home','Home',HomeIcon],['explore','Explore worlds',Compass],['myworlds','My Worlds',LayoutGrid],['settings','Settings',Settings2],['about','About',InfoIcon]].map(([v,n,Icon])=>
     <button key={v} className="pbtn pix justify-start !min-h-[48px]" onClick={()=>{setModal(null);setView(v)}}><Icon size={17}/>{n}</button>)}
    <button className="pbtn pix justify-start !min-h-[48px]" onClick={()=>{setModal(null);useStore.getState().generate()}}><Dices size={17}/>New random world</button>
    <button className="pbtn pix justify-start !min-h-[48px]" onClick={()=>{setModal(null);useStore.getState().saveCurrent()}}><Save size={17}/>Save this world</button>
    <div className="font-silk text-[12px] text-[#a9b4ac] leading-relaxed pt-2">
     Shortcuts — Ctrl+S save · Ctrl+Z undo · Ctrl+Shift+Z redo · B brush · E eraser · G grid · +/− zoom</div>
   </div></Modal>}
 </main>}

function MyWorlds(){const saved=useStore(s=>s.saved),openWorld=useStore(s=>s.openWorld),setView=useStore(s=>s.setView);
 const [q,setQ]=useState('');const [editing,setEditing]=useState(null);const [deleting,setDeleting]=useState(null);
 const list=saved.filter(w=>w.name.toLowerCase().includes(q.toLowerCase())||String(w.seed).includes(q));
 return <main className="min-h-dvh dither pt-24 sm:pt-28 pb-28 md:pb-16 px-4 sm:px-6">
  <div className="max-w-[1200px] mx-auto">
  <div className="flex flex-wrap items-center gap-3"><div><p className="plabel">Your collection</p>
   <h1 className="font-pixel text-[18px] sm:text-[22px] mt-2.5">My Worlds</h1></div>
   <label className="pbtn pix cursor-pointer ml-auto"><Upload size={15}/>Import
    <input type="file" accept="application/json,.json" className="hidden" onChange={async e=>{
     const f=e.target.files?.[0];if(!f)return;
     try{useStore.getState().importWorld(parseWorldJSON(await f.text()))}
     catch(err){useStore.getState().toastMsg('Import failed: '+err.message)}e.target.value=''}}/></label>
   <div className="relative w-full sm:w-72"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a9b4ac]"/>
   <input className="pinput pix !pl-9" placeholder="Search name or seed" value={q} onChange={e=>setQ(e.target.value)}/></div></div>
  {saved.length===0?<div className="panel-solid pix mt-10 p-8 sm:p-12 text-center max-w-[560px] mx-auto anim-pop">
   <div className="flex justify-center"><LogoMark size={64}/></div>
   <p className="font-pixel text-[12px] text-[#9bd65e] mt-5">NO WORLDS YET</p>
   <p className="text-[18px] text-[#d8dfd2] mt-3 leading-snug">Generate an island you love, then press Save. It will live here, in your browser.</p>
   <button className="pbtn primary pix mt-6 !min-h-[50px] !px-5" onClick={newWorld}><Dices size={17}/>Generate your first world</button></div>
  :list.length===0?<p className="font-silk text-[#a9b4ac] mt-10">No worlds match “{q}”.</p>
  :<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-7">{list.map(w=>
   <div key={w.id} className="panel-solid pix overflow-hidden anim-pop">
    <img src={w.thumb} alt={w.name} className="w-full aspect-square object-cover [image-rendering:pixelated]"/>
    <div className="p-3.5 bg-[#141a22]">{editing===w.id?
     <div className="flex gap-2"><input autoFocus defaultValue={w.name} id={'rn-'+w.id} className="pinput pix"/>
      <button className="pbtn primary pix !px-3" aria-label="Confirm rename" onClick={()=>{useStore.getState().renameSaved(w.id,document.getElementById('rn-'+w.id).value.trim()||w.name);setEditing(null);useStore.getState().toastMsg('Renamed')}}><Check size={15}/></button></div>
     :<h3 className="font-silk text-[15px] truncate">{w.name}</h3>}
    <p className="font-silk text-[11px] text-[#a9b4ac] mt-1">seed #{w.seed} · {w.size}×{w.size} · {BIOMES[w.biome]?.name} · {(w.discoveries||[]).filter(d=>d.found).length}/{(w.discoveries||[]).length} discoveries · {new Date(w.savedAt).toLocaleDateString()}</p>
    <div className="flex gap-1.5 mt-3">
     <button className="pbtn primary pix flex-1" onClick={()=>openWorld(w)}><FolderOpen size={15}/>Open</button>
     <button className="pbtn pix !px-2.5" data-tip="Rename" aria-label="Rename" onClick={()=>setEditing(w.id)}><Pencil size={15}/></button>
     <button className="pbtn pix !px-2.5" data-tip="Duplicate" aria-label="Duplicate" onClick={()=>useStore.getState().duplicateWorld(w)}><CopyPlus size={15}/></button>
     <button className="pbtn danger pix !px-2.5" data-tip="Delete" aria-label="Delete" onClick={()=>setDeleting(w)}><Trash2 size={15}/></button>
    </div></div></div>)}</div>}
  </div>
  {deleting&&<Modal title="DELETE WORLD?" onClose={()=>setDeleting(null)}>
   <p className="text-[18px] leading-snug">Delete <b>{deleting.name}</b> (seed #{deleting.seed})? This cannot be undone.</p>
   <div className="flex gap-2 mt-5"><button className="pbtn pix flex-1" onClick={()=>setDeleting(null)}>Keep it</button>
   <button className="pbtn danger pix flex-1 !bg-[#7a322b] text-[#ffd9d2]" onClick={()=>{useStore.getState().deleteWorld(deleting.id);setDeleting(null)}}><Trash2 size={15}/>Delete</button></div>
  </Modal>}
 </main>}

function Info({kind}){const setView=useStore(s=>s.setView);const pages={
 about:['ABOUT SEEDISLE',<>Seedisle grows tiny pixel-art worlds from a seed. Simplex-noise terrain, six biomes, six world types, a tile editor, weather and time of day — all in your browser, no account. Same seed + same settings always grows the same island, so a seed link is a shareable world.<br/><br/>Sprites are original code-drawn pixel art in one consistent 16×16 top-down style (see ASSETS.md in the repo for provenance and the CC0 packs evaluated). Fonts: Pixelify Sans, Press Start 2P, Silkscreen (OFL). Built by Michael with AI assistance.</>],
 privacy:['PRIVACY',<>Seedisle has no accounts and no tracking. Saved worlds, settings and preferences stay in your browser's local storage on this device — nothing is uploaded to a server. Clearing browser data deletes saved worlds. The site is hosted on Vercel, which keeps standard server logs.</>],
 terms:['TERMS',<>Seedisle is provided as-is for personal, creative use. Worlds you generate and images you export are yours to use. Generation is procedural — every island is fictional. Don't misuse the service or attempt to disrupt hosting.</>]};
 const [title,body]=pages[kind];
 return <main className="min-h-dvh dither pt-24 sm:pt-28 pb-28 md:pb-16 px-4">
  <div className="panel-solid pix max-w-[720px] mx-auto p-5 sm:p-8 anim-pop">
   <div className="flex items-center gap-3"><LogoMark size={44}/><h1 className="font-pixel text-[14px] sm:text-[16px]">{title}</h1></div>
   <p className="text-[18px] text-[#d8dfd2] leading-relaxed mt-5">{body}</p>
   <p className="font-silk text-[12px] text-[#a9b4ac] mt-7">Last updated January 1, 2027</p>
   <div className="flex flex-wrap gap-2 mt-5">
    {[['about','About'],['privacy','Privacy'],['terms','Terms']].map(([v,n])=>
     <button key={v} onClick={()=>setView(v)} className={`pbtn pix ${kind===v?'on':''}`}>{n}</button>)}
    <a className="pbtn pix" href="https://github.com/MikeyMadeIt/seedisle" target="_blank" rel="noreferrer">GitHub</a>
   </div></div></main>}

export default function App(){const view=useStore(s=>s.view),setView=useStore(s=>s.setView),toasts=useStore(s=>s.toasts);
 const loading=useStore(s=>s.loading);const [boot,setBoot]=useState(true);const [bootProg,setBootProg]=useState(0);
 useEffect(()=>{ // gate: bar fills fully on screen before home appears; failsafe 4s
  const t0=performance.now();let raf,fontsReady=!document.fonts?.ready;
  if(document.fonts?.ready)document.fonts.ready.then(()=>{fontsReady=true});
  const tick=now=>{const el=now-t0;
   const p=Math.min((fontsReady||el>2200)?1:0.85,el/1500);
   setBootProg(p);
   if(p>=1&&el>=1650){setBoot(false);return}
   if(el>4000){setBoot(false);return}
   raf=requestAnimationFrame(tick)};
  raf=requestAnimationFrame(tick);
  return()=>cancelAnimationFrame(raf)},[]);
 useEffect(()=>{const h=e=>ambience.sfx(e.detail);addEventListener('seedisle-sfx',h);
  const unsub=useStore.subscribe((s,prev)=>{if(s.world.biome!==prev.world.biome||s.world.weather!==prev.world.weather)
   ambience.setScene(s.world.biome,s.world.weather)});
  return()=>{removeEventListener('seedisle-sfx',h);unsub()}},[]);
 useEffect(()=>{const h=e=>{const s=useStore.getState();const tag=document.activeElement?.tagName;const typing=tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA';
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();s.saveCurrent()}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?s.redo():s.undo()}
  else if(typing)return;
  else if(e.key==='+'||e.key==='=')zoomEvent('in');else if(e.key==='-')zoomEvent('out');
  else if(e.key.toLowerCase()==='g')s.toggleGrid();else if(e.key.toLowerCase()==='e'){if(s.mode==='explore')dispatchEvent(new CustomEvent('seedisle-interact'));else s.setTool('eraser')}
  else if(e.key.toLowerCase()==='b')s.setTool('brush');else if(e.key.toLowerCase()==='v')s.setTool('select');else if(e.key.toLowerCase()==='r')s.rotate()};
  addEventListener('keydown',h);return()=>removeEventListener('keydown',h)},[]);
 const bottom=[['home','Home',HomeIcon],['generator','Create',Sparkles],['explore','Explore',Compass],['myworlds','Worlds',LayoutGrid],['about','About',InfoIcon]];
 const inEditor=view==='generator';
 return <div className={`min-h-dvh bg-[#0a0e13] text-[#f4ecd8] ${boot?'':'anim-fade'}`}>
  {!boot&&!inEditor&&<TopNav/>}
  {!boot&&<>{view==='home'&&<Home/>}{inEditor&&<Generator/>}{view==='myworlds'&&<MyWorlds/>}{view==='explore'&&<ExplorePage/>}{view==='settings'&&<SettingsPage/>}</>}
  {['about','privacy','terms'].includes(view)&&<Info kind={view}/>}
  {!boot&&!inEditor&&<footer className="border-t-[3px] border-[#06090d] bg-[#10141b] pb-[92px] md:pb-0">
   <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap gap-x-4 gap-y-3 items-center">
    <Wordmark small/><span className="font-silk text-[12px] text-[#a9b4ac]">© 2027 Seedisle · Built by Michael</span>
    <span className="grid grid-cols-4 gap-2 w-full sm:w-auto sm:ml-auto sm:flex">{[['about','About'],['privacy','Privacy'],['terms','Terms']].map(([v,n])=>
     <button key={v} onClick={()=>setView(v)} className="pbtn pix !min-h-[38px]">{n}</button>)}
     <a className="pbtn pix !min-h-[38px]" href="https://github.com/MikeyMadeIt/seedisle" target="_blank" rel="noreferrer">GitHub</a></span>
   </div></footer>}
  {!boot&&!inEditor&&<nav className="md:hidden fixed bottom-3 inset-x-3 z-40 panel pix pb-[env(safe-area-inset-bottom)]">
   <div className="grid grid-cols-5 p-1.5 gap-1.5">{bottom.map(([v,n,Icon])=><button key={v} onClick={()=>setView(v)}
    className={`pbtn pix flex-col !gap-1 !min-h-[52px] !text-[11px] ${view===v?'on':''}`}><Icon size={19}/>{n}</button>)}</div></nav>}
  {(boot||loading)&&<LoadingScreen loading={loading} bootProg={boot?bootProg:null}/>}
  <div className="fixed top-[132px] sm:top-[86px] left-1/2 -translate-x-1/2 z-[80] flex flex-col items-center gap-2 pointer-events-none w-[min(94vw,520px)]">
   {toasts.map(t=><div key={t.id} className="panel pix px-4 py-2.5 font-silk text-[13px] flex items-center gap-2 anim-toast text-center">
    <Check size={15} className="text-[#9bd65e] shrink-0"/><span>{t.msg}</span></div>)}
  </div>
 </div>}
