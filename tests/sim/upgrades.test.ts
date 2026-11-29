import { describe, it, expect } from 'vitest';
import { VEHICLES } from '../../src/content/vehicles';
import {
  defaultUpgrade, partCost, buyUpgrade, respecVehicle, effectiveStats, totalInvested,
} from '../../src/core/upgrades';

describe('Upgrades & Respec', () => {
  it('scales part costs by vehicle multiplier (cycle 0.5, moped 1.0, bike 1.5, adv 2.0)', () => {
    expect(partCost('cycle', 0)).toBe(30);
    expect(partCost('moped', 0)).toBe(60);
    expect(partCost('bike', 0)).toBe(90);
    expect(partCost('adventure', 0)).toBe(120);
    expect(partCost('moped', 3)).toBeNull();
  });

  it('buys upgrades and respec returns 100% of spent credits', () => {
    let upg = defaultUpgrade();
    let credits = 500;

    const r1 = buyUpgrade('moped', upg, 'tires', credits);
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;
    upg = r1.upgrade;
    credits = r1.credits;
    expect(credits).toBe(440);

    const r2 = buyUpgrade('moped', upg, 'brakes', credits);
    expect(r2.ok).toBe(true);
    if (!r2.ok) return;
    upg = r2.upgrade;
    credits = r2.credits;
    expect(credits).toBe(380);
    expect(totalInvested('moped', upg)).toBe(120);

    const res = respecVehicle('moped', upg, credits);
    expect(res.refunded).toBe(120);
    expect(res.credits).toBe(500);
    expect(res.upgrade).toEqual(defaultUpgrade());
  });

  it('effectiveStats increases brake and stability without mutating base VEHICLES', () => {
    const base = VEHICLES.moped;
    const upg = { ...defaultUpgrade(), brakes: 2, suspension: 2, tires: 3 };
    const eff = effectiveStats(base, upg);
    expect(eff.def.brake).toBeGreaterThan(base.brake);
    expect(eff.def.stability).toBeCloseTo(base.stability + 0.2);
    expect(eff.looseTerrainBonus).toBe(0.10);
    expect(VEHICLES.moped.brake).toBe(200);
  });
});
