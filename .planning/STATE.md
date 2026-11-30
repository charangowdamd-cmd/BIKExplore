# BIKExplore — Project State

## Current phase
**Phase 3.6 — Art & Font Verification** (on top of M1–M3 core & UI slice)

## Status
🟡 Phase 3.6 in progress — palette expanded to 48 colours (32 base + 16 character), Press Start 2P BitmapFont baked, Backquote (`) PaletteDebug scene and terrain luminance contrast test added; awaiting owner review of Backquote screenshot.

## Last action
- Recorded Phase 3.6 owner decisions in `docs/ART_DIRECTION.md` and `src/content/races.ts` (`laps?: number`, default `1`).
- Updated `src/content/palette.ts`, `assets/palette.json`, and `src/ui/theme.ts` to 48 colours (32 base + 16 character/vehicle) and adjusted terrain lightness for >= 8.0 CIELAB L* separation.
- Converted `Press Start 2P` to an 8 px antialiased-OFF BitmapFont atlas via `tools/build-bitmap-font.py` (`public/assets/fonts/press-start-2p.{png,xml}` + `tools/fonts/pressstart2p/OFL.txt`, logged in `ASSETS.md`).
- Added `src/scenes/PaletteDebug.ts` (Backquote `, dev-only, G grayscale toggle) and `tests/sim/palette.test.ts`.

## Locked Owner Decisions (Phase 3.6)
1. **Canonical GDD regions**: `Hosahalli`, `Mistwood Ghats` (MVP), `Nila Coast`, `Sheetal Pass` (later). Desert/snow reference panels are style references only (sand/beach + dry-rock areas; optional high-altitude Sheetal Pass variant).
2. **Speed dial**: arc gauge in race HUD only (P1). Number is cosmetic with per-vehicle display max (`Cycle 30`, `Moped 60`, `Bike 140`, `Adventure 110`); no real unit claims.
3. **Races**: point-to-point in MVP; `RaceDef.laps` optional (default `1`), hide `"Lap 1/1"` when `laps = 1`.
4. **Missions**: portrait dialog only; Festival backdrops deferred; no star icon or second currency.
5. **Standings**: two rows (`You` and `Rival`).
6. **Palette**: 32 base (world + UI) + 16 character/vehicle = 48 colours total.

## Open decisions (must resolve before M1/M2 exit)
| # | Question | Recommendation |
|---|----------|----------------|
| 1 | Team size, weekly hours, calendar dates | 1–2 people, ~15 h/week; set dates after M0 |
| 2 | Art source: own / commissioned / licensed | Own for vehicles + landmarks; licensed filler |
| 3 | Audience age range, tone, privacy | All ages, warm/light; confirm before telemetry |
| 4 | Real or fictional vehicle styles | Fictional (LOCKED in GDD recommendation) |

## What is next
1. Owner reviews Backquote `PaletteDebug` screenshot before committing Phase 3.6.
2. Author Tiled tilemaps (`.json`) for `hosahalli` and `mistwood` + pixel-art atlases/audio assets.
3. Connect `MissionManager`, `RaceManager`, and `ExplorationManager` to live map objects and `RaceScene` / `Dialogue` overlay.

## FIX BATCH A — item 7 (Playwright teardown hang on Windows)
Investigated `playwright.config.ts` webServer. Playwright spawns `command` with `shell: true`; on Windows `gracefulShutdown` is unsupported ("Graceful shutdown is not supported on Windows") and it falls back to `killProcessTree` -> `taskkill /pid <pid> /T /F`, then awaits process `close`. The `npx vite ...` command added a `npx` + `.bin`/`.cmd` + shell wrapper layer under `cmd.exe`, which `taskkill /T` can miss, leaving `close` unemitted -> teardown hang.

What I tried/changed (attempt 1):
- `command`: `npx vite --port 3000 --strictPort` -> `node node_modules/vite/bin/vite.js --port 3000 --strictPort` (spawn vite directly with node; no npx/.cmd shim; fewer shell grandchildren).
- `reuseExistingServer`: `false` -> `!process.env.CI` (reuse an already-running server; nothing spawned => nothing to tear down).
- added `gracefulShutdown: { signal: SIGTERM, timeout: 5000 }` (no-op on Windows; used where supported).

Verification: did NOT run Playwright (per instruction). Separately verified on this Windows box that the new command spawns vite on :3000, and `taskkill /pid <pid> /T /F` emits `close` and frees :3000 in ~0.5s (scratch harness, no Playwright). NOT verified: full `playwright test` teardown. If teardown still hangs, next step is a separate `scripts/e2e-server.mjs` (Vite Node API + explicit `server.close()` + `process.exit(0)` on SIGINT/SIGTERM/SIGBREAK) or `reuseExistingServer: true` with a pre-started vite.
