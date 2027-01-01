// Terrain rules + smart placement validation. Used by procedural generation
// AND manual editing, so an object can never sit on terrain it doesn't
// belong on (no trees in the sea, no flowers on sand, no floating houses).
import {T,TERRAIN_NAMES} from './biomes.js';

const {DEEP,WATER,SAND,GRASS,DARKGRASS,FOREST,ROCK,MOUNTAIN,SNOW,LAVA,ICE,DIRT}=T;

// allowed terrain per object type; biome gate narrows further where noted.
export const PLACEMENT_RULES={
 tree:{terrain:[GRASS,DARKGRASS,FOREST,DIRT],label:'Trees',
   biomeTerrain:{desert:[SAND,DIRT,GRASS],tropical:[SAND,GRASS,DARKGRASS,FOREST,DIRT],
     snow:[SNOW,GRASS,DARKGRASS,FOREST],volcanic:[ROCK,DIRT,GRASS,DARKGRASS]}},
 bush:{terrain:[GRASS,DARKGRASS,FOREST,DIRT],label:'Bushes'},
 flower:{terrain:[GRASS,DARKGRASS,FOREST],label:'Flowers',notBiome:['desert','volcanic','snow']},
 rareflower:{terrain:[GRASS,DARKGRASS,FOREST],label:'Moonblooms'},
 mushroom:{terrain:[FOREST,DARKGRASS,GRASS],label:'Mushrooms',notBiome:['desert','volcanic']},
 log:{terrain:[FOREST,DARKGRASS,GRASS,DIRT],label:'Fallen logs'},
 tuft:{terrain:[GRASS,DARKGRASS,FOREST],label:'Grass tufts'},
 rock:{terrain:[ROCK,MOUNTAIN,GRASS,DARKGRASS,FOREST,DIRT,SAND,SNOW],label:'Rocks'},
 house:{terrain:[GRASS,DARKGRASS,DIRT,SAND,SNOW],label:'Houses'},
 structure:{terrain:[GRASS,DARKGRASS,DIRT,SAND,SNOW],label:'Structures'},
 lighthouse:{terrain:[SAND,ROCK,GRASS],label:'Lighthouses'},
 sign:{terrain:[DIRT,GRASS,DARKGRASS,SAND,SNOW],label:'Signs'},
 landmark:{terrain:[GRASS,DARKGRASS,ROCK,SNOW,DIRT],label:'Landmarks'},
 lily:{terrain:[WATER],label:'Lily pads',aquatic:true},
 boat:{terrain:[WATER,DEEP],label:'Boats',aquatic:true},
};

export function allowedTerrain(type,biome){
 const rule=PLACEMENT_RULES[type];if(!rule)return[];
 if(rule.biomeTerrain&&rule.biomeTerrain[biome])return rule.biomeTerrain[biome];
 return rule.terrain;
}

// Pure check. world={size,terrain,objects,biome}. opts.ignoreOccupied for
// generation paths that manage their own occupancy set.
export function canPlace(world,type,x,y,opts={}){
 const n=world.size;
 if(x<0||y<0||x>=n||y>=n)return{ok:false,reason:'Outside the island'};
 const rule=PLACEMENT_RULES[type];
 if(!rule)return{ok:false,reason:'Unknown object'};
 const t=world.terrain[y*n+x];
 if(rule.notBiome&&rule.notBiome.includes(world.biome))
  return{ok:false,reason:`${rule.label} don't grow in the ${world.biome} biome`};
 if(!allowedTerrain(type,world.biome).includes(t)){
  const where=rule.aquatic?'need open water':`belong on ${allowedTerrain(type,world.biome).map(i=>TERRAIN_NAMES[i].toLowerCase()).join(', ')}`;
  return{ok:false,reason:`${rule.label} ${where} — not ${TERRAIN_NAMES[t].toLowerCase()}`};
 }
 if(!opts.ignoreOccupied&&world.objects.some(o=>o.x===x&&o.y===y))
  return{ok:false,reason:'That tile is already occupied'};
 return{ok:true};
}

// After terrain edits: drop objects whose terrain became incompatible.
// Returns {objects,removed} — never leaves a tree floating on water.
export function pruneIncompatible(world,terrain,objects){
 const kept=[],removed=[];
 for(const o of objects){
  const probe={size:world.size,terrain,objects:[],biome:world.biome};
  (canPlace(probe,o.type,o.x,o.y,{ignoreOccupied:true}).ok?kept:removed).push(o);
 }
 return{objects:kept,removed};
}
export const isAquatic=type=>!!PLACEMENT_RULES[type]?.aquatic;
