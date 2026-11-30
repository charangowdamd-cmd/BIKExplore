/**
 * TextureGen — procedural 16-bit 2.5D pixel-art textures generated at boot.
 * Uses the locked 48-colour palette from src/ui/theme.ts.
 * Generates:
 *  - Rich 16×16 terrain tiles + animated water + 3/4 cliff walls
 *  - 3/4 perspective props (houses, tea stall, trees, palms, bridge, signs, rocks, fences)
 *  - 8-directional 28×28 3/4-perspective vehicle+rider sprites (5 poses + flipX)
 *  - HUD icons (checkered flag, gold coin, drop shadow)
 */
import Phaser from 'phaser';
import { C } from '../ui/theme';

const T = 16;

function hex(s: string): number {
  return parseInt(s.slice(1), 16);
}

const P = {
  outline:    hex(C.outlineBlack),
  indigo:     hex(C.outlineIndigo),
  umber:      hex(C.outlineUmber),
  roadDark:   hex(C.roadDark),
  roadMid:    hex(C.roadMid),
  gravel:     hex(C.gravel),
  markWhite:  hex(C.roadMarkWhite),
  markYellow: hex(C.roadMarkYellow),
  mud:        hex(C.mud),
  dirt:       hex(C.dirt),
  trail:      hex(C.trail),
  sand:       hex(C.sand),
  grassDark:  hex(C.grassDark),
  grass:      hex(C.grass),
  grassLight: hex(C.grassLight),
  forestDark: hex(C.forestDark),
  forestMid:  hex(C.forestMid),
  forestLight:hex(C.forestLight),
  waterDark:  hex(C.waterDark),
  waterMid:   hex(C.waterMid),
  waterLight: hex(C.waterLight),
  rockDark:   hex(C.rockDark),
  rockMid:    hex(C.rockMid),
  rockWarm:   hex(C.rockWarm),
  navy:       hex(C.uiNavy),
  borderGold: hex(C.uiBorderGold),
  borderLight:hex(C.uiBorderLight),
  coinGold:   hex(C.coinGold),
  coinShadow: hex(C.coinShadow),
  accentRed:  hex(C.accentRed),
  skinLight:  hex(C.skinLight),
  skinWarm:   hex(C.skinWarm),
  riderBlue:  hex(C.riderBlue),
  riderRed:   hex(C.riderRed),
  riderYellow:hex(C.riderYellow),
  riderGreen: hex(C.riderGreen),
  riderWhite: hex(C.riderWhite),
  metalHi:    hex(C.metalHighlight),
  metalMid:   hex(C.metalMid),
  metalDark:  hex(C.metalDark),
};

function px(g: Phaser.GameObjects.Graphics, x: number, y: number, color: number, w = 1, h = 1): void {
  g.fillStyle(color, 1);
  g.fillRect(x, y, w, h);
}

function makeTex(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (g: Phaser.GameObjects.Graphics) => void,
): void {
  if (scene.textures.exists(key)) return;
  const g = scene.add.graphics();
  draw(g);
  g.generateTexture(key, w, h);
  g.destroy();
}

// ── 16×16 Terrain Tiles ──────────────────────────────────────────────────────

