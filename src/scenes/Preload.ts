// Preload scene — loads all assets needed for the Title screen
// Heavy assets (Hosahalli tilemap, vehicle sprites) are deferred

import Phaser from 'phaser';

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

    // M0: placeholder assets — replace in M2 with real atlases
    // this.load.atlas('ui', 'assets/ui.png', 'assets/ui.json');
  }

  create(): void {
    this.scene.start('Title');
  }
}
