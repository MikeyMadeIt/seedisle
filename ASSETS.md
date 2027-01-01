# Asset provenance

Seedisle sprites are **original code-drawn pixel art** (`src/engine/renderer.js`), one consistent 16×16 top-down style: terrain tiles with per-tile variation, pine/round/palm/cactus/snow-pine/dead trees, bushes, flowers, rocks, houses, lighthouse, structures. No emoji or unicode objects. Logo/favicon/OG are original SVG (`public/`).

External packs evaluated 2027-01-01:
- **Kenney Tiny Town** (https://kenney.nl/assets/tiny-town) — CC0 1.0, 16×16 top-down town/overworld tiles. License verified via pack page summaries. Download was blocked from the build environment (proxy returned HTML instead of the zip), so no Kenney files are shipped; the original sprite set follows the same 16×16 top-down conventions and can be swapped for the pack later without code changes to generation.
- OpenGameArt / itch.io free packs — per-asset licenses vary; none shipped, to keep one unified style and avoid license risk.

Fonts: Inter + Press Start 2P via Google Fonts (OFL). Icons: Lucide (ISC).
Libraries: React, Vite, Tailwind CSS, simplex-noise, Zustand (all MIT).
