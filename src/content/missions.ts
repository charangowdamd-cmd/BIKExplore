// Mission definitions — LOCKED IDs (GDD §8)
// All tunable values are TUNE; content is data, not code.

import type { VehicleId } from './vehicles';

export type MissionState = 'locked' | 'available' | 'active' | 'done';

export type ObjectiveKind =
  | 'talk_to_npc'      // reach NPC and press interact
  | 'delivery'         // drop items at waypoints
  | 'race'             // complete a race event
  | 'collect'          // find items in the world
  | 'traverse';        // reach a destination tile/warp

export interface MissionObjective {
  kind: ObjectiveKind;
  /** stable IDs — npc ID, waypoint IDs, item IDs, race ID, etc. */
  targets: string[];
  /** optional repeat count for collect/delivery */
  count?: number;
}

export interface MissionReward {
  credits: number;
  /** map reveal chunk IDs, stamp IDs, or rite completion */
  extras?: string[];
  /** if set, completing this mission triggers a Rite and unlocks a vehicle */
  unlocksRite?: number;
}

export interface MissionDef {
  id: string;
  regionId: string;
  /** NPC that gives and completes this mission */
  giverNpcId: string;
  /** mission IDs that must be 'done' first */
  prerequisites: string[];
  titleKey: string;      // key in STRINGS (added when M2 strings are fleshed out)
  dialogueKey: string;   // key in dialogue table (future)
  objectives: MissionObjective[];
  reward: MissionReward;
  /** optional recommended vehicle — shown as badge, never a lock */
  recommendedVehicle?: VehicleId;
}

// LOCKED IDs from GDD §8 MVP mission list
export const MISSIONS: MissionDef[] = [
  {
    id: 'M01',
    regionId: 'hosahalli',
    giverNpcId: 'lakshmi',
    prerequisites: [],
    titleKey: 'M01_TITLE',
    dialogueKey: 'dlg_m01',
    objectives: [{ kind: 'talk_to_npc', targets: ['lakshmi'] }],
    reward: { credits: 20 },
  },
  {
    id: 'M02',
    regionId: 'hosahalli',
    giverNpcId: 'lakshmi',
    prerequisites: ['M01'],
    titleKey: 'M02_TITLE',
    dialogueKey: 'dlg_m02',
    objectives: [{ kind: 'delivery', targets: ['drop_m02_1', 'drop_m02_2', 'drop_m02_3', 'drop_m02_4'], count: 4 }],
    reward: { credits: 50 },
  },
  {
    id: 'M03',
    regionId: 'hosahalli',
    giverNpcId: 'meena',
    prerequisites: ['M02'],
    titleKey: 'M03_TITLE',
    dialogueKey: 'dlg_m03',
    objectives: [{ kind: 'race', targets: ['race_school_bus'] }],
    reward: { credits: 60 },
  },
  {
    id: 'M04',
    regionId: 'hosahalli',
    giverNpcId: 'raju',
    prerequisites: ['M03'],
    titleKey: 'M04_TITLE',
    dialogueKey: 'dlg_m04',
    objectives: [{ kind: 'collect', targets: ['part_m04_1', 'part_m04_2', 'part_m04_3'], count: 3 }],
    reward: { credits: 60, unlocksRite: 2 },
  },
  {
    id: 'M05',
    regionId: 'hosahalli',
    giverNpcId: 'raju',
    prerequisites: ['M04'],
    titleKey: 'M05_TITLE',
    dialogueKey: 'dlg_m05',
    objectives: [{ kind: 'traverse', targets: ['warp_hosahalli_to_mistwood'] }],
    reward: { credits: 40 },
    recommendedVehicle: 'moped',
  },
  {
    id: 'M06',
    regionId: 'mistwood',
    giverNpcId: 'anita',
    prerequisites: ['M05'],
    titleKey: 'M06_TITLE',
    dialogueKey: 'dlg_m06',
    objectives: [{ kind: 'delivery', targets: ['drop_m06_1', 'drop_m06_2', 'drop_m06_3', 'drop_m06_4', 'drop_m06_5'], count: 5 }],
    reward: { credits: 80 },
  },
  {
    id: 'M07',
    regionId: 'mistwood',
    giverNpcId: 'anita',
    prerequisites: ['M06'],
    titleKey: 'M07_TITLE',
    dialogueKey: 'dlg_m07',
    objectives: [{ kind: 'race', targets: ['race_coffee_loop'] }],
    reward: { credits: 80, unlocksRite: 3 },
  },
  {
    id: 'M08',
    regionId: 'mistwood',
    giverNpcId: 'ranger_thomas',
    prerequisites: ['M07'],
    titleKey: 'M08_TITLE',
    dialogueKey: 'dlg_m08',
    objectives: [{ kind: 'traverse', targets: ['gap_estate_road'] }],
    reward: { credits: 70 },
    recommendedVehicle: 'bike',
  },
  {
    id: 'M09',
    regionId: 'mistwood',
    giverNpcId: 'kabir',
    prerequisites: ['M08'],
    titleKey: 'M09_TITLE',
    dialogueKey: 'dlg_m09',
    objectives: [{ kind: 'race', targets: ['race_kabirs_line'] }],
    reward: { credits: 100, unlocksRite: 4 },
    recommendedVehicle: 'adventure',
  },
  {
    id: 'M10',
    regionId: 'mistwood',
    giverNpcId: 'ranger_thomas',
    prerequisites: ['M09'],
    titleKey: 'M10_TITLE',
    dialogueKey: 'dlg_m10',
    objectives: [{ kind: 'traverse', targets: ['shrine_sheetal_pass'] }],
    reward: { credits: 120 },
    recommendedVehicle: 'adventure',
  },
];

// Fast lookup by ID
export const MISSION_MAP: Readonly<Record<string, MissionDef>> = Object.fromEntries(
  MISSIONS.map(m => [m.id, m])
);