function buildTerrains(scene: Phaser.Scene): void {
  // Paved road: rich asphalt + subtle grain + edge curb shading
  makeTex(scene, 'tile_paved', T, T, g => {
    px(g, 0, 0, P.roadMid, T, T);
    px(g, 0, 0, P.roadDark, T, 1);
    px(g, 0, T - 1, P.roadDark, T, 1);
    const specks: [number, number, number][] = [
      [2, 3, P.roadDark], [6, 2, P.gravel], [11, 4, P.roadDark], [14, 2, P.gravel],
      [4, 7, P.gravel], [9, 9, P.roadDark], [13, 8, P.roadDark], [1, 12, P.gravel],
      [7, 13, P.roadDark], [12, 14, P.gravel], [5, 11, P.roadDark], [15, 6, P.roadDark],
    ];
    for (const [x, y, c] of specks) px(g, x, y, c);
  });

  // Dirt road: warm 3-tone earth with wheel ruts & pebbles
  makeTex(scene, 'tile_dirt', T, T, g => {
    px(g, 0, 0, P.dirt, T, T);
    px(g, 0, 3, P.umber, T, 2);
    px(g, 0, 11, P.umber, T, 2);
    px(g, 0, 5, P.sand, T, 1);
    const clods: [number, number, number][] = [
      [2, 1, P.sand], [7, 2, P.umber], [13, 1, P.sand],
      [4, 7, P.umber], [9, 8, P.sand], [14, 9, P.umber],
      [1, 14, P.sand], [10, 14, P.umber], [6, 15, P.sand],
    ];
    for (const [x, y, c] of clods) px(g, x, y, c, 2, 1);
  });

  // Forest trail: mossy grass borders with warm beaten dirt centre
  makeTex(scene, 'tile_trail', T, T, g => {
    px(g, 0, 0, P.trail, T, T);
    px(g, 0, 0, P.grassDark, T, 3);
    px(g, 0, 13, P.grassDark, T, 3);
    px(g, 0, 3, P.grass, T, 1);
    px(g, 0, 12, P.grass, T, 1);
    px(g, 2, 6, P.dirt, 5, 2);
    px(g, 9, 8, P.dirt, 6, 2);
    px(g, 4, 10, P.umber, 3, 1);
    px(g, 11, 5, P.sand, 2, 1);
  });

  // Gravel: textured stone chips
  makeTex(scene, 'tile_gravel', T, T, g => {
    px(g, 0, 0, P.gravel, T, T);
    const stones: [number, number, number, number][] = [
      [1, 1, P.rockMid, 2], [5, 2, P.markWhite, 2], [10, 1, P.rockDark, 2], [13, 3, P.rockMid, 2],
      [2, 6, P.rockDark, 2], [7, 5, P.markWhite, 1], [9, 7, P.rockMid, 2], [14, 8, P.rockDark, 2],
      [0, 11, P.markWhite, 2], [4, 10, P.rockMid, 2], [8, 12, P.rockDark, 2], [12, 13, P.markWhite, 2],
      [3, 14, P.rockDark, 2], [10, 15, P.rockMid, 2],
    ];
    for (const [x, y, c, w] of stones) px(g, x, y, c, w, 1);
  });

  // Lush grass: 3-tone blades + wildflowers
  makeTex(scene, 'tile_grass', T, T, g => {
    px(g, 0, 0, P.grass, T, T);
    const tufts: [number, number, number][] = [
      [1, 2, P.grassDark], [2, 1, P.grassLight], [6, 3, P.grassDark], [7, 2, P.grassLight],
      [12, 1, P.grassDark], [13, 2, P.grassLight], [3, 7, P.grassDark], [4, 6, P.grassLight],
      [9, 8, P.grassDark], [10, 7, P.grassLight], [14, 9, P.grassDark], [15, 8, P.grassLight],
      [2, 13, P.grassDark], [3, 12, P.grassLight], [8, 14, P.grassDark], [9, 13, P.grassLight],
      [13, 12, P.grassDark], [14, 11, P.grassLight],
    ];
    for (const [x, y, c] of tufts) px(g, x, y, c, 1, 2);
    // tiny wildflower dots
    px(g, 11, 4, P.markYellow);
    px(g, 5, 11, P.markWhite);
  });

  // Sand: warm desert/beach ripples with sunlit crests
  makeTex(scene, 'tile_sand', T, T, g => {
    px(g, 0, 0, P.sand, T, T);
    px(g, 0, 3, P.rockWarm, T, 1);
    px(g, 2, 2, P.markWhite, 5, 1);
    px(g, 9, 3, P.dirt, 4, 1);
    px(g, 0, 9, P.rockWarm, T, 1);
    px(g, 7, 8, P.markWhite, 6, 1);
    px(g, 1, 9, P.dirt, 4, 1);
    px(g, 0, 14, P.rockWarm, T, 1);
    px(g, 4, 13, P.markWhite, 5, 1);
  });

  // Mud: wet bog with dark rim & reflective water puddles
  makeTex(scene, 'tile_mud', T, T, g => {
    px(g, 0, 0, P.mud, T, T);
    px(g, 2, 2, P.umber, 6, 4);
    px(g, 3, 3, P.waterDark, 4, 2);
    px(g, 4, 3, P.waterLight, 2, 1);
    px(g, 9, 9, P.umber, 6, 5);
    px(g, 10, 10, P.waterDark, 4, 3);
    px(g, 11, 10, P.waterMid, 2, 1);
    px(g, 1, 11, P.dirt, 3, 2);
    px(g, 11, 3, P.dirt, 3, 1);
  });

  // Water frames (animated)
  for (let frame = 0; frame < 2; frame++) {
    makeTex(scene, `tile_water_${frame}`, T, T, g => {
      px(g, 0, 0, P.waterMid, T, T);
      const off = frame * 4;
      px(g, (2 + off) % 14, 3, P.waterLight, 4, 1);
      px(g, (8 + off) % 13, 7, P.waterDark, 5, 1);
      px(g, (4 + off) % 13, 11, P.waterLight, 4, 1);
      px(g, (10 + off) % 14, 14, P.waterDark, 4, 1);
      if (frame === 0) px(g, 6, 3, P.markWhite, 2, 1);
      else px(g, 10, 11, P.markWhite, 2, 1);
    });
  }

  // 3/4 Cliff face (for slope wall)
  makeTex(scene, 'tile_cliff', T, T, g => {
    px(g, 0, 0, P.rockDark, T, T);
    px(g, 0, 0, P.rockMid, T, 3);
    px(g, 1, 4, P.rockMid, 6, 4);
    px(g, 9, 3, P.rockMid, 6, 5);
    px(g, 2, 10, P.rockMid, 5, 4);
    px(g, 8, 9, P.rockMid, 7, 5);
    px(g, 0, 0, P.outline, T, 1);
    px(g, 7, 3, P.outline, 1, 12);
    px(g, 1, 9, P.rockWarm, 4, 1);
    px(g, 9, 8, P.rockWarm, 5, 1);
  });
}

