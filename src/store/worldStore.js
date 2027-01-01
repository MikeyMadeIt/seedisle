import {create} from 'zustand';
import {generateWorld,DEFAULT_SETTINGS} from '../engine/terrainGenerator.js';
import {randomSeed} from '../utils/random.js';
import {loadWorlds,saveWorlds} from '../utils/storage.js';
import {thumbnail} from '../engine/renderer.js';

const qp=new URLSearchParams(location.search);
const initSeed=qp.get('seed')||randomSeed();
const initSettings={...DEFAULT_SETTINGS,
 ...(qp.get('biome')?{biome:qp.get('biome')}:{}),
 ...(qp.get('type')?{genType:qp.get('type')}:{})};
export const useStore=create((set,get)=>({
 view:qp.get('view')||'home', world:generateWorld(initSeed,initSettings), settings:initSettings,
 tool:'select', brushTerrain:3, brushSize:1, grid:false, animate:true, rotation:0, toast:'', saved:loadWorlds(), dirty:false,
 history:[], future:[], selected:null, exportOpts:{grid:false,caption:true},
 setView:v=>set({view:v}), setTool:t=>set({tool:t}), setBrushTerrain:t=>set({brushTerrain:t}), setBrushSize:n=>set({brushSize:n}),
 toggleGrid:()=>set(s=>({grid:!s.grid})), toggleAnimate:()=>set(s=>({animate:!s.animate})), rotate:()=>set(s=>({rotation:(s.rotation+1)%4})),
 toastMsg:m=>{set({toast:m});setTimeout(()=>{if(get().toast===m)set({toast:''})},2600)},
 generate:(seed,settings)=>{const sd=seed||randomSeed();const st=settings||get().settings;const w=generateWorld(sd,st);set({world:w,settings:st,history:[],future:[],dirty:false,selected:null});history.replaceState(null,'',`?seed=${encodeURIComponent(sd)}`);get().toastMsg(`Grew ${w.name} · Seed #${sd}`)},
 updateSettings:patch=>set(s=>({settings:{...s.settings,...patch}})),
 setEnv:patch=>set(s=>({world:{...s.world,...patch},dirty:true})),
 rename:name=>set(s=>({world:{...s.world,name},dirty:true})),
 pushHistory:()=>set(s=>({history:[...s.history.slice(-49),{terrain:[...s.world.terrain],objects:s.world.objects.map(o=>({...o}))}],future:[]})),
 applyEdit:(terrain,objects)=>set(s=>({world:{...s.world,terrain,objects},dirty:true})),
 undo:()=>{const s=get();if(!s.history.length)return;const prev=s.history[s.history.length-1];set({history:s.history.slice(0,-1),future:[{terrain:[...s.world.terrain],objects:s.world.objects.map(o=>({...o}))},...s.future],world:{...s.world,terrain:prev.terrain,objects:prev.objects},dirty:true});get().toastMsg('Undo')},
 redo:()=>{const s=get();if(!s.future.length)return;const nxt=s.future[0];set({future:s.future.slice(1),history:[...s.history,{terrain:[...s.world.terrain],objects:s.world.objects.map(o=>({...o}))}],world:{...s.world,terrain:nxt.terrain,objects:nxt.objects},dirty:true});get().toastMsg('Redo')},
 select:o=>set({selected:o}),
 saveCurrent:()=>{const s=get();const w=s.world;const entry={id:w.savedId||('w'+Date.now()),name:w.name,seed:w.seed,size:w.size,biome:w.biome,genType:w.genType,settings:w.settings,terrain:w.terrain,objects:w.objects,time:w.time,weather:w.weather,thumb:thumbnail(w),savedAt:Date.now()};
  const saved=[entry,...s.saved.filter(x=>x.id!==entry.id)];if(saveWorlds(saved)){set({saved,world:{...w,savedId:entry.id},dirty:false});get().toastMsg('World saved')}else get().toastMsg('Storage full — delete a world first')},
 openWorld:e=>{set({world:{...e,savedId:e.id},settings:e.settings,view:'generator',history:[],future:[],dirty:false,selected:null});history.replaceState(null,'',`?seed=${encodeURIComponent(e.seed)}`)},
 deleteWorld:id=>{const saved=get().saved.filter(x=>x.id!==id);saveWorlds(saved);set({saved});get().toastMsg('Deleted')},
 duplicateWorld:e=>{const copy={...e,id:'w'+Date.now(),name:e.name+' copy',savedAt:Date.now()};const saved=[copy,...get().saved];saveWorlds(saved);set({saved});get().toastMsg('Duplicated')},
 renameSaved:(id,name)=>{const saved=get().saved.map(x=>x.id===id?{...x,name}:x);saveWorlds(saved);set({saved})},
 setExportOpts:o=>set(s=>({exportOpts:{...s.exportOpts,...o}})),
}));
