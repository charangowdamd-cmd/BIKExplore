// Save system — LOCKED schema (GDD §14, §15)
// Atomic writes: write temp key → verify → swap → keep backup key
// Zod validates on load; unknown versions fall back to backup then clean start

import { z } from 'zod';

// ── Schema ────────────────────────────────────────────────────────────────────

const Vec2Schema = z.object({ x: z.number(), y: z.number() });

const UpgradeSchema = z.object({
  tires: z.number().int().min(0).max(3),
  gearing: z.enum(['neutral', 'torque', 'topend']),
  gearingLevel: z.number().int().min(0).max(3),
  suspension: z.number().int().min(0).max(3),
  brakes: z.number().int().min(0).max(3),
});

const CosmeticsSchema = z.object({
  riderPreset: z.number().int().min(0).max(2),
  helmetColor: z.string(),
  paintColor: z.string(),
});

const SettingsSchema = z.object({
  musicVol: z.number().min(0).max(1),
  sfxVol: z.number().min(0).max(1),
  masterVol: z.number().min(0).max(1),
  reduceMotion: z.boolean(),
  highContrast: z.boolean(),
  textSize: z.enum(['normal', 'large']),
  steeringAssist: z.boolean(),
  brakeAssist: z.boolean(),
});

export const SaveV1Schema = z.object({
  schema: z.literal(1),
  build: z.string(),
  savedAt: z.number(),
  region: z.string(),
  pos: Vec2Schema,
  vehicle: z.enum(['cycle', 'moped', 'bike', 'adventure']),
  owned: z.array(z.string()),
  credits: z.number().int().min(0),
  upgrades: z.record(z.string(), UpgradeSchema),
  cosmetics: CosmeticsSchema,
  missions: z.record(z.string(), z.enum(['locked', 'available', 'active', 'done'])),
  objective: z.record(z.string(), z.number()),
  records: z.record(z.string(), z.object({
    best: z.number(),
    medal: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
    ghost: z.string().optional(),
  })),
  stamps: z.array(z.string()),
  shortcuts: z.array(z.string()),
  mapChunks: z.record(z.string(), z.string()),
  settings: SettingsSchema,
});

export type SaveV1 = z.infer<typeof SaveV1Schema>;
export type SaveUpgrade = z.infer<typeof UpgradeSchema>;

// ── Defaults ──────────────────────────────────────────────────────────────────

export function newSave(build: string): SaveV1 {
  return {
    schema: 1,
    build,
    savedAt: Date.now(),
    region: 'hosahalli',
    pos: { x: 80, y: 90 },   // TUNE — spawn point in Hosahalli
    vehicle: 'cycle',
    owned: ['cycle'],
    credits: 0,
    upgrades: {},
    cosmetics: { riderPreset: 0, helmetColor: '#e04040', paintColor: '#4080c0' },
    missions: {},
    objective: {},
    records: {},
    stamps: [],
    shortcuts: [],
    mapChunks: {},
    settings: {
      musicVol: 0.7,
      sfxVol: 0.8,
      masterVol: 1.0,
      reduceMotion: false,
      highContrast: false,
      textSize: 'normal',
      steeringAssist: false,
      brakeAssist: false,
    },
  };
}

// ── Storage keys ──────────────────────────────────────────────────────────────

const KEY_SAVE   = 'bikexplore_save';
const KEY_BACKUP = 'bikexplore_save_backup';
const KEY_TEMP   = 'bikexplore_save_temp';

// ── Write (atomic) ────────────────────────────────────────────────────────────

export type SaveResult = { ok: true } | { ok: false; reason: string };

export function writeSave(save: SaveV1): SaveResult {
  const json = JSON.stringify({ ...save, savedAt: Date.now() });
  try {
    localStorage.setItem(KEY_TEMP, json);
    // Verify by re-reading
    const verify = localStorage.getItem(KEY_TEMP);
    if (verify !== json) return { ok: false, reason: 'write-verify mismatch' };
    // Promote current → backup, temp → current
    const current = localStorage.getItem(KEY_SAVE);
    if (current) localStorage.setItem(KEY_BACKUP, current);
    localStorage.setItem(KEY_SAVE, json);
    localStorage.removeItem(KEY_TEMP);
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: String(e) };
  }
}

// ── Read ──────────────────────────────────────────────────────────────────────

export type LoadResult =
  | { status: 'ok'; save: SaveV1 }
  | { status: 'backup'; save: SaveV1; reason: string }
  | { status: 'fresh'; reason: string }
  | { status: 'storage_blocked' };

export function loadSave(_build: string): LoadResult {
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY_SAVE);
  } catch {
    return { status: 'storage_blocked' };
  }

  if (raw) {
    const result = parseSave(raw);
    if (result.ok) return { status: 'ok', save: result.save };
    // Primary corrupted — try backup
    const reason = result.reason;
    const backupRaw = tryGetItem(KEY_BACKUP);
    if (backupRaw) {
      const backup = parseSave(backupRaw);
      if (backup.ok) return { status: 'backup', save: backup.save, reason };
    }
    return { status: 'fresh', reason };
  }

  return { status: 'fresh', reason: 'no save found' };
}

function tryGetItem(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

function parseSave(raw: string): { ok: true; save: SaveV1 } | { ok: false; reason: string } {
  try {
    const parsed = JSON.parse(raw) as unknown;
    const result = SaveV1Schema.safeParse(parsed);
    if (result.success) return { ok: true, save: result.data };
    return { ok: false, reason: result.error.message };
  } catch (e) {
    return { ok: false, reason: String(e) };
  }
}

// ── Export / Import ───────────────────────────────────────────────────────────

export function exportSaveCode(save: SaveV1): string {
  return btoa(JSON.stringify(save));
}

export function importSaveCode(code: string): { ok: true; save: SaveV1 } | { ok: false; reason: string } {
  try {
    const decoded = atob(code);
    return parseSave(decoded);
  } catch {
    return { ok: false, reason: 'Invalid save code — could not decode.' };
  }
}
