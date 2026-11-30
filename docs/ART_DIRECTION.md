# BIKExplore — Art & UI Direction

> Generated from two reference mockup sheets (AI-generated concept art, 2026-11-29).
> All GDD/PRD locked decisions take precedence. References are mood/palette guides only.
> Nothing here may be imported from `src/` or placed in `public/`.

---

## a. Mood and Style

**General feel:** Warm, saturated 16-bit pixel art. Reminiscent of GBA/DS-era top-down and 3/4-angle racers.
Every scene has strong dark outlines on all props and vehicles (1–2 px border at canvas scale). Colour is
punchy and readable at tiny sizes. Slight dithering appears on terrain transitions and shadow areas
(50 % checkerboard pattern, never more than two colours blended). Tile edges are clean and grid-aligned;
no sub-pixel smoothing. Props are chunky and immediately legible: fuel drum, cactus, pine, bridge plank,
crowd figure. The palette is warm-biased even in cold biomes — snow scenes add blue-grey but keep a golden
highlight on the horizon. Night scenes shift the base palette to deep indigo and add warm window-light dots.

**Rules derived from references:**
- Road/track is always the darkest surface, ensuring instant readability.
- Props never bleed across tile boundaries.
- Vehicles use at most 4 colours (body, shadow, highlight, accent).
- HUD elements sit on a near-black panel with 1 px gold or light border.
- All text is uppercase or Title Case in the bitmap font; no lowercase-only labels.

---

## b. Master Palette (48 colours: 32 Base + 16 Character) + Biome Shifts

> **GDD Palette Note (Phase 3.6):** This updates the earlier "32 colours" GDD rule to **48 colours** — **32 base colours** (world terrain, props, sky, water, snow, and UI) plus a separate **16-colour character/vehicle group** (4 skin tones, 6 helmet/clothing colours, 3 metal/chrome tones, 3 dark/outline tones). Separating character/vehicle tones from world terrain prevents palette collisions and guarantees rider/vehicle readability against all 7 terrains.

See `src/content/palette.ts` and `assets/palette.json` for the canonical source.

> **Palette debug scene (DEV only):** toggled with the **Backquote `` ` ``** key (`PaletteDebug`, `src/scenes/PaletteDebug.ts`); **F5 reloads the browser**, so it is not used. Press `G` for grayscale, `Esc`/Backquote to close.

### Base palette (0–31: World + UI)

| # | Name              | Hex       | Usage |
|---|-------------------|-----------|-------|
| 0 | Void              | `#060c1c` | HUD bg, shadow fringe |
| 1 | Road Dark         | `#1a1a2e` | Paved road, track (`paved`) |
| 2 | Road Mid          | `#2c2c3e` | Road centre, asphalt |
| 3 | Gravel            | `#9296a6` | Gravel surface, light stone (`gravel`) |
| 4 | Road Mark White   | `#e8e8e8` | Road markings |
| 5 | Road Mark Yellow  | `#f0d040` | Centre-line dashes |
| 6 | Mud               | `#523420` | Mud surface, dark wet earth (`mud`) |
| 7 | Dirt              | `#9a6c3c` | Dirt path base (`dirt`) |
| 8 | Trail             | `#d4aa60` | Worn ochre trail (`trail`) |
| 9 | Sand              | `#f0d69e` | Sand / beach / dry fill (`sand`) |
|10 | Grass Dark        | `#224e18` | Grass shadow, forest floor |
|11 | Grass             | `#326e26` | Grass base tile (`grass`) |
|12 | Grass Light       | `#6ab850` | Grass highlight |
|13 | Forest Dark       | `#1e4a1e` | Pine/tree trunk |
|14 | Forest Mid        | `#2d7a2d` | Tree canopy |
|15 | Forest Light      | `#5aaa3a` | Tree highlight |
|16 | Water Dark        | `#1a3a6a` | River/lake depth |
|17 | Water Mid         | `#2a5fa5` | Water base |
|18 | Water Light       | `#5a9fd4` | Water surface glint |
|19 | Sky Dusk          | `#4a6fa5` | Sky tile, ambient |
|20 | Sky Light         | `#8ab4d4` | Sky horizon |
|21 | Rock Dark         | `#4a3028` | Mountain/cliff shadow |
|22 | Rock Mid          | `#7a5040` | Rock face |
|23 | Rock Warm         | `#c46040` | Dry rock, terracotta |
|24 | Snow White        | `#e8f0f8` | Snow fill |
|25 | Snow Shadow       | `#a0b8d0` | Snow depression |
|26 | UI Navy           | `#0e1428` | 9-slice panel bg |
|27 | UI Border Gold    | `#f0c040` | Panel border, coin |
|28 | UI Border Light   | `#c8d8e8` | Secondary border |
|29 | Coin Gold         | `#f5c842` | Coin icon fill |
|30 | Coin Shadow       | `#c89820` | Coin icon shadow |
|31 | Accent Red        | `#c83030` | Speed dial peak, alert |

