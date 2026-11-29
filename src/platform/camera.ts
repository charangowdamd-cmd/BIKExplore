// CameraService — dead zone, look-ahead offset, whole-pixel snap.
// LOCKED spec (GDD §5):
//   dead zone 24×16 px
//   look-ahead up to 24 px in heading direction
//   whole-pixel snap (roundPixels already set on game; camera scroll must also snap)
//   clamped to map bounds
//   region transition: 0.4 s fade (handled by World scene, not here)

import Phaser from 'phaser';

export interface CameraConfig {
  /** Logical map width in pixels */
  mapW: number;
  /** Logical map height in pixels */
  mapH: number;
  deadZoneW?: number;    // default 24
  deadZoneH?: number;    // default 16
  lookAheadMax?: number; // default 24
  lookAheadLerp?: number;// 0–1 per frame; default 0.08
}

export class CameraService {
  private cam: Phaser.Cameras.Scene2D.Camera;
  private cfg: Required<CameraConfig>;
  private lookAheadX = 0;
  private lookAheadY = 0;

  constructor(cam: Phaser.Cameras.Scene2D.Camera, cfg: CameraConfig) {
    this.cam = cam;
    this.cfg = {
      deadZoneW:    cfg.deadZoneW    ?? 24,
      deadZoneH:    cfg.deadZoneH    ?? 16,
      lookAheadMax: cfg.lookAheadMax ?? 24,
      lookAheadLerp:cfg.lookAheadLerp?? 0.08,
      mapW: cfg.mapW,
      mapH: cfg.mapH,
    };

    cam.setBounds(0, 0, cfg.mapW, cfg.mapH);
    // We manage scrollX/Y manually; disable Phaser's follow
    cam.stopFollow();
  }

  /** Call every Phaser update with the rider's sim position and heading (radians). */
  update(posX: number, posY: number, headingRad: number, speed: number, maxSpeed: number): void {
    const { cam, cfg } = this;
    const speedFactor = Math.min(speed / Math.max(maxSpeed, 1), 1);

    // Smooth look-ahead toward heading direction
    const targetLAX = Math.cos(headingRad) * cfg.lookAheadMax * speedFactor;
    const targetLAY = Math.sin(headingRad) * cfg.lookAheadMax * speedFactor;
    const t = cfg.lookAheadLerp;
    this.lookAheadX += (targetLAX - this.lookAheadX) * t;
    this.lookAheadY += (targetLAY - this.lookAheadY) * t;

    // Centre the camera on rider + look-ahead
    const halfW = cam.width  / 2;
    const halfH = cam.height / 2;
    const targetScrollX = posX + this.lookAheadX - halfW;
    const targetScrollY = posY + this.lookAheadY - halfH;

    // Dead zone: only scroll when rider exits the dead zone
    const dzLeft  = cam.scrollX + halfW - cfg.deadZoneW / 2;
    const dzRight = cam.scrollX + halfW + cfg.deadZoneW / 2;
    const dzTop   = cam.scrollY + halfH - cfg.deadZoneH / 2;
    const dzBot   = cam.scrollY + halfH + cfg.deadZoneH / 2;

    let scrollX = cam.scrollX;
    let scrollY = cam.scrollY;

    if (posX < dzLeft)  scrollX = targetScrollX;
    if (posX > dzRight) scrollX = targetScrollX;
    if (posY < dzTop)   scrollY = targetScrollY;
    if (posY > dzBot)   scrollY = targetScrollY;

    // Clamp to map bounds
    scrollX = Math.max(0, Math.min(scrollX, cfg.mapW - cam.width));
    scrollY = Math.max(0, Math.min(scrollY, cfg.mapH - cam.height));

    // Whole-pixel snap (FR-07, GDD §5)
    cam.scrollX = Math.round(scrollX);
    cam.scrollY = Math.round(scrollY);
  }

  resize(mapW: number, mapH: number): void {
    this.cfg.mapW = mapW;
    this.cfg.mapH = mapH;
    this.cam.setBounds(0, 0, mapW, mapH);
  }
}
