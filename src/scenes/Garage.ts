// Garage scene — keyboard-navigable vehicle upgrade & respec UI (FR-16, FR-35)
// Uses pure upgrade logic from src/core/upgrades.ts and STRINGS from src/content/strings.ts.

import Phaser from 'phaser';
import { LOGICAL_W, LOGICAL_H } from '../main';
import { VEHICLES, type VehicleId } from '../content/vehicles';
import { STRINGS, fmt } from '../content/strings';
import {
  buyUpgrade, defaultUpgrade, effectiveStats, partCost, respecVehicle,
  type UpgradePart,
} from '../core/upgrades';
import type { SaveV1 } from '../platform/storage';
import { writeSave } from '../platform/storage';

const PARTS: Array<{ key: UpgradePart; labelKey: keyof typeof STRINGS }> = [
  { key: 'tires',      labelKey: 'GARAGE_PART_TIRES' },
  { key: 'gearing',    labelKey: 'GARAGE_PART_GEARING' },
  { key: 'suspension', labelKey: 'GARAGE_PART_SUSPENSION' },
  { key: 'brakes',     labelKey: 'GARAGE_PART_BRAKES' },
];

export class GarageScene extends Phaser.Scene {
  private save!: SaveV1;
  private selectedVehicle: VehicleId = 'cycle';
  private cursor = 0; // 0..3 = parts, 4 = respec
  private bodyText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;

  constructor() { super({ key: 'Garage' }); }

  init(data: { save: SaveV1 }): void {
    this.save = data.save;
    this.selectedVehicle = data.save.vehicle;
    this.cursor = 0;
  }

  create(): void {
    this.add.rectangle(LOGICAL_W / 2, LOGICAL_H / 2, LOGICAL_W - 24, LOGICAL_H - 20, 0x101820, 0.95)
      .setStrokeStyle(1, 0xf0c040);

    this.add.text(20, 14, STRINGS.GARAGE_TITLE, {
      fontSize: '9px', color: '#f0c040', fontFamily: 'monospace',
    });

    this.add.text(LOGICAL_W - 20, 14, STRINGS.GARAGE_CLOSE, {
      fontSize: '6px', color: '#888888', fontFamily: 'monospace',
    }).setOrigin(1, 0);

    this.bodyText = this.add.text(20, 30, '', {
      fontSize: '6px', color: '#ffffff', fontFamily: 'monospace', lineSpacing: 3,
    });

    this.statusText = this.add.text(20, LOGICAL_H - 22, '', {
      fontSize: '6px', color: '#80e080', fontFamily: 'monospace',
    });

    this.input.keyboard?.on('keydown-UP',    () => this.moveCursor(-1));
    this.input.keyboard?.on('keydown-DOWN',  () => this.moveCursor(1));
    this.input.keyboard?.on('keydown-LEFT',  () => this.cycleVehicle(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.cycleVehicle(1));
    this.input.keyboard?.on('keydown-ENTER', () => this.activate());
    this.input.keyboard?.on('keydown-E',     () => this.activate());
    this.input.keyboard?.on('keydown-ESC',   () => this.close());

    this.renderUI();
  }

  private moveCursor(delta: number): void {
    this.cursor = (this.cursor + delta + 5) % 5;
    this.renderUI();
  }

  private cycleVehicle(delta: number): void {
    const owned = this.save.owned as VehicleId[];
    if (owned.length === 0) return;
    const idx = Math.max(0, owned.indexOf(this.selectedVehicle));
    this.selectedVehicle = owned[(idx + delta + owned.length) % owned.length]!;
    this.renderUI();
  }

  private activate(): void {
    const upg = this.save.upgrades[this.selectedVehicle] ?? defaultUpgrade();
    if (this.cursor < 4) {
      const part = PARTS[this.cursor]!.key;
      const res = buyUpgrade(this.selectedVehicle, upg, part, this.save.credits);
      if (res.ok) {
        this.save.upgrades[this.selectedVehicle] = res.upgrade;
        this.save.credits = res.credits;
        writeSave(this.save);
        this.statusText.setText(fmt('MISSION_REWARD_LABEL', { credits: this.save.credits }));
      } else {
        this.statusText.setText(res.reason);
      }
    } else {
      const res = respecVehicle(this.selectedVehicle, upg, this.save.credits);
      this.save.upgrades[this.selectedVehicle] = res.upgrade;
      this.save.credits = res.credits;
      writeSave(this.save);
      this.statusText.setText(`${STRINGS.GARAGE_RESPEC}: +${res.refunded}`);
    }
    this.renderUI();
  }

  private renderUI(): void {
    const def = VEHICLES[this.selectedVehicle];
    const upg = this.save.upgrades[this.selectedVehicle] ?? defaultUpgrade();
    const eff = effectiveStats(def, upg);

    const lines: string[] = [
      `< ${def.name} "${def.nickname}" >   Credits: ${this.save.credits}`,
      `Spd:${eff.def.maxSpeed}  Acc:${eff.def.accel}  Brk:${eff.def.brake}  Stb:${eff.def.stability.toFixed(1)}`,
      '',
    ];

    PARTS.forEach((p, idx) => {
      const lvl = p.key === 'gearing' ? upg.gearingLevel : upg[p.key];
      const cost = partCost(this.selectedVehicle, lvl);
      const marker = this.cursor === idx ? '>' : ' ';
      const costStr = cost === null ? 'MAX' : `${cost} cr`;
      lines.push(`${marker} ${STRINGS[p.labelKey].padEnd(11)} Lv.${lvl}/3  (${costStr})`);
    });

    const respecMarker = this.cursor === 4 ? '>' : ' ';
    lines.push('');
    lines.push(`${respecMarker} ${STRINGS.GARAGE_RESPEC}`);

    this.bodyText.setText(lines);
  }

  private close(): void {
    writeSave(this.save);
    this.scene.resume('World');
    this.scene.stop();
  }
}
