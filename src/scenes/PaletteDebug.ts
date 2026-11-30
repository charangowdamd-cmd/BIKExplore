/**
 * Palette & UI kit debug scene — toggled with Backquote ` (DEV builds only).
 * Shows: all 48 swatches with indexes, 7 terrain sample tiles, 9-slice panel
 * with Press Start 2P bitmap text, coin counter, stat bars, and speed dial.
 * Press G to toggle grayscale mode.
 */

import Phaser from 'phaser';
import { FULL_PALETTE, TERRAIN_PALETTE_INDEX } from '../content/palette';
import type { TerrainId } from '../content/vehicles';
import { C, FONT, PANEL, SPEED_DIAL_MAX, Z } from '../ui/theme';

const TERRAIN_SAMPLES: Array<{ id: TerrainId; label: string }> = [
  { id: 'paved',  label: 'PAV' },
  { id: 'mud',    label: 'MUD' },
  { id: 'grass',  label: 'GRS' },
  { id: 'dirt',   label: 'DRT' },
  { id: 'gravel', label: 'GRV' },
  { id: 'trail',  label: 'TRL' },
  { id: 'sand',   label: 'SND' },
];

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
}

function toDisplayColor(hex: string, grayscale: boolean): number {
  const [r, g, b] = hexToRgb(hex);
  if (!grayscale) return (r << 16) | (g << 8) | b;
  const y = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
  return (y << 16) | (y << 8) | y;
}

