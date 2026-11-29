// Race lifecycle FSM — pure TypeScript, zero Phaser/DOM imports (GDD §8, §9, §13; FR-23..26)
// States: ready -> countdown -> active -> finished | aborted

import type { RaceDef, Vec2 } from '../content/races';
import { eventBus, GameEvent } from './EventBus';

export type RaceStatus = 'ready' | 'countdown' | 'active' | 'finished' | 'aborted';
export type MedalTier = 0 | 1 | 2 | 3; // 0=none, 1=bronze, 2=silver, 3=gold

const MEDAL_BONUS: Record<MedalTier, number> = {
  0: 0,
  1: 10,
  2: 25,
  3: 45,
};

export interface RaceRecord {
  best: number;
  medal: MedalTier;
}

export interface RaceFinishResult {
  raceId: string;
  timeMs: number;
  medal: MedalTier;
  isNewBest: boolean;
  creditsEarned: number;
}

export class RaceManager {
  readonly def: RaceDef;
  private status: RaceStatus = 'ready';
  private countdownMs = 3000;
  private elapsedMs = 0;
  private checkpointIdx = 0;
  private paused = false;
  private preRacePos: Vec2;
  private existingRecord: RaceRecord | null;

  constructor(def: RaceDef, preRacePos: Vec2, existingRecord: RaceRecord | null = null) {
    this.def = def;
    this.preRacePos = { ...preRacePos };
    this.existingRecord = existingRecord ? { ...existingRecord } : null;
  }

  start(): void {
    if (this.status !== 'ready') return;
    this.status = 'countdown';
    this.countdownMs = 3000;
    this.elapsedMs = 0;
    this.checkpointIdx = 0;
    this.paused = false;
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
  }

  /** Advance race timer by deltaMs (freezes when paused). */
  tick(deltaMs: number): void {
    if (this.paused) return;
    if (this.status === 'countdown') {
      this.countdownMs -= deltaMs;
      if (this.countdownMs <= 0) {
        this.countdownMs = 0;
        this.status = 'active';
      }
      return;
    }
    if (this.status === 'active') {
      this.elapsedMs += deltaMs;
    }
  }

  /** Check player proximity to current checkpoint; returns true if reached. */
  checkCheckpoint(pos: Vec2, radiusPx = 24): RaceFinishResult | null {
    if (this.status !== 'active') return null;
    const target = this.def.checkpoints[this.checkpointIdx];
    if (!target) return null;

    const dist = Math.hypot(pos.x - target.x, pos.y - target.y);
    if (dist > radiusPx) return null;

    eventBus.emit(GameEvent.CheckpointReached, {
      raceId: this.def.id,
      index: this.checkpointIdx,
      elapsedMs: this.elapsedMs,
    });

    this.checkpointIdx++;
    if (this.checkpointIdx >= this.def.checkpoints.length) {
      return this.finish();
    }
    return null;
  }

  private finish(): RaceFinishResult {
    this.status = 'finished';
    const timeMs = Math.round(this.elapsedMs);
    const medal = this.computeMedal(timeMs);

    const prevBest = this.existingRecord?.best ?? Infinity;
    const isNewBest = timeMs < prevBest;
    const isFirstClear = this.existingRecord === null;

    let creditsEarned = 0;
    if (isFirstClear) {
      creditsEarned = this.def.baseReward + MEDAL_BONUS[medal];
    } else if (isNewBest && medal > 0) {
      // Repeat clears pay 25% of the medal bonus only on a new best (GDD §9)
      creditsEarned = Math.round(MEDAL_BONUS[medal] * 0.25);
    }

    if (this.def.mode === 'delivery' && this.def.onTimeBonus && timeMs <= this.def.par.silver) {
      creditsEarned += isFirstClear ? this.def.onTimeBonus : 0;
    }

    const result: RaceFinishResult = {
      raceId: this.def.id,
      timeMs,
      medal,
      isNewBest,
      creditsEarned,
    };
    eventBus.emit(GameEvent.RaceFinished, result);
    return result;
  }

  computeMedal(timeMs: number): MedalTier {
    if (timeMs <= this.def.par.gold) return 3;
    if (timeMs <= this.def.par.silver) return 2;
    if (timeMs <= this.def.par.bronze) return 1;
    return 0;
  }

  /** Quit race — restores pre-race position, leaves unrelated progress untouched. */
  abort(): Vec2 {
    this.status = 'aborted';
    return { ...this.preRacePos };
  }

  /** Instant retry from ready/active/finished. */
  retry(): void {
    this.status = 'ready';
    this.start();
  }

  getState() {
    return {
      status: this.status,
      countdownSec: Math.ceil(this.countdownMs / 1000),
      elapsedMs: this.elapsedMs,
      checkpointIdx: this.checkpointIdx,
      totalCheckpoints: this.def.checkpoints.length,
      paused: this.paused,
    };
  }
}
