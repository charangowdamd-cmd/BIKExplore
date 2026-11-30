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
import { STRINGS, fmt, type StringKey } from '../content/strings';
import { GATES, canPass, type GateDef } from '../content/gates';
import type { TerrainId } from '../content/vehicles';
import type { TerrainQuery } from '../core/vehicle';
import type { Vec2 } from '../core/vehicle';
import type { SimSnapshot } from '../core/sim';
import { loadSave, newSave, writeSave, type SaveV1 } from '../platform/storage';
import { addPixelText, pixelTextValue } from '../platform/pixelFont';
import { generateAll, TERRAIN_TILE_KEY, getVehiclePose } from './TextureGen';
import { C, SPEED_DIAL_MAX } from '../ui/theme';

const TILE_PX = 16;
const CELL_PX = 8;
const MAP_COLS = 40;
const MAP_ROWS = 30;
const MAP_W = MAP_COLS * TILE_PX;
const MAP_H = MAP_ROWS * TILE_PX;
const SWAP_HOLD_MS = 180;
const SWAP_DURATION_MS = 600;
const HIT_STOP_MS = 80;

const VEHICLE_COLOURS: Record<string, number> = {
  cycle:     0x60c8f0,
  moped:     0xf0e060,
  bike:      0xf07020,
  adventure: 0x50d060,
};

interface GateDemo {
  id: string;
  x: number;
  y: number;
  halfHeight: number;
  hintKey: StringKey;
  colour: number;
}

const GATE_DEMOS: GateDemo[] = [
  { id: 'gate_narrow_bund', x: 96, y: 168, halfHeight: 14, hintKey: 'GATE_SIGN_NARROW', colour: 0x60c8f0 },
  { id: 'gate_weight_bridge', x: 176, y: 168, halfHeight: 14, hintKey: 'GATE_SIGN_WEIGHT', colour: 0xd4b464 },
  { id: 'gate_ford_stream', x: 256, y: 168, halfHeight: 14, hintKey: 'GATE_SIGN_FORD', colour: 0x4080c0 },
  { id: 'gate_gap_estate', x: 336, y: 48, halfHeight: 14, hintKey: 'GATE_SIGN_GAP', colour: 0xf07020 },
  { id: 'gate_surface_mud', x: 416, y: 168, halfHeight: 14, hintKey: 'GATE_SIGN_SURFACE', colour: 0x5a4030 },
];

function getTerrainAtRow(row: number): TerrainId {
  if (row < 5) return 'paved';
  if (row < 10) return 'dirt';
  if (row < 15) return 'trail';
  if (row < 20) return 'gravel';
  if (row < 23) return 'grass';
  if (row < 27) return 'sand'; // sand band — 7th ridable surface
  return 'mud';
}

function getTerrainIdAt(pos: Vec2): TerrainId {
  const row = Math.floor(pos.y / TILE_PX);
  const surfaceGate = GATE_DEMOS.find(demo => demo.id === 'gate_surface_mud');
  if (surfaceGate && Math.abs(pos.x - surfaceGate.x) <= 18 && Math.abs(pos.y - surfaceGate.y) <= surfaceGate.halfHeight) {
    return 'mud';
  }
  return getTerrainAtRow(row);
}

function getSlopeAt(col: number, row: number): { rating: number; dir: number } {
  if (col >= 30 && col <= 32 && row >= 10 && row <= 20)
    return { rating: 2, dir: -Math.PI / 2 };
  return { rating: 0, dir: 0 };
}

interface RadialItem {
  bg: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.BitmapText;
}

export class WorldScene extends Phaser.Scene {
  private inputSvc!: InputService;
  private simManager!: SimManager;
  private collision!: CollisionGrid;
  private camService!: CameraService;
  private visibility!: VisibilityService;
  private audio!: AudioService;
  private terrainQuery!: TerrainQuery;

  private riderSprite!: Phaser.GameObjects.Image;
  private riderRect!: Phaser.GameObjects.Rectangle; // kept as invisible hit-flash rect
  private save!: SaveV1;
  private recoverHeld = 0;
  private recoverPromptText!: Phaser.GameObjects.BitmapText;
  private recoverPromptBg!: Phaser.GameObjects.Rectangle;
  private gateHintText!: Phaser.GameObjects.BitmapText;
  private gateHintBg!: Phaser.GameObjects.Rectangle;
  private gateHintMs = 0;
  private vehicleOrder: Array<keyof typeof VEHICLES> = ['cycle', 'moped', 'bike', 'adventure'];
  private vehicleIdx = 0;

  private radialItems: RadialItem[] = [];
  private radialOpen = false;
  private radialPrevDown = false;
  private radialHoldMs = 0;
  private radialCursor = 0;
  private pendingVehicleIdx = -1;
  private swapTimerMs = 0;

