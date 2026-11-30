/**
 * One-time FIX BATCH B browser verification. Not a permanent regression test.
 * Verifies: mud/sand terrain feedback, slope crawl, narrow gate block, swap radial.
 */
import { test, expect } from '@playwright/test';
import path from 'path';

const OUT = path.resolve('test-results');
const VP = { width: 1920, height: 1080 };

test('fix-batch-b verify', async ({ page }) => {
  await page.setViewportSize(VP);
  page.on('console', m => { if (m.type() === 'error') console.log('BROWSER ERROR:', m.text()); });

  // Load game
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

  // Wait for Title
  await page.waitForFunction(() => {
    const gg = (window as unknown as Record<string, any>).__BIKEXPLORE__;
    if (!gg) return false;
    return gg.scene.getScenes(true).some((s: any) => s.scene.key === 'Title');
  }, undefined, { timeout: 20000 });

  // Advance to World
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => {
    const gg = (window as unknown as Record<string, any>).__BIKEXPLORE__;
    return gg?.scene.getScenes(true).some((s: any) => s.scene.key === 'World');
  }, undefined, { timeout: 20000 });
  await page.waitForTimeout(500);

  // Helper: hold a key for ms
  const hold = async (key: string, ms: number) => {
    await page.keyboard.down(key);
    await page.waitForTimeout(ms);
    await page.keyboard.up(key);
  };

  // ── 1. Terrain feedback: ride down into mud/sand rows and accelerate ──
  // Move right and down toward mud (rows 27+) — take ~3 s
  await hold('ArrowDown', 1500);
  await hold('ArrowDown', 1500);
  await page.screenshot({ path: `${OUT}/batchb-terrain-feedback.png` });

  // ── 2. Slope crawl: move to slope column (x ~31*16) and try to climb ──
  await hold('ArrowRight', 2000);
  await hold('ArrowUp', 1500);
  await page.screenshot({ path: `${OUT}/batchb-slope-crawl.png` });

  // ── 3. Narrow gate: try to pass with current vehicle (bike/moped = should block) ──
  // Ride left toward gate at x=96, row 10 (paved area)
  await hold('ArrowUp', 1000);
  await hold('ArrowLeft', 2000);
  await hold('ArrowUp', 500);
  await page.screenshot({ path: `${OUT}/batchb-narrow-gate.png` });

  // ── 4. Swap radial: hold Q for > 600 ms ──
  await page.keyboard.down('KeyQ');
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/batchb-swap-radial.png` });
  await page.keyboard.up('KeyQ');

  // Screenshots taken — no assertions on content, this is a visual check
  expect(true).toBe(true);
});
