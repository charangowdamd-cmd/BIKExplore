/**
 * BIKExplore UI theme tokens.
 * Tokens ONLY — no Phaser imports, no DOM imports.
 * See docs/ART_DIRECTION.md for the full spec.
 */

// ---------------------------------------------------------------------------
// Palette (hex strings, indexed 0–31)
// ---------------------------------------------------------------------------
export const PALETTE = [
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

// Convenience aliases
export const C = {
  void:          PALETTE[0],
  roadDark:      PALETTE[1],
  roadMid:       PALETTE[2],
  roadLight:     PALETTE[3],
  roadMarkWhite: PALETTE[4],
  roadMarkYellow:PALETTE[5],
  dirtDark:      PALETTE[6],
  dirtMid:       PALETTE[7],
  dirtLight:     PALETTE[8],
  sandLight:     PALETTE[9],
  grassDark:     PALETTE[10],
  grassMid:      PALETTE[11],
  grassLight:    PALETTE[12],
  forestDark:    PALETTE[13],
  forestMid:     PALETTE[14],
  forestLight:   PALETTE[15],
  waterDark:     PALETTE[16],
  waterMid:      PALETTE[17],
  waterLight:    PALETTE[18],
  skyDusk:       PALETTE[19],
  skyLight:      PALETTE[20],
  rockDark:      PALETTE[21],
  rockMid:       PALETTE[22],
  rockWarm:      PALETTE[23],
  snowWhite:     PALETTE[24],
  snowShadow:    PALETTE[25],
  uiNavy:        PALETTE[26],
  uiBorderGold:  PALETTE[27],
  uiBorderLight: PALETTE[28],
  coinGold:      PALETTE[29],
  coinShadow:    PALETTE[30],
  accentRed:     PALETTE[31],
} as const;

// ---------------------------------------------------------------------------
// Spacing (logical pixels, multiples of 4)
// ---------------------------------------------------------------------------
export const SPACING = {
  px1: 1,
  px2: 2,
  px4: 4,
  px8: 8,
  px16: 16,
} as const;

// ---------------------------------------------------------------------------
// Panel sizes (logical pixels)
// ---------------------------------------------------------------------------
export const PANEL = {
  /** Max dialog width */
  maxW: 300,
  /** Max dialog height */
  maxH: 120,
  /** Panel border width */
  border: 2,
  /** Inner content padding each side */
  pad: 4,
  /** Bottom menu bar */
  menuBar: { w: 320, h: 16 },
  /** Bottom menu segment (4 equal) */
  menuSegment: { w: 80, h: 16 },
  /** Toast */
  toast: { w: 240, h: 16, y: 140 },
  /** Portrait dialog */
  portrait: { portraitSize: 24, speechW: 240, speechH: 40, y: 128 },
  /** Yes/No dialog */
  yesNo: { w: 160, h: 48 },
  /** Minimap */
  minimap: { diameter: 32, border: 2 },
  /** Speed dial */
  speedDial: { w: 36, h: 20, arcDiameter: 32 },
  /** Stat bar row (single bar) */
  statBar: { labelW: 32, segW: 8, segH: 4, segCount: 4, gap: 2, rowGap: 2 },
  /** Checkered title tab */
  titleTab: { h: 8, checkerSize: 4 },
  /** World map info panel */
  worldMapInfo: { w: 100, h: 64 },
  /** Travel button */
  travelBtn: { w: 60, h: 12 },
} as const;

// ---------------------------------------------------------------------------
// Font
// ---------------------------------------------------------------------------
export const FONT = {
  /** Press Start 2P (OFL 1.1, CodeMan38). Record in ASSETS.md when bundled. */
  name: "Press Start 2P",
  size: 8,
  /** Approximate char width at size 8 (monospace-ish) */
  charW: 8,
  lineH: 10,
} as const;

// ---------------------------------------------------------------------------
// Z-order (depth layers)
// ---------------------------------------------------------------------------
export const Z = {
  terrain:  0,
  props:    5,
  vehicle: 10,
  npc:     15,
  fx:      20,
  hud:     50,
  overlay: 100,
  debug:  1000,
} as const;
