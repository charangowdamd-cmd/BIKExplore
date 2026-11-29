import { describe, it, expect } from 'vitest';
import { ExplorationManager, STAMP_REWARD, PAGE_COMPLETE_REWARD, SHORTCUT_REWARD } from '../../src/core/exploration';
import { STAMPS, SHORTCUTS } from '../../src/content/regions';

describe('ExplorationManager', () => {
  it('reveals 8x8-tile chunks once and serializes cleanly', () => {
    const exp = new ExplorationManager();
    expect(exp.revealAt('hosahalli', 10, 10)).toBe(true);
    expect(exp.revealAt('hosahalli', 50, 50)).toBe(false); // same 128x128 px chunk
    expect(exp.revealAt('hosahalli', 140, 10)).toBe(true); // next chunk
    expect(exp.isChunkRevealed('hosahalli', 0, 0)).toBe(true);
    expect(exp.isChunkRevealed('hosahalli', 1, 0)).toBe(true);

    const saved = exp.serialize();
    const restored = new ExplorationManager(saved);
    expect(restored.isChunkRevealed('hosahalli', 1, 0)).toBe(true);
  });

  it('grants stamp reward once and page bonus on 10th stamp of a region', () => {
    const exp = new ExplorationManager();
    const hStamps = STAMPS.filter(s => s.regionId === 'hosahalli');
    expect(hStamps.length).toBe(10);

    let total = 0;
    for (let i = 0; i < 9; i++) {
      total += exp.collectStamp(hStamps[i]!.id);
    }
    expect(total).toBe(9 * STAMP_REWARD);

    // 10th stamp triggers +100 page bonus
    const last = exp.collectStamp(hStamps[9]!.id);
    expect(last).toBe(STAMP_REWARD + PAGE_COMPLETE_REWARD);

    // Duplicate collect pays 0
    expect(exp.collectStamp(hStamps[9]!.id)).toBe(0);
  });

  it('grants shortcut reward once across all 6 shortcuts', () => {
    const exp = new ExplorationManager();
    expect(SHORTCUTS.length).toBe(6);
    let total = 0;
    for (const sc of SHORTCUTS) {
      total += exp.discoverShortcut(sc.id);
      total += exp.discoverShortcut(sc.id); // duplicate
    }
    expect(total).toBe(6 * SHORTCUT_REWARD);
  });
});
