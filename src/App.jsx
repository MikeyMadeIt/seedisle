import {useEffect,useRef,useState} from 'react';
import {Dices,Save,Download,Copy,Search,Trash2,FolderOpen,CopyPlus,Pencil,Home as HomeIcon,Sparkles,LayoutGrid,Info as InfoIcon,ZoomIn,ZoomOut,Maximize,Grid3x3,Undo2,Redo2,MousePointer2,Paintbrush,Eraser,Waves,Settings2,X,Check,Sun,CloudRain,CloudSnow,Cloud,Sunrise,Sunset,Moon,SunDim,Menu,ArrowLeft,Share2,Footprints,Hammer,BookOpen,Volume2,VolumeX,Upload,FileJson,ImagePlus,Wand2,Hand} from 'lucide-react';
import {useStore} from './store/worldStore.js';
import WorldCanvas,{zoomEvent} from './components/WorldCanvas.jsx';
import {BIOMES,GEN_TYPES,TERRAIN_NAMES,T} from './engine/biomes.js';
import {generateWorld,PRESETS} from './engine/terrainGenerator.js';
import {thumbnail,drawTile,drawObject} from './engine/renderer.js';
import {exportPNG} from './utils/export.js';
import {randomSeed} from './utils/random.js';
import {downloadJSON,parseWorldJSON,exportInfoCard} from './utils/worldData.js';
import {ambience} from './audio/ambience.js';

export function LogoMark({size=38}){return <img src="/logo.svg" width={size} height={size} alt="" aria-hidden className="pix border-[3px] border-[#06090d] shadow-[3px_3px_0_rgba(0,0,0,.5)] [image-rendering:pixelated]"/>}
function Wordmark({small}){return <span className="flex items-center gap-2.5 min-w-0"><LogoMark size={small?34:42}/>
 <span className="text-left leading-none"><span className="block font-pixel text-[13px] sm:text-[15px] text-[#f4ecd8] drop-shadow-[2px_2px_0_#06090d]">SEEDISLE</span>
 <span className="hidden sm:block font-silk text-[11px] text-[#9bd65e] mt-1.5">small worlds · endless possibilities</span></span></span>}

function SpriteIcon({kind,biome='forest',terrain}){const ref=useRef(null);
 useEffect(()=>{const c=ref.current,ctx=c.getContext('2d');ctx.clearRect(0,0,32,32);
  drawTile(ctx,terrain??T.GRASS,0,0,32,biome,'icon',0);
  if(kind)drawObject(ctx,{type:kind,x:0,y:0,v:1},32,biome,'afternoon',0)},[kind,biome,terrain]);
 return <canvas ref={ref} width={32} height={32} aria-hidden className="w-8 h-8 [image-rendering:pixelated]"/>}

