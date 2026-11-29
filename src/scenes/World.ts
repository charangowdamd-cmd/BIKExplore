// World scene — M1 grey-box prototype.
// Four vehicles as coloured rectangles on a tiled terrain grid.
// Wires SimManager, InputService (renamed to inputSvc), CameraService, VisibilityService.
// Debug overlay (F3) and Tweakpane tuning (F4) launched as overlay scenes.

import Phaser from 'phaser';
import { LOGICAL_W, LOGICAL_H } from '../main';
import { InputService } from '../platform/input';
import { SimManager } from '../core/sim';
import { CollisionGrid } from '../core/collision';
import { CameraService } from '../platform/camera';
import { VisibilityService } from '../platform/visibility';
import { AudioService } from '../platform/audio';
import { VEHICLES } from '../content/vehicles';
import { TERRAINS } from '../content/terrain';
import { STRINGS, fmt } from '../content/strings';
import type { TerrainId } from '../content/vehicles';
import type { TerrainQuery } from '../core/vehicle';
import type { Vec2 } from '../core/vehicle';
import type { SimSnapshot } from '../core/sim';
import { loadSave, newSave, writeSave, type SaveV1 } from '../platform/storage';

// ── Grey-box map constants (TUNE for M1) ─────────────────────────────────────
const TILE_PX    = 16;
const CELL_PX    = 8;
const MAP_COLS   = 40;
const MAP_ROWS   = 30;
const MAP_W      = MAP_COLS * TILE_PX;
const MAP_H      = MAP_ROWS * TILE_PX;

const VEHICLE_COLOURS: Record<string, number> = {
  cycle:     0x60c8f0,
  moped:     0xf0e060,
  bike:      0xf07020,
  adventure: 0x50d060,
};

type TerrainRowId = TerrainId;

function getTerrainAtRow(row: number): TerrainRowId {
  if (row <  5) return 'paved';
  if (row < 10) return 'dirt';
  if (row < 15) return 'trail';
  if (row < 20) return 'gravel';
  if (row < 25) return 'grass';
  return 'mud';
}

function getSlopeAt(col: number, row: number): { rating: number; dir: number } {
  if (col >= 30 && col <= 32 && row >= 10 && row <= 20)
    return { rating: 2, dir: -Math.PI / 2 };
  return { rating: 0, dir: 0 };
}

export class WorldScene extends Phaser.Scene {
  // Renamed to avoid clash with Phaser.Scene.input (InputPlugin)
  private inputSvc!: InputService;
  private simManager!: SimManager;
  private collision!: CollisionGrid;
  private camService!: CameraService;
  private visibility!: VisibilityService;
  private audio!: AudioService;

  private riderRect!: Phaser.GameObjects.Rectangle;
  private save!: SaveV1;
  private recoverHeld = 0;
  private recoverPromptText!: Phaser.GameObjects.Text;
  private gateHintText!: Phaser.GameObjects.Text;
  private vehicleOrder: Array<keyof typeof VEHICLES> = ['cycle', 'moped', 'bike', 'adventure'];
  private vehicleIdx = 0;

  constructor() { super({ key: 'World' }); }

  init(data: { save?: SaveV1 }): void {
    if (data?.save) {
      this.save = data.save;
    } else {
      const loaded = loadSave('0.1.0-m1');
      this.save = loaded.status === 'ok' || loaded.status === 'backup'
        ? loaded.save
        : newSave('0.1.0-m1');
    }
  }

