// String table — ALL UI strings live here, never hard-coded in scenes or components.
// Keys are hierarchical: SECTION_KEY. Extend freely; never remove a key once shipped.
// Values are plain English for v1; i18n path is: load a locale override at boot.

export const STRINGS = {
  // ── Title ────────────────────────────────────────────────────────────────
  TITLE_GAME_NAME:        'BIKExplore',
  TITLE_SUBTITLE:         'The Monsoon Relay',
  TITLE_PRESS_ANY_KEY:    'Press any key to start',
  TITLE_VERSION_PREFIX:   'v',

  // ── HUD ──────────────────────────────────────────────────────────────────
  HUD_REGION_HOSAHALLI:   'Hosahalli',
  HUD_M1_CONTROLS_HINT:   'WASD move  Space brake  Hold Q swap  F3 debug  F4 tune  Esc pause',
  HUD_SLOPE_SIGN:         'SLOPE\nRtg {rating}',
  HUD_CREDITS_LABEL:      '',           // credits shown as number; no prefix
  HUD_RECOVER_PROMPT:     'Hold R to recover',
  HUD_SWAP_UNSAFE:        'Unsafe ground — cannot swap here.',
  HUD_SWAP_GATE_ZONE:     'Gate zone — cannot swap here.',
  HUD_SAVE_INDICATOR:     'Saving…',
  HUD_SAVE_NO_STORAGE:    'Storage full — progress not saved. Export to keep your data.',

  // ── Context prompts ───────────────────────────────────────────────────────
  CONTEXT_TALK:           'E  Talk',
  CONTEXT_ENTER_GARAGE:   'E  Enter Garage',
  CONTEXT_ENTER_RACE:     'E  Start Race',
  CONTEXT_SWAP_HINT:      'Q  Swap vehicle',

  // ── Gates ─────────────────────────────────────────────────────────────────
  GATE_SIGN_SLOPE:        'Too steep — need climb rating {min}+.',
  GATE_SIGN_NARROW:       'Too wide — only the Cycle fits here.',
  GATE_SIGN_WEIGHT:       'Bridge unsafe for heavy vehicles.',
  GATE_SIGN_FORD:         'Too deep — the Adventure Bike can wade.',
  GATE_SIGN_GAP:          'Gap too wide — build up speed to clear it.',
  GATE_SIGN_SURFACE:      'Soft ground — wrong vehicle for this surface.',

  // ── Vehicles ──────────────────────────────────────────────────────────────
  VEHICLE_CYCLE:          'Cycle',
  VEHICLE_CYCLE_NICK:     'Sparrow',
  VEHICLE_MOPED:          'Moped',
  VEHICLE_MOPED_NICK:     'Pep',
  VEHICLE_BIKE:           'Bike',
  VEHICLE_BIKE_NICK:      'Falcon',
  VEHICLE_ADVENTURE:      'Adventure Bike',
  VEHICLE_ADVENTURE_NICK: 'Yak',

  // ── Race ──────────────────────────────────────────────────────────────────
  RACE_COUNTDOWN_3:       '3',
  RACE_COUNTDOWN_2:       '2',
  RACE_COUNTDOWN_1:       '1',
  RACE_COUNTDOWN_GO:      'GO!',
  RACE_CHECKPOINT:        'Checkpoint',
  RACE_FINISH:            'Finish!',
  RACE_MEDAL_GOLD:        'Gold',
  RACE_MEDAL_SILVER:      'Silver',
  RACE_MEDAL_BRONZE:      'Bronze',
  RACE_RESULT_TIME:       'Time',
  RACE_RESULT_BEST:       'Best',
  RACE_RESULT_REWARD:     'Reward',
  RACE_RETRY:             'Retry',
  RACE_CONTINUE:          'Continue',
  RACE_QUIT:              'Quit',

  // ── Missions ──────────────────────────────────────────────────────────────
  MISSION_OBJECTIVE_PIN:  'Pin objective',
  MISSION_COMPLETE:       'Mission complete!',
  MISSION_REWARD_LABEL:   '+{credits} credits',

  // ── Garage ────────────────────────────────────────────────────────────────
  GARAGE_TITLE:           'Garage',
  GARAGE_UPGRADE:         'Upgrade',
  GARAGE_RESPEC:          'Respec (full refund)',
  GARAGE_RESPEC_CONFIRM:  'Refund all upgrades on this vehicle?',
  GARAGE_BEFORE:          'Before',
  GARAGE_AFTER:           'After',

  // ── Save / export ─────────────────────────────────────────────────────────
  SAVE_EXPORT_TITLE:      'Export Save',
  SAVE_EXPORT_BODY:       'Copy this code and keep it safe. Import it later to restore your progress.',
  SAVE_IMPORT_TITLE:      'Import Save',
  SAVE_IMPORT_PLACEHOLDER:'Paste your save code here',
  SAVE_IMPORT_ERROR:      'Invalid save code — could not read.',
  SAVE_CORRUPT_MESSAGE:   'Save data was corrupted. Loaded from backup.',
  SAVE_FRESH_MESSAGE:     'No save found. Starting a new game.',

  // ── Pause / Journal / Map ──────────────────────────────────────────────────
  PAUSE_TITLE:            'Paused',
  PAUSE_RESUME:           'Resume',
  PAUSE_EXPORT_SAVE:      'Export Save Code',
  PAUSE_IMPORT_SAVE:      'Import Save Code',
  PAUSE_REDUCE_MOTION:    'Reduce Motion',
  PAUSE_QUIT_TITLE:       'Quit to Title',
  JOURNAL_TITLE:          'Journal & Passport',
  JOURNAL_ACTIVE:         'Active',
  JOURNAL_AVAILABLE:      'Available',
  JOURNAL_DONE:           'Completed',
  JOURNAL_STAMPS:         'Passport Stamps: {count}/{total}',
  GARAGE_PART_TIRES:      'Tires',
  GARAGE_PART_GEARING:    'Gearing',
  GARAGE_PART_SUSPENSION: 'Suspension',
  GARAGE_PART_BRAKES:     'Brakes',
  GARAGE_CLOSE:           'Esc  Close',

  // ── Errors / edge cases ───────────────────────────────────────────────────
  WEBGL_UNAVAILABLE:      'WebGL is not available in this browser. Please try Chrome, Firefox, or Edge.',
  PORTRAIT_ROTATE:        'Please rotate your device to landscape to play.',

  // ── Debug (stripped in release builds) ────────────────────────────────────
  DEBUG_FPS:              'FPS',
  DEBUG_POS:              'Pos',
  DEBUG_SPEED:            'Spd',
  DEBUG_TERRAIN:          'Terrain',
  DEBUG_HEADING:          'Hdg',
  DEBUG_GATE:             'Gate',
  DEBUG_TILE:             'Tile',
} as const;

export type StringKey = keyof typeof STRINGS;

/** Substitute {placeholder} tokens in a string. */
export function fmt(key: StringKey, vars: Record<string, string | number> = {}): string {
  let s: string = STRINGS[key];
  for (const [k, v] of Object.entries(vars)) {
    s = s.replace(`{${k}}`, String(v));
  }
  return s;
}