function MiniWorld({seed,biome,genType,onClick,title,className=''}){const ref=useRef(null);
 useEffect(()=>{const w=generateWorld(seed,{size:48,biome,genType,islandSize:68,variation:55,waterLevel:40,vegetation:58,rocks:35,randomness:50});
  const img=new Image();img.onload=()=>{const c=ref.current;if(c){const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(img,0,0,c.width,c.height)}};img.src=thumbnail(w,384)},[seed,biome,genType]);
 return <button onClick={onClick} className={`text-left group pix panel overflow-hidden ${className}`}>
  <span className="block overflow-hidden"><canvas ref={ref} width={384} height={384} className="w-full aspect-square [image-rendering:pixelated] group-hover:scale-[1.03] transition-transform duration-150"/></span>
  <span className="block px-3 py-2.5 bg-[#141a22]"><span className="block font-silk text-[13px] truncate">{title}</span>
  <span className="block font-silk text-[11px] text-[#a9b4ac]">{BIOMES[biome].name} · seed #{seed}</span></span></button>}

const openSeed=(seed,biome,genType)=>{const s=useStore.getState();s.updateSettings({biome,genType});s.generate(seed,{...s.settings,biome,genType});s.setView('generator')};
const newWorld=()=>{const s=useStore.getState();s.generate();s.setView('generator')};

function TopNav(){const view=useStore(s=>s.view),setView=useStore(s=>s.setView);
 const nav=[['home','Home',HomeIcon],['generator','Create',Sparkles],['myworlds','My Worlds',LayoutGrid],['about','About',InfoIcon]];
 return <header className="fixed top-0 inset-x-0 z-40 pointer-events-none"><div className="flex items-start gap-2 p-2.5 sm:p-4">
  <button onClick={()=>setView('home')} className="panel pix px-3 py-2 pointer-events-auto" aria-label="Seedisle home"><Wordmark small/></button>
  <nav className="ml-auto hidden md:flex gap-2 pointer-events-auto">{nav.map(([v,n,Icon])=>
   <button key={v} onClick={()=>setView(v)} className={`pbtn pix ${view===v?'on':''}`}><Icon size={15}/>{n}</button>)}
   <button className="pbtn primary pix" onClick={newWorld}><Dices size={16}/>New world</button></nav>
  <button className="pbtn primary pix ml-auto md:!hidden pointer-events-auto" onClick={newWorld}><Dices size={16}/>New</button>
 </div></header>}

function Home(){const setView=useStore(s=>s.setView),saved=useStore(s=>s.saved),openWorld=useStore(s=>s.openWorld);
 const featured=[['777','tropical','island','Shellgarden Shores'],['20270101','forest','island','Amberhollow'],['4242','volcanic','mountain','Ember Peak'],['8888','snow','archipelago','Frost Isles']];
 const heroRef=useRef(null);
 useEffect(()=>{const w=generateWorld('20270101',{size:64,biome:'forest',genType:'island',islandSize:72,variation:55,waterLevel:38,vegetation:60,rocks:35,randomness:50});
  const img=new Image();img.onload=()=>{const c=heroRef.current;if(!c)return;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
   const s=Math.max(c.width,c.height);x.drawImage(img,(c.width-s)/2,(c.height-s)/2,s,s)};img.src=thumbnail(w,768)},[]);
 return <main className="bg-[#0a0e13]">
  <section className="relative h-[100dvh] overflow-hidden">
   <canvas ref={heroRef} width={1200} height={900} className="absolute inset-0 w-full h-full [image-rendering:pixelated]" aria-hidden/>
   <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,14,19,.82)_0%,rgba(10,14,19,.45)_46%,transparent_75%)]"/>
   <div className="relative z-10 h-full flex items-end sm:items-center px-4 sm:px-10 pb-24 sm:pb-0">
    <div className="panel pix max-w-[520px] p-5 sm:p-7 anim-pop">
     <p className="plabel">Procedural pixel worlds</p>
     <h1 className="font-pixel text-[22px] sm:text-[30px] leading-[1.35] mt-4 text-[#f4ecd8]">Build a world<br/>of your own.</h1>
     <p className="text-[19px] leading-snug text-[#d8dfd2] mt-4">Generate, customize, and explore tiny pixel-art worlds. Every seed grows a different island.</p>
     <div className="flex flex-wrap gap-2.5 mt-6">
      <button className="pbtn primary pix !min-h-[50px] !px-5 !text-[15px]" onClick={newWorld}><Dices size={18}/>Create a World</button>
      <button className="pbtn pix !min-h-[50px] !px-5" onClick={()=>setView('myworlds')}><LayoutGrid size={16}/>My Worlds</button></div>
     <p className="font-silk text-[12px] text-[#a9b4ac] mt-4">No account · worlds save in your browser · same seed, same island</p>
    </div></div>
   <button onClick={()=>openSeed('20270101','forest','island')} className="pchip pix absolute bottom-20 sm:bottom-6 right-4 z-10 hover:text-[#9bd65e]">Today's island · seed #20270101 →</button>
  </section>
  <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 pb-28 md:pb-16">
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
   <div className="grid sm:grid-cols-3 gap-3 sm:gap-4 mt-12">
    {[['01 · GROW','Pick a biome and a seed. Simplex-noise terrain grows a unique island — rivers, forests, villages and all.'],
      ['02 · EXPLORE','Walk your island as a tiny explorer. Find the stone circle, the moonbloom, the high peak.'],
      ['03 · KEEP','Save worlds in your browser, share the seed link, export a crisp PNG for your wallpaper.']].map(([t,d])=>
     <div key={t} className="panel-solid pix p-5"><h3 className="font-pixel text-[11px] text-[#9bd65e]">{t}</h3>
      <p className="text-[17px] leading-snug text-[#d8dfd2] mt-3">{d}</p></div>)}
   </div>
  </section></main>}

