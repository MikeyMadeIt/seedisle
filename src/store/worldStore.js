import {create} from 'zustand';
import {generateWorld,DEFAULT_SETTINGS} from '../engine/terrainGenerator.js';
import {randomSeed} from '../utils/random.js';
import {loadWorlds,saveWorlds} from '../utils/storage.js';
import {thumbnail} from '../engine/renderer.js';
import {findSpawn} from '../explore/explore.js';
import {PRESETS} from '../engine/terrainGenerator.js';
const loadPrefs=()=>{try{return{volume:.7,ambient:true,sfx:true,audioOn:false,npcs:true,coords:true,terrainInfo:true,...JSON.parse(localStorage.getItem('seedisle_prefs')||'{}')}}catch{return{volume:.7,ambient:true,sfx:true,audioOn:false,npcs:true,coords:true,terrainInfo:true}}};

const qp=new URLSearchParams(location.search);
const initSeed=qp.get('seed')||randomSeed();
const initSettings={...DEFAULT_SETTINGS,
 ...(qp.get('biome')?{biome:qp.get('biome')}:{}),
 ...(qp.get('type')?{genType:qp.get('type')}:{})};
export const useStore=create((set,get)=>({
 view:qp.get('view')||'home', world:generateWorld(initSeed,initSettings), settings:initSettings,
 tool:'select', brushTerrain:3, brushSize:1, brushShape:'square', grid:false, animate:true, rotation:0, toast:'', saved:loadWorlds(), dirty:false,
 history:[], future:[], selected:null, exportOpts:{grid:false,caption:true,hiRes:false,labels:false},
 mode:'creator', player:null, nearby:null, prefs:loadPrefs(), loading:null, toasts:[],
 setView:v=>set({view:v}),
 setMode:m=>{const w=get().world;set({mode:m,player:m==='explore'?(get().player||findSpawn(w)):get().player,nearby:null});
  get().toastMsg(m==='explore'?'Explore mode — WASD / arrows to walk':'Creator mode')},
 setPlayer:p=>set({player:p}), setNearby:o=>{if(JSON.stringify(get().nearby)!==JSON.stringify(o))set({nearby:o})},
 setPrefs:patch=>{const prefs={...get().prefs,...patch};try{localStorage.setItem('seedisle_prefs',JSON.stringify(prefs))}catch{}set({prefs})},
 markDiscovery:id=>{const w=get().world;const d=(w.discoveries||[]).find(x=>x.id===id);if(!d||d.found)return;
  set({world:{...w,discoveries:w.discoveries.map(x=>x.id===id?{...x,found:true}:x)},dirty:true});
  get().toastMsg('Discovery: '+d.title);dispatchEvent(new CustomEvent('seedisle-sfx',{detail:'discovery'}))},
 surprise:()=>{const keys=Object.keys(PRESETS);const k=keys[Math.floor(Math.random()*keys.length)];
  const s=get();s.generate(randomSeed(),{...s.settings,...PRESETS[k].settings,preset:k});get().toastMsg('Surprise: '+PRESETS[k].name)},
 importWorld:w=>{set({loading:{step:1,msg:'Arranging the terrain…'}});setTimeout(()=>set({loading:null}),420);set({world:{...w,savedId:null},settings:w.settings||get().settings,view:'generator',mode:'creator',player:null,history:[],future:[],dirty:true,selected:null});
  get().toastMsg('Imported '+w.name)}, setTool:t=>set({tool:t}), setBrushTerrain:t=>set({brushTerrain:t}), setBrushSize:n=>set({brushSize:n}), setBrushShape:sh=>set({brushShape:sh}),
 toggleGrid:()=>set(s=>({grid:!s.grid})), toggleAnimate:()=>set(s=>({animate:!s.animate})), rotate:()=>set(s=>({rotation:(s.rotation+1)%4})),
 toastMsg:m=>{const id=Date.now()+Math.random();
  set(s=>({toast:m,toasts:[...s.toasts.slice(-2),{id,msg:m}]}));
  setTimeout(()=>set(s=>({toasts:s.toasts.filter(t=>t.id!==id),
   toast:s.toasts.filter(t=>t.id!==id).slice(-1)[0]?.msg||''})),3000)},
 generate:(seed,settings)=>{const sd=seed||randomSeed();const st=settings||get().settings;
  set({loading:{step:0,msg:'Preparing your little world…'}});
  setTimeout(()=>{set({loading:{step:1,msg:'Growing the island…'}});
   setTimeout(()=>{let w;try{w=generateWorld(sd,st)}catch(e){set({loading:null});get().toastMsg('Generation failed — try another seed');return}
    set({loading:{step:2,msg:'Planting the trees…'}});
    setTimeout(()=>{set({world:w,settings:st,history:[],future:[],dirty:false,selected:null,player:get().mode==='explore'?findSpawn(w):null,nearby:null,loading:{step:3,msg:'Almost ready…'}});
     history.replaceState(null,'',`?seed=${encodeURIComponent(sd)}`);
     setTimeout(()=>{set({loading:null});get().toastMsg(`Grew ${w.name} · Seed #${sd}`)},160);
    },60)},30)},60)},
 updateSettings:patch=>set(s=>({settings:{...s.settings,...patch}})),
 setEnv:patch=>set(s=>({world:{...s.world,...patch},dirty:true})),
 rename:name=>set(s=>({world:{...s.world,name},dirty:true})),
 pushHistory:()=>set(s=>({history:[...s.history.slice(-49),{terrain:[...s.world.terrain],objects:s.world.objects.map(o=>({...o}))}],future:[]})),
 applyEdit:(terrain,objects)=>set(s=>({world:{...s.world,terrain,objects},dirty:true})),
 undo:()=>{const s=get();if(!s.history.length)return;const prev=s.history[s.history.length-1];set({history:s.history.slice(0,-1),future:[{terrain:[...s.world.terrain],objects:s.world.objects.map(o=>({...o}))},...s.future],world:{...s.world,terrain:prev.terrain,objects:prev.objects},dirty:true});get().toastMsg('Undo')},
 redo:()=>{const s=get();if(!s.future.length)return;const nxt=s.future[0];set({future:s.future.slice(1),history:[...s.history,{terrain:[...s.world.terrain],objects:s.world.objects.map(o=>({...o}))}],world:{...s.world,terrain:nxt.terrain,objects:nxt.objects},dirty:true});get().toastMsg('Redo')},
 select:o=>set({selected:o}),
 saveCurrent:()=>{const s=get();const w=s.world;const entry={id:w.savedId||('w'+Date.now()),name:w.name,seed:w.seed,size:w.size,biome:w.biome,genType:w.genType,settings:w.settings,terrain:w.terrain,objects:w.objects,discoveries:w.discoveries||[],time:w.time,weather:w.weather,thumb:thumbnail(w),savedAt:Date.now()};
  const saved=[entry,...s.saved.filter(x=>x.id!==entry.id)];if(saveWorlds(saved)){set({saved,world:{...w,savedId:entry.id},dirty:false});get().toastMsg('World saved')}else get().toastMsg('Storage full — delete a world first')},
 openWorld:(e,mode='creator')=>{set({loading:{step:1,msg:'Loading '+e.name+'…'}});setTimeout(()=>set({loading:null}),420);
  const w={...e,discoveries:e.discoveries||[],savedId:e.id};
  set({world:w,settings:e.settings,view:'generator',mode,history:[],future:[],dirty:false,selected:null,
   player:mode==='explore'?findSpawn(w):null,nearby:null});
  history.replaceState(null,'',`?seed=${encodeURIComponent(e.seed)}`)},
 deleteWorld:id=>{const saved=get().saved.filter(x=>x.id!==id);saveWorlds(saved);set({saved});get().toastMsg('Deleted')},
 duplicateWorld:e=>{const copy={...e,id:'w'+Date.now(),name:e.name+' copy',savedAt:Date.now()};const saved=[copy,...get().saved];saveWorlds(saved);set({saved});get().toastMsg('Duplicated')},
 renameSaved:(id,name)=>{const saved=get().saved.map(x=>x.id===id?{...x,name}:x);saveWorlds(saved);set({saved})},
 setExportOpts:o=>set(s=>({exportOpts:{...s.exportOpts,...o}})),
}));
