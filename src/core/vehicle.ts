// Vehicle kinematic model — pure TypeScript, zero Phaser imports (GDD §5, §13)
// Runs at fixed 60 Hz. Positions are floats; rendering rounds to whole pixels.

import type { VehicleDef, TerrainId } from '../content/vehicles';
import type { TerrainDef } from '../content/terrain';
import type { ActionState } from '../platform/input';

export const SIM_HZ = 60;
export const SIM_DT = 1 / SIM_HZ;

/** Slide-back speed when slope is too steep (px/s²) */
const SLOPE_SLIDE_ACCEL = 40;
/** Cap on slope crawl speed */
const SLOPE_CRAWL_RATIO = 0.25;

export interface Vec2 { x: number; y: number }

export interface SimState {
  pos: Vec2;
  vel: Vec2;
  heading: number;  // radians, 0 = right (+x), CCW
  speed: number;    // px/s, positive = forward
}

/** Terrain lookup callback — provided by the World layer */
export type TerrainQuery = (pos: Vec2) => { def: TerrainDef; slopeRating: number; slopeDir: number } | null;

/** Collision + slide callback — returns updated position after sliding */
export type MoveAndSlide = (pos: Vec2, delta: Vec2, radius: number) => Vec2;

/** Rotate `from` toward `to` by at most `maxDelta` radians */
function rotateToward(from: number, to: number, maxDelta: number): number {
  let diff = ((to - from + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  if (Math.abs(diff) <= maxDelta) return to;
  return from + Math.sign(diff) * maxDelta;
}

function dot(ax: number, ay: number, bx: number, by: number): number {
  return ax * bx + ay * by;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function stepVehicle(
  state: SimState,
  vehicle: VehicleDef,
  input: ActionState,
  terrain: TerrainQuery,
  moveAndSlide: MoveAndSlide,
  upgradeSpeedBonus = 0,   // from tire upgrades
): SimState {
  const dt = SIM_DT;
  let { pos, vel, heading, speed } = state;

  // ── Terrain under wheel ──────────────────────────────────────────────────
  const t = terrain(pos);
  const terrainId = (t?.def.id ?? 'paved') as TerrainId;
  const terrainGrip  = t?.def.grip  ?? 1;
  const slopeRating  = t?.slopeRating ?? 0;
  const slopeDir     = t?.slopeDir    ?? 0;

  // ── Speed cap (terrain × vehicle × upgrade) ───────────────────────────────
  const terrainMul = vehicle.terrainSpeed[terrainId] ?? 1;
  let cap = vehicle.maxSpeed * (terrainMul + upgradeSpeedBonus);

  const tooSteep = slopeRating > 0 && slopeRating > vehicle.climb;
  if (tooSteep) cap *= SLOPE_CRAWL_RATIO;

  // ── Steering ──────────────────────────────────────────────────────────────
  if (input.dir) {
    const targetAngle = Math.atan2(input.dir.y, input.dir.x);
    // Turn rate decreases at high speed; brake gives tighter turns
    const speedFactor  = 1 - 0.45 * Math.min(speed / vehicle.maxSpeed, 1);
    const brakeFactor  = input.brake ? 1.4 : 1;
    const turnRateRad  = (vehicle.turn * Math.PI / 180) * speedFactor * brakeFactor * dt;
    heading = rotateToward(heading, targetAngle, turnRateRad);

    // Accelerate in the direction we're facing
    const fwdX = Math.cos(heading), fwdY = Math.sin(heading);
    const align = Math.max(0.25, dot(fwdX, fwdY, input.dir.x, input.dir.y));
    speed += vehicle.accel * align * dt;
  } else {
    // Engine coast drag
    speed -= vehicle.coast * dt;
  }

  // ── Braking ───────────────────────────────────────────────────────────────
  if (input.brake) speed -= vehicle.brake * dt;

  // ── Slope slide-back ──────────────────────────────────────────────────────
  if (tooSteep && speed < 0) {
    // Slide back down the slope direction
    const slideDir = { x: Math.cos(slopeDir + Math.PI), y: Math.sin(slopeDir + Math.PI) };
    vel = {
      x: vel.x + slideDir.x * SLOPE_SLIDE_ACCEL * dt,
      y: vel.y + slideDir.y * SLOPE_SLIDE_ACCEL * dt,
    };
  }

  // ── Clamp speed ───────────────────────────────────────────────────────────
  speed = Math.max(-vehicle.reverse, Math.min(speed, cap));

  // ── Velocity drift toward heading (grip model) ────────────────────────────
  const fwdX = Math.cos(heading), fwdY = Math.sin(heading);
  const targetVelX = fwdX * speed;
  const targetVelY = fwdY * speed;
  const effectiveGrip = vehicle.grip * terrainGrip;
  const lerpT = 1 - Math.exp(-12 * effectiveGrip * dt);
  vel = {
    x: lerp(vel.x, targetVelX, lerpT),
    y: lerp(vel.y, targetVelY, lerpT),
  };

  // ── Move and slide (collision handled by World layer) ─────────────────────
  const delta = { x: vel.x * dt, y: vel.y * dt };
  pos = moveAndSlide(pos, delta, vehicle.radius);

  return { pos, vel, heading, speed };
}

/** Build a fixed-step accumulator for the game loop */
export function makeSimLoop(
  step: (dt: number) => void,
  render: (alpha: number) => void,
) {
  let acc = 0;
  return function tick(deltaMs: number): void {
    // Clamp to avoid spiral after a tab switch (FR-30)
    acc += Math.min(deltaMs, 100) / 1000;
    while (acc >= SIM_DT) {
      step(SIM_DT);
      acc -= SIM_DT;
    }
    render(acc / SIM_DT);
  };
}
