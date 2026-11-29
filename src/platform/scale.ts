// Integer scaling helper — LOCKED spec (GDD §11, PRD FR-29)
// Pure calculation has zero Phaser/DOM deps so it can be unit-tested in Node.

export const LOGICAL_WIDTH = 320;
export const LOGICAL_HEIGHT = 180;

export interface IntegerScaleResult {
  scale: number;
  displayWidth: number;
  displayHeight: number;
  offsetX: number;
  offsetY: number;
}

/**
 * Compute largest whole-number scale factor >= 1 that fits inside (viewportW, viewportH).
 * Guarantees crisp nearest-neighbour pixels at 720p (4x), 1080p (6x), 1440p (8x), 4K (12x).
 */
export function calcIntegerScale(
  viewportW: number,
  viewportH: number,
  logicalW = LOGICAL_WIDTH,
  logicalH = LOGICAL_HEIGHT,
): IntegerScaleResult {
  const maxScaleX = Math.floor(viewportW / logicalW);
  const maxScaleY = Math.floor(viewportH / logicalH);
  const scale = Math.max(1, Math.min(maxScaleX, maxScaleY));
  const displayWidth = logicalW * scale;
  const displayHeight = logicalH * scale;
  const offsetX = Math.floor((viewportW - displayWidth) / 2);
  const offsetY = Math.floor((viewportH - displayHeight) / 2);
  return { scale, displayWidth, displayHeight, offsetX, offsetY };
}

/** Apply integer canvas sizing to a Phaser canvas element on window resize. */
export function attachIntegerScale(canvas: HTMLCanvasElement): () => void {
  const apply = (): void => {
    const res = calcIntegerScale(window.innerWidth, window.innerHeight);
    canvas.style.width = `${res.displayWidth}px`;
    canvas.style.height = `${res.displayHeight}px`;
  };
  apply();
  window.addEventListener('resize', apply);
  return () => window.removeEventListener('resize', apply);
}
