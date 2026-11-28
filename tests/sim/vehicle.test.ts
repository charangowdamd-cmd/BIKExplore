// Simulation tests — Vitest, zero Phaser imports
// Tests the vehicle kinematic model against GDD §5 design table

import { describe, it, expect } from 'vitest';
import { VEHICLES } from '../../src/content/vehicles';
import { TERRAINS } from '../../src/content/terrain';
import { stepVehicle, SIM_DT, type SimState } from '../../src/core/vehicle';
import type { TerrainQuery, MoveAndSlide } from '../../src/core/vehicle';

// Helpers
function flatPavedTerrain(): TerrainQuery {
  return () => ({ def: TERRAINS.paved, slopeRating: 0, slopeDir: 0 });
}
function noopSlide(): MoveAndSlide {
  return (pos, delta) => ({ x: pos.x + delta.x, y: pos.y + delta.y });
}
function holdDir(dx: number, dy: number) {
  const len = Math.hypot(dx, dy);
  return { up: false, down: false, left: false, right: false, brake: false, interact: false, swapVehicle: false, map: false, pause: false, quickRestart: false, recover: false, dir: { x: dx / len, y: dy / len } };
}
const noInput = { up: false, down: false, left: false, right: false, brake: false, interact: false, swapVehicle: false, map: false, pause: false, quickRestart: false, recover: false, dir: null };

function simulateSeconds(secs: number, state: SimState, vehicleId: keyof typeof VEHICLES, input: ReturnType<typeof holdDir>): SimState {
  const v = VEHICLES[vehicleId];
  const terrain = flatPavedTerrain();
  const slide = noopSlide();
  const steps = Math.round(secs / SIM_DT);
  let s = state;
  for (let i = 0; i < steps; i++) {
    s = stepVehicle(s, v, input, terrain, slide);
  }
  return s;
}

const startState = (): SimState => ({ pos: { x: 100, y: 100 }, vel: { x: 0, y: 0 }, heading: 0, speed: 0 });

// FR-03: speed ordering Bike > Adv > Moped > Cycle
describe('Vehicle top speed ordering', () => {
  const ids = ['cycle', 'moped', 'bike', 'adventure'] as const;
  const speeds: Record<string, number> = {};

  it('each vehicle reaches near top speed in 10 seconds', () => {
    for (const id of ids) {
      const v = VEHICLES[id];
      const final = simulateSeconds(10, startState(), id, holdDir(1, 0));
      speeds[id] = final.speed;
      // Should reach at least 90% of max speed on flat paved
      expect(final.speed).toBeGreaterThan(v.maxSpeed * 0.90);
    }
  });

  it('speed ordering: Bike > Adventure > Moped > Cycle', () => {
    // Re-run to get speeds in this test
    for (const id of ids) {
      const final = simulateSeconds(10, startState(), id, holdDir(1, 0));
      speeds[id] = final.speed;
    }
    expect(speeds['bike']).toBeGreaterThan(speeds['adventure']!);
    expect(speeds['adventure']).toBeGreaterThan(speeds['moped']!);
    expect(speeds['moped']).toBeGreaterThan(speeds['cycle']!);
  });
});

// FR-03: turn rate ordering Cycle > Moped > Bike > Adventure
describe('Vehicle turn rate ordering', () => {
  it('turn rate: Cycle > Moped > Bike > Adventure', () => {
    // Measure how much heading changes in 0.3 s at ~half speed (before hitting 90° target)
    function headingChange(id: keyof typeof VEHICLES): number {
      const v = VEHICLES[id];
      let state: SimState = { pos: { x: 100, y: 100 }, vel: { x: v.maxSpeed * 0.5, y: 0 }, heading: 0, speed: v.maxSpeed * 0.5 };
      const terrain = flatPavedTerrain();
      const slide = noopSlide();
      const steps = Math.round(0.3 / SIM_DT);
      const startHeading = state.heading;
      for (let i = 0; i < steps; i++) {
        state = stepVehicle(state, v, holdDir(0, 1), terrain, slide); // push 90° right
      }
      return Math.abs(state.heading - startHeading);
    }
    const cycle = headingChange('cycle');
    const moped = headingChange('moped');
    const bike  = headingChange('bike');
    const adv   = headingChange('adventure');
    expect(cycle).toBeGreaterThan(moped);
    expect(moped).toBeGreaterThan(bike);
    expect(bike).toBeGreaterThan(adv);
  });
});

// FR-04: terrain speed multipliers applied correctly
describe('Terrain speed multipliers', () => {
  it('Cycle on mud is slower than on paved', () => {
    const cycle = VEHICLES.cycle;
    function topSpeedOnSurface(terrainId: keyof typeof TERRAINS): number {
      const terrain: TerrainQuery = () => ({ def: TERRAINS[terrainId], slopeRating: 0, slopeDir: 0 });
      let state = startState();
      const steps = Math.round(10 / SIM_DT);
      for (let i = 0; i < steps; i++) {
        state = stepVehicle(state, cycle, holdDir(1, 0), terrain, noopSlide());
      }
      return state.speed;
    }
    expect(topSpeedOnSurface('paved')).toBeGreaterThan(topSpeedOnSurface('mud'));
  });
});

// FR-05: slope gate — vehicle below climb rating crawls
describe('Slope gates', () => {
  it('Cycle (climb=1) cannot exceed 25% speed cap on slope-2 tile', () => {
    const cycle = VEHICLES.cycle;
    const terrain: TerrainQuery = () => ({ def: TERRAINS.paved, slopeRating: 2, slopeDir: 0 });
    let state = startState();
    const steps = Math.round(10 / SIM_DT);
    for (let i = 0; i < steps; i++) {
      state = stepVehicle(state, cycle, holdDir(1, 0), terrain, noopSlide());
    }
    // Should be at most 25% of max speed on paved
    expect(state.speed).toBeLessThanOrEqual(cycle.maxSpeed * 0.26);
  });

  it('Moped (climb=2) can climb slope-2 tile at full speed', () => {
    const moped = VEHICLES.moped;
    const terrain: TerrainQuery = () => ({ def: TERRAINS.paved, slopeRating: 2, slopeDir: 0 });
    let state = startState();
    const steps = Math.round(10 / SIM_DT);
    for (let i = 0; i < steps; i++) {
      state = stepVehicle(state, moped, holdDir(1, 0), terrain, noopSlide());
    }
    expect(state.speed).toBeGreaterThan(moped.maxSpeed * 0.85);
  });
});
