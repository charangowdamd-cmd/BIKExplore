/**
 * TextureGen — generates pixel-art tile textures at runtime using Phaser Graphics.
 * Call generateAll(scene) once in Preload or World.create() before tiles are drawn.
 * All textures are 16×16 unless noted. No external assets required.
 */
import Phaser from 'phaser';

const T = 16; // tile size

function px(g: Phaser.GameObjects.Graphics, x: number, y: number, color: number): void {
  g.fillStyle(color, 1);
  g.fillRect(x, y, 1, 1);
}

function row(g: Phaser.GameObjects.Graphics, y: number, color: number, w = T): void {
  g.fillStyle(color, 1);
  g.fillRect(0, y, w, 1);
}

// ── Terrain tiles ───────────────────────────────────────────────────────────

function makePaved(scene: Phaser.Scene): void {
  if (scene.textures.exists('tile_paved')) return;
  const g = scene.add.graphics();
  // base asphalt
  g.fillStyle(0x4a4a52, 1); g.fillRect(0, 0, T, T);
  // faint centre line dashes
  g.fillStyle(0xf0d060, 1);
  g.fillRect(7, 0, 2, 4);
  g.fillRect(7, 10, 2, 4);
  // darker edge strips
  g.fillStyle(0x36363e, 1);
  row(g, 0, 0x36363e); row(g, T - 1, 0x36363e);
  // subtle texture
  g.fillStyle(0x525258, 1);
  g.fillRect(2, 5, 1, 1); g.fillRect(10, 2, 1, 1); g.fillRect(5, 11, 1, 1); g.fillRect(13, 8, 1, 1);
  g.generateTexture('tile_paved', T, T);
  g.destroy();
}

function makeDirt(scene: Phaser.Scene): void {
  if (scene.textures.exists('tile_dirt')) return;
  const g = scene.add.graphics();
  g.fillStyle(0x8b6420, 1); g.fillRect(0, 0, T, T);
  // rut lines
  g.fillStyle(0x6e4e10, 1);
  g.fillRect(0, 4, T, 1); g.fillRect(0, 11, T, 1);
  // pebbles / clods
  g.fillStyle(0xa07830, 1);
  g.fillRect(3, 2, 2, 1); g.fillRect(9, 7, 1, 2); g.fillRect(5, 13, 2, 1); g.fillRect(13, 3, 1, 1);
  g.fillStyle(0x6e4e10, 1);
  g.fillRect(1, 8, 1, 1); g.fillRect(12, 12, 1, 1);
  g.generateTexture('tile_dirt', T, T);
  g.destroy();
}

function makeTrail(scene: Phaser.Scene): void {
  if (scene.textures.exists('tile_trail')) return;
  const g = scene.add.graphics();
  // grass base
  g.fillStyle(0x4a7a28, 1); g.fillRect(0, 0, T, T);
  // narrow dirt path in centre
  g.fillStyle(0x8b6420, 1); g.fillRect(5, 0, 6, T);
  // grass tufts at edges
  g.fillStyle(0x3a6818, 1);
  px(g, 4, 1, 0x3a6818); px(g, 3, 4, 0x3a6818); px(g, 4, 9, 0x3a6818);
  px(g, 11, 2, 0x3a6818); px(g, 12, 7, 0x3a6818); px(g, 11, 13, 0x3a6818);
  // bright grass highlights
  g.fillStyle(0x5a9030, 1);
  px(g, 1, 3, 0x5a9030); px(g, 2, 8, 0x5a9030); px(g, 14, 5, 0x5a9030); px(g, 13, 11, 0x5a9030);
  g.generateTexture('tile_trail', T, T);
  g.destroy();
}