### Character & Vehicle palette (32–47)

| # | Group | Name | Hex | Usage |
|---|-------|------|-----|-------|
|32 | Skin | Skin Light | `#f5cba7` | Character skin tone 1 |
|33 | Skin | Skin Warm | `#d99b66` | Character skin tone 2 |
|34 | Skin | Skin Tan | `#a86c3e` | Character skin tone 3 |
|35 | Skin | Skin Deep | `#6e4228` | Character skin tone 4 |
|36 | Kit | Rider Blue | `#2a5acc` | Helmet / clothing blue |
|37 | Kit | Rider Red | `#d83838` | Helmet / clothing red |
|38 | Kit | Rider Yellow | `#f0d030` | Helmet / clothing yellow |
|39 | Kit | Rider Green | `#38a848` | Helmet / clothing green |
|40 | Kit | Rider White | `#f0f4f8` | Helmet / clothing white |
|41 | Kit | Rider Marigold | `#f08c20` | Helmet / clothing marigold |
|42 | Metal | Metal Highlight | `#d8e4f0` | Vehicle chrome highlight |
|43 | Metal | Metal Mid | `#78889c` | Vehicle steel midtone |
|44 | Metal | Metal Dark | `#3c4658` | Vehicle engine / frame dark |
|45 | Outline | Outline Black | `#0c0e18` | Sprite crisp black outline |
|46 | Outline | Outline Indigo | `#1a1e34` | Sprite cool outline / tyre |
|47 | Outline | Outline Umber | `#2a1c18` | Sprite warm outline / skin |

### Biome colour shifts (applied as palette swap at render time)

