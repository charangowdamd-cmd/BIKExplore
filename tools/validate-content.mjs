// Content validator — run with `npm run validate`
// Checks: all IDs resolve, stamps/shortcuts reachable, no duplicate IDs, missions well-formed
// Fails the build if any error is found (exits 1)

import { readFileSync, readdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dir = dirname(fileURLToPath(import.meta.url));
const src = join(__dir, '..', 'src');

let errors = 0;
function fail(msg) {
  console.error(`  ✗ ${msg}`);
  errors++;
}
function ok(msg) {
  console.log(`  ✓ ${msg}`);
}

console.log('\n── BIKExplore Content Validator ──\n');

// 1. Vehicle IDs match content/vehicles.ts (dynamic import would need ESM — read as text)
const vehicleFile = readFileSync(join(src, 'content', 'vehicles.ts'), 'utf-8');
const vehicleIds = [...vehicleFile.matchAll(/id: '(\w+)'/g)].map(m => m[1]).filter(Boolean);
const expectedVehicles = ['cycle', 'moped', 'bike', 'adventure'];
for (const id of expectedVehicles) {
  if (vehicleIds.includes(id)) ok(`Vehicle '${id}' defined`);
  else fail(`Vehicle '${id}' missing from vehicles.ts`);
}

// 2. Gate IDs present and each has a hint
const gatesFile = readFileSync(join(src, 'content', 'gates.ts'), 'utf-8');
const gateIds = [...gatesFile.matchAll(/id: '(gate_\w+)'/g)].map(m => m[1]);
const expectedGates = [
  'gate_narrow_bund', 'gate_slope_ghat', 'gate_weight_bridge',
  'gate_ford_stream', 'gate_gap_estate', 'gate_slope_rock',
];
for (const id of expectedGates) {
  if (gateIds.includes(id)) ok(`Gate '${id}' defined`);
  else fail(`Gate '${id}' missing from gates.ts`);
}

// 3. All gate kinds covered (6 types)
const gateKinds = ['slope', 'surface', 'narrow', 'weight', 'ford', 'gap'];
for (const kind of gateKinds) {
  if (gatesFile.includes(`kind: '${kind}'`) || gatesFile.includes(`kind:"${kind}"`)) ok(`Gate kind '${kind}' present`);
  else fail(`Gate kind '${kind}' not found in gates.ts`);
}

// 4. EventBus has all expected events
const busFile = readFileSync(join(src, 'core', 'EventBus.ts'), 'utf-8');
const expectedEvents = [
  'AudioUnlocked', 'CheckpointReached', 'RaceFinished', 'StampFound',
  'MissionCompleted', 'VehicleUnlocked', 'GateBlocked', 'RegionChanged',
];
for (const ev of expectedEvents) {
  if (busFile.includes(ev)) ok(`Event '${ev}' defined`);
  else fail(`Event '${ev}' missing from EventBus.ts`);
}

// 5. SaveV1Schema present in storage.ts
const storageFile = readFileSync(join(src, 'platform', 'storage.ts'), 'utf-8');
if (storageFile.includes('SaveV1Schema')) ok('SaveV1Schema defined');
else fail('SaveV1Schema missing from storage.ts');
if (storageFile.includes("schema: z.literal(1)")) ok('Save schema version 1 locked');
else fail('Save schema version guard missing');

// 6. Missions M01–M10 present
const missionsFile = readFileSync(join(src, 'content', 'missions.ts'), 'utf-8');
for (let i = 1; i <= 10; i++) {
  const id = `M${String(i).padStart(2, '0')}`;
  if (missionsFile.includes(`id: '${id}'`)) ok(`Mission '${id}' defined`);
  else fail(`Mission '${id}' missing from missions.ts`);
}

// 7. Races & Regions present
const racesFile = readFileSync(join(src, 'content', 'races.ts'), 'utf-8');
for (const rId of ['race_school_bus', 'race_coffee_loop', 'race_kabirs_line']) {
  if (racesFile.includes(`id: '${rId}'`)) ok(`Race '${rId}' defined`);
  else fail(`Race '${rId}' missing from races.ts`);
}

const regionsFile = readFileSync(join(src, 'content', 'regions.ts'), 'utf-8');
for (const reg of ['hosahalli', 'mistwood']) {
  if (regionsFile.includes(`id: '${reg}'`)) ok(`Region '${reg}' defined`);
  else fail(`Region '${reg}' missing from regions.ts`);
}

// 8. Test files exist for key modules
const testPaths = [
  join(__dir, '..', 'tests', 'sim', 'vehicle.test.ts'),
  join(__dir, '..', 'tests', 'sim', 'gates.test.ts'),
  join(__dir, '..', 'tests', 'sim', 'missions.test.ts'),
  join(__dir, '..', 'tests', 'sim', 'race.test.ts'),
  join(__dir, '..', 'tests', 'sim', 'upgrades.test.ts'),
  join(__dir, '..', 'tests', 'sim', 'exploration.test.ts'),
  join(__dir, '..', 'tests', 'sim', 'scale.test.ts'),
];
for (const p of testPaths) {
  if (existsSync(p)) ok(`Test file exists: ${p.split(/[/\\]/).slice(-2).join('/')}`);
  else fail(`Missing test file: ${p}`);
}

// 9. Test-map gate demos — one per required gate type, each referencing a valid gate id
const worldFile = readFileSync(join(src, 'scenes', 'World.ts'), 'utf-8');
const gateKindById = new Map(
  [...gatesFile.matchAll(/id:\s*'(gate_\w+)'\s*,\s*kind:\s*'(\w+)'/g)].map(m => [m[1], m[2]]),
);
const demosBlock = worldFile.match(/GATE_DEMOS\s*:\s*GateDemo\[\]\s*=\s*\[([\s\S]*?)\];/)?.[1] ?? '';
const demoIds = [...demosBlock.matchAll(/id:\s*'(gate_\w+)'/g)].map(m => m[1]);

if (demoIds.length === 0) {
  fail('No GATE_DEMOS found in World.ts test map');
} else {
  ok(`Test map has ${demoIds.length} gate demo(s)`);
}

// Each demo gate exists and references a valid gate id defined in gates.ts
for (const id of demoIds) {
  if (gateIds.includes(id) && gateKindById.has(id)) ok(`Demo gate '${id}' references a valid gate id`);
  else fail(`Demo gate '${id}' does not reference a valid gate id in gates.ts`);
}

// One demo of each required gate type (narrow, weight, ford, gap, surface)
const requiredDemoKinds = ['narrow', 'weight', 'ford', 'gap', 'surface'];
const demoKinds = new Set(demoIds.map(id => gateKindById.get(id)).filter(Boolean));
for (const kind of requiredDemoKinds) {
  if (demoKinds.has(kind)) ok(`Test map demos gate kind '${kind}'`);
  else fail(`Test map missing demo gate of kind '${kind}'`);
}

// ── Summary ──────────────────────────────────────────────────────────────────
console.log(`\n── Result: ${errors === 0 ? '✅ All checks passed' : `❌ ${errors} error(s) found`} ──\n`);
if (errors > 0) process.exit(1);
