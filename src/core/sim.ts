// SimManager — wires the pure kinematic model into a Phaser-friendly object.
// Lives in src/core/ — ZERO Phaser or DOM imports.
// Tracks the accumulator, stuck-recovery timer, and exposes the last simulated state.

import { stepVehicle, makeSimLoop, SIM_DT, type SimState, type Vec2, type TerrainQuery, type MoveAndSlide } from './vehicle';
import type { VehicleId } from '../content/vehicles';
import { VEHICLES, type VehicleDef } from '../content/vehicles';

export const STUCK_TIMEOUT_S = 2;      // seconds with no progress before recovery prompt
export const STUCK_MIN_DIST  = 0.5;   // px per second threshold to count as "moving"

export interface SimSnapshot {
  state: SimState;
  vehicleId: VehicleId;
  vehicleDef: VehicleDef;
  stuckSeconds: number;
  showRecoverPrompt: boolean;
}

export class SimManager {
  private state: SimState;
  private vehicleId: VehicleId;
  private upgradeSpeedBonus: number;
  private terrain: TerrainQuery;
  private slide: MoveAndSlide;
  private accumulator = 0;
  /** position sampled every 0.5 s to detect no-progress */
  private lastProgressPos: Vec2;
  private stuckSeconds = 0;
  private progressTimer = 0;

  constructor(
    startState: SimState,
    vehicleId: VehicleId,
    terrain: TerrainQuery,
    slide: MoveAndSlide,
    upgradeSpeedBonus = 0,
  ) {
    this.state          = startState;
    this.vehicleId      = vehicleId;
    this.terrain        = terrain;
    this.slide          = slide;
    this.upgradeSpeedBonus = upgradeSpeedBonus;
    this.lastProgressPos = { ...startState.pos };
  }

  swapVehicle(id: VehicleId, bonus = 0): void {
    this.vehicleId = id;
    this.upgradeSpeedBonus = bonus;
    this.stuckSeconds = 0;
  }

  /** Call once per Phaser update with Phaser's deltaMs. */
  tick(
    deltaMs: number,
    input: import('../platform/input').ActionState,
  ): void {
    // Clamp to avoid spiral after tab switch (FR-30)
    this.accumulator += Math.min(deltaMs, 100) / 1000;

    while (this.accumulator >= SIM_DT) {
      this.state = stepVehicle(
        this.state,
        VEHICLES[this.vehicleId],
        input,
        this.terrain,
        this.slide,
        this.upgradeSpeedBonus,
      );
      this.accumulator -= SIM_DT;
    }

    // ── Stuck detection ───────────────────────────────────────────────────
    this.progressTimer += deltaMs / 1000;
    if (this.progressTimer >= 0.5) {
      const dist = Math.hypot(
        this.state.pos.x - this.lastProgressPos.x,
        this.state.pos.y - this.lastProgressPos.y,
      );
      if (input.dir && dist < STUCK_MIN_DIST * 0.5) {
        this.stuckSeconds += this.progressTimer;
      } else {
        this.stuckSeconds = 0;
      }
      this.lastProgressPos = { ...this.state.pos };
      this.progressTimer   = 0;
    }
  }

  /** Call on recovery (hold R) — teleport to nearest safe tile. */
  recover(nearestSafe: (pos: Vec2) => Vec2): void {
    this.state = {
      ...this.state,
      pos: nearestSafe(this.state.pos),
      vel: { x: 0, y: 0 },
      speed: 0,
    };
    this.stuckSeconds = 0;
  }

  snapshot(): SimSnapshot {
    return {
      state:              { ...this.state, pos: { ...this.state.pos }, vel: { ...this.state.vel } },
      vehicleId:          this.vehicleId,
      vehicleDef:         VEHICLES[this.vehicleId],
      stuckSeconds:       this.stuckSeconds,
      showRecoverPrompt:  this.stuckSeconds >= STUCK_TIMEOUT_S,
    };
  }

  /** Interpolated position for rendering between sim steps. */
  renderPos(alpha: number): Vec2 {
    // For now return current pos (prev pos not stored); good enough for M1
    void alpha;
    return { ...this.state.pos };
  }
}
