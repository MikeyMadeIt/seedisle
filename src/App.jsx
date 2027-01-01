import {useEffect,useMemo,useRef,useState} from 'react';
import {Dices,Save,Download,Copy,Search,Trash2,FolderOpen,CopyPlus,Pencil,Home as HomeIcon,Sparkles,LayoutGrid,Info as InfoIcon,Shield,FileText,ZoomIn,ZoomOut,Maximize,Grid3x3,Undo2,Redo2,MousePointer2,Paintbrush,Eraser,TreePine,Mountain,Flower2,Waves,House,Settings2,ArrowLeft,X,Check,Share2,Sun,CloudRain,CloudSnow,Cloud,Sunrise,Sunset,Moon,SunDim} from 'lucide-react';
import {useStore} from './store/worldStore.js';
import WorldCanvas,{zoomEvent} from './components/WorldCanvas.jsx';
import {BIOMES,GEN_TYPES,TERRAIN_NAMES,T} from './engine/biomes.js';
import {generateWorld} from './engine/terrainGenerator.js';
import {thumbnail} from './engine/renderer.js';
import {exportPNG} from './utils/export.js';
import {randomSeed} from './utils/random.js';

const btn="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#21262F] border border-[#2C333E] text-sm text-[#E8E8E8] hover:border-[#A8D08D] transition active:scale-[.98] min-h-[40px]";
const primary="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#A8D08D] text-[#16240f] font-semibold text-sm hover:brightness-110 transition active:scale-[.98] min-h-[44px]";
const input="w-full bg-[#111318] border border-[#2C333E] rounded-lg px-3 py-2 text-sm text-[#E8E8E8] outline-none focus:border-[#A8D08D]";
const label="text-[11px] font-semibold tracking-widest uppercase text-[#9AA3AD]";

function Logo(){return <button onClick={()=>useStore.getState().setView('home')} className="flex items-center gap-2.5 shrink-0">
 <svg width="34" height="34" viewBox="0 0 16 16" className="rounded-md" aria-hidden><rect width="16" height="16" fill="#1f7fb8"/><rect y="9" width="16" height="7" fill="#14507e"/><rect x="3" y="7" width="10" height="3" fill="#e8d29a"/><rect x="4" y="5" width="8" height="3" fill="#58b368"/><rect x="7" y="2" width="2" height="4" fill="#22713f"/><rect x="6" y="1" width="4" height="3" fill="#2e9d57"/><rect x="11" y="8" width="2" height="3" fill="#f3e5cf"/><rect x="10" y="7" width="4" height="1" fill="#c94f42"/></svg>
 <span className="text-left leading-none"><span className="block font-bold text-[17px] tracking-tight">Seedisle</span><span className="hidden sm:block text-[10px] text-[#9AA3AD] mt-0.5">Small worlds. Endless possibilities.</span></span></button>}

function Header(){const view=useStore(s=>s.view),setView=useStore(s=>s.setView);
 const nav=[['home','Home',HomeIcon],['generator','Generator',Sparkles],['myworlds','My Worlds',LayoutGrid]];
 return <header className="sticky top-0 z-40 bg-[#111318]/95 backdrop-blur border-b border-[#2C333E]">
  <div className="max-w-[1500px] mx-auto px-3 sm:px-5 h-14 flex items-center gap-3"><Logo/>
   <nav className="ml-auto hidden md:flex gap-1">{nav.map(([v,n,Icon])=><button key={v} onClick={()=>setView(v)} className={`px-3 py-2 rounded-lg text-sm flex items-center gap-2 ${view===v?'bg-[#21262F] text-[#A8D08D]':'text-[#9AA3AD] hover:text-white'}`}><Icon size={16}/>{n}</button>)}</nav>
   <button className={primary+' ml-auto md:ml-2'} onClick={()=>{useStore.getState().generate();setView('generator')}}><Dices size={17}/>Generate</button>
  </div></header>}

