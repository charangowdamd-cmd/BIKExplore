import { bench, describe } from 'vitest';
import { VEHICLES } from '../../src/content/vehicles';
import { TERRAINS } from '../../src/content/terrain';
import { stepVehicle, type SimState, type TerrainQuery } from '../../src/core/vehicle';
import { CollisionGrid } from '../../src/core/collision';

const grid = new CollisionGrid(80, 60, 8);
for (let c = 0; c < 80; c++) {
  grid.setCell(c, 0, true);
  grid.setCell(c, 59, true);
}
const terrain: TerrainQuery = () => ({ def: TERRAINS.paved, slopeRating: 0, slopeDir: 0 });
const slide = (pos: { x: number; y: number }, delta: { x: number; y: number }, r: number) =>
  grid.moveAndSlide(pos, delta, r);
const input = {
  up: false, down: false, left: false, right: true,
  brake: false, interact: false, swapVehicle: false,
  map: false, pause: false, quickRestart: false, recover: false,
  dir: { x: 1, y: 0 },
};

describe('60 Hz simulation hot path', () => {
  let state: SimState = { pos: { x: 120, y: 120 }, vel: { x: 0, y: 0 }, heading: 0, speed: 0 };

  bench('stepVehicle + CollisionGrid.moveAndSlide (1 step)', () => {
    state = stepVehicle(state, VEHICLES.bike, input, terrain, slide);
    if (state.pos.x > 500) state = { ...state, pos: { x: 120, y: 120 } };
  });
});
