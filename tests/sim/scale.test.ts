import { describe, it, expect } from 'vitest';
import { calcIntegerScale } from '../../src/platform/scale';

describe('calcIntegerScale (320x180)', () => {
  it('scales cleanly at 720p (4x), 1080p (6x), 1440p (8x), 4K (12x)', () => {
    expect(calcIntegerScale(1280, 720)).toEqual({
      scale: 4, displayWidth: 1280, displayHeight: 720, offsetX: 0, offsetY: 0,
    });
    expect(calcIntegerScale(1920, 1080)).toEqual({
      scale: 6, displayWidth: 1920, displayHeight: 1080, offsetX: 0, offsetY: 0,
    });
    expect(calcIntegerScale(2560, 1440)).toEqual({
      scale: 8, displayWidth: 2560, displayHeight: 1440, offsetX: 0, offsetY: 0,
    });
    expect(calcIntegerScale(3840, 2160)).toEqual({
      scale: 12, displayWidth: 3840, displayHeight: 2160, offsetX: 0, offsetY: 0,
    });
  });

  it('letterboxes non-16:9 viewports using largest integer scale', () => {
    const res = calcIntegerScale(1366, 768);
    expect(res.scale).toBe(4);
    expect(res.displayWidth).toBe(1280);
    expect(res.displayHeight).toBe(720);
    expect(res.offsetX).toBe(43);
    expect(res.offsetY).toBe(24);
  });

  it('clamps minimum scale to 1 for tiny viewports', () => {
    expect(calcIntegerScale(200, 100).scale).toBe(1);
  });
});
