// VisibilityService — pauses/resumes the game on tab-blur, window-blur, resize.
// LOCKED requirement FR-30.

import Phaser from 'phaser';
import type { AudioService } from './audio';

export class VisibilityService {
  private scene: Phaser.Scene;
  private audio: AudioService | null;
  private paused = false;
  private onPause: (() => void) | null;
  private onResume: (() => void) | null;

  constructor(
    scene: Phaser.Scene,
    audio: AudioService | null = null,
    callbacks: { onPause?: () => void; onResume?: () => void } = {},
  ) {
    this.scene    = scene;
    this.audio    = audio;
    this.onPause  = callbacks.onPause  ?? null;
    this.onResume = callbacks.onResume ?? null;

    // Phaser fires these events on visibility/focus changes
    scene.game.events.on(Phaser.Core.Events.BLUR,  this.pause,  this);
    scene.game.events.on(Phaser.Core.Events.FOCUS, this.resume, this);
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  private onVisibility = (): void => {
    if (document.hidden) this.pause(); else this.resume();
  };

  pause = (): void => {
    if (this.paused) return;
    this.paused = true;
    this.scene.scene.pause();
    this.audio?.pause();
    this.onPause?.();
  };

  resume = (): void => {
    if (!this.paused) return;
    this.paused = false;
    this.scene.scene.resume();
    this.audio?.resume();
    this.onResume?.();
  };

  destroy(): void {
    this.scene.game.events.off(Phaser.Core.Events.BLUR,  this.pause,  this);
    this.scene.game.events.off(Phaser.Core.Events.FOCUS, this.resume, this);
    document.removeEventListener('visibilitychange', this.onVisibility);
  }

  get isPaused(): boolean { return this.paused; }
}