// ── 3/4 Perspective Props ────────────────────────────────────────────────────

function buildProps(scene: Phaser.Scene): void {
  // 3/4 Lush Forest Tree (24×32) with dark outline, 3 foliage tiers, trunk & shadow
  makeTex(scene, 'prop_tree', 24, 32, g => {
    g.fillStyle(P.outline, 0.35);
    g.fillEllipse(12, 29, 16, 6);
    // trunk
    px(g, 9, 20, P.outline, 6, 10);
    px(g, 10, 20, P.umber, 4, 9);
    px(g, 11, 20, P.dirt, 2, 8);
    // foliage silhouette
    g.fillStyle(P.outline, 1);
    g.fillCircle(12, 14, 10);
    g.fillCircle(7, 16, 6);
    g.fillCircle(17, 16, 6);
    g.fillCircle(12, 8, 7);
    // dark shade
    g.fillStyle(P.forestDark, 1);
    g.fillCircle(12, 14, 9);
    g.fillCircle(7, 16, 5);
    g.fillCircle(17, 16, 5);
    g.fillCircle(12, 8, 6);
    // mid foliage
    g.fillStyle(P.forestMid, 1);
    g.fillCircle(11, 12, 7);
    g.fillCircle(7, 14, 4);
    g.fillCircle(16, 14, 4);
    g.fillCircle(11, 7, 5);
    // sunlit top highlights
    g.fillStyle(P.forestLight, 1);
    g.fillCircle(10, 6, 3);
    g.fillCircle(7, 12, 2);
    g.fillCircle(14, 10, 2);
  });

  // 3/4 Palm Tree (24×34)
  makeTex(scene, 'prop_palm', 24, 34, g => {
    g.fillStyle(P.outline, 0.35);
    g.fillEllipse(12, 31, 14, 5);
    // curved trunk
    for (let y = 11; y < 31; y++) {
      const x = Math.round(11 + Math.sin((y - 11) * 0.15) * 2);
      px(g, x - 1, y, P.outline, 4, 1);
      px(g, x, y, y % 3 === 0 ? P.umber : P.dirt, 2, 1);
    }
    // fronds
    const fronds: [number, number][] = [[-8, -2], [8, -2], [-9, 3], [9, 3], [-5, -6], [5, -6], [0, -7]];
    for (const [dx, dy] of fronds) {
      for (let i = 0; i <= 6; i++) {
        const fx = Math.round(12 + (dx * i) / 6);
        const fy = Math.round(10 + (dy * i) / 6 + (i * i) * 0.08);
        px(g, fx - 1, fy - 1, P.outline, 4, 3);
        px(g, fx, fy, i < 3 ? P.forestLight : P.forestMid, 2, 2);
      }
    }
  });

  // 3/4 Village House (48×42) — pitched terracotta roof, eave shadow, cream walls, door & windows
  makeTex(scene, 'prop_house', 48, 42, g => {
    g.fillStyle(P.outline, 0.35);
    g.fillRect(3, 37, 42, 5);
    // walls
    px(g, 5, 19, P.outline, 38, 20);
    px(g, 6, 20, P.sand, 36, 18);
    px(g, 6, 20, P.rockWarm, 36, 3); // under-eave shadow
    // timber posts
    px(g, 6, 20, P.umber, 2, 18);
    px(g, 40, 20, P.umber, 2, 18);
    // door
    px(g, 20, 26, P.outline, 8, 12);
    px(g, 21, 27, P.umber, 6, 11);
    px(g, 25, 32, P.coinGold, 1, 1);
    // windows
    for (const wx of [10, 32]) {
      px(g, wx, 24, P.outline, 6, 6);
      px(g, wx + 1, 25, P.waterLight, 4, 4);
      px(g, wx + 2, 25, P.markWhite, 1, 2);
    }
    // pitched roof (3/4 trapezoid)
    for (let y = 0; y < 18; y++) {
      const inset = Math.max(0, 14 - y);
      const w = 48 - inset * 2;
      px(g, inset, 2 + y, P.outline, w, 1);
      if (y > 0 && y < 17) {
        const tileColor = y % 3 === 0 ? P.umber : P.accentRed;
        px(g, inset + 1, 2 + y, tileColor, w - 2, 1);
      }
    }
    px(g, 14, 3, P.riderYellow, 20, 1); // ridge highlight
  });

  // 3/4 Roadside Tea Stall (40×32) — striped awning, counter, cups, vendor
  makeTex(scene, 'prop_teastall', 40, 32, g => {
    g.fillStyle(P.outline, 0.35);
    g.fillRect(2, 28, 36, 4);
    // back wall & posts
    px(g, 4, 12, P.outline, 32, 17);
    px(g, 5, 13, P.umber, 30, 15);
    // vendor behind counter
    px(g, 17, 14, P.skinWarm, 4, 4);
    px(g, 16, 18, P.riderWhite, 6, 4);
    // front counter
    px(g, 4, 21, P.outline, 32, 8);
    px(g, 5, 22, P.dirt, 30, 6);
    px(g, 5, 21, P.sand, 30, 2);
    // cups
    px(g, 10, 19, P.markWhite, 2, 2);
    px(g, 14, 19, P.markWhite, 2, 2);
    px(g, 26, 19, P.coinGold, 3, 2);
    // striped awning
    px(g, 2, 4, P.outline, 36, 10);
    for (let x = 3; x < 37; x += 4) {
      px(g, x, 5, P.accentRed, 2, 8);
      px(g, x + 2, 5, P.markWhite, 2, 8);
    }
    px(g, 3, 12, P.rockDark, 34, 1);
  });

  // 3/4 Wooden Bridge (36×28)
  makeTex(scene, 'prop_bridge', 36, 28, g => {
    px(g, 0, 6, P.outline, 36, 16);
    px(g, 0, 7, P.dirt, 36, 14);
    for (let x = 2; x < 36; x += 4) {
      px(g, x, 7, P.umber, 1, 14);
    }
    // railings + posts
    px(g, 0, 3, P.outline, 36, 3);
    px(g, 0, 4, P.sand, 36, 1);
    px(g, 0, 21, P.outline, 36, 3);
    px(g, 0, 22, P.sand, 36, 1);
    for (let x = 1; x < 35; x += 11) {
      px(g, x, 1, P.outline, 3, 24);
      px(g, x + 1, 2, P.umber, 1, 22);
    }
  });

  // 3/4 Signpost (16×22)
  makeTex(scene, 'prop_sign', 16, 22, g => {
    g.fillStyle(P.outline, 0.35);
    g.fillEllipse(8, 20, 8, 3);
    px(g, 6, 10, P.outline, 4, 10);
    px(g, 7, 10, P.umber, 2, 9);
    px(g, 1, 2, P.outline, 14, 10);
    px(g, 2, 3, P.borderGold, 12, 8);
    px(g, 3, 5, P.umber, 10, 1);
    px(g, 3, 7, P.umber, 7, 1);
  });

  // 3/4 Rock Boulder (22×18)
  makeTex(scene, 'prop_rock', 22, 18, g => {
    g.fillStyle(P.outline, 0.35);
    g.fillEllipse(11, 15, 18, 6);
    g.fillStyle(P.outline, 1);
    g.fillEllipse(11, 10, 18, 13);
    g.fillStyle(P.rockDark, 1);
    g.fillEllipse(11, 10, 16, 11);
    g.fillStyle(P.rockMid, 1);
    g.fillEllipse(10, 8, 12, 8);
    g.fillStyle(P.gravel, 1);
    g.fillEllipse(8, 6, 6, 4);
  });

  // Wooden Fence / Guardrail (16×14)
  makeTex(scene, 'prop_fence', 16, 14, g => {
    px(g, 0, 4, P.outline, 16, 3);
    px(g, 0, 5, P.sand, 16, 1);
    px(g, 0, 9, P.outline, 16, 3);
    px(g, 0, 10, P.umber, 16, 1);
    for (const x of [2, 11]) {
      px(g, x, 2, P.outline, 3, 12);
      px(g, x + 1, 3, P.dirt, 1, 10);
    }
  });
}

