// Collision grid — LOCKED (GDD §5, §13)
// 8×8 px cells, baked from Tiled collision layer
// Pure TypeScript — no Phaser imports

export interface Vec2 { x: number; y: number }

export class CollisionGrid {
  private readonly cellSize: number;
  private readonly cols: number;
  private readonly rows: number;
  private readonly data: Uint8Array;   // 1 = solid

  constructor(cols: number, rows: number, cellSize = 8) {
    this.cols = cols;
    this.rows = rows;
    this.cellSize = cellSize;
    this.data = new Uint8Array(cols * rows);
  }

  setCell(col: number, row: number, solid: boolean): void {
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return;
    this.data[row * this.cols + col] = solid ? 1 : 0;
  }

  isSolid(col: number, row: number): boolean {
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return true;
    return this.data[row * this.cols + col] === 1;
  }

  isSolidAt(px: number, py: number): boolean {
    return this.isSolid(
      Math.floor(px / this.cellSize),
      Math.floor(py / this.cellSize),
    );
  }

  /**
   * Move `pos` by `delta`, sliding along solid cells.
   * Uses circle-vs-grid: test both axes separately and slide along blocked ones.
   */
  moveAndSlide(pos: Vec2, delta: Vec2, radius: number): Vec2 {
    // X axis
    let nx = pos.x + delta.x;
    let ny = pos.y;
    if (this.collidesCircle(nx, ny, radius)) nx = pos.x;

    // Y axis
    let fx = nx;
    let fy = pos.y + delta.y;
    if (this.collidesCircle(fx, fy, radius)) fy = pos.y;

    // Final clamp to map bounds
    const maxX = this.cols * this.cellSize - 1;
    const maxY = this.rows * this.cellSize - 1;
    return {
      x: Math.max(radius, Math.min(fx, maxX - radius)),
      y: Math.max(radius, Math.min(fy, maxY - radius)),
    };
  }

  private collidesCircle(cx: number, cy: number, r: number): boolean {
    // Check the 4 corner extremes of the circle's AABB
    const checks = [
      { x: cx - r, y: cy - r },
      { x: cx + r, y: cy - r },
      { x: cx - r, y: cy + r },
      { x: cx + r, y: cy + r },
    ];
    return checks.some(p => this.isSolidAt(p.x, p.y));
  }

  /** Find nearest non-solid position for recovery teleport */
  nearestSafe(pos: Vec2, radius: number): Vec2 {
    if (!this.collidesCircle(pos.x, pos.y, radius)) return pos;
    // Spiral outward in cellSize steps
    const cs = this.cellSize;
    for (let d = cs; d < 200; d += cs) {
      for (let dx = -d; dx <= d; dx += cs) {
        for (const dy of [-d, d]) {
          const p = { x: pos.x + dx, y: pos.y + dy };
          if (!this.collidesCircle(p.x, p.y, radius)) return p;
        }
      }
    }
    return pos; // fallback: stay put
  }
}
