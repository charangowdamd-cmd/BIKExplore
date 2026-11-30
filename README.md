# BIKExplore 🏍️

> A pixel-art overworld where **the vehicle is the key** — every bike you earn opens roads the previous one could not enter. Cycle through paddy fields. Moped up misty forest trails. Adventure Bike through river fords. The world reshapes around what you ride.

<div align="center">

![Phaser 4](https://img.shields.io/badge/Phaser-4-blue?logo=javascript)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite)
![Vitest](https://img.shields.io/badge/tests-67%20passing-brightgreen)
![Resolution](https://img.shields.io/badge/resolution-320×180-orange)

</div>

---

## What it is

BIKExplore is an indie pixel-art exploration game set in the Indian countryside. You start with a humble cycle and gradually unlock vehicles — Moped, Motorcycle, Adventure Bike — each with different stats that make different parts of the world accessible.

- 🌿 **Hosahalli** — paddy fields, village roads, tea stalls
- 🌲 **Mistwood Ghats** — forest trails, rope bridges, mist-covered slopes
- 🏔️ **Sheetal Pass** — high-altitude mountain routes *(later)*
- 🌊 **Nila Coast** — coastal paths, river crossings *(later)*

Every terrain tile has physics: slope rating, surface friction, vehicle weight limits. Gates (narrow paths, fords, bridges, gap jumps) are hard locks — only the right vehicle passes.

---

## Quick start

```bash
npm install
npm run dev        # → http://localhost:3000
```

**Controls (in-game):**

| Key | Action |
|-----|--------|
| `↑ ↓ ← →` or `W A S D` | Move |
| `Space` | Brake |
| `Q` (tap) | Cycle to next vehicle |
| `Q` (hold) | Open radial vehicle picker |
| `G` | Garage |
| `J` | Journal / missions |
| `Esc` | Pause |
| `F3` | Debug overlay |
| `F4` | Vehicle tuning panel |
| `` ` `` (backtick) | Palette & UI debug scene |

---

## Scripts

| Command | What it does |
|---------|-------------|
| `npm run dev` | Vite dev server on `localhost:3000` with hot-reload |
| `npm run build` | Type-check + production build → `dist/` |
| `npm run typecheck` | TypeScript strict check only |
| `npm run lint` | ESLint 9 flat-config |
| `npm test` | Vitest unit tests — 67 tests covering sim, gates, palette, terrain |
| `npm run validate` | Content validator (vehicle IDs, gate schemas, event wiring) |
| `npm run test:e2e` | Playwright end-to-end browser smoke tests |
| `npm run size-check` | Enforce 6 MB initial / 30 MB total dist budget |

---

## Vehicles

| Vehicle | Top speed | Climb | Weight | Special |
|---------|-----------|-------|--------|---------|
| **Cycle** | 72 px/s | ★★★ | Light | Fits narrow gates; slowest on flat |
| **Moped** | 100 px/s | ★★ | Light | Good balance; blocked on steep slopes |
| **Motorcycle** | 140 px/s | ★ | Medium | Fast on roads; heavy mud blocks it |
| **Adventure Bike** | 110 px/s | ★★ | Heavy | Wades fords; too wide for narrow gates |

---

## Project structure

```
src/
  core/            Pure TS simulation — zero Phaser imports, runs in Vitest/Node
    vehicle.ts     Physics model (speed, terrain friction, slope drag)
    collision.ts   Spatial grid for solid tiles and gate zones
    sim.ts         Fixed-step sim manager
    races.ts       Point-to-point race runner
  content/         Typed, Zod-validated game data
    vehicles.ts    Vehicle stat definitions
    terrain.ts     7 terrain types with palette indices
    gates.ts       Gate types (narrow, weight, ford, gap, slope, surface)
    palette.ts     48-colour master palette (32 world/UI + 16 character)
    races.ts       Race definitions (laps field, default 1)
    strings.ts     All UI strings — no hard-coded text in scenes
  platform/
    input.ts       Input service (keyboard → action snapshot)
    storage.ts     Save/load via localStorage
  scenes/
    Boot.ts        Asset loading
    Preload.ts     Font atlas, palette, scene registration
    Title.ts       Title screen
    World.ts       Grey-box overworld — terrain, gates, vehicles, HUD, radial swap
    Debug.ts       F3 overlay (pos, speed, terrain, gate info)
    PaletteDebug.ts  Backtick scene — all 48 swatches, terrain samples, UI kit preview
    Garage.ts      Vehicle garage (G key)
    Journal.ts     Mission journal (J key)
    Pause.ts       Pause menu (Esc)
  ui/
    theme.ts       Design tokens — palette aliases, spacing, z-order, font name
tests/
  sim/             Vitest headless: vehicle, collision, gates, terrain, palette contrast
  e2e/             Playwright: boot, scene transitions, vehicle movement, overlays
tools/
  validate-content.mjs   CI content validator
  size-check.mjs         CI size budget
  build-bitmap-font.py   Bakes Press Start 2P TTF → 8px PNG atlas (no AA)
  fonts/pressstart2p/    OFL licence + source TTF
docs/
  ART_DIRECTION.md   Mood, 48-colour palette, UI kit spec, terrain readability
assets/
  palette.json       Master palette (48 colours, machine-readable)
  reference/         Concept art reference — NOT shipped, never imported from src/
.planning/           GSD project docs: PROJECT, REQUIREMENTS, ROADMAP, STATE
```

---

## Art direction

Saturated warm 16-bit palette, dark outlines, clean tile edges. 48 colours total:

- **32 world + UI colours** — terrain, sky, HUD panels, icons
- **16 character colours** — 4 skin tones, 6 helmet/clothing, 3 metal/chrome, 3 outline

Font: **Press Start 2P** (OFL) baked to an 8 px bitmap atlas at build time — no TTF at runtime.

All 7 terrain types (paved, dirt, trail, gravel, grass, sand, mud) differ in both hue and luminance — colour is never the only signal (GDD accessibility rule).

See [`docs/ART_DIRECTION.md`](docs/ART_DIRECTION.md) for the full palette hex list, UI kit spec, and terrain readability guide.

---

## Milestone status

| Milestone | Focus | Status |
|-----------|-------|--------|
| **M0** Preproduction | GDD, PRD, scaffold, CI | ✅ Done |
| **M1–M3** Ride prototype | Grey-box world, all gates, vehicles, HUD, overlays, E2E | ✅ Done |
| **Phase 3.5** Art direction | Palette, UI tokens, font atlas, ART_DIRECTION.md | ✅ Done |
| **Phase 3.6** Corrections | 48-colour palette, palette debug scene, terrain contrast tests | ✅ Done |
| **Fix Batch B** | Quick-tap Q cycle, gate-zone swap message, game-feel polish | ✅ Done |
| **M4** Tile art + audio | Real sprites, sound effects, music | 🔜 Next |
| **M5** Regions + missions | Hosahalli full map, mission system, dialogue | 🔜 Planned |
| **M6** MVP release | Mistwood, races, save cloud | 🔜 Planned |

---

## Key design rules (LOCKED)

| Rule | Detail |
|------|--------|
| **320×180 canvas** | Integer-scaled, nearest-neighbour — never blurred |
| **16 px tiles** | All terrain, roads, and props on a 16 px grid |
| **WebGL only** | Canvas renderer is deprecated in Phaser 4 |
| **Fixed 60 Hz sim** | Physics step independent of display refresh |
| **Pure sim layer** | `src/core/` has zero Phaser/DOM imports |
| **Vehicles earned** | No shop; vehicles unlocked through Rites |
| **Main-path rule** | Cycle-only save can always reach Mistwood Ghats |
| **No hard-coded strings** | All UI text via `STRINGS` table in `src/content/strings.ts` |
| **Colour not sole signal** | Every terrain pair differs by ΔL* ≥ 8 (WCAG guidance) |

---

## See also

- [`.planning/PROJECT.md`](.planning/PROJECT.md) — context, stack decisions, constraints
- [`.planning/REQUIREMENTS.md`](.planning/REQUIREMENTS.md) — 40 functional requirements
- [`.planning/ROADMAP.md`](.planning/ROADMAP.md) — phase plan and cut list
- [`.planning/STATE.md`](.planning/STATE.md) — current phase, open decisions, owner decisions log
- [`docs/ART_DIRECTION.md`](docs/ART_DIRECTION.md) — palette, UI kit, terrain readability
- [`ASSETS.md`](ASSETS.md) — asset licences (update before adding any third-party asset)

---

## Contributing

This is a solo project in active development. The simulation layer (`src/core/`) is designed to be test-first — add a Vitest test before changing physics. All game data lives in `src/content/` as Zod-validated TypeScript — run `npm run validate` after any content change.
