// Vehicle definitions — LOCKED stats from GDD §5
// Values are TUNE — expect changes during M1 playtests; they live here, not in code

export type VehicleId = 'cycle' | 'moped' | 'bike' | 'adventure';
export type TerrainId = 'paved' | 'dirt' | 'trail' | 'gravel' | 'grass' | 'sand' | 'mud';

export interface VehicleDef {
  id: VehicleId;
  tier: 1 | 2 | 3 | 4;
  name: string;         // working name
  nickname: string;     // e.g. "Sparrow"
  /** px/s at 320×180, 16-px tiles */
  maxSpeed: number;
  /** px/s² */
  accel: number;
  brake: number;
  coast: number;
  reverse: number;
  /** deg/s at low speed */
  turn: number;
  /** 0–1 */
  grip: number;
  /** rough-ground wobble resistance 0–1 */
  stability: number;
  /** 1 gentle – 4 extreme */
  climb: 1 | 2 | 3 | 4;
  /** 1–4; for weight gates */
  weight: 1 | 2 | 3 | 4;
  /** px collision circle radius */
  radius: number;
  wade: boolean;
  terrainSpeed: Record<TerrainId, number>;
}

// TUNE — all numbers from GDD §5 vehicle tuning table
export const VEHICLES: Record<VehicleId, VehicleDef> = {
  cycle: {
    id: 'cycle',
    tier: 1,
    name: 'Cycle',
    nickname: 'Sparrow',
    maxSpeed: 72,
    accel: 90,
    brake: 160,
    coast: 20,
    reverse: 20,
    turn: 200,
    grip: 0.92,
    stability: 0.3,
    climb: 1,
    weight: 1,
    radius: 5,
    wade: false,
    terrainSpeed: { paved: 1.00, dirt: 0.95, trail: 0.95, gravel: 0.85, grass: 0.70, sand: 0.60, mud: 0.55 },
  },
  moped: {
    id: 'moped',
    tier: 2,
    name: 'Moped',
    nickname: 'Pep',
    maxSpeed: 108,
    accel: 140,
    brake: 200,
    coast: 24,
    reverse: 24,
    turn: 170,
    grip: 0.85,
    stability: 0.5,
    climb: 2,
    weight: 2,
    radius: 6,
    wade: false,
    terrainSpeed: { paved: 1.00, dirt: 0.85, trail: 0.70, gravel: 0.70, grass: 0.55, sand: 0.35, mud: 0.30 },
  },
  bike: {
    id: 'bike',
    tier: 3,
    name: 'Bike',
    nickname: 'Falcon',
    maxSpeed: 156,
    accel: 180,
    brake: 260,
    coast: 28,
    reverse: 20,
    turn: 140,
    grip: 0.80,
    stability: 0.6,
    climb: 3,
    weight: 3,
    radius: 7,
    wade: false,
    terrainSpeed: { paved: 1.00, dirt: 0.75, trail: 0.60, gravel: 0.80, grass: 0.45, sand: 0.55, mud: 0.45 },
  },
  adventure: {
    id: 'adventure',
    tier: 4,
    name: 'Adventure Bike',
    nickname: 'Yak',
    maxSpeed: 138,
    accel: 150,
    brake: 240,
    coast: 22,
    reverse: 28,
    turn: 125,
    grip: 0.90,
    stability: 0.9,
    climb: 4,
    weight: 4,
    radius: 8,
    wade: true,
    terrainSpeed: { paved: 1.00, dirt: 1.00, trail: 0.90, gravel: 0.95, grass: 0.75, sand: 0.85, mud: 0.80 },
  },
};
