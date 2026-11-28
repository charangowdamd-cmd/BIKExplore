# BIKExplore — Project Context

## One-line pitch
A pixel-art overworld where the vehicle is the key: every ride you earn opens roads the previous one could not enter, and closes none that it could.

## Product promise
Ride further, find more: every vehicle you earn opens new roads, and none of the old ones close.

## Platform & Stack
- **Platform:** Desktop web browser first; landscape touch as secondary
- **Engine:** Phaser 4 (pin 4.2.x exact release; verify at M0)
- **Language:** TypeScript, strict mode
- **Build:** Vite — static output; hosts anywhere
- **Physics:** None — custom kinematic + collision grid (predictable, testable)
- **Tests:** Vitest (simulation); Playwright (browser smoke)
- **Editors:** Tiled (maps); Aseprite (art)
- **Storage:** localStorage with atomic writes, export/import

## Release Model
Free. itch.io for playtests → portal submission after MVP validated.

## Team Assumption
1-2 people, ~15 h/week each, ~13 weeks to MVP + buffer.

## Decisions (LOCKED)
| # | Decision |
|---|----------|
| 1 | Direct steering model (not tank-style) |
| 2 | 320×180 logical resolution, 16 px tiles, 24×24 vehicle canvas, 8 headings as 5 mirrored frames |
| 3 | Rivals are authored ghosts (not AI) |
| 4 | Vehicles earned through Rites, never purchased |
| 5 | Bidirectional gate system: 6 gate types, main-path always passable by Cycle |
| 6 | Fixed 60 Hz simulation step with accumulator |
| 7 | Simulation layer: zero Phaser imports |
| 8 | WebGL renderer only; Canvas deprecated in Phaser 4 |
| 9 | One soft currency (credits); no real-money purchases in v1 |
| 10 | LocalStorage, versioned save (SaveV1), atomic writes, Zod validation |

## Regions (MVP)
- **Hosahalli** — Starter village, paddy fields, bund paths (160×120 tiles)
- **Mistwood Ghats** — Coffee estates, misty forest, rope bridges (192×144 tiles)

## Vehicles
| Tier | Name | Key ability |
|------|------|-------------|
| L1 | Cycle "Sparrow" | Narrow gates, lightest bridges (start vehicle) |
| L2 | Moped "Pep" | Climbs slope-2 roads (Rite 2) |
| L3 | Bike "Falcon" | Speed gates, steep roads (Rite 3) |
| L4 | Adventure "Yak" | Mud/sand/fords/extreme climbs (Rite 4) |

## MVP Milestones
| Phase | Duration | Exit gate |
|-------|----------|-----------|
| M0 Preproduction | 1 week | Pixel-crisp scale on 3 screens; content validator runs |
| M1 Ride prototype | 2 weeks | Fun test 4/5 |
| M2 Vertical slice | 3 weeks | First-ten-minutes test 4/5; save survives reload |
| M3 MVP content | 4 weeks | Fresh save completes MVP; all 6 gate types work |
| M4 Polish & release | 3 weeks | Release checklist passes; budgets met |

## Non-goals (v1)
- Online multiplayer, leaderboards, cloud saves
- Procedural generation or simulation physics
- Voice acting, cutscenes, branching narrative
- Real-money purchases
- Non-Latin language support
