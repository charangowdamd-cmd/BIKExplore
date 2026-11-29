// Debug overlay scene — toggled with F3 (LOCKED GDD §13).
// Shows FPS, position, speed, terrain, heading.
// Launched as an overlay on top of World; never modifies sim state.

import Phaser from 'phaser';
import { STRINGS } from '../content/strings';
import type { SimManager } from '../core/sim';
import type { InputService } from '../platform/input';

export class DebugScene extends Phaser.Scene {
  private simMgr!: SimManager;
  private inputSvc!: InputService;
  private overlay!: Phaser.GameObjects.Text;
  private overlayVisible = true;

  constructor() { super({ key: 'Debug' }); }

  init(data: { simManager: SimManager; inputSvc: InputService }): void {
    this.simMgr   = data.simManager;
    this.inputSvc = data.inputSvc;
  }

  create(): void {
    this.overlay = this.add.text(4, 4, '', {
      fontSize: '6px',
      color: '#00ff00',
      fontFamily: 'monospace',
      backgroundColor: '#000000cc',
      padding: { x: 3, y: 2 },
      lineSpacing: 2,
    }).setScrollFactor(0).setDepth(1000).setVisible(this.overlayVisible);

    // F3 toggles overlay
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.F3)?.on('down', () => {
      this.overlayVisible = !this.overlayVisible;
      this.overlay.setVisible(this.overlayVisible);
    });
  }

  override update(): void {
    if (!this.overlayVisible) return;

    const snap      = this.simMgr.snapshot();
    const { state, vehicleId, vehicleDef, stuckSeconds, showRecoverPrompt } = snap;
    const fps       = Math.round(this.game.loop.actualFps);
    const headDeg   = ((Math.round(state.heading * 180 / Math.PI) + 360) % 360);

    this.overlay.setText([
      `${STRINGS.DEBUG_FPS}:    ${fps}`,
      `${STRINGS.DEBUG_POS}:    ${Math.round(state.pos.x)}, ${Math.round(state.pos.y)}`,
      `${STRINGS.DEBUG_SPEED}:  ${Math.round(state.speed)} px/s  (max ${vehicleDef.maxSpeed})`,
      `${STRINGS.DEBUG_HEADING}: ${headDeg}°`,
      `Vehicle: ${vehicleId}  climb:${vehicleDef.climb}  wt:${vehicleDef.weight}`,
      `Stuck: ${stuckSeconds.toFixed(1)}s ${showRecoverPrompt ? '<- RECOVER' : ''}`,
    ]);
  }
}