// ── 8-Dir 3/4-View Vehicle + Rider Sprites (28×28) ──────────────────────────
// Poses: 'down', 'down_right', 'right', 'up_right', 'up' (left uses flipX!)

type DirPose = 'down' | 'down_right' | 'right' | 'up_right' | 'up';

interface VehicleStyle {
  body: number;
  accent: number;
  helmet: number;
  jacket: number;
  wheelR: number;
  chunky: boolean;
}

const VEHICLE_STYLES: Record<string, VehicleStyle> = {
  cycle: {
    body: P.riderBlue,
    accent: P.metalHi,
    helmet: P.riderBlue,
    jacket: P.riderWhite,
    wheelR: 3,
    chunky: false,
  },
  moped: {
    body: P.riderYellow,
    accent: P.metalHi,
    helmet: P.riderRed,
    jacket: P.riderBlue,
    wheelR: 3,
    chunky: false,
  },
  bike: {
    body: P.accentRed,
    accent: P.metalMid,
    helmet: P.riderBlue,
    jacket: P.navy,
    wheelR: 4,
    chunky: true,
  },
  adventure: {
    body: P.riderGreen,
    accent: P.borderGold,
    helmet: P.riderBlue,
    jacket: P.dirt,
    wheelR: 4,
    chunky: true,
  },
};

