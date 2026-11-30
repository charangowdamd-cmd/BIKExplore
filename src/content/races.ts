// Race definitions — LOCKED IDs & medal par formula (GDD §8, §14)
// Gold = author * 1.05, Silver = author * 1.20, Bronze = author * 1.45

import { z } from 'zod';
import type { VehicleId } from './vehicles';

export type RaceMode = 'timetrial' | 'rival' | 'delivery';

export interface Vec2 { x: number; y: number }

export interface RaceDef {
  id: string;
  regionId: string;
  mode: RaceMode;
  authorTimeMs: number;
  par: { gold: number; silver: number; bronze: number };
  checkpoints: Vec2[];
  laps?: number;
  ghostId?: string;
  recommendedVehicle?: VehicleId;
  baseReward: number;
  onTimeBonus?: number;
}

export function computeParTimes(authorMs: number): { gold: number; silver: number; bronze: number } {
  return {
    gold: Math.round(authorMs * 1.05),
    silver: Math.round(authorMs * 1.20),
    bronze: Math.round(authorMs * 1.45),
  };
}

export const RaceDefSchema = z.object({
  id: z.string().min(1),
  regionId: z.string().min(1),
  mode: z.enum(['timetrial', 'rival', 'delivery']),
  authorTimeMs: z.number().positive(),
  par: z.object({
    gold: z.number().positive(),
    silver: z.number().positive(),
    bronze: z.number().positive(),
  }),
  checkpoints: z.array(z.object({ x: z.number(), y: z.number() })).min(1),
  laps: z.number().int().positive().default(1),
  ghostId: z.string().optional(),
  recommendedVehicle: z.enum(['cycle', 'moped', 'bike', 'adventure']).optional(),
  baseReward: z.number().int().nonnegative(),
  onTimeBonus: z.number().int().nonnegative().optional(),
});

export const RACES: RaceDef[] = [
  {
    id: 'race_school_bus',
    regionId: 'hosahalli',
    mode: 'rival',
    authorTimeMs: 42_000,
    par: computeParTimes(42_000),
    checkpoints: [
      { x: 160, y: 40 },
      { x: 320, y: 40 },
      { x: 480, y: 160 },
      { x: 320, y: 280 },
      { x: 80,  y: 160 },
    ],
    ghostId: 'ghost_meena',
    recommendedVehicle: 'cycle',
    baseReward: 20,
  },
  {
    id: 'race_hosahalli_tt',
    regionId: 'hosahalli',
    mode: 'timetrial',
    authorTimeMs: 38_000,
    par: computeParTimes(38_000),
    checkpoints: [
      { x: 160, y: 40 },
      { x: 420, y: 80 },
      { x: 420, y: 300 },
      { x: 160, y: 300 },
    ],
    recommendedVehicle: 'moped',
    baseReward: 20,
  },
  {
    id: 'race_coffee_loop',
    regionId: 'mistwood',
    mode: 'timetrial',
    authorTimeMs: 48_000,
    par: computeParTimes(48_000),
    checkpoints: [
      { x: 200, y: 120 },
      { x: 600, y: 120 },
      { x: 800, y: 400 },
      { x: 400, y: 600 },
      { x: 200, y: 300 },
    ],
    recommendedVehicle: 'moped',
    baseReward: 20,
  },
  {
    id: 'race_kabirs_line',
    regionId: 'mistwood',
    mode: 'rival',
    authorTimeMs: 55_000,
    par: computeParTimes(55_000),
    checkpoints: [
      { x: 300, y: 200 },
      { x: 900, y: 250 },
      { x: 1200, y: 600 },
      { x: 700, y: 800 },
      { x: 300, y: 500 },
    ],
    ghostId: 'ghost_kabir',
    recommendedVehicle: 'adventure',
    baseReward: 20,
  },
];

export const RACE_MAP: Readonly<Record<string, RaceDef>> = Object.fromEntries(
  RACES.map(r => [r.id, r]),
);
