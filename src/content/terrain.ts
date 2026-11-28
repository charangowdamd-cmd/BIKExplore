// Terrain definitions — LOCKED surface IDs, TUNE grip values (GDD §5)
import type { TerrainId } from './vehicles';

export interface TerrainDef {
  id: TerrainId;
  /** Surface-level grip applied on top of vehicle grip stat */
  grip: number;
  sfx: string;
  particle?: string;
}

export const TERRAINS: Record<TerrainId, TerrainDef> = {
  paved:  { id: 'paved',  grip: 1.00, sfx: 'sfx_ride_paved' },
  dirt:   { id: 'dirt',   grip: 0.90, sfx: 'sfx_ride_dirt',   particle: 'dust' },
  trail:  { id: 'trail',  grip: 0.85, sfx: 'sfx_ride_trail',  particle: 'dust' },
  gravel: { id: 'gravel', grip: 0.80, sfx: 'sfx_ride_gravel', particle: 'dust' },
  grass:  { id: 'grass',  grip: 0.85, sfx: 'sfx_ride_grass' },
  sand:   { id: 'sand',   grip: 0.70, sfx: 'sfx_ride_sand',   particle: 'sand' },
  mud:    { id: 'mud',    grip: 0.60, sfx: 'sfx_ride_mud',    particle: 'splash' },
};