function makeGravel(scene: Phaser.Scene): void {
  if (scene.textures.exists('tile_gravel')) return;
  const g = scene.add.graphics();
  g.fillStyle(0x808080, 1); g.fillRect(0, 0, T, T);
  // pebble scatter
  const stones: [number, number, number][] = [[1,1,0x909090],[4,3,0x6a6a6a],[8,1,0x989898],[12,4,0x707070],
                   [2,7,0x6a6a6a],[6,8,0x9a9a9a],[10,6,0x686868],[14,9,0x929292],
                   [3,12,0x909090],[7,13,0x6e6e6e],[11,11,0x9e9e9e],[15,14,0x686868]];
  for (const [sx, sy, sc] of stones) px(g, sx, sy, sc);
  g.generateTexture('tile_gravel', T, T);
  g.destroy();
}

function makeGrass(scene: Phaser.Scene): void {
  if (scene.textures.exists('tile_grass')) return;
  const g = scene.add.graphics();
  g.fillStyle(0x4a8828, 1); g.fillRect(0, 0, T, T);
  // blade clusters
  const blades: [number, number, number][] = [
    [0,0,0x3a7020],[2,0,0x5a9830],[4,0,0x3a7020],[6,0,0x62a030],[8,0,0x3a7020],[10,0,0x5a9830],[12,0,0x3a7020],[14,0,0x5a9030],
    [1,4,0x5a9030],[3,3,0x3a7020],[5,5,0x62a030],[7,2,0x3a7020],[9,4,0x5a9830],[11,3,0x3a7020],[13,5,0x62a030],[15,2,0x5a9030],
    [0,8,0x3a7020],[2,9,0x62a030],[4,7,0x3a7020],[6,10,0x5a9830],[8,8,0x62a030],[10,9,0x3a7020],[12,7,0x5a9030],[14,10,0x3a7020],
    [1,13,0x5a9830],[3,12,0x3a7020],[5,14,0x62a030],[7,13,0x3a7020],[9,12,0x5a9030],[11,14,0x3a7020],[13,12,0x62a030],[15,13,0x3a7020],
  ];
  for (const [bx, by, bc] of blades) px(g, bx, by, bc);
  g.generateTexture('tile_grass', T, T);
  g.destroy();
}

function makeSand(scene: Phaser.Scene): void {
  if (scene.textures.exists('tile_sand')) return;
  const g = scene.add.graphics();
  g.fillStyle(0xd4b464, 1); g.fillRect(0, 0, T, T);
  // ripple lines
  g.fillStyle(0xbca050, 1);
  g.fillRect(0, 3, T, 1); g.fillRect(0, 9, T, 1); g.fillRect(0, 14, T, 1);
  // sparkle highlights
  g.fillStyle(0xe8cc80, 1);
  px(g, 2, 1, 0xe8cc80); px(g, 7, 5, 0xe8cc80); px(g, 11, 2, 0xe8cc80);
  px(g, 4, 11, 0xe8cc80); px(g, 14, 7, 0xe8cc80); px(g, 9, 13, 0xe8cc80);
  // shadows
  g.fillStyle(0xb89848, 1);
  px(g, 5, 4, 0xb89848); px(g, 1, 10, 0xb89848); px(g, 13, 11, 0xb89848);
  g.generateTexture('tile_sand', T, T);
  g.destroy();
}

function makeMud(scene: Phaser.Scene): void {
  if (scene.textures.exists('tile_mud')) return;
  const g = scene.add.graphics();
  g.fillStyle(0x5a3c20, 1); g.fillRect(0, 0, T, T);
  // wet sheen patches
  g.fillStyle(0x4a3018, 1);
  g.fillRect(2, 2, 4, 2); g.fillRect(9, 6, 5, 3); g.fillRect(1, 11, 6, 2);
  // puddle reflections
  g.fillStyle(0x6070a0, 1);
  g.fillRect(3, 2, 2, 1); g.fillRect(10, 7, 3, 1); g.fillRect(2, 12, 4, 1);
  // lumps
  g.fillStyle(0x704828, 1);
  px(g, 7, 2, 0x704828); px(g, 1, 7, 0x704828); px(g, 12, 13, 0x704828); px(g, 6, 10, 0x704828);
  g.generateTexture('tile_mud', T, T);
  g.destroy();
}

// ── Props ───────────────────────────────────────────────────────────────────

