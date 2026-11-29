// Title scene — press any key to start, also unlocks browser audio
// M0 version: text-only placeholder

import Phaser from 'phaser';
import { LOGICAL_W, LOGICAL_H } from '../main';
import { eventBus, GameEvent } from '../core/EventBus';
import { STRINGS } from '../content/strings';
import { addPixelText } from '../platform/pixelFont';

export class TitleScene extends Phaser.Scene {
  private audioUnlocked = false;

  constructor() {
    super({ key: 'Title' });
  }

  create(): void {
    const cx = LOGICAL_W / 2;
    const cy = LOGICAL_H / 2;

    addPixelText(this, cx, cy - 24, STRINGS.TITLE_GAME_NAME, 16, '#f0c040').setOrigin(0.5);

    addPixelText(this, cx, cy - 8, STRINGS.TITLE_SUBTITLE, 8, '#a0c8a0').setOrigin(0.5);

    const prompt = addPixelText(this, cx, cy + 24, STRINGS.TITLE_PRESS_ANY_KEY, 8, '#888888').setOrigin(0.5);

    // Blink the prompt
    this.tweens.add({
      targets: prompt,
      alpha: 0,
      duration: 600,
      yoyo: true,
      repeat: -1,
    });

    addPixelText(this, LOGICAL_W - 2, LOGICAL_H - 2, 'v0.1-m1', 6, '#444444').setOrigin(1, 1);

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

    // Navigate to World scene
    this.scene.start('World');
  }
}
