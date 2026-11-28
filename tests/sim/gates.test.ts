// Gate matrix test — FR-09 (data-driven)
// Every vehicle either passes or is blocked per the design table

import { describe, it, expect } from 'vitest';
import { VEHICLES, type VehicleId } from '../../src/content/vehicles';
import { GATES, canPass } from '../../src/content/gates';

// Design truth table from GDD §6
// [gateId, vehicleId, expected pass]
const TABLE: [string, VehicleId, boolean][] = [
  // Narrow bund — Cycle only (radius ≤5)
  ['gate_narrow_bund', 'cycle',     true],
  ['gate_narrow_bund', 'moped',    false],
  ['gate_narrow_bund', 'bike',     false],
  ['gate_narrow_bund', 'adventure',false],
  // Slope ghat (rating 2) — Moped, Bike, Adventure
  ['gate_slope_ghat', 'cycle',     false],
  ['gate_slope_ghat', 'moped',     true],
  ['gate_slope_ghat', 'bike',      true],
  ['gate_slope_ghat', 'adventure', true],
  // Weight bridge (class ≤2) — Cycle, Moped
  ['gate_weight_bridge', 'cycle',     true],
  ['gate_weight_bridge', 'moped',     true],
  ['gate_weight_bridge', 'bike',     false],
  ['gate_weight_bridge', 'adventure',false],
  // Ford — Adventure only
  ['gate_ford_stream', 'cycle',     false],
  ['gate_ford_stream', 'moped',    false],
  ['gate_ford_stream', 'bike',     false],
  ['gate_ford_stream', 'adventure', true],
  // Gap (need ≥130 px/s speed) — Bike and Adventure can reach it; Cycle/Moped cannot
  ['gate_gap_estate', 'cycle',     false],
  ['gate_gap_estate', 'moped',    false],
  ['gate_gap_estate', 'bike',      true],
  ['gate_gap_estate', 'adventure', true],
  // Extreme slope (rating 4) — Adventure only
  ['gate_slope_rock', 'cycle',     false],
  ['gate_slope_rock', 'moped',    false],
  ['gate_slope_rock', 'bike',     false],
  ['gate_slope_rock', 'adventure', true],
];

describe('Gate matrix', () => {
  for (const [gateId, vehicleId, shouldPass] of TABLE) {
    it(`${gateId} × ${vehicleId} → ${shouldPass ? 'pass' : 'block'}`, () => {
      const gate = GATES.find(g => g.id === gateId);
      expect(gate).toBeDefined();
      const vehicle = VEHICLES[vehicleId];
      // For gap gate, test with the vehicle at max speed
      const speed = vehicleId === 'bike' || vehicleId === 'adventure'
        ? VEHICLES[vehicleId].maxSpeed
        : 0;
      expect(canPass(vehicle, gate!, speed)).toBe(shouldPass);
    });
  }
});
