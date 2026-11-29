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

## b. Master Palette (32 colours) + Biome Shifts

See `src/content/palette.ts` and `assets/palette.json` for the canonical source.

### Base palette

| # | Name              | Hex       | Usage |
|---|-------------------|-----------|-------|
| 0 | Void              | `#060c1c` | HUD bg, shadow fringe |
| 1 | Road Dark         | `#1a1a2e` | Paved road, track |
| 2 | Road Mid          | `#2c2c3e` | Road centre, asphalt |
| 3 | Road Light        | `#404058` | Road marking base |
| 4 | Road Mark White   | `#e8e8e8` | Road markings |
| 5 | Road Mark Yellow  | `#f0d040` | Centre-line dashes |
| 6 | Dirt Dark         | `#6b4a2a` | Dirt/mud shadows |
| 7 | Dirt Mid          | `#9c7040` | Dirt path base |
| 8 | Dirt Light        | `#c4974a` | Dirt highlight, sand |
| 9 | Sand Light        | `#deb87a` | Sand / desert fill |
|10 | Grass Dark        | `#2d5e1e` | Grass shadow, forest floor |
|11 | Grass Mid         | `#4a8c3a` | Grass base tile |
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
|23 | Rock Warm         | `#c46040` | Desert rock, terracotta |
|24 | Snow White        | `#e8f0f8` | Snow fill |
|25 | Snow Shadow       | `#a0b8d0` | Snow depression |
|26 | UI Navy           | `#0e1428` | 9-slice panel bg |
|27 | UI Border Gold    | `#f0c040` | Panel border, coin |
|28 | UI Border Light   | `#c8d8e8` | Secondary border |
|29 | Coin Gold         | `#f5c842` | Coin icon fill |
|30 | Coin Shadow       | `#c89820` | Coin icon shadow |
|31 | Accent Red        | `#c83030` | Speed dial peak, alert |

### Biome colour shifts (applied as palette swap at render time)

