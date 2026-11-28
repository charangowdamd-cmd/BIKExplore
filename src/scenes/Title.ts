// Title scene — press any key to start, also unlocks browser audio
// M0 version: text-only placeholder

import Phaser from 'phaser';
import { LOGICAL_W, LOGICAL_H } from '../main';
import { eventBus, GameEvent } from '../core/EventBus';

export class TitleScene extends Phaser.Scene {
  private audioUnlocked = false;

  constructor() {
    super({ key: 'Title' });
  }

  create(): void {
    const cx = LOGICAL_W / 2;
    const cy = LOGICAL_H / 2;

    // Title text — bitmap font will replace in M2
    this.add.text(cx, cy - 24, 'BIKExplore', {
      fontSize: '16px',
      color: '#f0c040',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(cx, cy - 8, 'The Monsoon Relay', {
      fontSize: '8px',
      color: '#a0c8a0',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    const prompt = this.add.text(cx, cy + 24, 'Press any key to start', {
      fontSize: '8px',
      color: '#888888',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Blink the prompt
    this.tweens.add({
      targets: prompt,
      alpha: 0,
      duration: 600,
      yoyo: true,
      repeat: -1,
    });

    // Version watermark
    this.add.text(LOGICAL_W - 2, LOGICAL_H - 2, 'v0.1-m0', {
      fontSize: '6px',
      color: '#444444',
      fontFamily: 'monospace',
    }).setOrigin(1, 1);

    // Any key / touch → unlock audio + go to World
    this.input.keyboard?.once('keydown', () => this.onStart());
    this.input.once('pointerdown', () => this.onStart());
  }

  private onStart(): void {
    if (this.audioUnlocked) return;
    this.audioUnlocked = true;

    // Resume the WebAudio context (browsers require a user gesture)
    if ('context' in this.sound && this.sound.context.state === 'suspended') {
      void this.sound.context.resume();
    }

    eventBus.emit(GameEvent.AudioUnlocked);

    // M0: start World scene when it exists; for now loop back
    // this.scene.start('World');
    this.add.text(LOGICAL_W / 2, LOGICAL_H / 2 + 40, '— World scene coming in M1 —', {
      fontSize: '6px',
      color: '#666666',
      fontFamily: 'monospace',
    }).setOrigin(0.5);
  }
}