function makeTree(scene: Phaser.Scene): void {
  if (scene.textures.exists('prop_tree')) return;
  const g = scene.add.graphics();
  const W = 16; const H = 24;
  // trunk
  g.fillStyle(0x704830, 1); g.fillRect(6, 16, 4, 8);
  // foliage layers (bottom → top, lighter at top)
  g.fillStyle(0x2a6010, 1); g.fillRect(2, 12, 12, 6);
  g.fillStyle(0x347818, 1); g.fillRect(3, 7,  10, 7);
  g.fillStyle(0x3a8820, 1); g.fillRect(5, 3,  6,  6);
  g.fillStyle(0x4a9828, 1); g.fillRect(6, 1,  4,  4);
  // highlights
  g.fillStyle(0x5aaa30, 1);
  px(g, 6, 3, 0x5aaa30); px(g, 8, 1, 0x5aaa30); px(g, 5, 7, 0x5aaa30); px(g, 11, 8, 0x5aaa30);
  // dark outline bottom
  g.fillStyle(0x1a3808, 1);
  row(g, H - 1, 0x1a3808, W);
  g.generateTexture('prop_tree', W, H);
  g.destroy();
}

function makePalmTree(scene: Phaser.Scene): void {
  if (scene.textures.exists('prop_palm')) return;
  const g = scene.add.graphics();
  const W = 20; const H = 28;
  // trunk
  g.fillStyle(0x9a7840, 1); g.fillRect(9, 10, 3, 18);
  g.fillStyle(0x7a5820, 1); g.fillRect(10, 12, 1, 14); // shadow
  // fronds
  const fronds: [number, number, number, number][] = [
    [9, 8, -6, -4], [9, 8, 6, -4], [9, 8, -8, 0], [9, 8, 8, 0],
    [9, 8, -4, -6], [9, 8, 4, -6], [9, 8, 0, -8],
  ];
  g.fillStyle(0x2a7818, 1);
  for (const [fx, fy, dx, dy] of fronds) {
    const steps = 5;
    for (let i = 0; i < steps; i++) {
      g.fillRect(
        Math.round(fx + (dx * i) / steps),
        Math.round(fy + (dy * i) / steps),
        2, 1
      );
    }
  }
  g.fillStyle(0x3a9820, 1);
  px(g, 9, 7, 0x3a9820); px(g, 10, 6, 0x3a9820); px(g, 11, 7, 0x3a9820);
  g.generateTexture('prop_palm', W, H);
  g.destroy();
}

function makeHouse(scene: Phaser.Scene): void {
  if (scene.textures.exists('prop_house')) return;
  const g = scene.add.graphics();
  const W = 32; const H = 24;
  // walls
  g.fillStyle(0xf0d8a0, 1); g.fillRect(2, 10, 28, 14);
  // roof (terracotta)
  g.fillStyle(0xc05030, 1);
  g.fillTriangle(0, 11, 16, 1, 32, 11);
  g.fillStyle(0xa03820, 1);
  g.fillRect(0, 9, 32, 2); // eave shadow
  // door
  g.fillStyle(0x704828, 1); g.fillRect(13, 15, 6, 9);
  // windows
  g.fillStyle(0x80c8e8, 1); g.fillRect(4, 13, 6, 5); g.fillRect(22, 13, 6, 5);
  // window frames
  g.fillStyle(0xd0b880, 1);
  g.fillRect(4, 13, 6, 1); g.fillRect(4, 13, 1, 5);
  g.fillRect(22, 13, 6, 1); g.fillRect(22, 13, 1, 5);
  // outline
  g.fillStyle(0x2a1808, 1);
  g.fillRect(2, 10, 28, 1); g.fillRect(2, 23, 28, 1);
  g.fillRect(2, 10, 1, 14); g.fillRect(29, 10, 1, 14);
  g.generateTexture('prop_house', W, H);
  g.destroy();
}