| Biome  | Shift description |
|--------|-------------------|
| **Green Forest** (Hosahalli / Mistwood) | Base palette unchanged. Saturate grass by +10 %, darken dirt by 10 %. Add rain-gloss: water-light (#18) used as road-gloss overlay every 4th tile. |
| **Snow** (future Snowpeak region) | Replace grass tones (#10–12) with snow (#24–25). Push sky to `#2a4080`. Add frost overlay strip using road-light (#3) on top of terrain. Shift dirt to grey (`#808090`). |
| **Desert** (future Rocky Highlands) | Replace grass tones (#10–12) with sand (#9) and rock-warm (#23). Sky becomes `#c8a060` at horizon. Remove water tiles. Increase dithering density on shadows. |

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

### Best time line (Time Trial only, below lap)
- Text: `Best: MM:SS.cc` — same pill, `#f0c040` text.

### Stat bars (Garage / Bike Selection)
- 4 bars: Speed, Accel., Handling, Braking.
- Each bar: label 32 px wide (8 px font, white) + 4 segments × (8 px wide × 4 px tall) + 2 px gap between segments.
- Filled segment: `#f0c040`. Empty: `#404058`. Total bar row: 48 px wide, 4 px tall. Rows stacked with 2 px gap.

### Speed dial arc gauge (HUD, bottom-right)
- 32×32 px sprite sheet arc, 180° sweep. 0 at left, max at right.
- Needle: 1 px line from centre to arc. Red zone starts at 80 % of max.
- Text: `KM/H NNN` below arc, 8 px font, white.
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
- 48×(N×10) px panel, top-right. Each row: position number + name, 8 px font.
- Player row highlighted in `#f0c040`. Others `#c8d8e8`.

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

GDD rule: colour is **never** the only signal. Each surface needs a secondary cue (texture pattern, brightness step, or tile decoration).

| Surface  | Colour cue      | Grayscale value | Secondary cue needed? | Recommended pattern |
|----------|-----------------|-----------------|----------------------|---------------------|
| Road/paved | Near-black `#1a1a2e` | 10–15 % | ✅ Darkest — no issue | Faint centre-line dashes |
| Dirt trail | Brown `#9c7040` | ~44 % | ⚠️ Similar to grass | Add horizontal hatch line every 4 px |
| Gravel | Grey `#7a7a8a` | ~48 % | ⚠️ Similar to dirt | Dot stipple 1px per 4×4 block |
| Grass | Green `#4a8c3a` | ~42 % | ⚠️ Overlaps dirt in GS | Diagonal stipple every 3 px |
| Sand | Tan `#deb87a` | ~72 % | ✅ Lightest ground — readable | Fine dot noise |
| Mud | Dark brown `#6b4a2a` | ~32 % | ⚠️ Close to road | Cross-hatch 2×2 px |
| Water | Blue `#2a5fa5` | ~38 % | ⚠️ Mid-grey — risky | Horizontal ripple lines every 2 px |
| Snow | White `#e8f0f8` | ~92 % | ✅ Highest value — no issue | Sparse dot shadow |
| Forest | Deep green `#1e4a1e` | ~25 % | ⚠️ Close to road | Tree-crown silhouette fill |

**Action for artists:** Grass, mud, water, and forest tiles **must** have pattern secondary cues applied in Aseprite before they are added to the tileset. Run a grayscale preview in Aseprite before exporting.

---

## f. Region Visual Themes (GDD names canonical, image names as alternates)

| GDD Region Name | Image alternate | Visual theme | Key props |
|-----------------|-----------------|--------------|-----------|
| **Hosahalli** | Greenwood Region | Village, paddy fields, tea stall. Warm greens, terracotta roofs, dusty dirt roads. | Thatched huts, ox-cart, paddy rows, tea-stall sign |
| **Mistwood Ghats** | Rainy Forest / River Crossing | Dense pine forest, mist, rope bridges, river fords. Dark greens, blue-grey mist overlay. | Pine stands, wooden bridge planks, waterfall prop, rain-gloss road |
| **Rocky Highlands** *(future)* | Desert Rally | Arid scrub, red-rock formations, cactus. Warm tan + terracotta. | Cactus, rock arch, warning signs |
| **Snowpeak** *(future)* | Snowpeak Region / Mountain Descent | Snow-capped peaks, icy hairpin roads, fir trees. Blue-grey + white. | Snow-laden pines, guard rails, avalanche warning signs |
| **Coast** *(future)* | implied by World Map | Coastal cliffs, fishing huts, sandy shore. | Boat prop, palm cluster, lighthouse |

---

## Reference Panel → GDD Screen Mapping

| Reference panel | GDD / HUD element |
|-----------------|-------------------|
| **Rainy Forest** (Img 1) | Race scene — Mistwood Ghats route. HUD: lap indicator, timer, speed dial |
| **Desert Rally** (Img 1) | Race scene — Rocky Highlands route (future region) |
| **Mountain Descent** (Img 1) | Race scene — Snowpeak route (future region) |
| **Fuel Station** (Img 1) | **Not in MVP** — no fuel mechanic. Closest compatible: NPC dialog trigger that awards coins |
| **Bike Selection** (Img 1) | Garage overlay — bike carousel + stat bars + Select button |
| **Hidden Cave** (Img 1) | Secret shortcut reward toast — `You found a hidden path! +NNN Coins` toast box |
| **Village Festival** (Img 1) | Event invitation dialog — yes/no panel over overworld (`Join Special Race?`) |
| **River Crossing** (Img 1) | Race scene — ford/bridge gate section in Mistwood route |
| **Final Championship** (Img 1) | End-of-race ceremony — closest GDD item: Rite/vehicle-unlocked ceremony (NOT rider XP) |
| **Greenwood Region overworld** (Img 2) | World scene — Hosahalli region: overworld map, bottom menu bar, toast (`Next Event:…`), coin counter |
| **Time Trial** (Img 2) | Race scene — Time Trial mode: best-time line, lap indicator, timer, speed dial |
| **Garage** (Img 2) | Garage overlay — upgrade dialog (`Yes/No`), stat bars, upgrade cost, coin counter |
| **Mission dialog** (Img 2) | Mission accept screen — portrait dialog, objectives list, rewards. Stars → **not in MVP** (coins only) |
| **Level Up** (Img 2) | Vehicle/Rite unlock ceremony — map to vehicle-unlocked banner, NOT rider XP |
| **Snowpeak Region** (Img 2) | World scene — Snowpeak region overworld with minimap, toast |
| **Rival Race** (Img 2) | Race scene — rival race mode: standings panel (1–4 names), lap counter, speed dial |
| **World Map** (Img 2) | World Map overlay — zoomed-out region selector, travel button, compass, races/missions progress |
| **Night scene** (Img 2) | Day/night — **not in MVP**. Toast (`A new day…`) → map to region-transition toast |

---

## Not in MVP

| Reference feature | GDD/PRD conflict | Cheapest compatible version |
|-------------------|------------------|-----------------------------|
| **Fuel & fuel stations** | No fuel mechanic in GDD. PRD: vehicles are always rideable. | Remove fuel station prop entirely. If fuel-station building is kept as decoration, clicking it opens a coin-reward dialog (`Found supplies! +50 coins`). |
| **Rider Level / XP / Stars** | GDD: progression is vehicle-unlock via Rites, not rider XP. No star currency. | Remove rider level banner and star rewards. Vehicle-unlock ceremony reuses the "Level Up" panel layout but says "Vehicle Unlocked: [name]". |
| **Treasure chests** | Not in GDD/PRD. | Hidden shortcut reward uses a coins-only toast, no chest sprite. Add chest as a future decoration. |
| **Lap races** | GDD: races are point-to-point or time-trial. Laps are shown in references. | Show `Lap 1/1` only (single-lap = point-to-point framing). Multi-lap needs an owner decision. |
| **KM/H speedometer** | GDD: speed dial exists but unit not specified. KM/H shown in refs at 87–142. | Keep the dial arc; drop the numeric KM/H label to avoid calibration commitment. Add `shortcut:` comment in code. |
| **Day/night clock** | No day/night cycle in GDD/PRD. | Remove clock. Night scene toast (`A new day…`) → map to a region-unlock toast instead. |
| **Rain / snow weather** | No dynamic weather in GDD/PRD. | Rainy Forest and snow biome are static tile themes, not dynamic weather. Keep rain-gloss as a tile variant, not a particle system. |
| **Multi-rider race standings** | GDD: rival races exist but only 1 rival in MVP. 4-rider standings shown in refs. | Show only `You` and `Rival` rows (2-entry standings panel). |
| **Championship / podium finale** | GDD: no championship mode in MVP. | End-of-race ceremony shows a simplified banner (`Race Complete! You won!`) without podium, trophy sprite, or multi-race totals. |

---

## Decisions for the Owner

> These are open questions. I have not decided any of them.

1. **Region names: keep GDD names or switch to image names?**  
   GDD: Hosahalli, Mistwood Ghats, Rocky Highlands, Snowpeak.  
   Images: Greenwood Region, Rainy Forest, Desert Rally, Snowpeak Region.  
   Greenwood Region is more internationally legible; Hosahalli is more culturally specific. Which is used in the UI string table?

2. **Speed gauge in race HUD as P1 or dial-only?**  
   References show a numeric `KM/H NNN` label next to the arc dial. GDD does not specify. Add the numeric label (matches references and is more informative) or keep only the arc (simpler, avoids unit calibration questions)?

3. **Lap races or point-to-point only?**  
   References show `Lap 1/2` (multi-lap). GDD implies point-to-point. Single-lap (`1/1`) is the cheapest path. Should multi-lap races be scoped into MVP or deferred?

4. **Festival-style event invitations vs plain mission givers?**  
   Village Festival panel shows a crowd scene before the race. GDD has NPC mission givers. Should the special event missions use the Festival dialog (crowd backdrop + invitation text) instead of the portrait dialog, or is the portrait dialog sufficient for all mission types?
