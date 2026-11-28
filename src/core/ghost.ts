// Ghost recorder and playback — LOCKED (GDD §8)
// Samples position, heading and vehicle at 30 Hz, delta-encoded.
// A 60-second run is ~2 KB. Same code for rival ghosts and personal bests.

export interface GhostFrame {
  /** Time from race start in ms */
  t: number;
  x: number;
  y: number;
  /** Heading in degrees (0–359) for compact storage */
  h: number;
  v: string;  // vehicleId
}

export interface GhostData {
  raceId: string;
  vehicleId: string;
  totalMs: number;
  frames: GhostFrame[];
}

const SAMPLE_RATE_HZ = 30;
const SAMPLE_INTERVAL_MS = 1000 / SAMPLE_RATE_HZ;

export class GhostRecorder {
  private frames: GhostFrame[] = [];
  private lastSampleMs = 0;
  private startMs = 0;
  private running = false;

  start(): void {
    this.frames = [];
    this.startMs = performance.now();
    this.lastSampleMs = 0;
    this.running = true;
  }

  sample(x: number, y: number, headingRad: number, vehicleId: string): void {
    if (!this.running) return;
    const now = performance.now() - this.startMs;
    if (now - this.lastSampleMs < SAMPLE_INTERVAL_MS) return;
    this.lastSampleMs = now;
    this.frames.push({
      t: Math.round(now),
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      h: Math.round((headingRad * 180 / Math.PI + 360) % 360),
      v: vehicleId,
    });
  }

  stop(raceId: string, vehicleId: string): GhostData {
    this.running = false;
    return {
      raceId,
      vehicleId,
      totalMs: Math.round(performance.now() - this.startMs),
      frames: this.frames,
    };
  }
}

export class GhostPlayer {
  private frames: GhostFrame[];
  private idx = 0;
  private startMs = 0;
  private playing = false;

  constructor(ghost: GhostData) {
    this.frames = ghost.frames;
  }

  play(): void {
    this.idx = 0;
    this.startMs = performance.now();
    this.playing = true;
  }

  /** Call every render frame; returns current interpolated ghost position */
  update(): { x: number; y: number; headingRad: number; vehicleId: string } | null {
    if (!this.playing || this.frames.length === 0) return null;
    const elapsed = performance.now() - this.startMs;

    // Advance idx to the frame just past elapsed time
    while (this.idx < this.frames.length - 1 && (this.frames[this.idx + 1]?.t ?? 0) <= elapsed) {
      this.idx++;
    }

    const a = this.frames[this.idx];
    if (!a) return null;
    const b = this.frames[this.idx + 1];

    if (!b) {
      return { x: a.x, y: a.y, headingRad: a.h * Math.PI / 180, vehicleId: a.v };
    }

    const alpha = (elapsed - a.t) / (b.t - a.t);
    const ax = a.x + (b.x - a.x) * alpha;
    const ay = a.y + (b.y - a.y) * alpha;
    // Shortest-path heading interpolation
    let dh = b.h - a.h;
    if (dh > 180) dh -= 360;
    if (dh < -180) dh += 360;
    const h = (a.h + dh * alpha) * Math.PI / 180;

    return { x: ax, y: ay, headingRad: h, vehicleId: a.v };
  }

  stop(): void { this.playing = false; }
}
