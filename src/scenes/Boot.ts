// Boot scene — first scene, sets up scale, global settings
// No assets loaded here; Preload handles that

import Phaser from 'phaser';
import { LOGICAL_W, LOGICAL_H } from '../main';
import { installPixelFont } from '../platform/pixelFont';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'Boot' });
  }

  create(): void {
    installPixelFont(this);
    this.cameras.main.setBackgroundColor('#1a1a1a');
    this.cameras.main.setBounds(0, 0, LOGICAL_W, LOGICAL_H);

    // Boot → Preload immediately
    this.scene.start('Preload');
  }
}
