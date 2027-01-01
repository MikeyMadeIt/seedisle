# Asset provenance

Seedisle sprites are **original code-drawn pixel art** (`src/engine/renderer.js`), one consistent 16×16 top-down style: terrain tiles with per-tile variation, pine/round/palm/cactus/snow-pine/dead trees, bushes, flowers, rocks, houses, lighthouse, structures. No emoji or unicode objects. Logo/favicon/OG are original SVG (`public/`).

External packs evaluated 2027-01-01:
- **Kenney Tiny Town** (https://kenney.nl/assets/tiny-town) — CC0 1.0, 16×16 top-down town/overworld tiles. License verified via pack page summaries. Download was blocked from the build environment (proxy returned HTML instead of the zip), so no Kenney files are shipped; the original sprite set follows the same 16×16 top-down conventions and can be swapped for the pack later without code changes to generation.
- OpenGameArt / itch.io free packs — per-asset licenses vary; none shipped, to keep one unified style and avoid license risk.

Fonts: Pixelify Sans + Press Start 2P + Silkscreen via Google Fonts (SIL OFL 1.1). Icons: Lucide (ISC), framed as pixel UI; editor tool icons are the original sprites themselves. Logo/favicon/OG: original pixel island+seed-sprout mark (`public/logo.svg`, `public/favicon.svg`, `public/og.svg`).

Redesign 2027-01-01: Kenney Tiny Town download re-attempted, still blocked from build environment (HTML instead of zip); shipped art remains the original unified 16x16 set, enhanced with shoreline foam, cliff shadows and sprite drop shadows.
Libraries: React, Vite, Tailwind CSS, simplex-noise, Zustand (all MIT).

World-quality round 2027-01-01: tileset rebuilt with per-terrain variants
(grass/dark/light/flower/stone, deep/shallow/coastal/river water, clean/wet
sand, dirt/path/cracked, rock strata/cliffs/snow peaks), neighbor autotiling
(shoreline foam, dithered transitions, inner corners, cliff faces), detailed
sprites (layered pine/palm/cactus/dead/round trees, bushes, faceted rocks,
flower patches, mushrooms, logs, grass tufts, houses, lighthouse, market
stall) in one original 16x16 top-down style, y-sorted render layers.
Kenney Tiny Town (CC0) remains the evaluated external pack; download still
blocked from build environment, so no external files shipped.

Ultimate upgrade 2027-01-01: original code-drawn character sprite sheet
(4 directions, idle + walk frames, src/explore/explore.js), sign / rare
moonbloom / stone-circle landmark sprites, procedural WebAudio ambience
and SFX synthesized in code (src/audio/ambience.js, no audio files).
Kenney Tiny Town (CC0) remains evaluated; download still blocked from the
build environment, so no external art/audio files are shipped.

## Final master round
- Ambient NPC villagers: original palette variants of the code-drawn character sheet (6 clothing/hair/skin looks), A* pathfinding in `src/explore/npcs.js`.
- Lily pads + boat: original code-drawn sprites; terrain placement rules in `src/engine/placement.js`.
- OG 1200x630 + app icons: original pixel art generated at runtime (`api/og.js`, `api/icon.js`) because binary files cannot go through the text snapshot push.
