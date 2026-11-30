// Debug overlay scene — toggled with F3 (LOCKED GDD §13).
// Shows FPS, position, speed, terrain, heading.
// Launched as an overlay on top of World; never modifies sim state.

import Phaser from 'phaser';
import { LOGICAL_W, LOGICAL_H } from '../main';
import { STRINGS } from '../content/strings';
import type { SimManager } from '../core/sim';
import type { InputService } from '../platform/input';
import { addPixelText, pixelTextValue } from '../platform/pixelFont';

export class DebugScene extends Phaser.Scene {
  private simMgr!: SimManager;
  private inputSvc!: InputService;
  private overlay!: Phaser.GameObjects.BitmapText;
  private overlayBg!: Phaser.GameObjects.Rectangle;
  private overlayVisible = false;

  constructor() { super({ key: 'Debug' }); }

  init(data: { simManager: SimManager; inputSvc: InputService }): void {
    this.simMgr   = data.simManager;
    this.inputSvc = data.inputSvc;
  }

  create(): void {
    // Bottom-right corner, right-aligned, on a semi-transparent panel so it
    // overlaps nothing (e.g. the top-left region label at (4,4)).
    const PANEL_W = 164;
    const PANEL_H = 52;
    const MARGIN = 2;
    const panelX = LOGICAL_W - MARGIN - PANEL_W; // right edge
    const panelY = LOGICAL_H - MARGIN - PANEL_H; // bottom edge
    this.overlayBg = this.add.rectangle(panelX, panelY, PANEL_W, PANEL_H, 0x000000, 0.8)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(999).setVisible(this.overlayVisible);
    this.overlay = addPixelText(this, panelX + PANEL_W - MARGIN, panelY + MARGIN, '', 8, '#00ff00')
      .setOrigin(1, 0).setScrollFactor(0).setDepth(1000).setVisible(this.overlayVisible);
    this.overlay.lineSpacing = 2;

    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.F3)?.on('down', () => {
      this.overlayVisible = !this.overlayVisible;
      this.overlay.setVisible(this.overlayVisible);
      this.overlayBg.setVisible(this.overlayVisible);
    });
  }

  override update(): void {
    if (!this.overlayVisible) return;

    const snap      = this.simMgr.snapshot();
    const { state, vehicleId, vehicleDef, stuckSeconds, showRecoverPrompt } = snap;
    const fps       = Math.round(this.game.loop.actualFps);
    const headDeg   = ((Math.round(state.heading * 180 / Math.PI) + 360) % 360);

    this.overlay.setText(pixelTextValue([
      `${STRINGS.DEBUG_FPS}:    ${fps}`,
      `${STRINGS.DEBUG_POS}:    ${Math.round(state.pos.x)}, ${Math.round(state.pos.y)}`,
      `${STRINGS.DEBUG_SPEED}:  ${Math.round(state.speed)} px/s  (max ${vehicleDef.maxSpeed})`,
      `${STRINGS.DEBUG_HEADING}: ${headDeg}°`,
      `Vehicle: ${vehicleId}  climb:${vehicleDef.climb}  wt:${vehicleDef.weight}`,
      `Stuck: ${stuckSeconds.toFixed(1)}s ${showRecoverPrompt ? '<- RECOVER' : ''}`,
    ]));
  }
}