function MiniWorld({seed,biome,genType,onClick,title}){const ref=useRef(null);
 useEffect(()=>{const w=generateWorld(seed,{size:48,biome,genType,islandSize:65,variation:55,waterLevel:42,vegetation:55,rocks:35,randomness:50});const img=new Image();img.onload=()=>{const c=ref.current;if(c)c.getContext('2d').drawImage(img,0,0,c.width,c.height)};img.src=thumbnail(w,288)},[seed,biome,genType]);
 return <button onClick={onClick} className="text-left group"><span className="block overflow-hidden rounded-xl border border-[#2C333E] group-hover:border-[#A8D08D] transition"><canvas ref={ref} width={288} height={288} className="w-full aspect-square [image-rendering:pixelated]"/></span>
 <span className="block mt-2 text-sm font-medium">{title}</span><span className="block text-xs text-[#9AA3AD]">{BIOMES[biome].name} · Seed #{seed}</span></button>}

function Home(){const setView=useStore(s=>s.setView),saved=useStore(s=>s.saved),openWorld=useStore(s=>s.openWorld);
 const featured=[['777','tropical','island','Shellgarden Shores'],['20270101','forest','island','Amberhollow'],['4242','volcanic','mountain','Ember Peak'],['8888','snow','archipelago','Frost Isles']];
 const openSeed=(seed,biome,genType)=>{const s=useStore.getState();s.updateSettings({biome,genType});s.generate(seed,{...s.settings,biome,genType});setView('generator')};
 return <main className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-28 md:pb-16">
  <section className="pt-10 sm:pt-16 grid md:grid-cols-2 gap-8 items-center">
   <div><p className="font-pixel text-[10px] text-[#A8D08D] tracking-wider">PROCEDURAL PIXEL WORLDS</p>
   <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mt-4 leading-[1.02]">Build a world of your own.</h1>
   <p className="text-[#9AA3AD] mt-4 text-base sm:text-lg leading-relaxed">Generate, customize, and explore tiny pixel-art worlds.</p>
   <div className="flex flex-wrap gap-3 mt-7"><button className={primary} onClick={()=>{useStore.getState().generate();setView('generator')}}><Dices size={18}/>Create a World</button>
   <button className={btn} onClick={()=>setView('myworlds')}><LayoutGrid size={16}/>Explore My Worlds</button></div>
   <p className="text-xs text-[#9AA3AD] mt-4">No account. Worlds save in your browser.</p></div>
   <MiniWorld seed="20270101" biome="forest" genType="island" title="Today's island — tap to open" onClick={()=>openSeed('20270101','forest','island')}/>
  </section>
  <section className="mt-14"><h2 className="text-xl font-bold">Featured worlds</h2>
   <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">{featured.map(([seed,b,g,t])=><MiniWorld key={seed} seed={seed} biome={b} genType={g} title={t} onClick={()=>openSeed(seed,b,g)}/>)}</div></section>
  {saved.length>0&&<section className="mt-12"><h2 className="text-xl font-bold">Recently created</h2>
   <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">{saved.slice(0,4).map(w=><button key={w.id} onClick={()=>openWorld(w)} className="text-left"><img src={w.thumb} alt="" className="w-full aspect-square rounded-xl border border-[#2C333E] [image-rendering:pixelated]"/><span className="block mt-2 text-sm font-medium">{w.name}</span><span className="block text-xs text-[#9AA3AD]">Seed #{w.seed}</span></button>)}</div></section>}
  <section className="mt-14 grid sm:grid-cols-3 gap-4">
   {[['1 · Grow','Pick a biome and seed. Simplex-noise terrain grows a unique island every time.'],['2 · Shape','Paint terrain, plant trees, raise houses. Undo anything. Change time and weather.'],['3 · Keep','Save worlds in your browser, share the seed link, export a crisp PNG.']].map(([t,d])=>
   <div key={t} className="bg-[#191D24] border border-[#2C333E] rounded-xl p-5"><h3 className="font-bold text-[#A8D08D]">{t}</h3><p className="text-sm text-[#9AA3AD] mt-2 leading-relaxed">{d}</p></div>)}
  </section></main>}

const TOOLS=[['select','Select / pan',MousePointer2,''],['brush','Terrain brush',Paintbrush,'B'],['eraser','Eraser',Eraser,'E'],['tree','Plant tree',TreePine,''],['rock','Place rock',Mountain,''],['flower','Plant flower',Flower2,''],['water','Paint water',Waves,''],['structure','Build house',House,'']];

function Slider({name,k,min=0,max=100}){const settings=useStore(s=>s.settings),update=useStore(s=>s.updateSettings);
 return <label className="block"><span className="flex justify-between text-sm"><span>{name}</span><span className="text-[#A8D08D] font-mono text-xs">{settings[k]}</span></span>
 <input type="range" min={min} max={max} value={settings[k]} onChange={e=>update({[k]:+e.target.value})} className="w-full accent-[#A8D08D]"/></label>}

function SettingsPanel(){const settings=useStore(s=>s.settings),update=useStore(s=>s.updateSettings),world=useStore(s=>s.world);
 const [seedInput,setSeedInput]=useState(world.seed);useEffect(()=>setSeedInput(world.seed),[world.seed]);
 const regen=(patch)=>{const s=useStore.getState();const st={...s.settings,...patch};s.generate(s.world.seed,st)};
 return <div className="space-y-5">
  <div><p className={label}>Seed</p><div className="flex gap-2 mt-2">
   <input className={input} value={seedInput} onChange={e=>setSeedInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&useStore.getState().generate(seedInput.trim()||randomSeed())} aria-label="World seed"/>
   <button className={btn} onClick={()=>useStore.getState().generate(seedInput.trim()||randomSeed())}>Grow</button>
   <button className={btn} title="Copy seed link" onClick={()=>{navigator.clipboard?.writeText(location.origin+location.pathname+'?seed='+world.seed);useStore.getState().toastMsg('Seed link copied')}}><Copy size={15}/></button></div></div>
  <div><p className={label}>Biome</p><div className="grid grid-cols-3 gap-1.5 mt-2">{Object.entries(BIOMES).map(([k,b])=>
   <button key={k} title={b.desc} onClick={()=>regen({biome:k})} className={`px-2 py-2 rounded-lg text-xs border ${settings.biome===k?'bg-[#A8D08D] text-[#16240f] font-semibold border-transparent':'bg-[#21262F] border-[#2C333E] hover:border-[#A8D08D]'}`}>{b.name}</button>)}</div></div>
  <div><p className={label}>World type</p><div className="grid grid-cols-2 gap-1.5 mt-2">{Object.entries(GEN_TYPES).map(([k,g])=>
   <button key={k} title={g.desc} onClick={()=>regen({genType:k})} className={`px-2 py-2 rounded-lg text-xs border text-left ${settings.genType===k?'bg-[#8FB8D8] text-[#101a33] font-semibold border-transparent':'bg-[#21262F] border-[#2C333E] hover:border-[#8FB8D8]'}`}>{g.name}</button>)}</div></div>
  <div><p className={label}>Map size</p><div className="flex gap-1.5 mt-2">{[32,64,100].map(n=>
   <button key={n} onClick={()=>regen({size:n})} className={`flex-1 py-2 rounded-lg text-sm border ${settings.size===n?'bg-[#A8D08D] text-[#16240f] font-semibold border-transparent':'bg-[#21262F] border-[#2C333E]'}`}>{n}×{n}</button>)}</div></div>
  <div className="space-y-3"><p className={label}>Shape the land</p>
   <Slider name="Island size" k="islandSize"/><Slider name="Terrain variation" k="variation"/><Slider name="Water level" k="waterLevel"/>
   <Slider name="Vegetation" k="vegetation"/><Slider name="Rock density" k="rocks"/><Slider name="Randomness" k="randomness"/>
   <button className={primary+' w-full justify-center'} onClick={()=>useStore.getState().generate(world.seed)}><Sparkles size={16}/>Regenerate with settings</button></div>
  <EnvControls/>
  <ExportControls/>
 </div>}

function EnvControls(){const world=useStore(s=>s.world),setEnv=useStore(s=>s.setEnv);
 const times=[['morning',Sunrise,'Morning'],['afternoon',SunDim,'Afternoon'],['sunset',Sunset,'Sunset'],['night',Moon,'Night']];
 const weathers=[['clear',Sun,'Clear'],['cloudy',Cloud,'Cloudy'],['rain',CloudRain,'Rain'],['snow',CloudSnow,'Snow']];
 const row=(items,key)=><div className="grid grid-cols-4 gap-1.5 mt-2">{items.map(([v,Icon,n])=>
  <button key={v} title={n} onClick={()=>setEnv({[key]:v})} className={`py-2 rounded-lg border flex flex-col items-center gap-1 text-[10px] ${world[key]===v?'bg-[#A8D08D] text-[#16240f] font-semibold border-transparent':'bg-[#21262F] border-[#2C333E]'}`}><Icon size={16}/>{n}</button>)}</div>;
 return <div className="space-y-4"><div><p className={label}>Time of day</p>{row(times,'time')}</div>
 <div><p className={label}>Weather</p>{row(weathers,'weather')}</div></div>}

function ExportControls(){const opts=useStore(s=>s.exportOpts),setOpts=useStore(s=>s.setExportOpts),world=useStore(s=>s.world);
 return <div><p className={label}>Export PNG</p>
  <label className="flex items-center gap-2 text-sm mt-2.5"><input type="checkbox" checked={opts.grid} onChange={e=>setOpts({grid:e.target.checked})} className="accent-[#A8D08D] w-4 h-4"/>Include grid</label>
  <label className="flex items-center gap-2 text-sm mt-2"><input type="checkbox" checked={opts.caption} onChange={e=>setOpts({caption:e.target.checked})} className="accent-[#A8D08D] w-4 h-4"/>Name + seed caption</label>
  <button className={btn+' w-full justify-center mt-3'} onClick={()=>{exportPNG(world,opts);useStore.getState().toastMsg('PNG exported')}}><Download size={16}/>Download PNG</button></div>}

function Generator(){const world=useStore(s=>s.world),tool=useStore(s=>s.tool),setTool=useStore(s=>s.setTool),grid=useStore(s=>s.grid),toggleGrid=useStore(s=>s.toggleGrid);
 const brushTerrain=useStore(s=>s.brushTerrain),setBrush=useStore(s=>s.setBrushTerrain),selected=useStore(s=>s.selected),dirty=useStore(s=>s.dirty);
 const [panel,setPanel]=useState(false);const [cursor,setCursor]=useState(null);useEffect(()=>{const h=e=>setCursor(e.detail);addEventListener('seedisle-cursor',h);return()=>removeEventListener('seedisle-cursor',h)},[]);const [name,setName]=useState(world.name);useEffect(()=>setName(world.name),[world.name]);
 return <main className="max-w-[1500px] mx-auto px-3 sm:px-5 pb-32 md:pb-10 pt-4">
  <div className="flex flex-wrap items-center gap-2">
   <input value={name} onChange={e=>setName(e.target.value)} onBlur={()=>useStore.getState().rename(name.trim()||world.name)} aria-label="World name"
    className="bg-transparent text-xl sm:text-2xl font-bold tracking-tight outline-none border-b border-transparent focus:border-[#A8D08D] min-w-0 w-full sm:w-72"/>
   <span className="text-xs font-mono text-[#9AA3AD] bg-[#191D24] border border-[#2C333E] rounded-full px-2.5 py-1">Seed #{world.seed} · {world.size}×{world.size} · {BIOMES[world.biome].name} · {world.objects.length} objects{dirty?' · unsaved':''}</span>
   <div className="ml-auto flex gap-2">
    <button className={btn} onClick={()=>useStore.getState().generate()} title="Random world"><Dices size={16}/><span className="hidden sm:inline">Random</span></button>
    <button className={btn} onClick={()=>useStore.getState().saveCurrent()} title="Save (Ctrl+S)"><Save size={16}/><span className="hidden sm:inline">Save</span></button>
    <button className={btn} onClick={()=>{exportPNG(world,useStore.getState().exportOpts);useStore.getState().toastMsg('PNG exported')}} title="Export PNG"><Download size={16}/><span className="hidden sm:inline">Export</span></button>
    <button className={btn+' lg:hidden'} onClick={()=>setPanel(true)}><Settings2 size={16}/>Settings</button>
   </div></div>
  <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-4 mt-4 items-start">
   <div className="min-w-0">
    <div className="relative rounded-xl overflow-hidden border border-[#2C333E] h-[62dvh] lg:h-[calc(100dvh-220px)] min-h-[380px]">
     <WorldCanvas/>
     <div className="absolute top-3 right-3 flex flex-col gap-1.5">
      <button className={btn+' !px-2.5'} title="Zoom in (+)" onClick={()=>zoomEvent('in')}><ZoomIn size={16}/></button>
      <button className={btn+' !px-2.5'} title="Zoom out (-)" onClick={()=>zoomEvent('out')}><ZoomOut size={16}/></button>
      <button className={btn+' !px-2.5'} title="Fit world" onClick={()=>zoomEvent('fit')}><Maximize size={16}/></button>
      <button className={btn+' !px-2.5 '+(grid?'!border-[#A8D08D] text-[#A8D08D]':'')} title="Toggle grid (G)" onClick={toggleGrid}><Grid3x3 size={16}/></button>
      <button className={btn+' !px-2.5'} title="Undo (Ctrl+Z)" onClick={()=>useStore.getState().undo()}><Undo2 size={16}/></button>
      <button className={btn+' !px-2.5'} title="Redo (Ctrl+Shift+Z)" onClick={()=>useStore.getState().redo()}><Redo2 size={16}/></button>
     </div>
     {selected&&<div className="absolute bottom-3 left-3 bg-[#111318]/92 border border-[#2C333E] rounded-lg px-3 py-2 text-xs">
      {selected.type?`${selected.type} at ${selected.x}, ${selected.y}`:`${TERRAIN_NAMES[selected.terrain]} at ${selected.x}, ${selected.y}`}
      <button className="ml-2 text-[#9AA3AD]" onClick={()=>useStore.getState().select(null)} aria-label="Close selection"><X size={13}/></button></div>}
    </div>
    {/* toolbar */}
    <div className="mt-3 bg-[#191D24] border border-[#2C333E] rounded-xl p-2 flex gap-1.5 overflow-x-auto">
     {TOOLS.map(([t,n,Icon,key])=><button key={t} title={n+(key?` (${key})`:'')} onClick={()=>setTool(t)}
      className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg text-[10px] shrink-0 min-w-[62px] ${tool===t?'bg-[#A8D08D] text-[#16240f] font-semibold':'text-[#9AA3AD] hover:text-white hover:bg-[#21262F]'}`}><Icon size={19}/>{n.split(' ')[0]}</button>)}
     {tool==='brush'&&<select value={brushTerrain} onChange={e=>setBrush(+e.target.value)} aria-label="Brush terrain" className="bg-[#111318] border border-[#2C333E] rounded-lg px-2 text-sm shrink-0">
      {TERRAIN_NAMES.map((n,i)=><option key={i} value={i}>{n}</option>)}</select>}
    </div>
    <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#9AA3AD] bg-[#191D24] border border-[#2C333E] rounded-lg px-3 py-2">
     <span>Zoom {cursor?cursor.zoom+'%':'100%'}</span><span>Grid {grid?'on':'off'}</span><span>{world.size}×{world.size} tiles</span>
     <span>{cursor&&cursor.x>=0&&cursor.y>=0&&cursor.x<world.size&&cursor.y<world.size?`Cursor ${cursor.x}, ${cursor.y}`:'Cursor —'}</span>
     <span className="hidden sm:inline">Drag paint · Select pans · Pinch/scroll zoom · Ctrl+S save · G grid · B brush · E eraser</span></div>
    <p className="hidden">Drag to paint · Select tool drags to pan · Scroll or pinch to zoom · Shortcuts: Ctrl+S save, Ctrl+Z undo, G grid, B brush, E eraser, +/− zoom</p>
   </div>
   <aside className="hidden lg:block bg-[#191D24] border border-[#2C333E] rounded-xl p-4 sticky top-[72px] max-h-[calc(100dvh-96px)] overflow-y-auto"><SettingsPanel/></aside>
  </div>
  {panel&&<div className="fixed inset-0 z-50 bg-black/60 lg:hidden" onClick={()=>setPanel(false)}>
   <div className="absolute bottom-0 inset-x-0 max-h-[86dvh] overflow-y-auto bg-[#191D24] border-t border-[#2C333E] rounded-t-2xl p-4 pb-24" onClick={e=>e.stopPropagation()}>
    <div className="flex items-center justify-between mb-4"><h2 className="font-bold">World settings</h2>
    <button className={btn+' !px-2.5'} onClick={()=>setPanel(false)} aria-label="Close settings"><X size={16}/></button></div>
    <SettingsPanel/></div></div>}
 </main>}

function MyWorlds(){const saved=useStore(s=>s.saved),openWorld=useStore(s=>s.openWorld);const [q,setQ]=useState('');const [editing,setEditing]=useState(null);
 const list=saved.filter(w=>w.name.toLowerCase().includes(q.toLowerCase())||String(w.seed).includes(q));
 return <main className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-28 md:pb-16 pt-8">
  <div className="flex flex-wrap items-center gap-3"><h1 className="text-3xl font-extrabold tracking-tight">My Worlds</h1>
   <div className="relative ml-auto w-full sm:w-64"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9AA3AD]"/>
   <input className={input+' pl-9'} placeholder="Search name or seed" value={q} onChange={e=>setQ(e.target.value)}/></div></div>
  {saved.length===0?<div className="mt-12 text-center bg-[#191D24] border border-dashed border-[#2C333E] rounded-2xl p-10">
   <p className="font-pixel text-[11px] text-[#A8D08D]">NO WORLDS YET</p><p className="text-[#9AA3AD] mt-3">Generate an island you love, then press Save. It will live here, in your browser.</p>
   <button className={primary+' mt-5'} onClick={()=>{useStore.getState().generate();useStore.getState().setView('generator')}}><Dices size={17}/>Generate your first world</button></div>
  :list.length===0?<p className="text-[#9AA3AD] mt-10">No worlds match “{q}”.</p>
  :<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">{list.map(w=>
   <div key={w.id} className="bg-[#191D24] border border-[#2C333E] rounded-xl overflow-hidden">
    <img src={w.thumb} alt={w.name} className="w-full aspect-square object-cover [image-rendering:pixelated]"/>
    <div className="p-4">{editing===w.id?
     <div className="flex gap-2"><input autoFocus defaultValue={w.name} id={'rn-'+w.id} className={input}/>
      <button className={btn} onClick={()=>{useStore.getState().renameSaved(w.id,document.getElementById('rn-'+w.id).value.trim()||w.name);setEditing(null)}}><Check size={15}/></button></div>
     :<h3 className="font-bold truncate">{w.name}</h3>}
    <p className="text-xs text-[#9AA3AD] mt-1">Seed #{w.seed} · {w.size}×{w.size} · {BIOMES[w.biome]?.name} · {new Date(w.savedAt).toLocaleDateString()}</p>
    <div className="flex gap-1.5 mt-3">
     <button className={btn+' flex-1 justify-center'} onClick={()=>openWorld(w)}><FolderOpen size={15}/>Open</button>
     <button className={btn+' !px-2.5'} title="Rename" onClick={()=>setEditing(w.id)}><Pencil size={15}/></button>
     <button className={btn+' !px-2.5'} title="Duplicate" onClick={()=>useStore.getState().duplicateWorld(w)}><CopyPlus size={15}/></button>
     <button className={btn+' !px-2.5 hover:!border-red-400 hover:text-red-300'} title="Delete" onClick={()=>{if(confirm(`Delete ${w.name}?`))useStore.getState().deleteWorld(w.id)}}><Trash2 size={15}/></button>
    </div></div></div>)}</div>}
 </main>}

function Info({kind}){const pages={
 about:['About Seedisle',<>Seedisle grows tiny pixel-art worlds from a seed. Simplex-noise terrain, six biomes, six world types, a tile editor, weather and time of day — all in your browser, no account. Same seed + same settings always grows the same island, so a seed link is a shareable world.<br/><br/>Sprites are original code-drawn pixel art in one consistent 16×16 top-down style, informed by CC0 packs like Kenney Tiny Town (see ASSETS.md in the repo). Built by Michael with AI assistance.</>],
 privacy:['Privacy',<>Seedisle has no accounts and no tracking. Saved worlds, settings and preferences stay in your browser's local storage on this device — nothing is uploaded to a server. Clearing browser data deletes saved worlds. The site is hosted on Vercel, which keeps standard server logs.</>],
 terms:['Terms',<>Seedisle is provided as-is for personal, creative use. Worlds you generate and images you export are yours to use. Generation is procedural — every island is fictional. Don't misuse the service or attempt to disrupt hosting.</>]};
 const [title,body]=pages[kind];
 return <main className="max-w-[720px] mx-auto px-4 pb-28 md:pb-16 pt-10"><h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
 <p className="text-[#c9ced4] leading-relaxed mt-5">{body}</p><p className="text-xs text-[#9AA3AD] mt-8">Last updated January 1, 2027</p></main>}

export default function App(){const view=useStore(s=>s.view),setView=useStore(s=>s.setView),toast=useStore(s=>s.toast);
 useEffect(()=>{const h=e=>{const s=useStore.getState();const tag=document.activeElement?.tagName;const typing=tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA';
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();s.saveCurrent()}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?s.redo():s.undo()}
  else if(typing)return;
  else if(e.key==='+'||e.key==='=')zoomEvent('in');else if(e.key==='-')zoomEvent('out');
  else if(e.key.toLowerCase()==='g')s.toggleGrid();else if(e.key.toLowerCase()==='e')s.setTool('eraser');else if(e.key.toLowerCase()==='b')s.setTool('brush')};
  addEventListener('keydown',h);return()=>removeEventListener('keydown',h)},[]);
 const bottom=[['home','Home',HomeIcon],['generator','Create',Sparkles],['myworlds','My Worlds',LayoutGrid],['about','About',InfoIcon]];
 return <div className="min-h-dvh bg-[#111318] text-[#E8E8E8]">
  <Header/>
  {view==='home'&&<Home/>}{view==='generator'&&<Generator/>}{view==='myworlds'&&<MyWorlds/>}
  {['about','privacy','terms'].includes(view)&&<Info kind={view}/>}
  <footer className="hidden md:block border-t border-[#2C333E]"><div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-wrap gap-4 items-center text-sm text-[#9AA3AD]">
   <span>© 2027 Seedisle · Built by Michael</span><span className="font-pixel text-[9px] text-[#A8D08D]">SMALL WORLDS. ENDLESS POSSIBILITIES.</span>
   <span className="ml-auto flex gap-4">{[['about','About'],['privacy','Privacy'],['terms','Terms']].map(([v,n])=><button key={v} onClick={()=>setView(v)} className="hover:text-white">{n}</button>)}
   <a className="hover:text-white" href="https://github.com/MikeyMadeIt/seedisle" target="_blank" rel="noreferrer">GitHub</a></span></div></footer>
  <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#191D24]/97 backdrop-blur border-t border-[#2C333E] pb-[env(safe-area-inset-bottom)]">
   <div className="grid grid-cols-4">{bottom.map(([v,n,Icon])=><button key={v} onClick={()=>setView(v)}
    className={`py-2.5 flex flex-col items-center gap-0.5 text-[10px] ${view===v?'text-[#A8D08D] font-semibold':'text-[#9AA3AD]'}`}><Icon size={20}/>{n}</button>)}</div></nav>
  {toast&&<div className="fixed left-1/2 -translate-x-1/2 bottom-44 md:bottom-8 z-[60] bg-[#21262F] border border-[#A8D08D] text-sm px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2"><Check size={15} className="text-[#A8D08D]"/>{toast}</div>}
 </div>}
