/**
 * BIKExplore UI theme tokens.
 * Tokens ONLY — no Phaser imports, no DOM imports.
 * See docs/ART_DIRECTION.md for the full spec.
 */

import { FULL_PALETTE } from '../content/palette';

// ---------------------------------------------------------------------------
// Palette (48 hex strings: 0–31 base, 32–47 character/vehicle)
// ---------------------------------------------------------------------------
export const PALETTE = FULL_PALETTE;

// Convenience aliases
export const C = {
  void:           PALETTE[0],
  roadDark:       PALETTE[1],
  roadMid:        PALETTE[2],
  gravel:         PALETTE[3],
  roadMarkWhite:  PALETTE[4],
  roadMarkYellow: PALETTE[5],
  mud:            PALETTE[6],
  dirt:           PALETTE[7],
  trail:          PALETTE[8],
  sand:           PALETTE[9],
  grassDark:      PALETTE[10],
  grass:          PALETTE[11],
  grassLight:     PALETTE[12],
  forestDark:     PALETTE[13],
  forestMid:      PALETTE[14],
  forestLight:    PALETTE[15],
  waterDark:      PALETTE[16],
  waterMid:       PALETTE[17],
  waterLight:     PALETTE[18],
  skyDusk:        PALETTE[19],
  skyLight:       PALETTE[20],
  rockDark:       PALETTE[21],
  rockMid:        PALETTE[22],
  rockWarm:       PALETTE[23],
  snowWhite:      PALETTE[24],
  snowShadow:     PALETTE[25],
  uiNavy:         PALETTE[26],
  uiBorderGold:   PALETTE[27],
  uiBorderLight:  PALETTE[28],
  coinGold:       PALETTE[29],
  coinShadow:     PALETTE[30],
  accentRed:      PALETTE[31],
  skinLight:      PALETTE[32],
  skinWarm:       PALETTE[33],
  skinTan:        PALETTE[34],
  skinDeep:       PALETTE[35],
  riderBlue:      PALETTE[36],
  riderRed:       PALETTE[37],
  riderYellow:    PALETTE[38],
  riderGreen:     PALETTE[39],
  riderWhite:     PALETTE[40],
  riderMarigold:  PALETTE[41],
  metalHighlight: PALETTE[42],
  metalMid:       PALETTE[43],
  metalDark:      PALETTE[44],
  outlineBlack:   PALETTE[45],
  outlineIndigo:  PALETTE[46],
  outlineUmber:   PALETTE[47],
} as const;

// ---------------------------------------------------------------------------
// Cosmetic speed dial max per vehicle (no real unit claims)
// ---------------------------------------------------------------------------
export const SPEED_DIAL_MAX = {
  cycle: 30,
  moped: 60,
  bike: 140,
  adventure: 110,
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
  /** Press Start 2P (OFL 1.1, CodeMan38) baked as BitmapFont atlas. */
  name: "Press Start 2P",
  bitmapKey: "press-start-2p",
  size: 8,
  /** Approximate char width at size 8 (monospace) */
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
