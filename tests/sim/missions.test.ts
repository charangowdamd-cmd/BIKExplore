import { describe, it, expect } from 'vitest';
import { MissionManager } from '../../src/core/missions';

describe('MissionManager', () => {
  it('starts with M01 available and M02..M10 locked', () => {
    const mgr = new MissionManager();
    expect(mgr.getState('M01')).toBe('available');
    expect(mgr.getState('M02')).toBe('locked');
    expect(mgr.getState('M04')).toBe('locked');
  });

  it('prevents starting locked missions and prevents double-paying completed missions', () => {
    const mgr = new MissionManager();
    expect(mgr.startMission('M02')).toBe(false);
    expect(mgr.startMission('M01')).toBe(true);
    expect(mgr.getState('M01')).toBe('active');

    expect(mgr.completeMission('M01')).toBe(true);
    expect(mgr.getState('M01')).toBe('done');
    expect(mgr.snapshot().credits).toBe(20);
    expect(mgr.getState('M02')).toBe('available');

    // Re-triggering M01 grants nothing
    expect(mgr.startMission('M01')).toBe(false);
    expect(mgr.completeMission('M01')).toBe(false);
    expect(mgr.snapshot().credits).toBe(20);
  });

  it('unlocks Moped on M04 completion (Rite 2)', () => {
    const mgr = new MissionManager();
    for (const id of ['M01', 'M02', 'M03']) {
      mgr.startMission(id);
      mgr.completeMission(id);
    }
    expect(mgr.snapshot().ownedVehicles).toEqual(['cycle']);

    mgr.startMission('M04');
    mgr.advanceObjective('M04', 1);
    mgr.advanceObjective('M04', 1);
    expect(mgr.getState('M04')).toBe('active');
    mgr.advanceObjective('M04', 1); // 3/3 completes M04
    expect(mgr.getState('M04')).toBe('done');
    expect(mgr.snapshot().ownedVehicles).toContain('moped');
  });

  it('completes full M01..M10 chain from fresh save and unlocks all 4 vehicles', () => {
    const mgr = new MissionManager();
    for (let i = 1; i <= 10; i++) {
      const id = `M${String(i).padStart(2, '0')}`;
      expect(mgr.startMission(id)).toBe(true);
      expect(mgr.completeMission(id)).toBe(true);
    }
    const snap = mgr.snapshot();
    expect(snap.ownedVehicles).toEqual(['cycle', 'moped', 'bike', 'adventure']);
    expect(snap.credits).toBe(680); // sum of M01..M10 mission rewards (GDD §9)
  });
});
