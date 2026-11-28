# BIKExplore

> A pixel-art overworld where the vehicle is the key — every ride you earn opens roads the previous one could not enter.

**Stack:** Phaser 4 · TypeScript · Vite · Vitest · Playwright  
**Resolution:** 320×180 logical, 16-px tiles  
**Platform:** Desktop web browser (WebGL); landscape touch as secondary

## Quick start

```bash
npm install
npm run dev        # dev server on localhost:3000
```

## Scripts

| Command | What it does |
|---------|-------------|
| `npm run dev` | Vite dev server with hot-reload |
| `npm run build` | Type-check + production build to `dist/` |
| `npm run typecheck` | TypeScript check only |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit tests (simulation layer, gate matrix) |
| `npm run validate` | Content validator (IDs, gates, events, test files) |
| `npm run size-check` | Check dist/ against 6 MB initial / 30 MB total budgets |
| `npm run test:e2e` | Playwright browser smoke tests |

## Project structure

```
src/
  core/         Pure TS simulation: vehicle, collision, ghost, event bus
  content/      Typed data: vehicles, terrain, gates (no Phaser imports)
  platform/     Thin adapters: input, storage
  scenes/       Phaser scenes: Boot, Preload, Title (World in M1)
  ui/           HUD components (M2+)
tests/
  sim/          Vitest headless simulation tests
  e2e/          Playwright smoke tests (M2+)
tools/
  validate-content.mjs  Content validator
  size-check.mjs         CI size budget gate
.planning/      GSD project docs: PROJECT, REQUIREMENTS, ROADMAP, STATE
assets/         Source art (Aseprite), maps (Tiled), audio
```

## Milestone status

| Milestone | Status |
|-----------|--------|
| M0 Preproduction | 🟡 In progress |
| M1 Ride prototype | ⬜ Pending |
| M2 Vertical slice | ⬜ Pending |
| M3 MVP content | ⬜ Pending |
| M4 Polish & release | ⬜ Pending |

## Key design rules (LOCKED)

- **320×180 logical canvas**, integer-scaled, nearest-neighbour — no blur
- **`roundPixels: true`** must be set explicitly (Phaser 4 defaults to false)
- **WebGL only** — Canvas renderer is deprecated in Phaser 4
- **Fixed 60 Hz simulation** step, independent of display refresh
- **Simulation layer (`src/core/`)** has zero Phaser imports — pure TypeScript
- **Vehicles earned through Rites**, never purchased
- **Main-path rule**: a Cycle-only save can always reach Mistwood (via footpath)
- All strings in a string table (no hard-coded UI text — planned for M2+)

## See also

- [`.planning/PROJECT.md`](.planning/PROJECT.md) — project context and decisions
- [`.planning/REQUIREMENTS.md`](.planning/REQUIREMENTS.md) — 40 functional requirements
- [`.planning/ROADMAP.md`](.planning/ROADMAP.md) — phase plan and cut list
- [`ASSETS.md`](ASSETS.md) — asset licences (update before adding any third-party asset)