function makeTeaStall(scene: Phaser.Scene): void {
  if (scene.textures.exists('prop_teastall')) return;
  const g = scene.add.graphics();
  const W = 28; const H = 20;
  // base counter
  g.fillStyle(0xd0a860, 1); g.fillRect(2, 10, 24, 10);
  // awning
  g.fillStyle(0xe03028, 1); g.fillRect(0, 6, 28, 5);
  // awning stripes
  g.fillStyle(0xf05040, 1);
  for (let i = 0; i < 7; i++) g.fillRect(i * 4, 6, 2, 5);
  // awning fringe
  g.fillStyle(0xf07858, 1);
  for (let i = 0; i < 7; i++) px(g, i * 4 + 1, 10, 0xf07858);
  // cups on counter
  g.fillStyle(0xf0f0d0, 1);
  g.fillRect(5, 8, 2, 3); g.fillRect(10, 8, 2, 3); g.fillRect(15, 8, 2, 3);
  // steam
  g.fillStyle(0xe8e8e8, 0.7);
  px(g, 5, 7, 0xdddddd); px(g, 11, 6, 0xdddddd); px(g, 16, 7, 0xdddddd);
  // text sign
  g.fillStyle(0xf0e860, 1);
  g.fillRect(8, 3, 12, 4);
  g.fillStyle(0x1a1008, 1);
  g.fillRect(8, 3, 12, 1);
  g.generateTexture('prop_teastall', W, H);
  g.destroy();
}

function makeBridge(scene: Phaser.Scene): void {
  if (scene.textures.exists('prop_bridge')) return;
  const g = scene.add.graphics();
  const W = 32; const H = 16;
  // planks
  g.fillStyle(0xa07840, 1); g.fillRect(0, 6, 32, 10);
  // plank lines
  g.fillStyle(0x805c28, 1);
  for (let i = 0; i < 4; i++) g.fillRect(0, 6 + i * 2, 32, 1);
  // railings
  g.fillStyle(0xc09050, 1);
  g.fillRect(0, 4, 32, 2); g.fillRect(0, 15, 32, 1);
  // posts
  g.fillStyle(0x906030, 1);
  for (let i = 0; i <= 4; i++) g.fillRect(i * 8, 2, 2, 14);
  // ropes / cables
  g.fillStyle(0xd0a860, 1);
  g.fillRect(0, 3, 32, 1);
  g.generateTexture('prop_bridge', W, H);
  g.destroy();
}

function makeRiver(scene: Phaser.Scene): void {
  if (scene.textures.exists('prop_river')) return;
  const g = scene.add.graphics();
  const W = 64; const H = 24;
  // water base
  g.fillStyle(0x2868b8, 1); g.fillRect(0, 0, W, H);
  // ripple waves
  g.fillStyle(0x3888d8, 1);
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 8; j++) {
      g.fillRect(j * 8 + (i % 2) * 4, i * 6 + 2, 5, 1);
    }
  }
  // foam/highlight
  g.fillStyle(0x80b8f0, 1);
  g.fillRect(0, 0, W, 2); // top shine
  for (let j = 0; j < 8; j++) px(g, j * 8 + 2, 5, 0x80b8f0);
  // dark water shadows
  g.fillStyle(0x1848a0, 1);
  g.fillRect(0, H - 3, W, 3);
  g.generateTexture('prop_river', W, H);
  g.destroy();
}

function makeSignpost(scene: Phaser.Scene): void {
  if (scene.textures.exists('prop_sign')) return;
  const g = scene.add.graphics();
  const W = 20; const H = 24;
  g.fillStyle(0x906030, 1); g.fillRect(9, 10, 3, 14); // post
  g.fillStyle(0xf0e070, 1); g.fillRect(0, 2, 20, 10); // board
  g.fillStyle(0xd8c048, 1); // board shadow
  g.fillRect(0, 11, 20, 1);
  g.fillStyle(0x1a1008, 1); // border
  g.fillRect(0, 2, 20, 1); g.fillRect(0, 11, 20, 1);
  g.fillRect(0, 2, 1, 10); g.fillRect(19, 2, 1, 10);
  g.generateTexture('prop_sign', W, H);
  g.destroy();
}

