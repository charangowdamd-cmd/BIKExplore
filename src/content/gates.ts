// Gate definitions — LOCKED gate taxonomy (GDD §6)
// Six gate types, each expressed through a vehicle stat

export type GateKind = 'slope' | 'surface' | 'narrow' | 'weight' | 'ford' | 'gap';

export interface GateDef {
  id: string;
  kind: GateKind;
  /** Minimum value required (slope rating, weight class, speed px/s) */
  min?: number;
  /** Maximum value allowed (radius px for narrow gate) */
  max?: number;
  /** Shown on sign/tooltip when blocked — plain words, no jargon */
  hint: string;
}

// Canonical gate definitions for the MVP route graph (GDD §7)
export const GATES: GateDef[] = [
  // Surface gate — soft gate (slows wrong vehicle but never hard-blocks)
  { id: 'gate_surface_mud',       kind: 'surface',       hint: 'Soft ground ahead — only some vehicles handle this well.' },
  // R2 — Paddy bund shortcut
  { id: 'gate_narrow_bund',      kind: 'narrow',  max: 5,   hint: 'Too wide for this path — only the Cycle fits here.' },
  // R3 — Ghat road
  { id: 'gate_slope_ghat',       kind: 'slope',   min: 2,   hint: 'Too steep — you need a Moped or better.' },
  // R5 — Rope bridge
  { id: 'gate_weight_bridge',    kind: 'weight',  max: 2,   hint: 'Bridge unsafe for heavy vehicles — Cycle or Moped only.' },
  // R6 — Stream ford
  { id: 'gate_ford_stream',      kind: 'ford',          hint: 'Too deep to ride through — the Adventure Bike can wade.' },
  // R7 — Broken bridge gap
  { id: 'gate_gap_estate',       kind: 'gap',     min: 130, hint: 'Gap is too wide — you need enough speed to clear it.' },
  // R8 — Rock climb clock tower
  { id: 'gate_slope_rock',       kind: 'slope',   min: 4,   hint: 'Extreme climb — only the Adventure Bike can manage this.' },
];

// Check if a vehicle can pass a gate
import type { VehicleDef } from './vehicles';

export function canPass(vehicle: VehicleDef, gate: GateDef, currentSpeed = 0): boolean {
  switch (gate.kind) {
    case 'slope':   return vehicle.climb >= (gate.min ?? 1);
    case 'narrow':  return vehicle.radius <= (gate.max ?? 999);
    case 'weight':  return vehicle.weight <= (gate.max ?? 999);
    case 'ford':    return vehicle.wade;
    case 'gap':     return currentSpeed >= (gate.min ?? 0);
    case 'surface': return true; // surface gates are soft — only slow vehicles, never block
    default:        return false;
  }
}
