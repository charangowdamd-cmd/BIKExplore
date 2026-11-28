# BIKExplore — Requirements

> Source: PRD v2.0 (28 Nov 2026). Priority: P0 = MVP blocker; P1 = desirable; P2 = future.

## Core Riding (FR-01–07)
| ID | Priority | Requirement |
|----|----------|-------------|
| FR-01 | P0 | Direct-steer: Cycle reaches tuned top speed within tuned time (sim test); visible response within 1 frame |
| FR-02 | P0 | Brake: braking distance per vehicle within 10% of tuned value (sim test) |
| FR-03 | P0 | 4 distinct handling profiles; speed/turn/stability orderings correct (sim test + playtest) |
| FR-04 | P0 | Terrain speed multipliers match design table per surface×vehicle (data test); each surface distinguishable in grayscale |
| FR-05 | P0 | Slopes: vehicle below climb rating crawls+slides; sign states requirement |
| FR-06 | P0 | Collision: no tunnelling at max speed; 2 s stuck → "Hold R to recover" prompt |
| FR-07 | P0 | Camera: 24 px look-ahead, whole-pixel, no shimmer at 720p/1080p/1440p |

## World, Gates & Exploration (FR-08–13)
| ID | Priority | Requirement |
|----|----------|-------------|
| FR-08 | P0 | Region transition ≤2 s behind 0.4 s fade; spawn at matching entry |
| FR-09 | P0 | 6 gate types: each vehicle passes/blocked per table; blocked = sign/tooltip |
| FR-10 | P0 | Main-path rule: Cycle-only save can reach Mistwood; no critical objective locks on vehicle not yet ownable |
| FR-11 | P0 | World map: fog-of-war in 8×8 tile chunks; pin objective with one key |
| FR-12 | P0 | 20 stamps + 6 secret shortcuts; reachable by design vehicle; count persists; reward once |
| FR-13 | P0 | Interaction prompt within range; E/Enter triggers; hides out of range |

## Vehicles & Progression (FR-14–18)
| ID | Priority | Requirement |
|----|----------|-------------|
| FR-14 | P0 | Quick-swap radial on Q; 0.6 s swap; blocked in race/air/gate |
| FR-15 | P0 | Rites grant vehicle once; persists after reload; never purchasable |
| FR-16 | P0 | 4 parts × 3 levels; before/after stats shown; 100% credit respec at garage |
| FR-17 | P1 | Cosmetics: paint, helmet, rider preset; zero stat change |
| FR-18 | P0 | Credits granted once per completion (state guard); full-completion ≈2200 credits |

## Missions, NPCs & Journal (FR-19–22)
| ID | Priority | Requirement |
|----|----------|-------------|
| FR-19 | P0 | Mission lifecycle: locked→available→active→completed; state survives reload |
| FR-20 | P0 | M01–M10 exist as data; completable from fresh save |
| FR-21 | P0 | Dialogue: skippable, ≤3 lines of 36 chars; NPCs acknowledge completed missions |
| FR-22 | P0 | Journal: active/available/completed tasks; returning player acts within 10 s |

## Racing (FR-23–27)
| ID | Priority | Requirement |
|----|----------|-------------|
| FR-23 | P0 | Race lifecycle: countdown→active→finished; pause/retry/quit always available; quit restores position |
| FR-24 | P0 | Time Trial medals: Gold=×1.05, Silver=×1.20, Bronze=×1.45 of author ghost |
| FR-25 | P0 | Rival Sprint: authored ghost, non-colliding, deterministic; gap shown at each checkpoint |
| FR-26 | P0 | Delivery Dash: 3–5 drops; late = base reward; on-time = bonus |
| FR-27 | P1 | Personal-best ghost recorded at 30 Hz, stored in save, ≤3 KB per ghost |

## UI, Platform & Persistence (FR-28–34)
| ID | Priority | Requirement |
|----|----------|-------------|
| FR-28 | P0 | HUD never covers rider or 24 px look-ahead; race timer only in events |
| FR-29 | P0 | 320×180 integer scaling, letterboxed, nearest-neighbour; no blur on resize |
| FR-30 | P0 | Tab hide/blur/resize: pause + mute + freeze timers + release inputs; resume by explicit action |
| FR-31 | P0 | Autosave on mission/race complete, region change, garage exit, tab hide |
| FR-32 | P0 | Atomic save+backup; corrupt/unknown-version → backup → clean start with message |
| FR-33 | P0 | Export save as code or .json; import validates; invalid input = clear error |
| FR-34 | P0 | Storage blocked/full → play in memory + banner + export prompt |

## Accessibility, Audio & Reach (FR-35–40)
| ID | Priority | Requirement |
|----|----------|-------------|
| FR-35 | P0 | Keyboard-only menus; remappable keys; reduce-motion; no flash >3 Hz; colour ≠ only signal; unlimited retries |
| FR-36 | P0 | Audio starts after first user gesture; master/music/SFX sliders; mute key; pause on blur |
| FR-37 | P1 | Touch: floating stick, brake, interact; adjustable size; portrait = rotate prompt |
| FR-38 | P1 | Standard-layout gamepad; hot-plug |
| FR-39 | P1 | Minimap + courier board (3 repeatable jobs/hub) |
| FR-40 | P2 | Photo mode + extra region content pipeline |

## Non-functional Budgets
| Metric | Target |
|--------|--------|
| Initial transfer | ≤6 MB |
| First control | ≤4 s on 20 Mbps |
| Total MVP download | ≤30 MB |
| Region 2 stream | ≤8 MB |
| Frame rate | 60 FPS on 2019 iGPU laptop @ 1080p; 30 FPS floor on mid-range phone |
| Draw calls | ≤60/frame |
| JS heap | ≤150 MB |
| Region transition | ≤2 s |
| Input latency | ≤1 frame (~16 ms) |
