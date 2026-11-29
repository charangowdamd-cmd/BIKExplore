import { test, expect } from '@playwright/test';
import { mkdirSync } from 'fs';

mkdirSync('test-results', { recursive: true });

test.describe('BIKExplore browser boot & grey-box verification', () => {
  test('loads Title, enters World, moves vehicle, toggles overlays, captures 720p & 1080p screenshots', async ({ page }) => {
    const errors: string[] = [];
    const warnings: string[] = [];

    page.on('pageerror', err => errors.push(`pageerror: ${err.message}`));
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
      if (msg.type() === 'warning') warnings.push(`console.warn: ${msg.text()}`);
    });

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    // 1. Visible canvas exists
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 10_000 });
    const box720 = await canvas.boundingBox();
    expect(box720).not.toBeNull();
    expect(box720!.width).toBe(1280);
    expect(box720!.height).toBe(720);

    // Wait for Title scene to be active
    await page.waitForFunction(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      if (!g) return false;
      const active = g.scene.getScenes(true).map((s: any) => s.scene.key);
      return active.includes('Title');
    });

    const titleScenes = await page.evaluate(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      return g.scene.getScenes(true).map((s: any) => s.scene.key);
    });
    expect(titleScenes).toContain('Title');

    // 2. Press a key to transition Title -> World
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      const active = g.scene.getScenes(true).map((s: any) => s.scene.key);
      return active.includes('World') && active.includes('Debug');
    });

    // Give TuningScene (dynamic import) a moment to mount
    await page.waitForTimeout(400);

    // Check F3 Debug scene + F4 Tweakpane tuning panel exist
    const worldScenes = await page.evaluate(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      return g.scene.getScenes(true).map((s: any) => s.scene.key);
    });
    expect(worldScenes).toContain('World');
    expect(worldScenes).toContain('Debug');
    expect(worldScenes).toContain('Tuning');
    await expect(page.locator('.tp-dfwv')).toBeVisible();

    // 3. Vehicle moves when ArrowRight is held
    const posBefore = await page.evaluate(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      const w = g.scene.getScene('World');
      return w.simManager.snapshot().state.pos;
    });
    const shotBefore = await page.screenshot();

    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(600);
    await page.keyboard.up('ArrowRight');

    const posAfter = await page.evaluate(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      const w = g.scene.getScene('World');
      return w.simManager.snapshot().state.pos;
    });
    expect(posAfter.x).toBeGreaterThan(posBefore.x + 5);

    // 4. Screenshot at 1280x720
    const shot720 = await page.screenshot({ path: 'test-results/screen-1280x720.png' });
    expect(Buffer.compare(shotBefore, shot720)).not.toBe(0);

    // 5. Q-swap cycles vehicle (hold >=1 frame so requestAnimationFrame polls it)
    const vehBefore = await page.evaluate(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      return g.scene.getScene('World').simManager.snapshot().vehicleId;
    });
    await page.keyboard.down('KeyQ');
    await page.waitForFunction((prev) => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      return g.scene.getScene('World').simManager.snapshot().vehicleId !== prev;
    }, vehBefore);
    await page.keyboard.up('KeyQ');

    // 6. Overlays: Garage (G), Pause (Escape), Journal (J) open and close cleanly
    for (const [openKey, sceneKey] of [
      ['KeyG', 'Garage'],
      ['Escape', 'Pause'],
      ['KeyJ', 'Journal'],
    ] as const) {
      await page.keyboard.press(openKey);
      await page.waitForFunction((k) => {
        const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
        return g.scene.getScenes(true).some((s: any) => s.scene.key === k);
      }, sceneKey);
      await page.keyboard.press('Escape');
      await page.waitForFunction((k) => {
        const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
        return !g.scene.getScenes(true).some((s: any) => s.scene.key === k);
      }, sceneKey);
    }

    // 7. Resize to 1920x1080 and verify integer scale 6x (1920x1080) + screenshot
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(200);
    const box1080 = await canvas.boundingBox();
    expect(box1080!.width).toBe(1920);
    expect(box1080!.height).toBe(1080);
    await page.screenshot({ path: 'test-results/screen-1920x1080.png' });

    // Log warnings for visibility in test output
    if (warnings.length > 0) {
      console.log('BROWSER_WARNINGS:', JSON.stringify(warnings));
    }
    expect(errors).toEqual([]);
  });
});