function drawWheel(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number): void {
  g.fillStyle(P.outline, 1);
  g.fillCircle(x, y, r + 1);
  g.fillStyle(P.metalDark, 1);
  g.fillCircle(x, y, r);
  g.fillStyle(P.metalHi, 1);
  g.fillCircle(x, y, Math.max(1, r - 2));
}

function drawRiderAndBike(
  g: Phaser.GameObjects.Graphics,
  st: VehicleStyle,
  pose: DirPose,
): void {
  const cx = 14;
  const cy = 15;

  // Ground drop shadow
  g.fillStyle(P.outline, 0.4);
  g.fillEllipse(cx, 24, st.chunky ? 18 : 14, 6);

  if (pose === 'right') {
    // Side 3/4 view facing right
    drawWheel(g, cx - 7, cy + 5, st.wheelR);
    drawWheel(g, cx + 7, cy + 5, st.wheelR);
    // frame / body
    px(g, cx - 8, cy, P.outline, 16, 6);
    px(g, cx - 7, cy + 1, st.body, 14, 4);
    px(g, cx - 2, cy - 1, st.accent, 6, 3); // tank/seat
    // handlebar & headlight
    px(g, cx + 5, cy - 4, P.outline, 3, 5);
    px(g, cx + 6, cy - 3, P.metalHi, 1, 3);
    px(g, cx + 8, cy - 1, P.markYellow, 2, 2);
    // rider legs & torso & blue helmet
    px(g, cx - 3, cy - 5, P.outline, 7, 9);
    px(g, cx - 2, cy - 4, st.jacket, 5, 5);
    px(g, cx - 1, cy + 1, P.indigo, 4, 3);
    px(g, cx - 2, cy - 10, P.outline, 6, 6);
    px(g, cx - 1, cy - 9, st.helmet, 4, 4);
    px(g, cx + 2, cy - 8, P.markWhite, 2, 2); // visor
  } else if (pose === 'down') {
    // Front 3/4 view facing camera
    drawWheel(g, cx, cy + 6, st.wheelR);
    px(g, cx - 5, cy - 1, P.outline, 10, 8);
    px(g, cx - 4, cy, st.body, 8, 6);
    // wide handlebars + headlight
    px(g, cx - 7, cy - 3, P.outline, 14, 3);
    px(g, cx - 6, cy - 2, P.metalHi, 12, 1);
    px(g, cx - 2, cy + 1, P.markYellow, 4, 2);
    // rider torso + helmet
    px(g, cx - 4, cy - 6, P.outline, 8, 7);
    px(g, cx - 3, cy - 5, st.jacket, 6, 5);
    px(g, cx - 3, cy - 11, P.outline, 6, 6);
    px(g, cx - 2, cy - 10, st.helmet, 4, 4);
    px(g, cx - 1, cy - 8, P.skinLight, 2, 2); // face
  } else if (pose === 'up') {
    // Rear 3/4 view (like the reference image!)
    drawWheel(g, cx, cy + 6, st.wheelR);
    px(g, cx - 5, cy - 1, P.outline, 10, 8);
    px(g, cx - 4, cy, st.body, 8, 6);
    px(g, cx - 2, cy + 2, P.accentRed, 4, 2); // tail light
    // handlebars
    px(g, cx - 7, cy - 3, P.outline, 14, 2);
    // rider back + helmet
    px(g, cx - 4, cy - 6, P.outline, 8, 7);
    px(g, cx - 3, cy - 5, st.jacket, 6, 5);
    px(g, cx - 3, cy - 11, P.outline, 6, 6);
    px(g, cx - 2, cy - 10, st.helmet, 4, 4);
    px(g, cx - 1, cy - 10, P.metalHi, 2, 1); // helmet highlight
  } else if (pose === 'down_right') {
    // Diagonal front-right 3/4 view
    drawWheel(g, cx - 5, cy + 4, st.wheelR);
    drawWheel(g, cx + 5, cy + 7, st.wheelR);
    px(g, cx - 6, cy - 1, P.outline, 12, 7);
    px(g, cx - 5, cy, st.body, 10, 5);
    px(g, cx + 4, cy + 1, P.markYellow, 3, 2); // headlight
    px(g, cx + 1, cy - 3, P.metalHi, 7, 2); // handlebar
    // rider
    px(g, cx - 4, cy - 6, P.outline, 7, 8);
    px(g, cx - 3, cy - 5, st.jacket, 5, 5);
    px(g, cx - 2, cy - 11, P.outline, 6, 6);
    px(g, cx - 1, cy - 10, st.helmet, 4, 4);
    px(g, cx + 1, cy - 8, P.skinLight, 2, 2);
  } else {
    // up_right: diagonal rear-right 3/4 view (classic racing angle!)
    drawWheel(g, cx - 5, cy + 7, st.wheelR);
    drawWheel(g, cx + 5, cy + 4, st.wheelR);
    px(g, cx - 6, cy - 1, P.outline, 12, 7);
    px(g, cx - 5, cy, st.body, 10, 5);
    px(g, cx - 6, cy + 2, P.accentRed, 2, 2); // tail light
    // rider leaning forward
    px(g, cx - 3, cy - 6, P.outline, 7, 8);
    px(g, cx - 2, cy - 5, st.jacket, 5, 5);
    px(g, cx - 2, cy - 11, P.outline, 6, 6);
    px(g, cx - 1, cy - 10, st.helmet, 4, 4);
    px(g, cx, cy - 10, P.metalHi, 2, 1);
  }
}