function makeMountain(scene: Phaser.Scene): void {
  if (scene.textures.exists('prop_mountain')) return;
  const g = scene.add.graphics();
  const W = 48; const H = 32;
  // main peak
  g.fillStyle(0x607080, 1);
  g.fillTriangle(24, 0, 0, 32, 48, 32);
  // snow cap
  g.fillStyle(0xe8f0f8, 1);
  g.fillTriangle(24, 0, 16, 10, 32, 10);
  // shadow side
  g.fillStyle(0x485868, 1);
  g.fillTriangle(24, 0, 24, 32, 48, 32);
  // rock detail
  g.fillStyle(0x506070, 1);
  g.fillRect(10, 20, 4, 3); g.fillRect(30, 18, 5, 2); g.fillRect(18, 15, 3, 2);
  g.generateTexture('prop_mountain', W, H);
  g.destroy();
}

function makeCloud(scene: Phaser.Scene): void {
  if (scene.textures.exists('prop_cloud')) return;
  const g = scene.add.graphics();
  const W = 40; const H = 16;
  g.fillStyle(0xf0f4f8, 1);
  g.fillEllipse(14, 10, 20, 12);
  g.fillEllipse(24, 10, 24, 12);
  g.fillEllipse(20, 8, 20, 12);
  g.fillEllipse(10, 11, 16, 10);
  g.fillEllipse(30, 11, 16, 10);
  g.fillStyle(0xd8dce8, 1); // shadow bottom
  g.fillRect(4, 13, 32, 2);
  g.generateTexture('prop_cloud', W, H);
  g.destroy();
}

function makeSky(scene: Phaser.Scene): void {
  if (scene.textures.exists('prop_sky')) return;
  const g = scene.add.graphics();
  const W = 1; const H = 64;
  // gradient: pale blue top → warm horizon
  const stops: [number, number][] = [
    [0, 0x7ab8e8], [16, 0x90c8f0], [32, 0xb0d8f8], [48, 0xd0e8f8], [56, 0xe8c880], [64, 0xf0a860],
  ];
  for (let y = 0; y < H; y++) {
    let lo = stops[0]!; let hi = stops[stops.length - 1]!;
    for (let i = 0; i < stops.length - 1; i++) {
      if (y >= stops[i]![0] && y < stops[i + 1]![0]) { lo = stops[i]!; hi = stops[i + 1]!; break; }
    }
    const t = (y - lo[0]) / Math.max(1, hi[0] - lo[0]);
    const r = Math.round(((lo[1] >> 16) & 0xff) * (1 - t) + ((hi[1] >> 16) & 0xff) * t);
    const gg2 = Math.round(((lo[1] >> 8) & 0xff) * (1 - t) + ((hi[1] >> 8) & 0xff) * t);
    const b = Math.round((lo[1] & 0xff) * (1 - t) + (hi[1] & 0xff) * t);
    g.fillStyle((r << 16) | (gg2 << 8) | b, 1);
    g.fillRect(0, y, 1, 1);
  }
  g.generateTexture('prop_sky', W, H);
  g.destroy();
}

// ── Vehicle sprites (top-down, 24×14) ──────────────────────────────────────

function makeCycleSprite(scene: Phaser.Scene): void {
  if (scene.textures.exists('vehicle_cycle')) return;
  const g = scene.add.graphics();
  const W = 20; const H = 10;
  // wheels
  g.fillStyle(0x1a1a1a, 1); g.fillRect(0, 3, 4, 4); g.fillRect(16, 3, 4, 4);
  g.fillStyle(0x888888, 1); g.fillRect(1, 4, 2, 2); g.fillRect(17, 4, 2, 2);
  // frame
  g.fillStyle(0x60c8f0, 1); // light blue
  g.fillRect(4, 4, 12, 2);
  g.fillRect(5, 2, 2, 4); g.fillRect(13, 2, 2, 4);
  // handlebar
  g.fillStyle(0xd0d0d0, 1); g.fillRect(2, 2, 4, 1); g.fillRect(14, 2, 4, 1);
  // rider
  g.fillStyle(0xf0a060, 1); g.fillRect(8, 1, 4, 3); // body
  g.fillStyle(0x2868b8, 1); g.fillRect(8, 4, 4, 3); // legs
  g.fillStyle(0xf8c880, 1); g.fillRect(9, 0, 2, 2); // head
  g.fillStyle(0x1a3888, 1); g.fillRect(9, 0, 2, 1); // helmet
  g.generateTexture('vehicle_cycle', W, H);
  g.destroy();
}

