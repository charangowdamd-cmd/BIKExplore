import { test, expect } from '@playwright/test';
import { mkdirSync } from 'fs';

mkdirSync('test-results', { recursive: true });

test.describe('BIKExplore browser boot & grey-box verification', () => {
  test('verifies boot, controls, feedback, persistence and integer-scale screenshots', async ({ page }) => {
    const errors: string[] = [];
    const warnings: string[] = [];

    page.on('pageerror', err => errors.push(`pageerror: ${err.message}`));
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
      if (msg.type() === 'warning') warnings.push(`console.warn: ${msg.text()}`);
    });

    const activeScenes = () => page.evaluate(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      return g.scene.getScenes(true).map((s: any) => s.scene.key);
    });

    const snapshot = () => page.evaluate(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      const snap = g.scene.getScene('World').simManager.snapshot();
      return {
        pos: { ...snap.state.pos },
        speed: snap.state.speed,
        vehicleId: snap.vehicleId,
        showRecoverPrompt: snap.showRecoverPrompt,
      };
    });

    const gateCheck = async (
      gateX: number,
      gateY: number,
      vehicleId: string,
      speed: number,
      shouldPass: boolean,
    ): Promise<void> => {
      await page.evaluate(({ gateX, gateY, vehicleId, speed }) => {
        const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
        const world = g.scene.getScene('World');
        const sim = world.simManager;
        sim.swapVehicle(vehicleId);
        sim.state.pos = { x: gateX - 12, y: gateY };
        sim.state.vel = { x: speed, y: 0 };
        sim.state.speed = speed;
        sim.state.heading = 0;
        sim.stuckSeconds = 0;
        sim.lastProgressPos = { x: gateX - 12, y: gateY };
        sim.progressTimer = 0;
      }, { gateX, gateY, vehicleId, speed });
      await page.keyboard.down('ArrowRight');
      await page.waitForTimeout(500);
      await page.keyboard.up('ArrowRight');
      const result = await snapshot();
      if (shouldPass) expect(result.pos.x).toBeGreaterThan(gateX + 4);
      else expect(result.pos.x).toBeLessThan(gateX - 4);
    };

    const enterWorld = async (settleMs = 400): Promise<void> => {
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => {
        const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
        const active = g.scene.getScenes(true).map((s: any) => s.scene.key);
        return active.includes('World') && active.includes('Debug');
      });
      if (settleMs > 0) await page.waitForTimeout(settleMs);
    };

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 10_000 });
    const box720 = await canvas.boundingBox();
    expect(box720).not.toBeNull();
    expect(box720!.width).toBe(1280);
    expect(box720!.height).toBe(720);

    await page.waitForFunction(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      if (!g) return false;
      const active = g.scene.getScenes(true).map((s: any) => s.scene.key);
      return active.includes('Title');
    });
    expect(await activeScenes()).toContain('Title');

    await enterWorld();
    expect(await activeScenes()).toContain('Tuning');
    await expect(page.locator('.tp-dfwv')).toBeVisible();

    const shotBefore = await page.screenshot();
    const posBefore = (await snapshot()).pos;

    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(600);
    await page.keyboard.up('ArrowRight');
    const afterMove = await snapshot();
    expect(afterMove.pos.x).toBeGreaterThan(posBefore.x + 5);

    await page.keyboard.down('Space');
    await page.waitForTimeout(350);
    await page.keyboard.up('Space');
    const afterBrake = await snapshot();
    expect(afterBrake.speed).toBeLessThan(afterMove.speed - 20);

    const shot720 = await page.screenshot({ path: 'test-results/screen-1280x720.png' });
    expect(Buffer.compare(shotBefore, shot720)).not.toBe(0);

    const vehBefore = afterBrake.vehicleId;
    await page.keyboard.down('KeyQ');
    await page.waitForTimeout(240);
    const radialOpen = await page.evaluate(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      return g.scene.getScene('World').radialOpen === true;
    });
    expect(radialOpen).toBe(true);
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(80);
    await page.keyboard.up('KeyQ');
    await page.keyboard.up('ArrowRight');
    await page.waitForFunction(prev => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      return g.scene.getScene('World').simManager.snapshot().vehicleId !== prev;
    }, vehBefore, { timeout: 5000 });
    expect((await snapshot()).vehicleId).toBe('bike');

    await gateCheck(96, 168, 'cycle', 40, true);
    await gateCheck(96, 168, 'moped', 40, false);
    await gateCheck(176, 168, 'moped', 50, true);
    await gateCheck(176, 168, 'bike', 50, false);
    await gateCheck(256, 168, 'adventure', 60, true);
    await gateCheck(256, 168, 'cycle', 60, false);
    await gateCheck(336, 48, 'bike', 150, true);
    await gateCheck(336, 48, 'cycle', 72, false);
    await gateCheck(416, 168, 'bike', 80, true);

    await page.evaluate(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      const sim = g.scene.getScene('World').simManager;
      sim.state.pos = { x: 560, y: 400 };
      sim.state.vel = { x: 0, y: 0 };
      sim.state.speed = 0;
      sim.state.heading = 0;
      sim.stuckSeconds = 999;
      sim.lastProgressPos = { x: 560, y: 400 };
      sim.progressTimer = 0;
    });
    expect((await snapshot()).showRecoverPrompt).toBe(true);
    const beforeRecover = (await snapshot()).pos;
    await page.keyboard.down('ArrowRight');
    await page.keyboard.down('KeyR');
    await page.waitForFunction(start => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      const pos = g.scene.getScene('World').simManager.snapshot().state.pos;
      return Math.hypot(pos.x - start.x, pos.y - start.y) > 4;
    }, beforeRecover, { timeout: 3000 });
    await page.keyboard.up('KeyR');
    await page.keyboard.up('ArrowRight');
    const afterRecover = (await snapshot()).pos;
    expect(Math.hypot(afterRecover.x - beforeRecover.x, afterRecover.y - beforeRecover.y)).toBeGreaterThan(4);

    await page.evaluate(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      const sim = g.scene.getScene('World').simManager;
      sim.swapVehicle('cycle');
      sim.state.pos = { x: 496, y: 176 };
      sim.state.vel = { x: 0, y: 0 };
      sim.state.speed = 0;
      sim.state.heading = 0;
      sim.stuckSeconds = 0;
    });
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(1000);
    await page.keyboard.up('ArrowRight');
    const slopeCrawl = await snapshot();
    expect(slopeCrawl.speed).toBeGreaterThan(0);
    expect(slopeCrawl.speed).toBeLessThanOrEqual(72 * 0.26);
    expect(slopeCrawl.pos.x).toBeGreaterThan(496);

    for (const [openKey, sceneKey] of [
      ['KeyG', 'Garage'],
      ['Escape', 'Pause'],
      ['KeyJ', 'Journal'],
    ] as const) {
      await page.keyboard.press(openKey);
      await page.waitForFunction(k => {
        const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
        return g.scene.getScenes(true).some((s: any) => s.scene.key === k);
      }, sceneKey);
      await page.keyboard.press('Escape');
      await page.waitForFunction(k => {
        const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
        return !g.scene.getScenes(true).some((s: any) => s.scene.key === k);
      }, sceneKey);
    }

    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(200);
    const box1080 = await canvas.boundingBox();
    expect(box1080!.width).toBe(1920);
    expect(box1080!.height).toBe(1080);
    await page.screenshot({ path: 'test-results/screen-1920x1080.png' });

    // Backquote opens PaletteDebug (F5 would reload the browser).
    await page.keyboard.press('Backquote');
    await page.waitForFunction(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      return g.scene.getScenes(true).some((s: any) => s.scene.key === 'PaletteDebug');
    });
    await page.waitForTimeout(150);
    await page.screenshot({ path: 'test-results/backquote-palette-1920x1080.png' });
    await page.keyboard.press('KeyG');
    await page.waitForTimeout(150);
    await page.screenshot({ path: 'test-results/backquote-palette-gray-1920x1080.png' });
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      return !g.scene.getScenes(true).some((s: any) => s.scene.key === 'PaletteDebug');
    });

    await page.evaluate(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      const world = g.scene.getScene('World');
      world.simManager.swapVehicle('moped');
      world.simManager.state.pos = { x: 120, y: 60 };
      world.simManager.state.vel = { x: 0, y: 0 };
      world.simManager.state.speed = 0;
      world.simManager.state.heading = 0;
      world.persistSave();
    });
    await page.reload();
    await page.waitForFunction(() => {
      const g = (window as unknown as Record<string, any>).__BIKEXPLORE__;
      if (!g) return false;
      const active = g.scene.getScenes(true).map((s: any) => s.scene.key);
      return active.includes('Title');
    });
    await enterWorld(0);
    const restored = await snapshot();
    expect(restored.vehicleId).toBe('moped');
    expect(Math.hypot(restored.pos.x - 120, restored.pos.y - 60)).toBeLessThan(3);

    await page.setViewportSize({ width: 2560, height: 1440 });
    await page.waitForTimeout(200);
    const box1440 = await canvas.boundingBox();
    expect(box1440!.width).toBe(2560);
    expect(box1440!.height).toBe(1440);
    await page.screenshot({ path: 'test-results/screen-2560x1440.png' });

    if (warnings.length > 0) {
      console.log('BROWSER_WARNINGS:', JSON.stringify(warnings));
    }
    expect(errors).toEqual([]);
  });
});
