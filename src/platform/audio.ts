// AudioService — thin adapter; keeps audio logic out of scenes.
// Handles: WebAudio context unlock, engine loop per vehicle, music/SFX routing,
// tab-blur mute, master/music/SFX volume.
// M1 stub — only the structure; actual audio assets arrive in M2/M3.

import Phaser from 'phaser';

export interface AudioSettings {
  masterVol: number;
  musicVol:  number;
  sfxVol:    number;
}

export class AudioService {
  private scene: Phaser.Scene;
  private unlocked = false;
  private settings: AudioSettings;
  private musicKey: string | null = null;
  private musicInstance: Phaser.Sound.BaseSound | null = null;

  constructor(scene: Phaser.Scene, settings: AudioSettings) {
    this.scene    = scene;
    this.settings = { ...settings };
  }

  /** Must be called after the first user gesture (from TitleScene). */
  unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    // Resume WebAudio context if suspended
    const mgr = this.scene.sound;
    if ('context' in mgr && (mgr as Phaser.Sound.WebAudioSoundManager).context.state === 'suspended') {
      void (mgr as Phaser.Sound.WebAudioSoundManager).context.resume();
    }
  }

  playMusic(key: string): void {
    if (!this.unlocked || this.musicKey === key) return;
    this.stopMusic();
    this.musicKey = key;
    // Assets not loaded in M1 — guard quietly
    if (!this.scene.cache.audio.has(key)) return;
    this.musicInstance = this.scene.sound.add(key, {
      loop: true,
      volume: this.settings.musicVol * this.settings.masterVol,
    });
    this.musicInstance.play();
  }

  stopMusic(): void {
    this.musicInstance?.stop();
    this.musicInstance = null;
    this.musicKey = null;
  }

  playSfx(key: string): void {
    if (!this.unlocked) return;
    if (!this.scene.cache.audio.has(key)) return;
    this.scene.sound.play(key, {
      volume: this.settings.sfxVol * this.settings.masterVol,
    });
  }

  pause(): void  { this.scene.sound.pauseAll(); }
  resume(): void { this.scene.sound.resumeAll(); }

  setMasterVol(v: number): void {
    this.settings.masterVol = v;
    this.applyVol();
  }
  setMusicVol(v: number): void {
    this.settings.musicVol = v;
    this.applyVol();
  }
  setSfxVol(v: number): void {
    this.settings.sfxVol = v;
  }

  private applyVol(): void {
    if (this.musicInstance) {
      (this.musicInstance as Phaser.Sound.WebAudioSound).setVolume(
        this.settings.musicVol * this.settings.masterVol,
      );
    }
  }

  get isUnlocked(): boolean { return this.unlocked; }
}
