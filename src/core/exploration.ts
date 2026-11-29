// Exploration & Fog-of-war Manager — pure TypeScript, zero Phaser/DOM imports (FR-11, FR-12; GDD §8, §9)
// Reveals 8x8-tile chunks as the player rides, tracks 20 stamps + 6 shortcuts with once-only rewards.

import { STAMPS, SHORTCUTS } from '../content/regions';
import { eventBus, GameEvent } from './EventBus';

export const CHUNK_TILES = 8;
export const TILE_PX = 16;
export const CHUNK_PX = CHUNK_TILES * TILE_PX; // 128 px

export const STAMP_REWARD = 10;
export const PAGE_COMPLETE_REWARD = 100;
export const SHORTCUT_REWARD = 25;

export class ExplorationManager {
  private revealed = new Map<string, Set<string>>();
  private stamps: Set<string>;
  private shortcuts: Set<string>;

  constructor(initial?: {
    stamps?: string[];
    shortcuts?: string[];
    mapChunks?: Record<string, string>;
  }) {
    this.stamps = new Set(initial?.stamps ?? []);
    this.shortcuts = new Set(initial?.shortcuts ?? []);

    if (initial?.mapChunks) {
      for (const [regionId, list] of Object.entries(initial.mapChunks)) {
        const set = new Set(list ? list.split(',').filter(Boolean) : []);
        this.revealed.set(regionId, set);
      }
    }
  }

  /** Reveal the 8x8-tile chunk under (x, y) in regionId. Returns true if newly revealed. */
  revealAt(regionId: string, x: number, y: number): boolean {
    const cx = Math.floor(x / CHUNK_PX);
    const cy = Math.floor(y / CHUNK_PX);
    const key = `${cx}:${cy}`;
    let set = this.revealed.get(regionId);
    if (!set) {
      set = new Set();
      this.revealed.set(regionId, set);
    }
    if (set.has(key)) return false;
    set.add(key);
    return true;
  }

  isChunkRevealed(regionId: string, cx: number, cy: number): boolean {
    return this.revealed.get(regionId)?.has(`${cx}:${cy}`) ?? false;
  }

  /** Collect a stamp once; returns credits earned (10 + 100 if region page of 10 is completed). */
  collectStamp(stampId: string): number {
    if (this.stamps.has(stampId)) return 0;
    const def = STAMPS.find(s => s.id === stampId);
    if (!def) return 0;

    this.stamps.add(stampId);
    let credits = STAMP_REWARD;

    const regionStamps = STAMPS.filter(s => s.regionId === def.regionId);
    const allFound = regionStamps.every(s => this.stamps.has(s.id));
    if (allFound) credits += PAGE_COMPLETE_REWARD;

    eventBus.emit(GameEvent.StampFound, { stampId, regionId: def.regionId, credits });
    return credits;
  }

  /** Discover a secret shortcut once; returns credits earned (25). */
  discoverShortcut(shortcutId: string): number {
    if (this.shortcuts.has(shortcutId)) return 0;
    const def = SHORTCUTS.find(s => s.id === shortcutId);
    if (!def) return 0;

    this.shortcuts.add(shortcutId);
    return SHORTCUT_REWARD;
  }

  getStampCount(regionId?: string): number {
    if (!regionId) return this.stamps.size;
    return STAMPS.filter(s => s.regionId === regionId && this.stamps.has(s.id)).length;
  }

  serialize(): { stamps: string[]; shortcuts: string[]; mapChunks: Record<string, string> } {
    const mapChunks: Record<string, string> = {};
    for (const [regionId, set] of this.revealed.entries()) {
      mapChunks[regionId] = [...set].join(',');
    }
    return {
      stamps: [...this.stamps],
      shortcuts: [...this.shortcuts],
      mapChunks,
    };
  }
}
