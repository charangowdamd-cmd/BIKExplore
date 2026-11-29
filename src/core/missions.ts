// Mission state machine — pure TypeScript, zero Phaser/DOM imports (GDD §8, §13; FR-15, FR-18, FR-19)
// Missions move: locked -> available -> active -> done.
// Rewards & Rite vehicle unlocks are granted ONLY on transition into 'done', guarded by completed set.

import { MISSIONS, MISSION_MAP, type MissionState } from '../content/missions';
import type { VehicleId } from '../content/vehicles';
import { eventBus, GameEvent } from './EventBus';

const RITE_VEHICLE: Record<number, VehicleId> = {
  2: 'moped',
  3: 'bike',
  4: 'adventure',
};

export interface MissionProgressSnapshot {
  states: Record<string, MissionState>;
  objectives: Record<string, number>;
  credits: number;
  ownedVehicles: VehicleId[];
}

export class MissionManager {
  private states: Record<string, MissionState> = {};
  private objectives: Record<string, number> = {};
  private credits: number;
  private owned: Set<VehicleId>;

  constructor(initial?: Partial<MissionProgressSnapshot>) {
    this.credits = initial?.credits ?? 0;
    this.owned = new Set<VehicleId>(initial?.ownedVehicles ?? ['cycle']);

    for (const m of MISSIONS) {
      this.states[m.id] = initial?.states?.[m.id] ?? 'locked';
      this.objectives[m.id] = initial?.objectives?.[m.id] ?? 0;
    }
    this.recomputeAvailability();
  }

  /** Re-evaluate locked -> available for any mission whose prerequisites are all 'done'. */
  recomputeAvailability(): void {
    for (const m of MISSIONS) {
      if (this.states[m.id] !== 'locked') continue;
      const ready = m.prerequisites.every(req => this.states[req] === 'done');
      if (ready) this.states[m.id] = 'available';
    }
  }

  getState(id: string): MissionState {
    return this.states[id] ?? 'locked';
  }

  getObjectiveCount(id: string): number {
    return this.objectives[id] ?? 0;
  }

  startMission(id: string): boolean {
    if (this.states[id] !== 'available') return false;
    this.states[id] = 'active';
    this.objectives[id] = 0;
    eventBus.emit(GameEvent.MissionStarted, { missionId: id });
    return true;
  }

  /** Advance objective count for an active mission; completes automatically when target count reached. */
  advanceObjective(id: string, delta = 1): boolean {
    if (this.states[id] !== 'active') return false;
    const def = MISSION_MAP[id];
    if (!def) return false;

    const firstObj = def.objectives[0];
    const targetCount = firstObj?.count ?? firstObj?.targets.length ?? 1;
    const next = Math.min(targetCount, (this.objectives[id] ?? 0) + delta);
    this.objectives[id] = next;

    if (next >= targetCount) {
      return this.completeMission(id);
    }
    return true;
  }

  /** Transition active -> done, granting credits and Rite unlock at most once. */
  completeMission(id: string): boolean {
    if (this.states[id] !== 'active') return false;
    const def = MISSION_MAP[id];
    if (!def) return false;

    this.states[id] = 'done';

    if (def.reward.credits > 0) {
      this.credits += def.reward.credits;
      eventBus.emit(GameEvent.CreditsChanged, { credits: this.credits, delta: def.reward.credits });
    }

    if (def.reward.unlocksRite !== undefined) {
      const unlocked = RITE_VEHICLE[def.reward.unlocksRite];
      if (unlocked && !this.owned.has(unlocked)) {
        this.owned.add(unlocked);
        eventBus.emit(GameEvent.VehicleUnlocked, { vehicleId: unlocked, rite: def.reward.unlocksRite });
      }
    }

    this.recomputeAvailability();
    eventBus.emit(GameEvent.MissionCompleted, { missionId: id });
    return true;
  }

  snapshot(): MissionProgressSnapshot {
    return {
      states: { ...this.states },
      objectives: { ...this.objectives },
      credits: this.credits,
      ownedVehicles: [...this.owned],
    };
  }
}
