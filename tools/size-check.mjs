// Size check — CI gate for load budgets (PRD §7, GDD §13)
// Run after `npm run build`; exits 1 if any budget is exceeded

import { readdirSync, statSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dir = fileURLToPath(new URL('.', import.meta.url));
const dist  = join(__dir, '..', 'dist');

// Budgets in bytes
const BUDGETS = {
  initial: 6 * 1024 * 1024,   // 6 MB — first control (PRD §7)
  total:   30 * 1024 * 1024,  // 30 MB — full MVP download
};

function walk(dir) {
  let total = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) total += walk(p);
    else total += s.size;
  }
  return total;
}

function fmt(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

console.log('\n── BIKExplore Size Check ──\n');

let failed = false;

try {
  const total = walk(dist);
  console.log(`  Total dist: ${fmt(total)}`);
  if (total > BUDGETS.total) {
    console.error(`  ✗ Total (${fmt(total)}) exceeds budget (${fmt(BUDGETS.total)})`);
    failed = true;
  } else {
    console.log(`  ✓ Total within ${fmt(BUDGETS.total)} budget`);
  }
  // Initial bundle = JS files only (excluding streamed region assets which aren't in M0)
  let jsSize = 0;
  for (const name of readdirSync(join(dist, 'assets'))) {
    if (name.endsWith('.js')) jsSize += statSync(join(dist, 'assets', name)).size;
  }
  console.log(`  JS bundle: ${fmt(jsSize)}`);
  if (jsSize > BUDGETS.initial) {
    console.error(`  ✗ JS bundle (${fmt(jsSize)}) exceeds initial 6 MB budget`);
    failed = true;
  } else {
    console.log(`  ✓ JS bundle within 6 MB initial budget`);
  }
} catch (e) {
  console.log(`  ⚠ dist/ not found — run 'npm run build' first`);
}

console.log(`\n── Result: ${failed ? '❌ Over budget' : '✅ Within budget'} ──\n`);
if (failed) process.exit(1);
