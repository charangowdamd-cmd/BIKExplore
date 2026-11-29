/**
 * BIKExplore master palette — 32 colours + biome shifts.
 * Source of truth: docs/ART_DIRECTION.md section b.
 * Pure const — no Phaser or DOM imports.
 */

export const BASE_PALETTE = [
  "#060c1c", // 0  Void
  "#1a1a2e", // 1  Road Dark
  "#2c2c3e", // 2  Road Mid
  "#404058", // 3  Road Light
  "#e8e8e8", // 4  Road Mark White
  "#f0d040", // 5  Road Mark Yellow
  "#6b4a2a", // 6  Dirt Dark
  "#9c7040", // 7  Dirt Mid
  "#c4974a", // 8  Dirt Light
  "#deb87a", // 9  Sand Light
  "#2d5e1e", // 10 Grass Dark
  "#4a8c3a", // 11 Grass Mid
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

export type PaletteIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
  | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19
  | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29
  | 30 | 31;

/** Grass indices to swap for biome shifts. */
export const BIOME_GRASS_INDICES = [10, 11, 12] as const;

export const BIOME_SHIFTS = {
  forest: {
    // Base palette unchanged; rain-gloss overlay uses index 18 on road tiles.
    grassOverride: null,
    skyOverride: null,
  },
  snow: {
    // Replace grass (10–12) with snow tones.
    grassOverride: ["#808090", "#a0b8d0", "#e8f0f8"] as const,
    skyOverride: "#2a4080",
    dirtOverride: "#808090",
  },
  desert: {
    // Replace grass (10–12) with sand/rock tones.
    grassOverride: ["#c46040", "#deb87a", "#e8c880"] as const,
    skyOverride: "#c8a060",
    dirtOverride: null,
  },
} as const;
