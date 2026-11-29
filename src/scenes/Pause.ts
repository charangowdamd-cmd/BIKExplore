// Pause & Settings scene — keyboard-navigable (FR-30, FR-33, FR-35)
// Supports Resume, Reduce Motion toggle, Export Save Code, Import Save Code, Quit to Title.

import Phaser from 'phaser';
import { LOGICAL_W, LOGICAL_H } from '../main';
import { STRINGS } from '../content/strings';
import { exportSaveCode, importSaveCode, writeSave, type SaveV1 } from '../platform/storage';
import { addPixelText, pixelTextValue } from '../platform/pixelFont';

export class PauseScene extends Phaser.Scene {
  private save!: SaveV1;
  private cursor = 0;
  private menuText!: Phaser.GameObjects.BitmapText;
  private infoText!: Phaser.GameObjects.BitmapText;

  constructor() { super({ key: 'Pause' }); }

  init(data: { save: SaveV1 }): void {
    this.save = data.save;
    this.cursor = 0;
  }

  create(): void {
    this.add.rectangle(LOGICAL_W / 2, LOGICAL_H / 2, LOGICAL_W - 48, LOGICAL_H - 28, 0x101018, 0.95)
      .setStrokeStyle(1, 0xa0c8a0);

    addPixelText(this, LOGICAL_W / 2, 22, STRINGS.PAUSE_TITLE, 9, '#f0c040').setOrigin(0.5);

    this.menuText = addPixelText(this, 36, 40, '', 6, '#ffffff');
    this.menuText.lineSpacing = 4;

    this.infoText = addPixelText(this, 36, LOGICAL_H - 26, '', 5, '#a0c8a0');

    this.input.keyboard?.on('keydown-UP',    () => { this.cursor = (this.cursor + 4) % 5; this.renderMenu(); });
    this.input.keyboard?.on('keydown-DOWN',  () => { this.cursor = (this.cursor + 1) % 5; this.renderMenu(); });
    this.input.keyboard?.on('keydown-ENTER', () => void this.activate());
    this.input.keyboard?.on('keydown-E',     () => void this.activate());
    this.input.keyboard?.on('keydown-ESC',   () => this.resumeGame());
    this.input.keyboard?.on('keydown-P',     () => this.resumeGame());

    this.renderMenu();
  }

  private renderMenu(): void {
    const items = [
      STRINGS.PAUSE_RESUME,
      `${STRINGS.PAUSE_REDUCE_MOTION}: ${this.save.settings.reduceMotion ? 'ON' : 'OFF'}`,
      STRINGS.PAUSE_EXPORT_SAVE,
      STRINGS.PAUSE_IMPORT_SAVE,
      STRINGS.PAUSE_QUIT_TITLE,
    ];
    this.menuText.setText(pixelTextValue(items.map((label, i) => `${i === this.cursor ? '>' : ' '} ${label}`)));
  }

  private async activate(): Promise<void> {
    if (this.cursor === 0) {
      this.resumeGame();
      return;
    }
    if (this.cursor === 1) {
      this.save.settings.reduceMotion = !this.save.settings.reduceMotion;
      writeSave(this.save);
      this.renderMenu();
      return;
    }
    if (this.cursor === 2) {
      const code = exportSaveCode(this.save);
      try {
        await navigator.clipboard.writeText(code);
        this.infoText.setText(pixelTextValue(`${STRINGS.SAVE_EXPORT_TITLE} (${code.length} chars copied)`));
      } catch {
        this.infoText.setText(pixelTextValue(code.slice(0, 42) + '...'));
      }
      return;
    }
    if (this.cursor === 3) {
      const raw = window.prompt(STRINGS.SAVE_IMPORT_PLACEHOLDER);
      if (!raw) return;
      const res = importSaveCode(raw.trim());
      if (res.ok) {
        this.save = res.save;
        writeSave(this.save);
        this.infoText.setText(pixelTextValue(STRINGS.SAVE_IMPORT_TITLE));
      } else {
        this.infoText.setText(pixelTextValue(STRINGS.SAVE_IMPORT_ERROR));
      }
      return;
    }
    if (this.cursor === 4) {
      writeSave(this.save);
      this.scene.stop('World');
      this.scene.stop('Debug');
      this.scene.stop('Tuning');
      this.scene.start('Title');
      this.scene.stop();
    }
  }

  private resumeGame(): void {
    this.scene.resume('World');
    this.scene.stop();
  }
}
