# BIKExplore — Project State

## Current phase
**M0 — Preproduction** (Phase 1 of 5)

## Status
🟢 M0 scaffold complete & verified (typecheck, 30 unit tests, content validator, production build, size check all pass)

## Last action
Scaffolded Phaser 4.2.1 + TypeScript + Vite project, core simulation/gate/storage modules, and verified build + tests

## Open decisions (must resolve before M1)
| # | Question | Recommendation |
|---|----------|----------------|
| 1 | Team size, weekly hours, calendar dates | 1–2 people, ~15 h/week; set dates after M0 |
| 2 | Art source: own / commissioned / licensed | Own for vehicles + landmarks; licensed filler |
| 3 | Audience age range, tone, privacy | All ages, warm/light; confirm before telemetry |

## M0 checklist
- [x] Repo initialized
- [x] .planning/ structure created
- [x] Phaser 4 + Vite + TS scaffold
- [ ] 320×180 scaling verified on 3 screen sizes
- [x] Content validator runs
- [ ] Tiled pipeline smoke test
- [x] Save spike (localStorage atomic write)
- [ ] Decisions 1–3 closed

## Notes
- Phaser 4 version to verify at project start: pin to latest 4.2.x
- roundPixels must be set explicitly (Phaser 4 defaults to false)
- WebGL renderer only (Canvas deprecated in Phaser 4)