  private previousSpeed = 0;
  private dustCooldownMs = 0;
  private skidCooldownMs = 0;
  private skidMarks: Phaser.GameObjects.Rectangle[] = [];
  private hitStopMs = 0;
  private lastHitStopAt = -1000;
  private autosaveMs = 0;

  private speedDialGfx!: Phaser.GameObjects.Graphics;
  private speedNumText!: Phaser.GameObjects.BitmapText;
  private vehicleBadgeText!: Phaser.GameObjects.BitmapText;
  private minimapGfx!: Phaser.GameObjects.Graphics;
  private waterSprites: Phaser.GameObjects.Image[] = [];
  private waterAnimMs = 0;
  private waterFrame = 0;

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
    this.collision = new CollisionGrid(
      Math.ceil(MAP_W / CELL_PX),
      Math.ceil(MAP_H / CELL_PX),
      CELL_PX,
    );
    this.buildCollisionGrid();

    this.terrainQuery = (pos: Vec2) => {
      const col = Math.floor(pos.x / TILE_PX);
      const row = Math.floor(pos.y / TILE_PX);
      const id = getTerrainIdAt(pos);
      const { rating: slopeRating, dir: slopeDir } = getSlopeAt(col, row);
      return { def: TERRAINS[id], slopeRating, slopeDir };
    };

    const slide = (pos: Vec2, delta: Vec2, radius: number): Vec2 => {
      const snap = this.simManager.snapshot();
      let adjustedDelta = delta;
      const target = { x: pos.x + delta.x, y: pos.y + delta.y };
      const gate = this.crossedGate(pos, target, radius);
      if (gate) {
        const gateDef = GATES.find(def => def.id === gate.id);
        if (gateDef && !canPass(VEHICLES[snap.vehicleId], gateDef, Math.abs(snap.state.speed))) {
          const blockedX = pos.x <= gate.x ? gate.x - radius - 1 : gate.x + radius + 1;
          adjustedDelta = { x: blockedX - pos.x, y: delta.y };
          this.showGateHint(STRINGS[gate.hintKey], 1400);
        }
      }

      const next = this.collision.moveAndSlide(pos, adjustedDelta, radius);
      const actual = Math.hypot(next.x - pos.x, next.y - pos.y);
      const intended = Math.hypot(adjustedDelta.x, adjustedDelta.y);
      if (intended > 0.05 && actual < intended * 0.5) this.noteCollision();
      return next;
    };

    const vehicleId = (this.save.vehicle ?? 'cycle') as keyof typeof VEHICLES;
    this.vehicleIdx = this.vehicleOrder.indexOf(vehicleId);
    if (this.vehicleIdx < 0) this.vehicleIdx = 0;
    const activeVehicleId = this.vehicleOrder[this.vehicleIdx]!;
    const startPos = this.collision.nearestSafe(
      { x: this.save.pos.x, y: this.save.pos.y },
      VEHICLES[activeVehicleId].radius,
    );

    this.simManager = new SimManager(
      { pos: startPos, vel: { x: 0, y: 0 }, heading: 0, speed: 0 },
      activeVehicleId,
      this.terrainQuery,
      slide,
    );

    this.inputSvc = new InputService();

    this.audio = new AudioService(this, {
      masterVol: this.save.settings?.masterVol ?? 1,
      musicVol: this.save.settings?.musicVol ?? 0.7,
      sfxVol: this.save.settings?.sfxVol ?? 0.8,
    });
    this.audio.unlock();

    this.camService = new CameraService(this.cameras.main, { mapW: MAP_W, mapH: MAP_H });

    this.visibility = new VisibilityService(this, this.audio, {
      onPause: () => {
        this.inputSvc.release();
        this.persistSave();
      },
    });

    // Generate pixel-art textures before drawing the world
    generateAll(this);

    this.drawTerrainGrid();
    this.drawGates();
    this.drawObstacles();
    this.drawProps();

    // Invisible hit-flash rect (zero alpha) — position tracking only
    const col = VEHICLE_COLOURS[activeVehicleId] ?? 0xffffff;
    this.riderRect = this.add.rectangle(startPos.x, startPos.y, 10, 10, col, 0);
    this.riderRect.setDepth(10);

    // 3/4-perspective vehicle + rider sprite (origin near ground contact)
    const initPose = getVehiclePose(0);
    this.riderSprite = this.add.image(startPos.x, startPos.y, `vehicle_${activeVehicleId}_${initPose.pose}`)
      .setOrigin(0.5, 0.72)
      .setDepth(100 + Math.round(startPos.y));

    this.recoverPromptBg = this.add.rectangle(LOGICAL_W / 2, LOGICAL_H - 22, 104, 12, 0x000000, 0.8)
      .setOrigin(0.5).setScrollFactor(0).setDepth(1099).setVisible(false);
    this.recoverPromptText = addPixelText(this, LOGICAL_W / 2, LOGICAL_H - 20, '', 8, '#ffffff')
      .setOrigin(0.5).setScrollFactor(0).setDepth(1100).setVisible(false);

