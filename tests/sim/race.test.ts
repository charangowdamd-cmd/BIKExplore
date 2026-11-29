import { describe, it, expect } from 'vitest';
import { RaceManager } from '../../src/core/race';
import { RACE_MAP } from '../../src/content/races';

describe('RaceManager', () => {
  const def = RACE_MAP['race_school_bus']!;

  it('transitions ready -> countdown -> active -> finished and computes Gold medal', () => {
    const race = new RaceManager(def, { x: 10, y: 20 });
    expect(race.getState().status).toBe('ready');

    race.start();
    expect(race.getState().status).toBe('countdown');

    race.tick(3000);
    expect(race.getState().status).toBe('active');

    // Freeze timer when paused
    race.setPaused(true);
    race.tick(5000);
    expect(race.getState().elapsedMs).toBe(0);
    race.setPaused(false);

    // Ride through all checkpoints in 40s (under Gold par 44.1s)
    race.tick(40_000);
    let result = null;
    for (const cp of def.checkpoints) {
      result = race.checkCheckpoint(cp);
    }
    expect(result).not.toBeNull();
    expect(result!.medal).toBe(3); // Gold
    expect(result!.creditsEarned).toBe(20 + 45);
    expect(race.getState().status).toBe('finished');
  });

  it('abort restores pre-race position', () => {
    const race = new RaceManager(def, { x: 123, y: 456 });
    race.start();
    race.tick(3000);
    const restored = race.abort();
    expect(restored).toEqual({ x: 123, y: 456 });
    expect(race.getState().status).toBe('aborted');
  });

  it('repeat clear pays 25% of medal bonus only on a new best', () => {
    const raceSlow = new RaceManager(def, { x: 0, y: 0 }, { best: 45_000, medal: 2 });
    raceSlow.start();
    raceSlow.tick(3000);
    raceSlow.tick(46_000); // slower than 45s
    let res = null;
    for (const cp of def.checkpoints) res = raceSlow.checkCheckpoint(cp);
    expect(res!.isNewBest).toBe(false);
    expect(res!.creditsEarned).toBe(0);

    const raceFast = new RaceManager(def, { x: 0, y: 0 }, { best: 45_000, medal: 2 });
    raceFast.start();
    raceFast.tick(3000);
    raceFast.tick(40_000); // new best, Gold
    res = null;
    for (const cp of def.checkpoints) res = raceFast.checkCheckpoint(cp);
    expect(res!.isNewBest).toBe(true);
    expect(res!.creditsEarned).toBe(Math.round(45 * 0.25));
  });
});
