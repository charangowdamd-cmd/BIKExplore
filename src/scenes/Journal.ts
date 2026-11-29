// Journal & Passport scene — lists active/available/done missions and passport stamp counts (FR-11, FR-22)

import Phaser from 'phaser';
import { LOGICAL_W, LOGICAL_H } from '../main';
import { MISSIONS } from '../content/missions';
import { STAMPS } from '../content/regions';
import { STRINGS, fmt } from '../content/strings';
import type { SaveV1 } from '../platform/storage';

export class JournalScene extends Phaser.Scene {
  private save!: SaveV1;

  constructor() { super({ key: 'Journal' }); }

  init(data: { save: SaveV1 }): void {
    this.save = data.save;
  }

  create(): void {
    this.add.rectangle(LOGICAL_W / 2, LOGICAL_H / 2, LOGICAL_W - 24, LOGICAL_H - 20, 0x14141c, 0.95)
      .setStrokeStyle(1, 0x60c8f0);

    this.add.text(20, 14, STRINGS.JOURNAL_TITLE, {
      fontSize: '8px', color: '#60c8f0', fontFamily: 'monospace',
    });

    this.add.text(LOGICAL_W - 20, 14, STRINGS.GARAGE_CLOSE, {
      fontSize: '6px', color: '#888888', fontFamily: 'monospace',
    }).setOrigin(1, 0);

    const stampLine = fmt('JOURNAL_STAMPS', {
      count: this.save.stamps.length,
      total: STAMPS.length,
    });

    const lines: string[] = [stampLine, ''];
    for (const m of MISSIONS.slice(0, 8)) {
      const st = this.save.missions[m.id] ?? (m.prerequisites.length === 0 ? 'available' : 'locked');
      const tag = st === 'done' ? '[OK]' : st === 'active' ? '[*]' : st === 'available' ? '[ ]' : '[-]';
      lines.push(`${tag} ${m.id} (${m.regionId}) +${m.reward.credits}cr`);
    }

    this.add.text(20, 30, lines, {
      fontSize: '6px', color: '#ffffff', fontFamily: 'monospace', lineSpacing: 3,
    });

    this.input.keyboard?.on('keydown-ESC', () => this.close());
    this.input.keyboard?.on('keydown-J',   () => this.close());
    this.input.keyboard?.on('keydown-M',   () => this.close());
  }

  private close(): void {
    this.scene.resume('World');
    this.scene.stop();
  }
}
