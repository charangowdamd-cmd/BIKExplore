// Garage & Upgrade system — pure TypeScript, zero Phaser/DOM imports (GDD §6, §9; FR-16)
// Four parts (tires, gearing, suspension, brakes) x 3 levels.
// Costs: [60, 120, 240] x vehicle multiplier. Respec returns 100% of spent credits.

import type { VehicleDef, VehicleId } from '../content/vehicles';
import type { SaveUpgrade } from '../platform/storage';

export type UpgradePart = 'tires' | 'gearing' | 'suspension' | 'brakes';
export type GearingMode = 'neutral' | 'torque' | 'topend';

export const UPGRADE_BASE_COSTS = [60, 120, 240] as const;

export const VEHICLE_COST_MULT: Record<VehicleId, number> = {
  cycle: 0.5,
  moped: 1.0,
  bike: 1.5,
  adventure: 2.0,
};

export function defaultUpgrade(): SaveUpgrade {
  return { tires: 0, gearing: 'neutral', gearingLevel: 0, suspension: 0, brakes: 0 };
}

export function partCost(vehicleId: VehicleId, currentLevel: number): number | null {
  if (currentLevel < 0 || currentLevel >= 3) return null;
  const base = UPGRADE_BASE_COSTS[currentLevel]!;
  return Math.round(base * VEHICLE_COST_MULT[vehicleId]);
}

/** Total credits invested in a vehicle's upgrades (used for 100% respec refund). */
export function totalInvested(vehicleId: VehicleId, upg: SaveUpgrade): number {
  const mult = VEHICLE_COST_MULT[vehicleId];
  const sumLevels = (lvl: number): number => {
    let total = 0;
    for (let i = 0; i < lvl; i++) total += Math.round(UPGRADE_BASE_COSTS[i]! * mult);
    return total;
  };
  return (
    sumLevels(upg.tires) +
    sumLevels(upg.gearingLevel) +
    sumLevels(upg.suspension) +
    sumLevels(upg.brakes)
  );
}

const TIRE_BONUS = [0, 0.03, 0.06, 0.10] as const;
const SUSPENSION_BONUS = [0, 0.1, 0.2, 0.3] as const;
const BRAKE_BONUS = [0, 0.10, 0.20, 0.30] as const;

export interface EffectiveVehicle {
  def: VehicleDef;
  looseTerrainBonus: number;
}

/** Compute effective vehicle stats with upgrades applied (pure, used by sim and Garage before/after UI). */
export function effectiveStats(base: VehicleDef, upg?: SaveUpgrade): EffectiveVehicle {
  if (!upg) return { def: base, looseTerrainBonus: 0 };

  let maxSpeed = base.maxSpeed;
  let accel = base.accel;
  if (upg.gearingLevel > 0 && upg.gearing !== 'neutral') {
    const scale = upg.gearingLevel / 3;
    if (upg.gearing === 'torque') {
      accel = Math.round(base.accel * (1 + 0.10 * upg.gearingLevel));
      maxSpeed = Math.round(base.maxSpeed * (1 - 0.05 * scale));
    } else {
      maxSpeed = Math.round(base.maxSpeed * (1 + 0.06 * upg.gearingLevel));
      accel = Math.round(base.accel * (1 - 0.08 * scale));
    }
  }

  const brake = Math.round(base.brake * (1 + BRAKE_BONUS[upg.brakes]!));
  const stability = Math.min(1, base.stability + SUSPENSION_BONUS[upg.suspension]!);
  const looseTerrainBonus = TIRE_BONUS[upg.tires]!;

  return {
    def: { ...base, maxSpeed, accel, brake, stability },
    looseTerrainBonus,
  };
}

export function buyUpgrade(
  vehicleId: VehicleId,
  upg: SaveUpgrade,
  part: UpgradePart,
  credits: number,
): { ok: true; upgrade: SaveUpgrade; credits: number } | { ok: false; reason: string } {
  const current = part === 'gearing' ? upg.gearingLevel : upg[part];
  const cost = partCost(vehicleId, current);
  if (cost === null) return { ok: false, reason: 'Already at max level' };
  if (credits < cost) return { ok: false, reason: 'Not enough credits' };

  const next: SaveUpgrade = { ...upg };
  if (part === 'gearing') {
    next.gearingLevel = current + 1;
    if (next.gearing === 'neutral') next.gearing = 'torque';
  } else {
    next[part] = current + 1;
  }
  return { ok: true, upgrade: next, credits: credits - cost };
}

export function respecVehicle(
  vehicleId: VehicleId,
  upg: SaveUpgrade,
  credits: number,
): { upgrade: SaveUpgrade; credits: number; refunded: number } {
  const refunded = totalInvested(vehicleId, upg);
  return {
    upgrade: defaultUpgrade(),
    credits: credits + refunded,
    refunded,
  };
}
