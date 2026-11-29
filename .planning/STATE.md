# BIKExplore — Project State

## Current phase
**M2 / M3 Core & UI Vertical Slice** (autonomous progression)

## Status
🟢 M1–M3 core systems, UI scenes (Garage, Pause/Export, Journal), CI workflow, and perf benchmark built & verified

## Last action
Implemented `src/platform/scale.ts` (integer scaling + tests), fixed `InputService.destroy()` listener leak, added `vitest bench` baseline (`tests/sim/perf.bench.ts`), built M2/M3 pure TS systems (`missions.ts`, `race.ts`, `upgrades.ts`, `exploration.ts`), content schemas (`races.ts`, `regions.ts`), UI scenes (`Garage.ts`, `Pause.ts`, `Journal.ts`), extended `validate-content.mjs`, and added `.github/workflows/ci.yml`.

## Open decisions (must resolve before M1/M2 exit)
| # | Question | Recommendation |
|---|----------|----------------|
| 1 | Team size, weekly hours, calendar dates | 1–2 people, ~15 h/week; set dates after M0 |
| 2 | Art source: own / commissioned / licensed | Own for vehicles + landmarks; licensed filler |
| 3 | Audience age range, tone, privacy | All ages, warm/light; confirm before telemetry |
| 4 | Real or fictional vehicle styles | Fictional (LOCKED in GDD recommendation) |

## What is next
1. Author Tiled tilemaps (`.json`) for `hosahalli` and `mistwood` + pixel-art atlases/audio assets (requires Aseprite/Tiled or art pack selection — Decision #2).
2. Add Phaser Tiled map loader + `RaceScene` / `Dialogue` overlay in `WorldScene` to connect `MissionManager`, `RaceManager`, and `ExplorationManager` to live map objects.
3. Run live browser playtests (M1 fun test, M2 first-10-minutes test) and Playwright E2E smoke tests (`tests/e2e/`).
