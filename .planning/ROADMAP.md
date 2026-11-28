# BIKExplore — Roadmap

## Current milestone: M0 — Preproduction

---

## Phase 1 — Preproduction (M0) · 1 week
**Goal:** Working Phaser 4 + Vite + TS scaffold. Pixel-crisp 320×180 scaling. Tiled import pipeline. Save spike. Content validator. All M0 decisions signed.

**Exit gate:** Pixel-crisp scale on Chrome/Firefox/Safari at 720p, 1080p, 1440p. Content validator runs clean. `npm run build` produces ≤ a placeholder bundle.

**Plans:**
- [ ] `PLAN-01` — Repo scaffold: Vite + Phaser 4 + TS + ESLint + Vitest + Playwright
- [ ] `PLAN-02` — 320×180 integer scaling, letterboxing, nearest-neighbour, resize handler
- [ ] `PLAN-03` — Phaser 4 scene skeleton: Boot → Preload → Title
- [ ] `PLAN-04` — Save spike: localStorage atomic write + Zod schema (SaveV1)
- [ ] `PLAN-05` — Content validator: CLI script that checks asset IDs, stamps, warps, missions
- [ ] `PLAN-06` — Tiled import pipeline: tilemap loader in Phaser 4; collision grid bake
- [ ] `PLAN-07` — CI: GitHub Actions type-check + lint + unit tests + build + size check

---

## Phase 2 — Ride Prototype (M1) · 2 weeks
**Goal:** Grey-box map, four vehicles as coloured squares, handling model, terrain table, camera, live tuning panel, debug overlay (F3).

**Exit gate:** Fun test — 4 of 5 people keep riding for 2 minutes with no goal. If fails twice, redesign handling before content.

**Plans:**
- [ ] `PLAN-08` — Fixed 60 Hz simulation loop (accumulator pattern)
- [ ] `PLAN-09` — Vehicle kinematic model (direct steering, speed, grip, terrain)
- [ ] `PLAN-10` — Terrain system + collision grid (8×8 baked grid)
- [ ] `PLAN-11` — Camera (dead zone, look-ahead, whole-pixel snap)
- [ ] `PLAN-12` — Tweakpane live tuning panel + F3 debug overlay
- [ ] `PLAN-13` — InputService (keyboard, action map, rebind)
- [ ] `PLAN-14` — Slope + surface gate checks (grey-box only)

---

## Phase 3 — Vertical Slice (M2) · 3 weeks
**Goal:** Hosahalli with real art, M01–M03, Moped unlock (Rite 2), race lifecycle, authored ghost, garage v1, HUD, autosave, audio v0.

**Exit gate:** First-ten-minutes test: 4 of 5 unfamiliar testers reach M03 unaided. Save survives reload.

**Plans:**
- [ ] `PLAN-15` — Hosahalli tilemap (Tiled → Phaser 4, art placeholder)
- [ ] `PLAN-16` — Mission system (state machine: locked→available→active→completed)
- [ ] `PLAN-17` — M01 First Pedals + M02 Morning Papers + M03 Beat the School Bus
- [ ] `PLAN-18` — Race lifecycle FSM (countdown → active → finished → aborted)
- [ ] `PLAN-19` — Ghost recorder + rival ghost playback (30 Hz, delta-encoded)
- [ ] `PLAN-20` — Garage v1 (vehicle select, upgrade purchase, respec)
- [ ] `PLAN-21` — HUD (rider card, objective line, context prompt, toast queue)
- [ ] `PLAN-22` — Save system (SaveV1 schema, atomic write+backup, autosave)
- [ ] `PLAN-23` — Audio v0 (title music, Cycle engine loop, UI SFX; audio-context unlock)

---

## Phase 4 — MVP Content (M3) · 4 weeks
**Goal:** Mistwood Ghats, M04–M10, Bike + Adventure Bike unlocks, all 6 gate types, world map, journal, upgrades, passport, audio v1.

**Exit gate:** Fresh save completes MVP (M01–M10); all 6 gate types behave per design; a Cycle-only save reaches Mistwood via footpath.

**Plans:**
- [ ] `PLAN-24` — Mistwood Ghats tilemap
- [ ] `PLAN-25` — M04 Spare Parts + M05 Ghat Road Open
- [ ] `PLAN-26` — M06 Estate Run + M07 Coffee Loop (Rite 3 → Bike)
- [ ] `PLAN-27` — M08 Leap of Faith + M09 Kabir's Line (Rite 4 → Adventure)
- [ ] `PLAN-28` — M10 The Relay Baton (finale)
- [ ] `PLAN-29` — All 6 gate types (slope, surface, narrow, weight, ford, gap) with signs
- [ ] `PLAN-30` — World map (fog-of-war chunks, pin, stamps, hubs)
- [ ] `PLAN-31` — Journal (active/available/completed, objective pin)
- [ ] `PLAN-32` — Passport (stamp pages, completion rewards)
- [ ] `PLAN-33` — Full upgrade system (all 4 parts × 3 levels, all 4 vehicles)
- [ ] `PLAN-34` — Economy tuning + content validator pass (economy spreadsheet check)
- [ ] `PLAN-35` — Audio v1 (Hosahalli + Mistwood loops, race, garage, all SFX)

---

## Phase 5 — Polish & Release (M4) · 3 weeks
**Goal:** Onboarding polish, accessibility pass, performance + size budgets, full browser QA, bug bash, public itch.io release.

**Exit gate:** Release checklist signed; ≤6 MB initial; ≤4 s first control; 60 FPS baseline; all P0 requirements pass.

**Plans:**
- [ ] `PLAN-36` — Onboarding: control hint, first-10-min script, NPC acknowledgement
- [ ] `PLAN-37` — Accessibility: reduce-motion, high-contrast, keyboard menus, touch controls
- [ ] `PLAN-38` — Performance: atlas packing, streaming, draw-call audit, heap profiling
- [ ] `PLAN-39` — Browser QA: Chrome, Firefox, Edge, Safari 17+ on macOS; Android Chrome
- [ ] `PLAN-40` — Export/import save + storage-failure handling + Safari reminder
- [ ] `PLAN-41` — CI size-budget gate + Playwright smoke test suite
- [ ] `PLAN-42` — itch.io build, ASSETS.md, privacy statement, version in footer

---

## Phase 6 — Expansion (M5) · Later
Nila Coast, Sheetal Pass, Trail Challenges, championships, courier board, weather/day-night. Only after M4 feedback validates the core loop.

---

## Cut list (ordered — remove from bottom up if behind)
1. Personal-best ghost replay (FR-27, P1) — keep recorder, skip UI
2. Touch controls polish (FR-37, P1) — ship with basic touch, polish post-MVP
3. Gamepad hot-plug (FR-38, P1) — basic gamepad works; hot-plug later
4. Courier board (FR-39, P1) — journal + map exist; board is additive
5. Minimap (FR-39, P1) — world map covers it; minimap is comfort
6. Photo mode (FR-40, P2) — purely additive; cut freely
