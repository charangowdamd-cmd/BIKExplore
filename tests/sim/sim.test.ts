// SimManager tests — stuck detection and recovery
import { describe, it, expect, vi } from 'vitest';
import { SimManager, STUCK_TIMEOUT_S } from '../../src/core/sim';
import { TERRAINS } from '../../src/content/terrain';
import type { TerrainQuery, MoveAndSlide, Vec2 } from '../../src/core/vehicle';

function flatTerrain(): TerrainQuery {
  return () => ({ def: TERRAINS.paved, slopeRating: 0, slopeDir: 0 });
}
function passThrough(): MoveAndSlide {
  return (pos, delta) => ({ x: pos.x + delta.x, y: pos.y + delta.y });
}
function noInput() {
  return { up: false, down: false, left: false, right: false,
    brake: false, interact: false, swapVehicle: false, map: false,
    pause: false, quickRestart: false, recover: false, dir: null };
}
function holdRight() {
  return { ...noInput(), right: true, dir: { x: 1, y: 0 } };
}

describe('SimManager', () => {
  it('snapshot returns correct vehicleId after swap', () => {
    const start = { pos: { x: 100, y: 100 }, vel: { x: 0, y: 0 }, heading: 0, speed: 0 };
    const mgr = new SimManager(start, 'cycle', flatTerrain(), passThrough());
    expect(mgr.snapshot().vehicleId).toBe('cycle');
    mgr.swapVehicle('bike');
    expect(mgr.snapshot().vehicleId).toBe('bike');
  });

  it('vehicle moves when input is applied', () => {
    const start = { pos: { x: 100, y: 100 }, vel: { x: 0, y: 0 }, heading: 0, speed: 0 };
    const mgr = new SimManager(start, 'cycle', flatTerrain(), passThrough());
    // Tick 60 frames (1 simulated second) at 16ms each
    for (let i = 0; i < 60; i++) mgr.tick(16.67, holdRight());
    const snap = mgr.snapshot();
    expect(snap.state.pos.x).toBeGreaterThan(110); // should have moved right
    expect(snap.state.speed).toBeGreaterThan(0);
  });

  it('showRecoverPrompt is false when moving', () => {
    const start = { pos: { x: 100, y: 100 }, vel: { x: 0, y: 0 }, heading: 0, speed: 0 };
    const mgr = new SimManager(start, 'cycle', flatTerrain(), passThrough());
    for (let i = 0; i < 60; i++) mgr.tick(16.67, holdRight());
    expect(mgr.snapshot().showRecoverPrompt).toBe(false);
  });

  it('showRecoverPrompt is true after stuck for STUCK_TIMEOUT_S seconds', () => {
    // Block all movement — slide returns same position
    const wallSlide: MoveAndSlide = (pos) => ({ ...pos });
    const start = { pos: { x: 100, y: 100 }, vel: { x: 0, y: 0 }, heading: 0, speed: 0 };
    const mgr = new SimManager(start, 'cycle', flatTerrain(), wallSlide);
    // Simulate input but vehicle cannot move (wall)
    const framesNeeded = Math.ceil(STUCK_TIMEOUT_S / 0.5) * 30 + 10; // enough 0.5s intervals
    for (let i = 0; i < framesNeeded; i++) mgr.tick(16.67, holdRight());
    expect(mgr.snapshot().showRecoverPrompt).toBe(true);
  });

  it('recover clears stuck state', () => {
    const wallSlide: MoveAndSlide = (pos) => ({ ...pos });
    const start = { pos: { x: 100, y: 100 }, vel: { x: 0, y: 0 }, heading: 0, speed: 0 };
    const mgr = new SimManager(start, 'cycle', flatTerrain(), wallSlide);
    const framesNeeded = Math.ceil(STUCK_TIMEOUT_S / 0.5) * 30 + 10;
    for (let i = 0; i < framesNeeded; i++) mgr.tick(16.67, holdRight());
    expect(mgr.snapshot().showRecoverPrompt).toBe(true);
    mgr.recover(pos => ({ x: pos.x + 20, y: pos.y }));
    expect(mgr.snapshot().showRecoverPrompt).toBe(false);
    expect(mgr.snapshot().state.speed).toBe(0);
  });
});