| Biome  | Shift description |
|--------|-------------------|
| **Green Forest** (Hosahalli / Mistwood Ghats) | Base palette unchanged. Add rain-gloss: water-light (#18) used as road-gloss overlay every 4th tile. |
| **Snow** (optional high-altitude variant of **Sheetal Pass**) | Replace grass tones (#10–12) with snow (#24–25). Push sky to `#2a4080`. Shift dirt to grey (`#808090`). |
| **Desert / Dry Rock** (sand/beach and dry-rock areas, e.g. **Nila Coast** / dry pass) | Replace grass tones (#10–12) with sand (#9) and rock-warm (#23). Sky becomes `#c8a060` at horizon. |

---

## c. UI Kit Spec (all sizes in logical pixels at 320×180)

### 9-slice panel
- Size: variable, max 300×120. Inner content area minus 2 px border and 4 px padding each side.
- Background: `#0e1428` (UI Navy). Border: 2 px `#f0c040` outer, 1 px `#c8d8e8` inner inset.
- Corner sprite: 4×4 px; edge sprites: tiled 1×N or N×1.

### Checkered-flag title tab
- Strips across the top of a panel: 8 px tall, 320 px wide or panel-width.
- Alternating 4×4 px black/white checkers. Title text centred in white bitmap font.
- Also used as the Title scene logo banner.

### Coin counter (HUD, top-right)
- Coin icon: 8×8 px sprite.
- Text: `×NNN` right of icon, bitmap font, `#f5c842`.
- Composite: 8 + 2 + (char_w × digits) px wide; sits 2 px from top, 2 px from right edge.

### Stopwatch / timer (HUD, top-centre)
- Stopwatch icon: 8×8 px sprite (circle with tick mark).
- Timer text: `MM:SS.cc` monospace, 8 px font, white. Centred horizontally.
- Background pill: `#0e1428` with 1 px `#c8d8e8` border, height 12 px, padding 2 px.

### Lap indicator (top-left, race only)
- Text: `Lap X/Y` — bitmap font, white, `#0e1428` bg pill, same height as timer.
- **Hidden when `laps = 1`** (point-to-point MVP races).

### Best time line (Time Trial only, below lap)
- Text: `Best: MM:SS.cc` — same pill, `#f0c040` text.

### Stat bars (Garage / Bike Selection)
- 4 bars: Speed, Accel., Handling, Braking.
- Each bar: label 32 px wide (8 px font, white) + 4 segments × (8 px wide × 4 px tall) + 2 px gap between segments.
- Filled segment: `#f0c040`. Empty: `#2c2c3e`. Total bar row: 48 px wide, 4 px tall. Rows stacked with 2 px gap.

### Speed dial arc gauge (Race HUD only, bottom-right)
- 32×32 px sprite sheet arc, 180° sweep. 0 at left, max at right.
- Needle: 1 px line from centre to arc. Red zone starts at 80 % of max.
- Cosmetic numeric readout below arc, 8 px font, white, scaled to per-vehicle display max (`Cycle 30`, `Moped 60`, `Bike 140`, `Adventure 110`). No real unit claims.
- Total area: 36×20 px including label.

### Minimap circle (Overworld HUD)
- Circle mask: 32 px diameter. Inside: scaled-down terrain tile mosaic (1 tile = 1 px).
- Border: 2 px `#f0c040`. Position: bottom-right of overworld screen, 2 px from edges.

### Bottom menu bar (Overworld)
- Full-width strip: 320×16 px. 4 equal segments: Map (80 px), Garage (80 px), Missions (80 px), Menu (80 px).
- Background: `#0e1428`. Top border: 1 px `#f0c040`. Selected segment: `#f0c040` text. Unselected: `#c8d8e8`.
- Icon 8×8 + label 8 px font. Icon+label centred in each 80 px slot.

### Toast box
- Size: 240×16 px. Centred horizontally at y = 140 (above bottom bar).
- Background: `#0e1428`, border 1 px `#c8d8e8`. Text centred, `#e8e8e8`, 8 px font.
- Fade in 10 frames, hold 120 frames, fade out 20 frames.

### Selection arrow cursor
- Sprite: 6×8 px right-pointing filled triangle, `#f0c040`. Animated: shift ±1 px on 30-frame cycle.

### Yes/No dialog
- Panel: 160×48 px centred. Title row 16 px + options below.
- Options: `► Yes` / `  No` — arrow shows active selection.
- Uses 9-slice panel + selection arrow.

### Portrait dialog box
- Portrait area: 24×24 px sprite at left, 2 px gap, speech area 240×40 px.
- Full row height: 48 px. Sits at bottom quarter of screen (y = 128).
- Text wraps at 29 characters per line (8 px font + 1 px spacing = 8 px/char).

### Race standings overlay (Rival Race)
- 48×22 px panel (2 rows: `You` and `Rival`), top-right. Each row: position number + name, 8 px font.
- Player row highlighted in `#f0c040`. Rival `#c8d8e8`.

### Upgrade / Bike Selection carousel
- Prev/Next arrows: 8×16 px sprites, left and right of centre preview.
- Vehicle preview: 24×24 px canvas (locked spec), centred at x=160 in a 320 px panel.
- Bottom thumbnail strip: N × 20 px slots, each 20×16 px sprite + 2 px border. Active border `#f0c040`.

### World Map panel
- Full-screen overlay: 320×180 px. Top bar: region name + compass icon (N arrow, 8×8 px).
- Regions: illustrated 32×32 px icons on a stylised top-down map (not a real tile map).
- Info panel: 100×64 px at right. `Races: X/Y`, `Missions: X/Y`. Travel button: 60×12 px.

---

## d. Font Recommendation

**Primary choice:** **Press Start 2P** by CodeMan38  
- Licence: OFL 1.1 (Open Font Licence)  
- Source: https://fonts.google.com/specimen/Press+Start+2P (or direct GitHub: google/fonts/ofl/pressstart2p)  
- Grid: 8×8 px per glyph, all caps, strong black outline baked in  
- Covers full Latin-1 (ASCII + Western European accented chars)  
- Used via `@font-face` or as a bitmap spritesheet; both work in Phaser 4  
- **Record in ASSETS.md when added**

**Backup:** **Silkscreen** by Jason Kottke — OFL, 8 px, slightly narrower. Use only if Press Start 2P proves too wide for the 320 px canvas.

> **Note:** Do NOT load the font from a CDN at runtime. Bundle the `.ttf` / `.woff2` as a game asset and log it in ASSETS.md with the OFL licence line.

---

## e. Terrain Readability (Grayscale Check)

GDD rule: colour is **never** the only signal. Each surface needs both a **luminance separation** (`ΔL* >= 8.0` CIELAB units between any two bordering terrains, enforced by `tests/sim/palette.test.ts`) and a **secondary cue** (texture pattern or tile decoration).

| Surface  | Palette Hex | CIELAB L* | Secondary cue / pattern |
|----------|-------------|-----------|-------------------------|
| Paved (`paved`) | `#1a1a2e` | ~11 | Darkest ground; faint centre-line dashes |
| Mud (`mud`) | `#523420` | ~24 | Cross-hatch 2×2 px |
| Grass (`grass`) | `#326e26` | ~41 | Diagonal stipple every 3 px |
| Dirt (`dirt`) | `#9a6c3c` | ~50 | Horizontal hatch line every 4 px |
| Gravel (`gravel`) | `#9296a6` | ~62 | Dot stipple 1 px per 4×4 block |
| Trail (`trail`) | `#d4aa60` | ~71 | Worn track edge dots |
| Sand (`sand`) | `#f0d69e` | ~86 | Fine dot noise |

**Action for artists:** Grass, mud, dirt, gravel, water, and forest tiles **must** have pattern secondary cues applied in Aseprite before they are added to the tileset.

---

## f. Region Visual Themes (GDD names canonical)

> **Owner Decision (Phase 3.6):** Keep the canonical GDD region names (`Hosahalli`, `Mistwood Ghats` in MVP; `Nila Coast`, `Sheetal Pass` later). The desert and snow reference panels are style references only — not separate regions named "Rocky Highlands" or "Snowpeak".

| GDD Region Name | Style Reference | Visual theme | Key props |
|-----------------|-----------------|--------------|-----------|
| **Hosahalli** *(MVP)* | Greenwood Region | Village, paddy fields, tea stall. Warm greens, terracotta roofs, dusty dirt roads. | Thatched huts, ox-cart, paddy rows, tea-stall sign |
| **Mistwood Ghats** *(MVP)* | Rainy Forest / River Crossing | Dense pine forest, mist, rope bridges, river fords. Dark greens, blue-grey mist overlay. | Pine stands, wooden bridge planks, waterfall prop, rain-gloss road |
| **Nila Coast** *(later)* | Desert Rally (sand/beach & dry-rock look) | Coastal cliffs, fishing huts, sandy beaches, dry-rock outcrops. | Boat prop, palm cluster, lighthouse, dry rock |
| **Sheetal Pass** *(later)* | Snowpeak / Mountain Descent (optional high-altitude variant) | High-altitude mountain pass; optional snow-covered variant on upper switchbacks. | Pines, guard rails, mountain markers |

---

## Reference Panel → GDD Screen Mapping

| Reference panel | GDD / HUD element |
|-----------------|-------------------|
| **Rainy Forest** (Img 1) | Race scene — Mistwood Ghats route (timer, speed dial; hide `Lap 1/1` when `laps = 1`) |
| **Desert Rally** (Img 1) | Style reference only — sand/beach and dry-rock areas (`Nila Coast` / dry pass later) |
| **Mountain Descent** (Img 1) | Style reference only — optional high-altitude snow variant of `Sheetal Pass` (later) |
| **Fuel Station** (Img 1) | **Not in MVP** — no fuel mechanic. Closest compatible: NPC dialog trigger that awards coins |
| **Bike Selection** (Img 1) | Garage overlay — bike carousel + stat bars + Select button |
| **Hidden Cave** (Img 1) | Secret shortcut reward toast — `You found a hidden path! +NNN Coins` toast box |
| **Village Festival** (Img 1) | Deferred — all MVP missions use the portrait dialog |
| **River Crossing** (Img 1) | Race scene — ford/bridge gate section in Mistwood Ghats route |
| **Final Championship** (Img 1) | End-of-race ceremony — Rite/vehicle-unlocked ceremony (NOT rider XP / podium) |
| **Greenwood Region overworld** (Img 2) | World scene — `Hosahalli` overworld map, bottom menu bar, toast (`Next Event:…`), coin counter |
| **Time Trial** (Img 2) | Race scene — Time Trial mode: best-time line, timer, speed dial |
| **Garage** (Img 2) | Garage overlay — upgrade dialog (`Yes/No`), stat bars, upgrade cost, coin counter |
| **Mission dialog** (Img 2) | Mission accept screen — portrait dialog, objectives list, rewards (coins only, no stars) |
| **Level Up** (Img 2) | Vehicle/Rite unlock ceremony — vehicle-unlocked banner, NOT rider XP |
| **Snowpeak Region** (Img 2) | Style reference only — optional high-altitude snow variant of `Sheetal Pass` |
| **Rival Race** (Img 2) | Race scene — rival race mode: 2-row standings (`You` and `Rival`), speed dial |
| **World Map** (Img 2) | World Map overlay — zoomed-out region selector, travel button, compass, races/missions progress |
| **Night scene** (Img 2) | Day/night — **not in MVP**. Toast (`A new day…`) → map to region-transition toast |

---

## Not in MVP

| Reference feature | GDD/PRD conflict | Cheapest compatible version |
|-------------------|------------------|-----------------------------|
| **Fuel & fuel stations** | No fuel mechanic in GDD. PRD: vehicles are always rideable. | Remove fuel station prop entirely. |
| **Rider Level / XP / Stars** | GDD: progression is vehicle-unlock via Rites, not rider XP. No star currency. | Remove rider level banner and star rewards. Reuse banner layout for `Vehicle Unlocked: [name]`. |
| **Treasure chests** | Not in GDD/PRD. | Hidden shortcut reward uses a coins-only toast, no chest sprite. |
| **Multi-lap races** | GDD: races are point-to-point in MVP. | `RaceDef.laps` defaults to `1`; hide `"Lap 1/1"` when `laps = 1`. |
| **Real-unit KM/H speedometer** | GDD: speed dial is arc gauge in race HUD only (P1). | Cosmetic number with per-vehicle display max (`Cycle 30, Moped 60, Bike 140, Adventure 110`); no real unit claims. |
| **Day/night clock** | No day/night cycle in GDD/PRD. | Remove clock; reuse toast for region unlocks. |
| **Rain / snow weather** | No dynamic weather in GDD/PRD. | Static tile themes (`rain-gloss`, optional high-altitude snow variant) only. |
| **4-rider race standings** | MVP rival races have 1 rival. | Show two rows only: `You` and `Rival`. |
| **Championship / podium finale** | No championship mode in MVP. | Simplified race-complete banner without podium or trophy. |

---

## Locked Owner Decisions (Phase 3.6)

1. **Region names**: Keep canonical GDD names (`Hosahalli`, `Mistwood Ghats` in MVP; `Nila Coast`, `Sheetal Pass` later). Desert/snow panels are style references only.
2. **Speed dial**: Arc gauge in race HUD only (P1). Numeric display is cosmetic with per-vehicle display max (`Cycle 30`, `Moped 60`, `Bike 140`, `Adventure 110`); no real unit claims.
3. **Races**: Point-to-point in MVP. `RaceDef.laps` is optional (default `1`); hide `"Lap 1/1"` when `laps = 1`.
4. **Missions**: Portrait dialog for all missions; Festival backdrops deferred; no star icon or second currency.
5. **Standings**: Two rows (`You` and `Rival`).
6. **Palette**: 32 base (world + UI) + 16 character/vehicle = 48 colours total.
