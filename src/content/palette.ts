/**
 * BIKExplore master palette — 32 base (world + UI) + 16 character/vehicle = 48 colours.
 * Source of truth: docs/ART_DIRECTION.md section b.
 * Pure const — no Phaser or DOM imports.
 */

import type { TerrainId } from './vehicles';

/** 32 base colours: world terrain, props, sky, water, snow, and UI. */
export const BASE_PALETTE = [
  "#060c1c", // 0  Void
  "#1a1a2e", // 1  Road Dark (paved)
  "#2c2c3e", // 2  Road Mid
  "#9296a6", // 3  Gravel / Stone Light
  "#e8e8e8", // 4  Road Mark White
  "#f0d040", // 5  Road Mark Yellow
  "#523420", // 6  Mud (dark wet mud)
  "#9a6c3c", // 7  Dirt (dirt path base)
  "#d4aa60", // 8  Trail (worn ochre trail)
  "#f0d69e", // 9  Sand (beach / desert fill)
  "#224e18", // 10 Grass Dark
  "#326e26", // 11 Grass (grass base tile)
  "#6ab850", // 12 Grass Light
  "#1e4a1e", // 13 Forest Dark
  "#2d7a2d", // 14 Forest Mid
  "#5aaa3a", // 15 Forest Light
  "#1a3a6a", // 16 Water Dark
  "#2a5fa5", // 17 Water Mid
  "#5a9fd4", // 18 Water Light
  "#4a6fa5", // 19 Sky Dusk
  "#8ab4d4", // 20 Sky Light
  "#4a3028", // 21 Rock Dark
  "#7a5040", // 22 Rock Mid
  "#c46040", // 23 Rock Warm
  "#e8f0f8", // 24 Snow White
  "#a0b8d0", // 25 Snow Shadow
  "#0e1428", // 26 UI Navy
  "#f0c040", // 27 UI Border Gold
  "#c8d8e8", // 28 UI Border Light
  "#f5c842", // 29 Coin Gold
  "#c89820", // 30 Coin Shadow
  "#c83030", // 31 Accent Red
] as const;

/** 16 character & vehicle sprite colours: 4 skin, 6 kit, 3 metal, 3 outline. */
export const CHARACTER_PALETTE = [
  "#f5cba7", // 32 Skin Light
  "#d99b66", // 33 Skin Warm
  "#a86c3e", // 34 Skin Tan
  "#6e4228", // 35 Skin Deep
  "#2a5acc", // 36 Rider Blue
  "#d83838", // 37 Rider Red
  "#f0d030", // 38 Rider Yellow
  "#38a848", // 39 Rider Green
  "#f0f4f8", // 40 Rider White
  "#f08c20", // 41 Rider Marigold
  "#d8e4f0", // 42 Metal Highlight
  "#78889c", // 43 Metal Mid
  "#3c4658", // 44 Metal Dark
  "#0c0e18", // 45 Outline Black
  "#1a1e34", // 46 Outline Indigo
  "#2a1c18", // 47 Outline Umber
] as const;

/** Full 48-colour palette (indices 0–31 base, 32–47 character/vehicle). */
export const FULL_PALETTE = [...BASE_PALETTE, ...CHARACTER_PALETTE] as const;

export type BasePaletteIndex =
  | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
  | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19
  | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29
  | 30 | 31;

export type PaletteIndex = BasePaletteIndex
  | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39
  | 40 | 41 | 42 | 43 | 44 | 45 | 46 | 47;

/** Canonical base palette index for each of the 7 locked terrains. */
export const TERRAIN_PALETTE_INDEX: Record<TerrainId, BasePaletteIndex> = {
  paved:  1,
  mud:    6,
  dirt:   7,
  trail:  8,
  sand:   9,
  grass:  11,
  gravel: 3,
};

/** Grass indices to swap for biome shifts. */
export const BIOME_GRASS_INDICES = [10, 11, 12] as const;

export const BIOME_SHIFTS = {
  forest: {
    // Base palette unchanged; rain-gloss overlay uses index 18 on road tiles.
    grassOverride: null,
    skyOverride: null,
  },
  snow: {
    // Optional high-altitude variant of Sheetal Pass: replace grass (10–12) with snow tones.
    grassOverride: ["#808090", "#a0b8d0", "#e8f0f8"] as const,
    skyOverride: "#2a4080",
    dirtOverride: "#808090",
  },
  desert: {
    // Sand/beach and dry-rock areas (Nila Coast / dry pass): replace grass (10–12) with sand/rock.
    grassOverride: ["#c46040", "#deb87a", "#f0d69e"] as const,
    skyOverride: "#c8a060",
    dirtOverride: null,
  },
} as const;