export class PaletteDebugScene extends Phaser.Scene {
  private grayscale = false;
  private container!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'PaletteDebug' });
  }

  create(): void {
    this.scene.pause('World');
    this.scene.bringToTop();
    this.container = this.add.container(0, 0).setDepth(Z.debug);
    this.redraw();

    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.G)?.on('down', () => {
      this.grayscale = !this.grayscale;
      this.redraw();
    });

    const close = (): void => {
      this.scene.resume('World');
      this.scene.stop();
    };
    // Backquote (`), not F5 — F5 reloads the browser.
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.BACKTICK)?.on('down', close);
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)?.on('down', close);
  }

  private col(hex: string): number {
    return toDisplayColor(hex, this.grayscale);
  }

  private redraw(): void {
    this.container.removeAll(true);
    const gfx = this.add.graphics();
    this.container.add(gfx);

    // Opaque backdrop
    gfx.fillStyle(this.col(C.void), 1);
    gfx.fillRect(0, 0, 320, 180);

    // Title header (fits within 320px at 8px/char)
    const header = this.add.bitmapText(
      6,
      4,
      FONT.bitmapKey,
      `PAL48+UI [G]GRAY:${this.grayscale ? 'ON' : 'OFF'} [` + '`' + `]EXIT`,
      8,
    );
    header.setTint(this.col(C.uiBorderGold));
    this.container.add(header);

    // ── 1. All 48 Swatches (16 cols x 3 rows) ───────────────────────────────
    const swatchX0 = 6;
    const swatchY0 = 16;
    const cellW = 19;
    const cellH = 19;

    for (let i = 0; i < FULL_PALETTE.length; i++) {
      const col = i % 16;
      const row = Math.floor(i / 16);
      const sx = swatchX0 + col * cellW;
      const sy = swatchY0 + row * cellH;
      const hex = FULL_PALETTE[i]!;

      gfx.fillStyle(this.col(hex), 1);
      gfx.fillRect(sx, sy, 16, 9);
      gfx.lineStyle(1, this.col(C.uiBorderLight), 0.7);
      gfx.strokeRect(sx, sy, 16, 9);

      const idxTxt = this.add.bitmapText(sx, sy + 10, FONT.bitmapKey, String(i), 8);
      idxTxt.setTint(this.col(i >= 32 ? C.uiBorderGold : C.roadMarkWhite));
      this.container.add(idxTxt);
    }

    // ── 2. 7 Terrain Sample Tiles ───────────────────────────────────────────
    const terrY = 75;
    const terrLabel = this.add.bitmapText(6, terrY, FONT.bitmapKey, 'TERRAINS (7)', 8);
    terrLabel.setTint(this.col(C.uiBorderLight));
    this.container.add(terrLabel);

    TERRAIN_SAMPLES.forEach(({ id, label }, idx) => {
      const tx = 6 + idx * 44;
      const ty = terrY + 10;
      const hex = FULL_PALETTE[TERRAIN_PALETTE_INDEX[id]]!;

      gfx.fillStyle(this.col(hex), 1);
      gfx.fillRect(tx, ty, 16, 16);
      gfx.lineStyle(1, this.col(C.outlineBlack), 1);
      gfx.strokeRect(tx, ty, 16, 16);

      const tTxt = this.add.bitmapText(tx + 18, ty + 4, FONT.bitmapKey, label, 8);
      tTxt.setTint(this.col(C.roadMarkWhite));
      this.container.add(tTxt);
    });

    // ── 3. 9-Slice Panel + Bitmap Text ──────────────────────────────────────
    const px = 6;
    const py = 108;
    const pw = 148;
    const ph = 64;

    gfx.fillStyle(this.col(C.uiNavy), 1);
    gfx.fillRect(px, py, pw, ph);
    gfx.lineStyle(PANEL.border, this.col(C.uiBorderGold), 1);
    gfx.strokeRect(px, py, pw, ph);
    gfx.lineStyle(1, this.col(C.uiBorderLight), 1);
    gfx.strokeRect(px + 2, py + 2, pw - 4, ph - 4);

    const pTitle = this.add.bitmapText(px + 6, py + 6, FONT.bitmapKey, '9-SLICE PANEL', 8);
    pTitle.setTint(this.col(C.uiBorderGold));
    const pBody = this.add.bitmapText(px + 6, py + 18, FONT.bitmapKey, 'PRESS START 2P\n8PX NO AA TEST\nHOSAHALLI MVP', 8);
    pBody.setTint(this.col(C.roadMarkWhite));
    this.container.add([pTitle, pBody]);

    // ── 4. Coin Counter ─────────────────────────────────────────────────────
    const cx = 162;
    const cy = 110;
    gfx.fillStyle(this.col(C.uiNavy), 1);
    gfx.fillRect(cx, cy, 74, 14);
    gfx.lineStyle(1, this.col(C.uiBorderLight), 1);
    gfx.strokeRect(cx, cy, 74, 14);
    gfx.fillStyle(this.col(C.coinGold), 1);
    gfx.fillCircle(cx + 8, cy + 7, 4);
    gfx.lineStyle(1, this.col(C.coinShadow), 1);
    gfx.strokeCircle(cx + 8, cy + 7, 4);

    const coinTxt = this.add.bitmapText(cx + 16, cy + 3, FONT.bitmapKey, 'x1200', 8);
    coinTxt.setTint(this.col(C.coinGold));
    this.container.add(coinTxt);

    // ── 5. Stat Bars (4 bars x 4 segments) ──────────────────────────────────
    const bx = 162;
    const by = 130;
    const labels = ['SPD', 'ACC', 'HND', 'BRK'];
    const values = [3, 2, 4, 3];
    labels.forEach((lbl, r) => {
      const ry = by + r * 10;
      const lTxt = this.add.bitmapText(bx, ry, FONT.bitmapKey, lbl, 8);
      lTxt.setTint(this.col(C.roadMarkWhite));
      this.container.add(lTxt);

      const val = values[r] ?? 0;
      for (let s = 0; s < PANEL.statBar.segCount; s++) {
        const sx = bx + 28 + s * (PANEL.statBar.segW + PANEL.statBar.gap);
        const filled = s < val;
        gfx.fillStyle(this.col(filled ? C.uiBorderGold : C.roadMid), 1);
        gfx.fillRect(sx, ry + 2, PANEL.statBar.segW, PANEL.statBar.segH);
      }
    });

    // ── 6. Speed Dial (Arc Gauge) ───────────────────────────────────────────
    const dx = 282;
    const dy = 148;
    const rad = 18;
    gfx.fillStyle(this.col(C.uiNavy), 1);
    gfx.fillCircle(dx, dy, rad + 4);
    gfx.lineStyle(2, this.col(C.uiBorderLight), 1);
    gfx.beginPath();
    gfx.arc(dx, dy, rad, Math.PI, Math.PI * 1.8, false);
    gfx.strokePath();
    gfx.lineStyle(2, this.col(C.accentRed), 1);
    gfx.beginPath();
    gfx.arc(dx, dy, rad, Math.PI * 1.8, Math.PI * 2, false);
    gfx.strokePath();
    const needleAngle = Math.PI * 1.7;
    gfx.lineStyle(1, this.col(C.uiBorderGold), 1);
    gfx.lineBetween(dx, dy, dx + Math.cos(needleAngle) * (rad - 2), dy + Math.sin(needleAngle) * (rad - 2));

    const spdTxt = this.add.bitmapText(dx - 12, dy + 6, FONT.bitmapKey, String(SPEED_DIAL_MAX.bike), 8);
    spdTxt.setTint(this.col(C.roadMarkWhite));
    this.container.add(spdTxt);
  }
}