function makeMopedSprite(scene: Phaser.Scene): void {
  if (scene.textures.exists('vehicle_moped')) return;
  const g = scene.add.graphics();
  const W = 22; const H = 11;
  // wheels
  g.fillStyle(0x1a1a1a, 1); g.fillRect(0, 4, 5, 5); g.fillRect(17, 4, 5, 5);
  g.fillStyle(0x888888, 1); g.fillRect(1, 5, 3, 3); g.fillRect(18, 5, 3, 3);
  // body / fairings
  g.fillStyle(0xf0e060, 1);
  g.fillRect(4, 3, 14, 5);
  g.fillRect(5, 2, 12, 2);
  // windshield
  g.fillStyle(0x90d8f0, 1); g.fillRect(14, 1, 4, 4);
  // exhaust
  g.fillStyle(0x808080, 1); g.fillRect(3, 7, 3, 1);
  // rider
  g.fillStyle(0xf8c880, 1); g.fillRect(10, 0, 3, 2);
  g.fillStyle(0xe03828, 1); g.fillRect(10, 0, 3, 1); // red helmet
  g.fillStyle(0xf0a060, 1); g.fillRect(9, 2, 5, 3);
  g.fillStyle(0x2a2a60, 1); g.fillRect(9, 5, 5, 3);
  g.generateTexture('vehicle_moped', W, H);
  g.destroy();
}

function makeBikeSprite(scene: Phaser.Scene): void {
  if (scene.textures.exists('vehicle_bike')) return;
  const g = scene.add.graphics();
  const W = 26; const H = 12;
  // wheels
  g.fillStyle(0x1a1a1a, 1); g.fillRect(0, 4, 6, 6); g.fillRect(20, 4, 6, 6);
  g.fillStyle(0x606060, 1); g.fillRect(1, 5, 4, 4); g.fillRect(21, 5, 4, 4);
  g.fillStyle(0x1a1a1a, 1); g.fillRect(2, 6, 2, 2); g.fillRect(22, 6, 2, 2);
  // body
  g.fillStyle(0xf07020, 1);
  g.fillRect(5, 3, 16, 6);
  g.fillRect(6, 2, 14, 2);
  // tank
  g.fillStyle(0xd05010, 1); g.fillRect(10, 2, 7, 5);
  // windshield
  g.fillStyle(0x90d8f0, 1); g.fillRect(17, 1, 4, 5);
  // exhaust pipes
  g.fillStyle(0xb0b0b0, 1); g.fillRect(4, 8, 5, 1); g.fillRect(5, 9, 4, 1);
  g.fillStyle(0x808080, 1); g.fillRect(4, 10, 6, 1);
  // rider
  g.fillStyle(0xf8c880, 1); g.fillRect(12, 0, 3, 2);
  g.fillStyle(0x1a3888, 1); g.fillRect(12, 0, 3, 1); // blue helmet
  g.fillStyle(0xf0a060, 1); g.fillRect(11, 2, 5, 3);
  g.fillStyle(0x2a2a2a, 1); g.fillRect(11, 5, 5, 4); // dark jacket
  g.generateTexture('vehicle_bike', W, H);
  g.destroy();
}

