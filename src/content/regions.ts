// Region, NPC, Stamp, and Shortcut definitions — LOCKED MVP scope (GDD §7, §8; FR-08..12)

import { z } from 'zod';
import type { VehicleId } from './vehicles';

export interface RegionDef {
  id: string;
  name: string;
  cols: number;
  rows: number;
  spawn: { x: number; y: number };
  warps: Array<{ id: string; x: number; y: number; toRegion: string; toPos: { x: number; y: number } }>;
}

export interface NpcDef {
  id: string;
  name: string;
  regionId: string;
  pos: { x: number; y: number };
  role: string;
}

export interface StampDef {
  id: string;
  regionId: string;
  name: string;
  pos: { x: number; y: number };
  requiredVehicle: VehicleId;
}

export interface ShortcutDef {
  id: string;
  regionId: string;
  name: string;
  gateId: string;
  requiredVehicle: VehicleId;
}

export const RegionDefSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  cols: z.number().int().positive(),
  rows: z.number().int().positive(),
  spawn: z.object({ x: z.number(), y: z.number() }),
  warps: z.array(z.object({
    id: z.string().min(1),
    x: z.number(),
    y: z.number(),
    toRegion: z.string().min(1),
    toPos: z.object({ x: z.number(), y: z.number() }),
  })),
});

export const REGIONS: Record<string, RegionDef> = {
  hosahalli: {
    id: 'hosahalli',
    name: 'Hosahalli',
    cols: 160,
    rows: 120,
    spawn: { x: 80, y: 90 },
    warps: [
      { id: 'warp_hosahalli_to_mistwood', x: 2520, y: 960, toRegion: 'mistwood', toPos: { x: 48, y: 1152 } },
    ],
  },
  mistwood: {
    id: 'mistwood',
    name: 'Mistwood Ghats',
    cols: 192,
    rows: 144,
    spawn: { x: 48, y: 1152 },
    warps: [
      { id: 'warp_mistwood_to_hosahalli', x: 16, y: 1152, toRegion: 'hosahalli', toPos: { x: 2480, y: 960 } },
    ],
  },
};

export const NPCS: NpcDef[] = [
  { id: 'lakshmi',       name: 'Lakshmi',       regionId: 'hosahalli', pos: { x: 240, y: 180 }, role: 'Tea stall guide (M01, M02)' },
  { id: 'meena',         name: 'Meena',         regionId: 'hosahalli', pos: { x: 480, y: 200 }, role: 'School bus rival (M03)' },
  { id: 'raju',          name: 'Raju',          regionId: 'hosahalli', pos: { x: 320, y: 420 }, role: 'Workshop mechanic (M04, Garage)' },
  { id: 'anita',         name: 'Anita',         regionId: 'mistwood',  pos: { x: 520, y: 640 }, role: 'Estate mechanic (M06, M07, Garage)' },
  { id: 'kabir',         name: 'Kabir',         regionId: 'mistwood',  pos: { x: 960, y: 800 }, role: 'Trail rival (M09)' },
  { id: 'ranger_thomas', name: 'Ranger Thomas', regionId: 'mistwood',  pos: { x: 1440, y: 960 }, role: 'Forest shed (M08, M10)' },
];

// 20 Passport Stamps: 10 in Hosahalli, 10 in Mistwood (GDD §8, FR-12)
export const STAMPS: StampDef[] = [
  ...Array.from({ length: 10 }, (_, i) => ({
    id: `stamp_h_${String(i + 1).padStart(2, '0')}`,
    regionId: 'hosahalli',
    name: `Hosahalli Stamp ${i + 1}`,
    pos: { x: 160 + i * 200, y: 240 + (i % 3) * 200 },
    requiredVehicle: (i < 7 ? 'cycle' : 'moped') as VehicleId,
  })),
  ...Array.from({ length: 10 }, (_, i) => ({
    id: `stamp_m_${String(i + 1).padStart(2, '0')}`,
    regionId: 'mistwood',
    name: `Mistwood Stamp ${i + 1}`,
    pos: { x: 200 + i * 240, y: 300 + (i % 4) * 260 },
    requiredVehicle: (i < 3 ? 'cycle' : i < 6 ? 'moped' : i < 8 ? 'bike' : 'adventure') as VehicleId,
  })),
];

// 6 Secret Shortcuts (GDD §7, §8; FR-12)
export const SHORTCUTS: ShortcutDef[] = [
  { id: 'R2', regionId: 'hosahalli', name: 'Paddy bund shortcut',   gateId: 'gate_narrow_bund',   requiredVehicle: 'cycle' },
  { id: 'R5', regionId: 'mistwood',  name: 'Rope bridge',           gateId: 'gate_weight_bridge', requiredVehicle: 'moped' },
  { id: 'R6', regionId: 'mistwood',  name: 'Stream ford',           gateId: 'gate_ford_stream',   requiredVehicle: 'adventure' },
  { id: 'R7', regionId: 'mistwood',  name: 'Broken-bridge gap',     gateId: 'gate_gap_estate',    requiredVehicle: 'bike' },
  { id: 'R8', regionId: 'mistwood',  name: 'Clock-tower rock climb',gateId: 'gate_slope_rock',    requiredVehicle: 'adventure' },
  { id: 'R9', regionId: 'mistwood',  name: 'Stream-bank path',      gateId: 'gate_surface_mud',   requiredVehicle: 'adventure' },
];