function buildVehicles(scene: Phaser.Scene): void {
  const poses: DirPose[] = ['down', 'down_right', 'right', 'up_right', 'up'];
  for (const [id, st] of Object.entries(VEHICLE_STYLES)) {
    for (const pose of poses) {
      makeTex(scene, `vehicle_${id}_${pose}`, 28, 28, g => drawRiderAndBike(g, st, pose));
    }
  }
}

// ── HUD Icons ────────────────────────────────────────────────────────────────

function buildHudIcons(scene: Phaser.Scene): void {
  // Checkered flag (12×12)
  makeTex(scene, 'ui_flag', 12, 12, g => {
    px(g, 1, 1, P.metalHi, 1, 10);
    px(g, 2, 1, P.outline, 9, 7);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const white = (r + c) % 2 === 0;
        px(g, 3 + c * 2, 2 + r * 2, white ? P.markWhite : P.outline, 2, 2);
      }
    }
  });

  // Gold coin (10×10)
  makeTex(scene, 'ui_coin', 10, 10, g => {
    g.fillStyle(P.outline, 1);
    g.fillCircle(5, 5, 5);
    g.fillStyle(P.coinShadow, 1);
    g.fillCircle(5, 5, 4);
    g.fillStyle(P.coinGold, 1);
    g.fillCircle(4, 4, 3);
    px(g, 4, 3, P.markWhite, 1, 3);
  });
}