const TOOLS=[
 ['select','Select / pan',null,MousePointer2,'V'],['brush','Terrain brush',null,Paintbrush,'B'],['eraser','Eraser',null,Eraser,'E'],
 ['tree','Plant tree','tree',null,''],['rock','Place rock','rock',null,''],['flower','Plant flower','flower',null,''],
 ['water','Paint water',null,Waves,''],['structure','Build house','house',null,'']];

function Slider({name,k}){const settings=useStore(s=>s.settings),update=useStore(s=>s.updateSettings);
 return <label className="block"><span className="flex justify-between font-silk text-[13px]"><span>{name}</span><span className="text-[#9bd65e]">{settings[k]}</span></span>
 <input type="range" min={0} max={100} value={settings[k]} onChange={e=>update({[k]:+e.target.value})} aria-label={name}/></label>}

function EnvControls(){const world=useStore(s=>s.world),setEnv=useStore(s=>s.setEnv);
 const times=[['morning',Sunrise,'Morning'],['afternoon',SunDim,'Day'],['sunset',Sunset,'Sunset'],['night',Moon,'Night']];
 const weathers=[['clear',Sun,'Clear'],['cloudy',Cloud,'Cloudy'],['rain',CloudRain,'Rain'],['snow',CloudSnow,'Snow']];
 const row=(items,key)=><div className="grid grid-cols-4 gap-1.5 mt-2">{items.map(([v,Icon,n])=>
  <button key={v} data-tip={n} onClick={()=>setEnv({[key]:v})} className={`pbtn pix !px-1 flex-col !gap-1 !min-h-[52px] !text-[11px] ${world[key]===v?'on':''}`}><Icon size={17}/>{n}</button>)}</div>;
 const animate=useStore(s=>s.animate),toggleAnimate=useStore(s=>s.toggleAnimate);
 return <div className="space-y-4"><div><p className="plabel">Time of day</p>{row(times,'time')}</div>
 <div><p className="plabel">Weather</p>{row(weathers,'weather')}</div>
 <label className="flex items-center gap-2.5 font-silk text-[13px] cursor-pointer">
  <input type="checkbox" className="pcheck" checked={animate} onChange={toggleAnimate}/>
  Animated water &amp; trees</label></div>}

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
    onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);onMove(e)}}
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

