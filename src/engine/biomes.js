// Terrain ids
export const T={DEEP:0,WATER:1,SAND:2,GRASS:3,DARKGRASS:4,FOREST:5,ROCK:6,MOUNTAIN:7,SNOW:8,LAVA:9,ICE:10,DIRT:11};
export const TERRAIN_NAMES=['Deep water','Water','Sand','Grass','Dark grass','Forest floor','Rocky','Mountain','Snow','Lava','Ice','Dirt'];
export const BIOMES={
 forest:{name:'Forest',desc:'Green grass, dense trees, ponds',palette:{0:'#14507e',1:'#1f7fb8',2:'#e8d29a',3:'#58b368',4:'#3e9455',5:'#2e7d46',6:'#8a8d90',7:'#6f7479',8:'#f4f8fb',9:'#e25822',10:'#bfe6f2',11:'#8a6242'},tree:'pine',veg:1,water:'#1f7fb8'},
 desert:{name:'Desert',desc:'Sand, cacti, dry rocks',palette:{0:'#14607e',1:'#2399b8',2:'#f0d48a',3:'#d9b96a',4:'#c4a355',5:'#a98a48',6:'#b08968',7:'#8d6e63',8:'#f7ead0',9:'#e25822',10:'#bfe6f2',11:'#a9713f'},tree:'cactus',veg:.35,water:'#2399b8'},
 snow:{name:'Snow',desc:'Snowfields, pines, ice',palette:{0:'#1c4e79',1:'#3a8fc2',2:'#e9eef2',3:'#dfe9ee',4:'#c9dbe6',5:'#aec9d8',6:'#8fa3ad',7:'#71848f',8:'#ffffff',9:'#e25822',10:'#a8dcf0',11:'#7d8a91'},tree:'snowpine',veg:.7,water:'#3a8fc2'},
 tropical:{name:'Tropical',desc:'Palms, bright sand, blue water',palette:{0:'#0e6b9e',1:'#17b6cf',2:'#ffe9a8',3:'#4ed07a',4:'#33b864',5:'#1f9d55',6:'#9aa0a3',7:'#7c8287',8:'#f4f8fb',9:'#e25822',10:'#bfe6f2',11:'#96684a'},tree:'palm',veg:.9,water:'#17b6cf'},
 plains:{name:'Plains',desc:'Open grassland, flowers, lakes',palette:{0:'#14507e',1:'#2a93c9',2:'#ecd9a0',3:'#7cc95e',4:'#5fb84e',5:'#4aa244',6:'#969a9d',7:'#787e83',8:'#f4f8fb',9:'#e25822',10:'#bfe6f2',11:'#8a6242'},tree:'round',veg:.55,water:'#2a93c9'},
 volcanic:{name:'Volcanic',desc:'Dark ash, lava, obsidian rock',palette:{0:'#241a2e',1:'#3d2b45',2:'#5a4a52',3:'#4a4048',4:'#3c343e',5:'#322b34',6:'#6b5a5a',7:'#54444c',8:'#9a8a92',9:'#ff6b1a',10:'#bfe6f2',11:'#4f3a30'},tree:'dead',veg:.15,water:'#e25822'},
};
export const GEN_TYPES={
 island:{name:'Random Island',desc:'One island in open sea'},
 continent:{name:'Small Continent',desc:'Big landmass, inland lakes'},
 archipelago:{name:'Archipelago',desc:'Many small islands'},
 lake:{name:'Lake World',desc:'Land around a great lake'},
 forest:{name:'Forest World',desc:'Dense woods everywhere'},
 mountain:{name:'Mountain World',desc:'High peaks and ridges'},
};
const A=['Amber','Shell','Moss','Coral','Ember','Fern','Drift','Pine','Opal','Bramble','Mist','Sun','Moon','Tide','Stone','Willow'];
const B=['hollow','garden','haven','reach','fall','shore','wood','crest','isle','mere','field','gate'];
export function worldName(rng){return `Isle of ${A[Math.floor(rng()*A.length)]}${B[Math.floor(rng()*B.length)]}`}