  create(): void {
    // ── Collision grid ────────────────────────────────────────────────────
    this.collision = new CollisionGrid(
      Math.ceil(MAP_W / CELL_PX),
      Math.ceil(MAP_H / CELL_PX),
      CELL_PX,
    );
    this.buildCollisionGrid();

    // ── Terrain query ─────────────────────────────────────────────────────
    const terrainQuery: TerrainQuery = (pos: Vec2) => {
      const col = Math.floor(pos.x / TILE_PX);
      const row = Math.floor(pos.y / TILE_PX);
      const id  = getTerrainAtRow(row);
      const { rating: slopeRating, dir: slopeDir } = getSlopeAt(col, row);
      return { def: TERRAINS[id], slopeRating, slopeDir };
    };
    const slide = (pos: Vec2, delta: Vec2, radius: number) =>
      this.collision.moveAndSlide(pos, delta, radius);

    // ── Sim ────────────────────────────────────────────────────────────────
    const startPos: Vec2 = { x: 80, y: 40 };
    const vehicleId = (this.save.vehicle ?? 'cycle') as keyof typeof VEHICLES;
    this.vehicleIdx = this.vehicleOrder.indexOf(vehicleId);
    if (this.vehicleIdx < 0) this.vehicleIdx = 0;

    this.simManager = new SimManager(
      { pos: startPos, vel: { x: 0, y: 0 }, heading: 0, speed: 0 },
      vehicleId, terrainQuery, slide,
    );

    // ── Input ──────────────────────────────────────────────────────────────
    this.inputSvc = new InputService();
    this.inputSvc.keyboard = this.input.keyboard ?? null;
    this.inputSvc.onSwapPress = () => this.cycleVehicle();

    // ── Audio ──────────────────────────────────────────────────────────────
    this.audio = new AudioService(this, {
      masterVol: this.save.settings?.masterVol ?? 1,
      musicVol:  this.save.settings?.musicVol  ?? 0.7,
      sfxVol:    this.save.settings?.sfxVol    ?? 0.8,
    });
    this.audio.unlock();

    // ── Camera ─────────────────────────────────────────────────────────────
    this.camService = new CameraService(this.cameras.main, { mapW: MAP_W, mapH: MAP_H });

    // ── Visibility ─────────────────────────────────────────────────────────
    this.visibility = new VisibilityService(this, this.audio, {
      onPause:  () => this.inputSvc.release(),
    });

    // ── Draw terrain ───────────────────────────────────────────────────────
    this.drawTerrainGrid();
    this.drawObstacles();

    // ── Rider rect ─────────────────────────────────────────────────────────
    const col = VEHICLE_COLOURS[vehicleId] ?? 0xffffff;
    this.riderRect = this.add.rectangle(startPos.x, startPos.y, 10, 10, col);
    this.riderRect.setDepth(10);

    // ── Recover & gate hint prompts ────────────────────────────────────────
    this.recoverPromptText = this.add.text(
      LOGICAL_W / 2, LOGICAL_H - 20, '',
      { fontSize: '7px', color: '#ffffff', fontFamily: 'monospace',
        backgroundColor: '#000000cc', padding: { x: 4, y: 2 } },
    ).setOrigin(0.5).setScrollFactor(0).setDepth(100).setVisible(false);

    this.gateHintText = this.add.text(
      LOGICAL_W / 2, 18, '',
      { fontSize: '6px', color: '#f0c040', fontFamily: 'monospace',
        backgroundColor: '#000000cc', padding: { x: 4, y: 2 } },
    ).setOrigin(0.5).setScrollFactor(0).setDepth(100).setVisible(false);

    // ── Overlay scenes ─────────────────────────────────────────────────────
    this.scene.launch('Debug', { simManager: this.simManager, inputSvc: this.inputSvc });
    if (import.meta.env.DEV) {
      this.scene.launch('Tuning', { simManager: this.simManager });
    }

    // ── Pause / Garage / Journal hotkeys ───────────────────────────────────
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)?.on('down', () => this.openOverlay('Pause'));
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.P)?.on('down',   () => this.openOverlay('Pause'));
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.G)?.on('down',   () => this.openOverlay('Garage'));
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.J)?.on('down',   () => this.openOverlay('Journal'));
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.M)?.on('down',   () => this.openOverlay('Journal'));

    // ── Minimal HUD ────────────────────────────────────────────────────────
    this.add.text(4, 4, STRINGS.HUD_REGION_HOSAHALLI, {
      fontSize: '7px', color: '#ffffff', fontFamily: 'monospace',
      backgroundColor: '#00000080', padding: { x: 2, y: 1 },
    }).setScrollFactor(0).setDepth(50);

    this.add.text(4, LOGICAL_H - 10,
      STRINGS.HUD_M1_CONTROLS_HINT, {
      fontSize: '5px', color: '#888888', fontFamily: 'monospace',
    }).setScrollFactor(0).setDepth(50);
  }

  override update(_time: number, deltaMs: number): void {
    const actionState = this.inputSvc.snapshot();

    this.simManager.tick(deltaMs, actionState);
    const snap: SimSnapshot = this.simManager.snapshot();

    // ── Recovery ───────────────────────────────────────────────────────────
    if (snap.showRecoverPrompt) {
      this.recoverPromptText.setText(STRINGS.HUD_RECOVER_PROMPT).setVisible(true);
      if (actionState.recover) {
        this.recoverHeld += deltaMs;
        if (this.recoverHeld >= 500) {
          this.simManager.recover(
            pos => this.collision.nearestSafe(pos, snap.vehicleDef.radius),
          );
          this.recoverHeld = 0;
          this.recoverPromptText.setVisible(false);
        }
      } else {
        this.recoverHeld = 0;
      }
    } else {
      this.recoverPromptText.setVisible(false);
      this.recoverHeld = 0;
    }

    // ── Rider position & rotation ──────────────────────────────────────────
    const rp = this.simManager.renderPos(0);
    this.riderRect.setPosition(Math.round(rp.x), Math.round(rp.y));
    this.riderRect.setRotation(snap.state.heading);

    // ── Gate sign feedback (slope-2 strip) ─────────────────────────────────
    const col = Math.floor(rp.x / TILE_PX);
    const row = Math.floor(rp.y / TILE_PX);
    const slope = getSlopeAt(col, row);
    if (slope.rating > snap.vehicleDef.climb) {
      this.gateHintText.setText(fmt('GATE_SIGN_SLOPE', { min: slope.rating })).setVisible(true);
    } else {
      this.gateHintText.setVisible(false);
    }

    // ── Camera ─────────────────────────────────────────────────────────────
    this.camService.update(
      rp.x, rp.y,
      snap.state.heading,
      snap.state.speed,
      snap.vehicleDef.maxSpeed,
    );
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  private buildCollisionGrid(): void {
    const cols = Math.ceil(MAP_W / CELL_PX);
    const rows = Math.ceil(MAP_H / CELL_PX);
    for (let c = 0; c < cols; c++) {
      this.collision.setCell(c, 0,        true);
      this.collision.setCell(c, rows - 1, true);
    }
    for (let r = 0; r < rows; r++) {
      this.collision.setCell(0,        r, true);
      this.collision.setCell(cols - 1, r, true);
    }
    // Obstacle block at tiles (10,10)–(12,12)
    for (let c = 20; c < 24; c++)
      for (let r = 20; r < 24; r++)
        this.collision.setCell(c, r, true);
  }

  private drawTerrainGrid(): void {
    const TERRAIN_COLOURS: Record<TerrainId, number> = {
      paved:  0x686868, dirt:  0x8b6914, trail: 0x5a7a2a,
      gravel: 0x888888, grass: 0x3a7a20, sand:  0xd4b464, mud: 0x5a4030,
    };
    for (let row = 0; row < MAP_ROWS; row++) {
      const id = getTerrainAtRow(row);
      this.add.rectangle(MAP_W / 2, row * TILE_PX + TILE_PX / 2, MAP_W, TILE_PX,
        TERRAIN_COLOURS[id]).setDepth(0);
    }
    // Slope demo strip
    this.add.rectangle(31 * TILE_PX, 15 * TILE_PX, 3 * TILE_PX, 11 * TILE_PX, 0x2a3c50).setDepth(1);
    this.add.text(31 * TILE_PX - 6, 10 * TILE_PX, fmt('HUD_SLOPE_SIGN', { rating: 2 }),
      { fontSize: '5px', color: '#ffffff', fontFamily: 'monospace' }).setDepth(2);
  }

  private drawObstacles(): void {
    this.add.rectangle(11 * TILE_PX, 11 * TILE_PX, 2 * TILE_PX, 2 * TILE_PX, 0x222222).setDepth(5);
    this.add.rectangle(MAP_W / 2, 4,        MAP_W, 8, 0x111111).setDepth(5);
    this.add.rectangle(MAP_W / 2, MAP_H - 4, MAP_W, 8, 0x111111).setDepth(5);
    this.add.rectangle(4,        MAP_H / 2, 8, MAP_H, 0x111111).setDepth(5);
    this.add.rectangle(MAP_W - 4, MAP_H / 2, 8, MAP_H, 0x111111).setDepth(5);
  }

  private cycleVehicle(): void {
    this.vehicleIdx = (this.vehicleIdx + 1) % this.vehicleOrder.length;
    const id = this.vehicleOrder[this.vehicleIdx]!;
    this.simManager.swapVehicle(id);
    this.riderRect.setFillStyle(VEHICLE_COLOURS[id] ?? 0xffffff);
    const def = VEHICLES[id];
    const toast = this.add.text(LOGICAL_W / 2, LOGICAL_H / 2 - 20,
      `${def.name} "${def.nickname}"`,
      { fontSize: '8px', color: '#f0c040', fontFamily: 'monospace',
        backgroundColor: '#00000099', padding: { x: 4, y: 2 } },
    ).setOrigin(0.5).setScrollFactor(0).setDepth(200);
    this.tweens.add({ targets: toast, alpha: 0, delay: 1200, duration: 400,
      onComplete: () => toast.destroy() });
  }

  private openOverlay(key: 'Pause' | 'Garage' | 'Journal'): void {
    if (this.scene.isActive(key)) return;
    this.inputSvc.release();
    const snap = this.simManager.snapshot();
    this.save.pos = { ...snap.state.pos };
    this.save.vehicle = snap.vehicleId;
    writeSave(this.save);
    this.scene.pause();
    this.scene.launch(key, { save: this.save });
  }

  shutdown(): void {
    this.inputSvc.destroy();
    this.visibility.destroy();
  }
}