function Generator(){const world=useStore(s=>s.world),tool=useStore(s=>s.tool),setTool=useStore(s=>s.setTool);
 const grid=useStore(s=>s.grid),toggleGrid=useStore(s=>s.toggleGrid),brushTerrain=useStore(s=>s.brushTerrain),setBrush=useStore(s=>s.setBrushTerrain);
 const brushSize=useStore(s=>s.brushSize),setBrushSize=useStore(s=>s.setBrushSize),rotation=useStore(s=>s.rotation),selected=useStore(s=>s.selected),dirty=useStore(s=>s.dirty);
 const setView=useStore(s=>s.setView),exportOpts=useStore(s=>s.exportOpts),setExportOpts=useStore(s=>s.setExportOpts);
 const [modal,setModal]=useState(null);const [cursor,setCursor]=useState(null);const [loading,setLoading]=useState(false);
 const mode=useStore(s=>s.mode),nearby=useStore(s=>s.nearby);
 const found=(world.discoveries||[]).filter(d=>d.found).length,totalDisc=(world.discoveries||[]).length;
 const prevSeed=useRef(world.seed);
 useEffect(()=>{if(prevSeed.current!==world.seed){prevSeed.current=world.seed;setLoading(true);const t=setTimeout(()=>setLoading(false),450);return()=>clearTimeout(t)}},[world.seed]);
 useEffect(()=>{const h=e=>setCursor(e.detail);addEventListener('seedisle-cursor',h);return()=>removeEventListener('seedisle-cursor',h)},[]);
 const [name,setName]=useState(world.name);useEffect(()=>setName(world.name),[world.name]);
 const toolBtn=([t,n,sprite,Icon,key])=><button key={t} data-tip={n+(key?` (${key})`:'')} data-tip-pos="right" aria-label={n} onClick={()=>setTool(t)}
   className={`pbtn pix !p-1.5 !min-h-[46px] w-[46px] ${tool===t?'on':''}`}>{sprite?<SpriteIcon kind={sprite} biome={world.biome}/>:<Icon size={20}/>}</button>;
 return <main className="fixed inset-0 overflow-hidden bg-[#0d3a5c]">
  <WorldCanvas/>
  {/* top-left: logo + world name */}
  <div className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 z-20 flex items-stretch gap-2">
   <button onClick={()=>setView('home')} className="panel pix px-2.5 py-2 hidden sm:block" aria-label="Home"><Wordmark small/></button>
   <button onClick={()=>setView('home')} className="panel pix p-1.5 sm:hidden" aria-label="Home"><LogoMark size={34}/></button>
   <div className="panel pix px-2.5 py-1.5 min-w-0 w-[118px] sm:w-auto">
    <input value={name} onChange={e=>setName(e.target.value)} onBlur={()=>useStore.getState().rename(name.trim()||world.name)}
     aria-label="World name" className="bg-transparent font-pixel text-[10px] sm:text-[11px] text-[#f4ecd8] outline-none w-full min-w-0 py-1"/>
    <p className="font-silk text-[11px] text-[#a9b4ac] truncate">seed #{world.seed} · {BIOMES[world.biome].name}{dirty?' · unsaved':''}</p>
   </div></div>
  {/* top-center info (desktop) */}
  <div className="absolute top-[74px] sm:top-4 left-1/2 -translate-x-1/2 z-20 flex gap-1.5 panel pix p-1.5">
   <button onClick={()=>useStore.getState().setMode('creator')} data-tip="Creator mode" aria-label="Creator mode"
    className={`pbtn pix !min-h-[40px] !px-3 ${mode==='creator'?'on':''}`}><Hammer size={15}/><span className="hidden sm:inline">Create</span></button>
   <button onClick={()=>useStore.getState().setMode('explore')} data-tip="Explore mode — walk your island" aria-label="Explore mode"
    className={`pbtn pix !min-h-[40px] !px-3 ${mode==='explore'?'on':''}`}><Footprints size={15}/><span className="hidden sm:inline">Explore</span></button>
   <button onClick={()=>setModal('journal')} data-tip="Discovery journal" aria-label="Discovery journal"
    className="pbtn pix !min-h-[40px] !px-3"><BookOpen size={15}/>{found}/{totalDisc}</button>
  </div>
  {/* top-right actions */}
  <div className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-20 flex gap-2">
   <button className="pbtn pix !px-3 max-sm:!hidden" data-tip="New random world" aria-label="New random world" onClick={()=>useStore.getState().generate()}><Dices size={17}/><span className="hidden xl:inline">Random</span></button>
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
  {/* right zoom stack */}
  <div className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-1.5 panel pix p-1.5">
   <button className="pbtn pix !p-2 w-[42px]" data-tip="Zoom in (+)" onClick={()=>zoomEvent('in')} aria-label="Zoom in"><ZoomIn size={17}/></button>
   <button className="pbtn pix !p-2 w-[42px]" data-tip="Zoom out (−)" onClick={()=>zoomEvent('out')} aria-label="Zoom out"><ZoomOut size={17}/></button>
   <button className="pbtn pix !p-2 w-[42px]" data-tip="Fit world" onClick={()=>zoomEvent('fit')} aria-label="Fit world"><Maximize size={17}/></button>
   <button className={`pbtn pix !p-2 w-[42px] ${grid?'on':''}`} data-tip="Grid (G)" onClick={toggleGrid} aria-label="Toggle grid"><Grid3x3 size={17}/></button>
   <div className="h-[3px] bg-[#06090d] mx-1 my-0.5"/>
   <button className="pbtn pix !p-2 w-[42px]" data-tip="Undo (Ctrl+Z)" onClick={()=>useStore.getState().undo()} aria-label="Undo"><Undo2 size={17}/></button>
   <button className="pbtn pix !p-2 w-[42px]" data-tip="Redo (Ctrl+Shift+Z)" onClick={()=>useStore.getState().redo()} aria-label="Redo"><Redo2 size={17}/></button>
  </div>
  {/* contextual bottom bar */}
  {mode==='explore'&&<ExploreDock nearby={nearby}/>}
  {mode==='creator'&&<div className="absolute bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100vw-16px)] sm:w-auto max-w-[860px]">
   {selected&&<div className="panel pix px-3 py-2 mb-2 mx-auto w-fit font-silk text-[12px] anim-pop">
    {selected.type?`${selected.type} · tile ${selected.x}, ${selected.y}`:`${TERRAIN_NAMES[selected.terrain]} · tile ${selected.x}, ${selected.y}`}
    <button className="ml-2 text-[#a9b4ac] hover:text-white" onClick={()=>useStore.getState().select(null)} aria-label="Close selection"><X size={13}/></button></div>}
   <div className="panel pix px-2.5 py-2">
    {/* mobile tool dock */}
    <div className="flex md:hidden gap-1.5 overflow-x-auto pb-1">{TOOLS.map(([t,n,sprite,Icon])=>
     <button key={t} aria-label={n} onClick={()=>setTool(t)} className={`pbtn pix !p-1.5 !min-h-[48px] w-[48px] shrink-0 ${tool===t?'on':''}`}>
      {sprite?<SpriteIcon kind={sprite} biome={world.biome}/>:<Icon size={20}/>}</button>)}</div>
    <div className="flex items-center gap-2 flex-wrap justify-center">
     <span className="font-silk text-[12px] text-[#9bd65e] hidden sm:inline">{TOOLS.find(t=>t[0]===tool)?.[1]}</span>
     {(tool==='brush')&&<div className="flex gap-1 overflow-x-auto max-w-[52vw] sm:max-w-none py-0.5">{TERRAIN_NAMES.map((n,i)=>
       <button key={i} data-tip={n} aria-label={n} onClick={()=>setBrush(i)} className={`pix border-[3px] shrink-0 ${brushTerrain===i?'border-[#9bd65e]':'border-[#06090d]'}`}>
        <SpriteIcon terrain={i} biome={world.biome}/></button>)}</div>}
     {(tool==='brush'||tool==='eraser'||tool==='water')&&<div className="flex items-center gap-1">
       <span className="font-silk text-[11px] text-[#a9b4ac]">brush</span>
       {[1,2,3].map(n=><button key={n} onClick={()=>setBrushSize(n)} className={`pbtn pix !px-2.5 !min-h-[34px] ${brushSize===n?'on':''}`}>{n}</button>)}</div>}
     {['tree','rock','flower','structure'].includes(tool)&&<>
       <span className="pix border-[3px] border-[#9bd65e] shrink-0" data-tip="Placement preview">
        <SpriteIcon kind={tool==='structure'?'house':tool} biome={world.biome}/></span>
       <button className="pbtn pix !px-2.5 !min-h-[36px]" data-tip="Rotate / flip placement (R)"
        onClick={()=>useStore.getState().rotate()}>Rotate {rotation*90}°</button>
       <span className="font-silk text-[12px] text-[#a9b4ac] hidden sm:inline">tap a tile to place</span></>}
     {tool==='select'&&<span className="font-silk text-[12px] text-[#a9b4ac]">drag to pan · tap a tile to inspect</span>}
     <span className="font-silk text-[11px] text-[#a9b4ac] ml-auto hidden md:inline">
      zoom {cursor?cursor.zoom+'%':'100%'} · {cursor&&cursor.x>=0&&cursor.y>=0&&cursor.x<world.size&&cursor.y<world.size?`${cursor.x}, ${cursor.y}`:'—, —'} · grid {grid?'on':'off'}</span>
    </div></div></div>}
  {loading&&<div className="absolute inset-0 z-30 grid place-items-center bg-[#0a0e13]/45 pointer-events-none">
   <div className="panel pix px-5 py-4 text-center anim-pop"><div className="flex gap-1.5 justify-center">
    {[0,1,2,3,4].map(i=><span key={i} className="loadblock w-3.5 h-3.5 bg-[#9bd65e] border-2 border-[#06090d]" style={{animationDelay:(i*0.12)+'s'}}/>)}</div>
    <p className="font-pixel text-[10px] mt-3">GROWING {world.name.toUpperCase()}</p></div></div>}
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
    {[['home','Home',HomeIcon],['myworlds','My Worlds',LayoutGrid],['about','About',InfoIcon]].map(([v,n,Icon])=>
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
    <p className="font-silk text-[11px] text-[#a9b4ac] mt-1">seed #{w.seed} · {w.size}×{w.size} · {BIOMES[w.biome]?.name} · {new Date(w.savedAt).toLocaleDateString()}</p>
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

export default function App(){const view=useStore(s=>s.view),setView=useStore(s=>s.setView),toast=useStore(s=>s.toast);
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
 const bottom=[['home','Home',HomeIcon],['generator','Create',Sparkles],['myworlds','Worlds',LayoutGrid],['about','About',InfoIcon]];
 const inEditor=view==='generator';
 return <div className="min-h-dvh bg-[#0a0e13] text-[#f4ecd8]">
  {!inEditor&&<TopNav/>}
  {view==='home'&&<Home/>}{inEditor&&<Generator/>}{view==='myworlds'&&<MyWorlds/>}
  {['about','privacy','terms'].includes(view)&&<Info kind={view}/>}
  {!inEditor&&<footer className="hidden md:block border-t-[3px] border-[#06090d] bg-[#10141b]">
   <div className="max-w-[1200px] mx-auto px-6 py-6 flex flex-wrap gap-4 items-center">
    <Wordmark small/><span className="font-silk text-[12px] text-[#a9b4ac]">© 2027 Seedisle · Built by Michael</span>
    <span className="ml-auto flex gap-2">{[['about','About'],['privacy','Privacy'],['terms','Terms']].map(([v,n])=>
     <button key={v} onClick={()=>setView(v)} className="pbtn pix !min-h-[38px]">{n}</button>)}
     <a className="pbtn pix !min-h-[38px]" href="https://github.com/MikeyMadeIt/seedisle" target="_blank" rel="noreferrer">GitHub</a></span>
   </div></footer>}
  {!inEditor&&<nav className="md:hidden fixed bottom-3 inset-x-3 z-40 panel pix pb-[env(safe-area-inset-bottom)]">
   <div className="grid grid-cols-4 p-1.5 gap-1.5">{bottom.map(([v,n,Icon])=><button key={v} onClick={()=>setView(v)}
    className={`pbtn pix flex-col !gap-1 !min-h-[52px] !text-[11px] ${view===v?'on':''}`}><Icon size={19}/>{n}</button>)}</div></nav>}
  {toast&&<div className="fixed left-1/2 bottom-32 md:bottom-24 z-[80] panel pix px-4 py-2.5 font-silk text-[13px] flex items-center gap-2 anim-toast -translate-x-1/2">
   <Check size={15} className="text-[#9bd65e]"/>{toast}</div>}
 </div>}