function makeAdventureSprite(scene: Phaser.Scene): void {
  if (scene.textures.exists('vehicle_adventure')) return;
  const g = scene.add.graphics();
  const W = 28; const H = 14;
  // chunky off-road wheels
  g.fillStyle(0x1a1a1a, 1); g.fillRect(0, 4, 7, 7); g.fillRect(21, 4, 7, 7);
  g.fillStyle(0x505050, 1); g.fillRect(1, 5, 5, 5); g.fillRect(22, 5, 5, 5);
  g.fillStyle(0x1a1a1a, 1); g.fillRect(2, 6, 3, 3); g.fillRect(23, 6, 3, 3);
  // body — olive green
  g.fillStyle(0x50d060, 1);
  g.fillRect(6, 3, 16, 7);
  g.fillRect(7, 2, 14, 2);
  // luggage bags
  g.fillStyle(0x3a9848, 1);
  g.fillRect(5, 6, 4, 4); g.fillRect(19, 6, 4, 4);
  // windshield
  g.fillStyle(0x90d8f0, 1); g.fillRect(18, 1, 5, 6);
  // headlight
  g.fillStyle(0xf0f0a0, 1); g.fillRect(21, 4, 4, 2);
  // crash bars
  g.fillStyle(0xa0a0a0, 1);
  g.fillRect(5, 2, 1, 8); g.fillRect(21, 2, 1, 8);
  // exhaust
  g.fillStyle(0xb0b0b0, 1); g.fillRect(5, 9, 6, 1); g.fillRect(5, 10, 5, 1);
  // rider — adventure gear
  g.fillStyle(0xf8c880, 1); g.fillRect(13, 0, 3, 2);
  g.fillStyle(0x2a7830, 1); g.fillRect(13, 0, 3, 1); // green helmet
  g.fillStyle(0xd09050, 1); g.fillRect(12, 2, 5, 3); // tan jacket
  g.fillStyle(0x503820, 1); g.fillRect(12, 5, 5, 5); // dark pants
  g.generateTexture('vehicle_adventure', W, H);
  g.destroy();
}

// ── HUD elements ─────────────────────────────────────────────────────────

function makeGateIcon(scene: Phaser.Scene, key: string, color: number): void {
  if (scene.textures.exists(key)) return;
  const g = scene.add.graphics();
  const S = 8;
  g.fillStyle(color, 1); g.fillRect(0, 0, S, S);
  g.fillStyle(0x000000, 0.4);
  g.fillRect(0, 0, S, 1); g.fillRect(0, 0, 1, S);
  g.fillRect(S - 1, 0, 1, S); g.fillRect(0, S - 1, S, 1);
  g.generateTexture(key, S, S);
  g.destroy();
}

// ── Public API ──────────────────────────────────────────────────────────────

export function generateAll(scene: Phaser.Scene): void {
  makePaved(scene);
  makeDirt(scene);
  makeTrail(scene);
  makeGravel(scene);
  makeGrass(scene);
  makeSand(scene);
  makeMud(scene);

  makeTree(scene);
  makePalmTree(scene);
  makeHouse(scene);
  makeTeaStall(scene);
  makeBridge(scene);
  makeRiver(scene);
  makeSignpost(scene);
  makeMountain(scene);
  makeCloud(scene);
  makeSky(scene);

  makeCycleSprite(scene);
  makeMopedSprite(scene);
  makeBikeSprite(scene);
  makeAdventureSprite(scene);

  makeGateIcon(scene, 'gate_icon_narrow', 0x60c8f0);
  makeGateIcon(scene, 'gate_icon_weight', 0xd4b464);
  makeGateIcon(scene, 'gate_icon_ford',   0x4080c0);
  makeGateIcon(scene, 'gate_icon_gap',    0xf07020);
  makeGateIcon(scene, 'gate_icon_surface',0x5a4030);
}

export const TERRAIN_TILE_KEY: Record<string, string> = {
  paved: 'tile_paved',
  dirt:  'tile_dirt',
  trail: 'tile_trail',
  gravel:'tile_gravel',
  grass: 'tile_grass',
  sand:  'tile_sand',
  mud:   'tile_mud',
};

export const VEHICLE_SPRITE_KEY: Record<string, string> = {
  cycle:     'vehicle_cycle',
  moped:     'vehicle_moped',
  bike:      'vehicle_bike',
  adventure: 'vehicle_adventure',
};
