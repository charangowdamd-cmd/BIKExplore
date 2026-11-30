// Preload scene — loads all assets needed for the Title screen
// Heavy assets (Hosahalli tilemap, vehicle sprites) are deferred

import Phaser from 'phaser';
import { FONT } from '../ui/theme';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'Preload' });
  }

  preload(): void {
    // Show a simple text progress bar
    const { width, height } = this.cameras.main;
    const fill = this.add.rectangle(width / 2 - 60, height / 2, 0, 6, 0xf0c040);
    fill.setOrigin(0, 0.5);

    this.load.on('progress', (value: number) => {
      fill.setSize(120 * value, 6);
    });

    this.load.bitmapFont(
      FONT.bitmapKey,
      'assets/fonts/press-start-2p.png',
      'assets/fonts/press-start-2p.xml',
    );
  }

  create(): void {
    this.scene.start('Title');
  }
}