// ── Public API ───────────────────────────────────────────────────────────────

export function generateAll(scene: Phaser.Scene): void {
  buildTerrains(scene);
  buildProps(scene);
  buildVehicles(scene);
  buildHudIcons(scene);
}

export const TERRAIN_TILE_KEY: Record<string, string> = {
  paved:  'tile_paved',
  dirt:   'tile_dirt',
  trail:  'tile_trail',
  gravel: 'tile_gravel',
  grass:  'tile_grass',
  sand:   'tile_sand',
  mud:    'tile_mud',
};

export function getVehiclePose(headingRad: number): { pose: DirPose; flipX: boolean } {
  // Normalize heading to [0, 2π), where 0 = right, π/2 = down, π = left, -π/2 = up
  let a = headingRad % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  const sector = Math.round(a / (Math.PI / 4)) % 8;
  switch (sector) {
    case 0: return { pose: 'right',      flipX: false };
    case 1: return { pose: 'down_right', flipX: false };
    case 2: return { pose: 'down',       flipX: false };
    case 3: return { pose: 'down_right', flipX: true };
    case 4: return { pose: 'right',      flipX: true };
    case 5: return { pose: 'up_right',   flipX: true };
    case 6: return { pose: 'up',         flipX: false };
    case 7: return { pose: 'up_right',   flipX: false };
    default: return { pose: 'right',     flipX: false };
  }
}
