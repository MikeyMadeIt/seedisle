# Seedisle 🌱

**Small worlds. Endless possibilities.**

Generate tiny pixel-art worlds from a seed. Every refresh grows another little universe — same seed + same settings always grows the same island.

Live: https://seedisle.vercel.app

## Villagers & terrain rules

Ambient NPC villagers wander with A* pathfinding on walkable tiles only. Smart placement validation (generation + editing) keeps trees on land, flowers off sand, lily pads on water — flooding a tile removes incompatible objects instead of leaving them floating.

## World presets

Forgotten Island, Whispering Woods, Tropical Escape, Frozen Frontier, Desert Oasis, Lost Valley, Volcanic Haven and Endless Archipelago, plus a Surprise-me random world — each changes real generation parameters (biome, type, island size, variation, water, vegetation, rocks). Animated water/trees can be toggled in World settings; object placement supports rotation (R).

## Features
- Seeded procedural generation (simplex noise): deep water, water, sand, grass, forest, rock, mountain, snow, lava, ice; rivers flow downhill
- 6 biomes: Forest, Desert, Snow, Tropical, Plains, Volcanic
- 6 world types: Random Island, Small Continent, Archipelago, Lake, Forest, Mountain
- Map sizes 32×32 / 64×64 / 100×100; island size, variation, water level, vegetation, rocks, randomness sliders
- Editor: select/pan, terrain brush, eraser, plant trees/flowers, place rocks/houses, paint water; undo/redo
- Time of day (morning/afternoon/sunset/night) + weather (clear/cloudy/rain/snow)
- My Worlds: save, rename, duplicate, delete, search — localStorage, no account
- **Explore Mode**: walk your island as a pixel explorer (WASD/arrows, tap-to-walk, mobile joystick), collision, camera follow, interact with signs/landmarks/structures, discovery journal (rare moonbloom, stone circle, high peak, hidden clearing, sister isle, lighthouse) saved with each world
- Optional procedural ambience (ocean/wind/rain/forest) + SFX, master volume, never autoplays
- Export crisp PNG / hi-res / info card / world-data JSON (+ import), optional grid, labels and caption; share seed links (`?seed=777`)
- Zoom/pan/pinch, grid toggle, keyboard shortcuts (Ctrl+S, Ctrl+Z, G, B, E, +/−)

## Run
```bash
npm install
npm run dev
npm run build   # production build to dist/
```

## Deploy
Vercel: import this repo, framework preset Vite, build `npm run build`, output `dist`.

## Structure
`src/engine` generation + rendering · `src/explore` character/collision/discoveries · `src/audio` procedural ambience · `src/store` Zustand state · `src/components` canvas · `src/utils` seed/storage/export/import

## Credits
Built by Michael with AI assistance. Sprites original code-drawn pixel art — see ASSETS.md. Pixelify Sans + Press Start 2P + Silkscreen (OFL), Lucide icons (ISC), React/Vite/Tailwind/simplex-noise/Zustand (MIT).
