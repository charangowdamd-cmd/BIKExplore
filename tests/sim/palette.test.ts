import { describe, expect, it } from 'vitest';
import { BASE_PALETTE, TERRAIN_PALETTE_INDEX } from '../../src/content/palette';
import type { TerrainId } from '../../src/content/vehicles';

/**
 * Minimum CIELAB L* lightness difference required between any two terrains
 * that can border each other on the tilemap.
 *
 * Justification: CIELAB L* (0–100) is perceptually uniform for grayscale
 * luminance. On 16x16 pixel tiles, a delta of 8.0 L* units (~2x the ~4 L*
 * just-noticeable-difference across adjacent flat fills) ensures every
 * bordering terrain pair remains clearly distinct in grayscale without
 * relying on hue alone.
 */
const MIN_BORDER_DELTA_L_STAR = 8.0;

/** All 7 terrains can border one another in Hosahalli / Mistwood Ghats. */
const BORDERING_TERRAINS: TerrainId[] = [
  'paved',
  'mud',
  'grass',
  'dirt',
  'gravel',
  'trail',
  'sand',
];

function srgbToLinear(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function hexToLStar(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const r = srgbToLinear((n >> 16) & 0xff);
  const g = srgbToLinear((n >> 8) & 0xff);
  const b = srgbToLinear(n & 0xff);
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const f = y > 0.008856 ? Math.cbrt(y) : 7.787 * y + 16 / 116;
  return 116 * f - 16;
}

describe('Terrain palette grayscale luminance contrast', () => {
  it('separates every bordering terrain pair by at least MIN_BORDER_DELTA_L_STAR', () => {
    const failures: string[] = [];

    for (let i = 0; i < BORDERING_TERRAINS.length; i++) {
      for (let j = i + 1; j < BORDERING_TERRAINS.length; j++) {
        const a = BORDERING_TERRAINS[i];
        const b = BORDERING_TERRAINS[j];
        const lA = hexToLStar(BASE_PALETTE[TERRAIN_PALETTE_INDEX[a]]);
        const lB = hexToLStar(BASE_PALETTE[TERRAIN_PALETTE_INDEX[b]]);
        const delta = Math.abs(lA - lB);
        if (delta < MIN_BORDER_DELTA_L_STAR) {
          failures.push(`${a} (L*=${lA.toFixed(1)}) vs ${b} (L*=${lB.toFixed(1)}): delta=${delta.toFixed(1)}`);
        }
      }
    }

    expect(failures).toEqual([]);
  });
});