    this.gateHintBg = this.add.rectangle(LOGICAL_W / 2, 22, 216, 12, 0x141e30, 0.92)
      .setStrokeStyle(1, 0xc8d0e0)
      .setOrigin(0.5).setScrollFactor(0).setDepth(1099).setVisible(false);
    this.gateHintText = addPixelText(this, LOGICAL_W / 2, 22, '', 8, '#f0c040')
      .setOrigin(0.5).setScrollFactor(0).setDepth(1100).setVisible(false);

    this.createSwapRadial();

    this.scene.launch('Debug', { simManager: this.simManager, inputSvc: this.inputSvc });
    if (import.meta.env.DEV) {
      this.scene.launch('Tuning', { simManager: this.simManager });
    }

    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)?.on('down', () => this.openOverlay('Pause'));
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.P)?.on('down', () => this.openOverlay('Pause'));
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.G)?.on('down', () => this.openOverlay('Garage'));
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.J)?.on('down', () => this.openOverlay('Journal'));
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.M)?.on('down', () => this.openOverlay('Journal'));
    if (import.meta.env.DEV) {
      // Backquote (`), not F5 — F5 reloads the browser.
      this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.BACKTICK)?.on('down', () => {
        if (!this.scene.isActive('PaletteDebug')) this.scene.launch('PaletteDebug');
      });
    }

    this.drawHud(activeVehicleId);

    window.addEventListener('pagehide', this.persistSave);
    this.events.once('shutdown', this.shutdown, this);
  }

  override update(_time: number, deltaMs: number): void {
    const actionState = this.inputSvc.snapshot();

    this.hitStopMs = Math.max(0, this.hitStopMs - deltaMs);
    const radialActive = this.updateSwapRadial(actionState, deltaMs);
    if (this.swapTimerMs > 0) {
      this.swapTimerMs -= deltaMs;
      if (this.swapTimerMs <= 0) this.finishSwap();
    }

    if (!radialActive && this.swapTimerMs <= 0 && this.hitStopMs <= 0) {
      this.simManager.tick(deltaMs, actionState);
    }
    const snap: SimSnapshot = this.simManager.snapshot();

    if (snap.showRecoverPrompt) {
      this.recoverPromptText.setText(pixelTextValue(STRINGS.HUD_RECOVER_PROMPT));
      this.recoverPromptText.setVisible(true);
      this.recoverPromptBg.setVisible(true);
      if (actionState.recover) {
        this.recoverHeld += deltaMs;
        if (this.recoverHeld >= 500) {
          this.simManager.recover(
            pos => this.collision.nearestSafe(pos, snap.vehicleDef.radius),
          );
          this.recoverHeld = 0;
          this.recoverPromptText.setVisible(false);
          this.recoverPromptBg.setVisible(false);
        }
      } else {
        this.recoverHeld = 0;
      }
    } else {
      this.recoverPromptText.setVisible(false);
      this.recoverPromptBg.setVisible(false);
      this.recoverHeld = 0;
    }

    const rp = this.simManager.renderPos(0);
    this.riderRect.setPosition(Math.round(rp.x), Math.round(rp.y));
    this.riderRect.setRotation(snap.state.heading);

    // 8-dir 3/4-perspective sprite + Y-depth sorting + subtle engine/pedal bob
    const { pose, flipX } = getVehiclePose(snap.state.heading);
    const bob = Math.abs(snap.state.speed) > 12 ? Math.round(Math.sin(_time * 0.025)) : 0;
    this.riderSprite
      .setTexture(`vehicle_${snap.vehicleId}_${pose}`)
      .setFlipX(flipX)
      .setPosition(Math.round(rp.x), Math.round(rp.y) + bob)
      .setDepth(100 + Math.round(rp.y));

    // Animate water tiles
    this.waterAnimMs += deltaMs;
    if (this.waterAnimMs >= 350) {
      this.waterAnimMs = 0;
      this.waterFrame = 1 - this.waterFrame;
      for (const w of this.waterSprites) w.setTexture(`tile_water_${this.waterFrame}`);
    }

    if (this.gateHintMs > 0) {
      this.gateHintMs -= deltaMs;
      this.gateHintBg.setVisible(true);
      this.gateHintText.setVisible(true);
    } else {
      const col = Math.floor(rp.x / TILE_PX);
      const row = Math.floor(rp.y / TILE_PX);
      const slope = getSlopeAt(col, row);
      if (slope.rating > snap.vehicleDef.climb) {
        this.showGateHint(fmt('GATE_SIGN_SLOPE', { min: slope.rating }), 120);
      } else {
        this.gateHintBg.setVisible(false);
        this.gateHintText.setVisible(false);
      }
    }

    this.camService.update(
      rp.x, rp.y,
      snap.state.heading,
      snap.state.speed,
      snap.vehicleDef.maxSpeed,
    );

    this.updateFeedback(actionState, snap, rp, deltaMs);
    this.applyRoughShake(snap, rp);
    this.updateHud(snap);

    this.autosaveMs += deltaMs;
    if (this.autosaveMs >= 2000) {
      this.autosaveMs = 0;
      this.persistSave();
    }
  }

  private crossedGate(from: Vec2, to: Vec2, radius: number): GateDemo | null {
    for (const demo of GATE_DEMOS) {
      if (from.y < demo.y - demo.halfHeight - radius || from.y > demo.y + demo.halfHeight + radius) continue;
      const crossedRight = from.x <= demo.x && to.x >= demo.x - radius;
      const crossedLeft = from.x >= demo.x && to.x <= demo.x + radius;
      if (crossedRight || crossedLeft) return demo;
    }
    return null;
  }

  private gateDefinition(id: string): GateDef | undefined {
    return GATES.find(gate => gate.id === id);
  }

  private showGateHint(text: string, durationMs: number): void {
    this.gateHintText.setText(pixelTextValue(text));
    this.gateHintBg.setVisible(true);
    this.gateHintText.setVisible(true);
    this.gateHintMs = Math.max(this.gateHintMs, durationMs);
  }

  private noteCollision(): void {
    if (this.reduceMotion()) return;
    const now = this.time.now;
    if (now - this.lastHitStopAt < 120) return;
    this.lastHitStopAt = now;
    this.hitStopMs = HIT_STOP_MS;
  }

  private updateFeedback(
    actionState: ReturnType<InputService['snapshot']>,
    snap: SimSnapshot,
    pos: Vec2,
    deltaMs: number,
  ): void {
    this.dustCooldownMs = Math.max(0, this.dustCooldownMs - deltaMs);
    this.skidCooldownMs = Math.max(0, this.skidCooldownMs - deltaMs);

    if (!this.reduceMotion()) {
      const speedDelta = snap.state.speed - this.previousSpeed;
      const rear = {
        x: pos.x - Math.cos(snap.state.heading) * 4,
        y: pos.y - Math.sin(snap.state.heading) * 4,
      };
      if (actionState.dir && speedDelta > 8 && snap.state.speed > 8 && this.dustCooldownMs <= 0) {
        this.spawnDust(rear, snap.state.heading, 2);
        this.dustCooldownMs = 110;
      }
      if (actionState.brake && this.previousSpeed > 30 && speedDelta < -8 && this.dustCooldownMs <= 0) {
        this.spawnDust(rear, snap.state.heading, 3);
        this.dustCooldownMs = 110;
      }
      if (actionState.brake && snap.state.speed > 20 && this.skidCooldownMs <= 0) {
        this.spawnSkid(rear, snap.state.heading);
        this.skidCooldownMs = 60;
      }
    }
    this.previousSpeed = snap.state.speed;
  }

  private spawnDust(pos: Vec2, heading: number, count: number): void {
    const terrainId = getTerrainIdAt(pos);
    const colour = terrainId === 'sand' ? 0xd4b464 : terrainId === 'mud' ? 0x5a4030 : 0x8b6914;
    for (let i = 0; i < count; i++) {
      const x = Math.round(pos.x - Math.cos(heading) * i);
      const y = Math.round(pos.y - Math.sin(heading) * i);
      const puff = this.add.rectangle(x, y, 1, 1, colour, 0.8).setDepth(8);
      this.tweens.add({
        targets: puff,
        x: x + Math.round((Math.random() * 2 - 1) * 3),
        y: y - 2 - Math.round(Math.random() * 3),
        alpha: 0,
        duration: 260 + Math.round(Math.random() * 120),
        onComplete: () => puff.destroy(),
      });
    }
  }

  private spawnSkid(pos: Vec2, heading: number): void {
    const mark = this.add.rectangle(Math.round(pos.x), Math.round(pos.y), 2, 1, 0x1a1410, 0.55)
      .setRotation(heading).setDepth(1);
    this.skidMarks.push(mark);
    this.tweens.add({
      targets: mark,
      alpha: 0,
      delay: 4000,
      duration: 500,
      onComplete: () => {
        const idx = this.skidMarks.indexOf(mark);
        if (idx >= 0) this.skidMarks.splice(idx, 1);
        mark.destroy();
      },
    });
    while (this.skidMarks.length > 40) {
      this.skidMarks.shift()?.destroy();
    }
  }

  private applyRoughShake(snap: SimSnapshot, pos: Vec2): void {
    if (this.reduceMotion() || snap.state.speed <= 0) return;
    const terrainId = getTerrainIdAt(pos);
    if (terrainId === 'paved') return;
    const speedFactor = Math.min(snap.state.speed / Math.max(snap.vehicleDef.maxSpeed, 1), 1);
    const amplitude = (1 - snap.vehicleDef.stability) * speedFactor;
    this.cameras.main.scrollX += Math.round((Math.random() * 2 - 1) * amplitude);
    this.cameras.main.scrollY += Math.round((Math.random() * 2 - 1) * amplitude);
  }

  private reduceMotion(): boolean {
    return this.save.settings.reduceMotion;
  }

  private createSwapRadial(): void {
    const cx = LOGICAL_W / 2;
    const cy = LOGICAL_H / 2;
    const positions = [
      { x: cx - 40, y: cy },
      { x: cx, y: cy - 24 },
      { x: cx + 40, y: cy },
      { x: cx, y: cy + 24 },
    ];
    positions.forEach((point, idx) => {
      const id = this.vehicleOrder[idx]!;
      const bg = this.add.circle(point.x, point.y, 6, VEHICLE_COLOURS[id] ?? 0xffffff, 0.6)
        .setStrokeStyle(1, 0xffffff)
        .setScrollFactor(0)
        .setDepth(300)
        .setVisible(false);
      const label = addPixelText(this, point.x, point.y - 4, VEHICLES[id].name.slice(0, 2).toUpperCase(), 5, '#ffffff')
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(301)
        .setVisible(false);
      this.radialItems.push({ bg, label });
    });
  }

  private setSwapRadialVisible(visible: boolean): void {
    for (const item of this.radialItems) {
      item.bg.setVisible(visible);
      item.label.setVisible(visible);
    }
    if (visible) this.highlightSwapRadial();
  }

  private highlightSwapRadial(): void {
    this.radialItems.forEach((item, idx) => {
      const selected = idx === this.radialCursor;
      item.bg.setStrokeStyle(selected ? 2 : 1, selected ? 0xf0c040 : 0xffffff);
      item.bg.setAlpha(selected ? 1 : 0.55);
    });
  }

  private updateSwapRadial(actionState: ReturnType<InputService['snapshot']>, deltaMs: number): boolean {
    if (this.swapTimerMs > 0) {
      this.radialPrevDown = actionState.swapVehicle;
      return false;
    }

    const down = actionState.swapVehicle;
    if (down && !this.radialPrevDown) {
      this.radialHoldMs = 0;
      this.radialOpen = false;
      this.radialCursor = this.vehicleIdx;
    }

    if (down) {
      this.radialHoldMs += deltaMs;
      if (!this.radialOpen && this.radialHoldMs >= SWAP_HOLD_MS) {
        this.radialOpen = true;
        this.radialCursor = this.vehicleIdx;
        this.setSwapRadialVisible(true);
      }
      if (this.radialOpen && actionState.dir) {
        const dx = (actionState.right ? 1 : 0) - (actionState.left ? 1 : 0);
        const dy = (actionState.down ? 1 : 0) - (actionState.up ? 1 : 0);
        if (Math.abs(dx) > Math.abs(dy)) {
          this.radialCursor = dx > 0 ? 2 : 0;
        } else if (dy !== 0) {
          this.radialCursor = dy > 0 ? 3 : 1;
        }
        this.highlightSwapRadial();
      }
    }

    if (!down && this.radialPrevDown) {
      if (this.radialOpen && this.radialCursor !== this.vehicleIdx) {
        this.beginSwap(this.radialCursor);
      } else if (!this.radialOpen && this.radialHoldMs > 0) {
        // Quick tap: cycle to next owned vehicle
        const nextIdx = (this.vehicleIdx + 1) % this.vehicleOrder.length;
        this.beginSwap(nextIdx);
      }
      this.radialOpen = false;
      this.radialHoldMs = 0;
      this.setSwapRadialVisible(false);
    }

    this.radialPrevDown = down;
    return this.radialOpen;
  }

  private beginSwap(targetIdx: number): void {
    const id = this.vehicleOrder[targetIdx]!;
    const pos = this.simManager.snapshot().state.pos;
    const block = this.canSwapTo(id, pos);
    if (block) {
      this.showToast(block, '#f07020');
      return;
    }
    this.pendingVehicleIdx = targetIdx;
    this.swapTimerMs = SWAP_DURATION_MS;
  }

  private finishSwap(): void {
    if (this.pendingVehicleIdx < 0) return;
    this.vehicleIdx = this.pendingVehicleIdx;
    this.pendingVehicleIdx = -1;
    const id = this.vehicleOrder[this.vehicleIdx]!;
    this.simManager.swapVehicle(id);
    this.riderRect.setFillStyle(VEHICLE_COLOURS[id] ?? 0xffffff);
    const { pose, flipX } = getVehiclePose(this.simManager.snapshot().state.heading);
    this.riderSprite.setTexture(`vehicle_${id}_${pose}`).setFlipX(flipX);
    this.vehicleBadgeText?.setText(pixelTextValue(VEHICLES[id].name.toUpperCase()));
    this.showToast(`${VEHICLES[id].name} "${VEHICLES[id].nickname}"`, '#f0c040');
    this.persistSave();
  }

  private canSwapTo(id: keyof typeof VEHICLES, pos: Vec2): string | null {
    const def = VEHICLES[id];
    const safe = this.collision.nearestSafe(pos, def.radius);
    if (Math.hypot(safe.x - pos.x, safe.y - pos.y) > 0.5) return STRINGS.HUD_SWAP_UNSAFE;

    const terrain = this.terrainQuery(pos);
    if (terrain && terrain.slopeRating > def.climb) return STRINGS.HUD_SWAP_UNSAFE;
    const terrainId = terrain?.def.id ?? 'paved';
    if ((terrainId === 'mud' || terrainId === 'sand') && (def.terrainSpeed[terrainId] ?? 1) < 0.5) return STRINGS.HUD_SWAP_UNSAFE;

    const gate = GATE_DEMOS.find(demo =>
      Math.abs(pos.x - demo.x) <= def.radius + 2 &&
      Math.abs(pos.y - demo.y) <= demo.halfHeight,
    );
    if (gate) {
      const gateDef = this.gateDefinition(gate.id);
      if (gateDef && !canPass(def, gateDef, Math.abs(this.simManager.snapshot().state.speed))) return STRINGS.HUD_SWAP_GATE_ZONE;
    }
    return null;
  }

  private showToast(text: string, color: string): void {
    const x = LOGICAL_W / 2;
    const y = LOGICAL_H / 2 - 20;
    const bg = this.add.rectangle(x, y, 176, 14, 0x000000, 0.6)
      .setOrigin(0.5).setScrollFactor(0).setDepth(199);
    const toast = addPixelText(this, x, y, text, 8, color)
      .setOrigin(0.5).setScrollFactor(0).setDepth(200);
    this.tweens.add({
      targets: [bg, toast],
      alpha: 0,
      delay: 1200,
      duration: 400,
      onComplete: () => {
        bg.destroy();
        toast.destroy();
      },
    });
  }

  private buildCollisionGrid(): void {
    const cols = Math.ceil(MAP_W / CELL_PX);
    const rows = Math.ceil(MAP_H / CELL_PX);
    for (let c = 0; c < cols; c++) {
      this.collision.setCell(c, 0, true);
      this.collision.setCell(c, rows - 1, true);
    }
    for (let r = 0; r < rows; r++) {
      this.collision.setCell(0, r, true);
      this.collision.setCell(cols - 1, r, true);
    }
    for (let c = 70; c < 74; c++)
      for (let r = 50; r < 54; r++)
        this.collision.setCell(c, r, true);
  }

  private drawTerrainGrid(): void {
    for (let row = 0; row < MAP_ROWS; row++) {
      const id = getTerrainAtRow(row);
      const tileKey = TERRAIN_TILE_KEY[id] ?? 'tile_paved';
      for (let col2 = 0; col2 < MAP_COLS; col2++) {
        this.add.image(col2 * TILE_PX + TILE_PX / 2, row * TILE_PX + TILE_PX / 2, tileKey)
          .setDepth(0);
      }
    }

    // Animated river stream through ford gate (x=256 => col 15-16)
    this.waterSprites = [];
    for (let row = 7; row <= 13; row++) {
      for (const col2 of [15, 16]) {
        const w = this.add.image(col2 * TILE_PX + TILE_PX / 2, row * TILE_PX + TILE_PX / 2, 'tile_water_0')
          .setDepth(1);
        this.waterSprites.push(w);
      }
    }

    // Road markings & curbstones on paved road (rows 0–4)
    for (let col2 = 0; col2 < MAP_COLS; col2 += 3) {
      this.add.rectangle(col2 * TILE_PX + TILE_PX, 2 * TILE_PX + 8, 12, 2, 0xe8c448)
        .setDepth(1).setAlpha(0.85);
    }

    // 3/4 Cliff embankment for rating-2 slope (cols 30–32, rows 10–20)
    for (let row = 10; row <= 20; row++) {
      for (let col2 = 30; col2 <= 32; col2++) {
        this.add.image(col2 * TILE_PX + TILE_PX / 2, row * TILE_PX + TILE_PX / 2, 'tile_cliff')
          .setDepth(1);
      }
    }
    addPixelText(this, 31 * TILE_PX - 6, 10 * TILE_PX - 6, fmt('HUD_SLOPE_SIGN', { rating: 2 }), 5, '#ffffff')
      .setDepth(102);
  }

  private drawGates(): void {
    for (const demo of GATE_DEMOS) {
      const gateDef = this.gateDefinition(demo.id);
      if (demo.id === 'gate_weight_bridge') {
        this.add.image(demo.x, demo.y, 'prop_bridge').setOrigin(0.5, 0.5).setDepth(3);
      } else {
        // Gate pillars + barrier bar
        this.add.rectangle(demo.x, demo.y, 3, demo.halfHeight * 2, demo.colour).setDepth(3);
        this.add.rectangle(demo.x, demo.y - demo.halfHeight, 6, 6, 0x141013).setDepth(4);
        this.add.rectangle(demo.x, demo.y + demo.halfHeight, 6, 6, 0x141013).setDepth(4);
      }
      // Navy 9-slice style sign board
      this.add.rectangle(demo.x, demo.y - demo.halfHeight - 10, 108, 11, 0x141e30, 0.92)
        .setStrokeStyle(1, 0xc8d0e0).setDepth(100 + Math.round(demo.y));
      const signText = gateDef?.hint ?? STRINGS[demo.hintKey];
      addPixelText(this, demo.x, demo.y - demo.halfHeight - 10, signText, 5, '#f0c040')
        .setOrigin(0.5, 0.5).setDepth(101 + Math.round(demo.y));
    }
  }

  private drawObstacles(): void {
    // 3/4 Rock boulder at (35*16, 25*16)
    this.add.image(35 * TILE_PX, 25 * TILE_PX, 'prop_rock')
      .setOrigin(0.5, 0.65).setDepth(100 + 25 * TILE_PX);
    // Border hedges/walls
    this.add.rectangle(MAP_W / 2, 4, MAP_W, 8, 0x141013).setDepth(900);
    this.add.rectangle(MAP_W / 2, MAP_H - 4, MAP_W, 8, 0x141013).setDepth(900);
    this.add.rectangle(4, MAP_H / 2, 8, MAP_H, 0x141013).setDepth(900);
    this.add.rectangle(MAP_W - 4, MAP_H / 2, 8, MAP_H, 0x141013).setDepth(900);
  }

  private drawProps(): void {
    const place = (x: number, y: number, key: string, flipX = false): void => {
      this.add.image(x, y, key).setOrigin(0.5, 0.9).setFlipX(flipX).setDepth(100 + Math.round(y));
    };

    // Village buildings along paved road (top)
    place(6 * TILE_PX, 3 * TILE_PX, 'prop_teastall');
    place(16 * TILE_PX, 3 * TILE_PX, 'prop_house');
    place(26 * TILE_PX, 3 * TILE_PX, 'prop_house', true);
    place(35 * TILE_PX, 3 * TILE_PX, 'prop_house');

    // Roadside wooden fences along paved-to-dirt edge
    for (let c = 2; c < MAP_COLS - 2; c += 2) {
      if (c === 6 || c === 16 || c === 21 || c === 26) continue;
      place(c * TILE_PX + 8, 5 * TILE_PX, 'prop_fence');
    }

    // Lush forest trees (Y-depth sorted so rider passes behind canopies & in front of trunks!)
    const treePositions: [number, number][] = [
      [3, 10], [8, 12], [13, 9], [19, 11], [24, 10], [28, 13], [36, 9],
      [2, 20], [6, 21], [10, 20], [14, 21], [19, 20], [23, 21], [27, 20], [36, 21],
    ];
    for (const [c, r] of treePositions) {
      place(c * TILE_PX + 8, r * TILE_PX + 12, 'prop_tree');
    }

    // Palm trees & rocks in sand/mud bands
    for (const c of [4, 11, 20, 29, 37]) {
      place(c * TILE_PX, 24 * TILE_PX + 10, 'prop_palm');
    }
    const rockPositions: [number, number][] = [[7, 26], [17, 25], [25, 27], [13, 28]];
    for (const [c, r] of rockPositions) {
      place(c * TILE_PX, r * TILE_PX + 8, 'prop_rock');
    }

    // Wooden signposts near gates
    place(82, 152, 'prop_sign');
    place(162, 152, 'prop_sign');
    place(320, 36, 'prop_sign');
  }

  private drawHud(activeVehicleId: keyof typeof VEHICLES): void {
    // Top-left: dark navy 9-slice panel + checkered flag + HOSAHALLI
    this.add.rectangle(4, 4, 86, 16, 0x141e30, 0.92)
      .setStrokeStyle(1, 0xc8d0e0).setOrigin(0, 0).setScrollFactor(0).setDepth(1000);
    this.add.image(12, 12, 'ui_flag').setScrollFactor(0).setDepth(1001);
    addPixelText(this, 21, 8, STRINGS.HUD_REGION_HOSAHALLI, 8, '#ffffff')
      .setScrollFactor(0).setDepth(1001);

    // Top-right: dark navy panel + gold coin + active vehicle badge
    this.add.rectangle(LOGICAL_W - 96, 4, 92, 16, 0x141e30, 0.92)
      .setStrokeStyle(1, 0xc8d0e0).setOrigin(0, 0).setScrollFactor(0).setDepth(1000);
    this.add.image(LOGICAL_W - 88, 12, 'ui_coin').setScrollFactor(0).setDepth(1001);
    this.vehicleBadgeText = addPixelText(
      this, LOGICAL_W - 8, 8, VEHICLES[activeVehicleId].name.toUpperCase(), 8, C.coinGold,
    ).setOrigin(1, 0).setScrollFactor(0).setDepth(1001);

    // Bottom-left: circular minimap
    this.minimapGfx = this.add.graphics().setScrollFactor(0).setDepth(1001);

    // Bottom-right: cosmetic speedometer arc gauge
    this.speedDialGfx = this.add.graphics().setScrollFactor(0).setDepth(1001);
    this.speedNumText = addPixelText(this, LOGICAL_W - 22, LOGICAL_H - 14, '0', 8, '#ffffff')
      .setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(1002);
    addPixelText(this, LOGICAL_W - 22, LOGICAL_H - 5, 'SPD', 5, C.uiBorderLight)
      .setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(1002);
  }

  private updateHud(snap: SimSnapshot): void {
    // ── Speedometer arc gauge (bottom-right) ──
    const cx = LOGICAL_W - 22;
    const cy = LOGICAL_H - 14;
    const r = 16;
    const maxDisplay = SPEED_DIAL_MAX[snap.vehicleId];
    const ratio = Math.min(1, Math.abs(snap.state.speed) / Math.max(1, snap.vehicleDef.maxSpeed));
    const dispVal = Math.round(ratio * maxDisplay);

    this.speedNumText.setText(pixelTextValue(String(dispVal)));

    const g = this.speedDialGfx;
    g.clear();
    g.fillStyle(0x141e30, 0.92);
    g.fillCircle(cx, cy + 2, r + 2);
    g.lineStyle(1, 0xc8d0e0, 1);
    g.strokeCircle(cx, cy + 2, r + 2);

    // Arc from -210 deg to +30 deg
    const startA = Phaser.Math.DegToRad(-210);
    const endA = Phaser.Math.DegToRad(30);
    g.lineStyle(2, 0x304058, 1);
    g.beginPath();
    g.arc(cx, cy + 2, r - 2, startA, endA, false);
    g.strokePath();

    const fillColor = ratio > 0.75 ? 0xe04828 : ratio > 0.4 ? 0xf0c040 : 0x50d060;
    const curA = Phaser.Math.Linear(startA, endA, ratio);
    if (ratio > 0.01) {
      g.lineStyle(2, fillColor, 1);
      g.beginPath();
      g.arc(cx, cy + 2, r - 2, startA, curA, false);
      g.strokePath();
    }

    // ── Circular minimap (bottom-left) ──
    const mx = 22;
    const my = LOGICAL_H - 22;
    const mr = 16;
    const mg = this.minimapGfx;
    mg.clear();
    mg.fillStyle(0x141e30, 0.9);
    mg.fillCircle(mx, my, mr + 1);
    mg.fillStyle(0x3a6a28, 0.9);
    mg.fillCircle(mx, my, mr - 1);
    mg.lineStyle(1, 0xc8d0e0, 1);
    mg.strokeCircle(mx, my, mr + 1);

    // Gate dots
    for (const demo of GATE_DEMOS) {
      const gx = mx - mr + (demo.x / MAP_W) * (mr * 2);
      const gy = my - mr + (demo.y / MAP_H) * (mr * 2);
      if (Math.hypot(gx - mx, gy - my) < mr - 2) {
        mg.fillStyle(demo.colour, 1);
        mg.fillRect(Math.round(gx), Math.round(gy), 2, 2);
      }
    }
    // Player dot
    const pxPos = mx - mr + (snap.state.pos.x / MAP_W) * (mr * 2);
    const pyPos = my - mr + (snap.state.pos.y / MAP_H) * (mr * 2);
    mg.fillStyle(0xffffff, 1);
    mg.fillRect(Math.round(pxPos) - 1, Math.round(pyPos) - 1, 3, 3);
  }

  private openOverlay(key: 'Pause' | 'Garage' | 'Journal'): void {
    if (this.scene.isActive(key)) return;
    this.inputSvc.release();
    this.persistSave();
    this.scene.pause();
    this.scene.launch(key, { save: this.save });
  }

  private persistSave = (): void => {
    if (!this.simManager) return;
    const snap = this.simManager.snapshot();
    this.save.pos = { ...snap.state.pos };
    this.save.vehicle = snap.vehicleId;
    writeSave(this.save);
  };

  shutdown(): void {
    this.persistSave();
    window.removeEventListener('pagehide', this.persistSave);
    this.inputSvc?.destroy();
    this.visibility?.destroy();
  }
}
