// InputService — maps devices to named actions (GDD §4)
// Game code never reads keys directly; use ActionState snapshots

export type ActionName =
  | 'up' | 'down' | 'left' | 'right'
  | 'brake'
  | 'interact'
  | 'swapVehicle'
  | 'map'
  | 'pause'
  | 'quickRestart'
  | 'recover';

export interface ActionState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  brake: boolean;
  interact: boolean;
  swapVehicle: boolean;
  map: boolean;
  pause: boolean;
  quickRestart: boolean;
  recover: boolean;
  /** Normalised direction vector from WASD/arrows/stick */
  dir: { x: number; y: number } | null;
}

// Default keyboard bindings — TUNE (rebind support planned)
const DEFAULT_KEYS: Record<ActionName, string[]> = {
  up:           ['ArrowUp',    'KeyW'],
  down:         ['ArrowDown',  'KeyS'],
  left:         ['ArrowLeft',  'KeyA'],
  right:        ['ArrowRight', 'KeyD'],
  brake:        ['Space'],
  interact:     ['KeyE', 'Enter'],
  swapVehicle:  ['KeyQ'],
  map:          ['KeyM', 'Tab'],
  pause:        ['Escape', 'KeyP'],
  quickRestart: ['KeyR'],
  recover:      ['KeyR'],
};

export class InputService {
  private held = new Set<string>();
  private bindings: Record<ActionName, string[]>;

  constructor(bindings = DEFAULT_KEYS) {
    this.bindings = { ...bindings };
    window.addEventListener('keydown', e => this.held.add(e.code));
    window.addEventListener('keyup',   e => this.held.delete(e.code));
    // On blur, clear all held keys so nothing sticks (FR-30)
    window.addEventListener('blur',    () => this.held.clear());
  }

  snapshot(): ActionState {
    const isDown = (action: ActionName) =>
      this.bindings[action].some(k => this.held.has(k));

    const u = isDown('up'),    d = isDown('down');
    const l = isDown('left'),  r = isDown('right');
    let dx = (r ? 1 : 0) - (l ? 1 : 0);
    let dy = (d ? 1 : 0) - (u ? 1 : 0);
    const len = Math.hypot(dx, dy);
    let dir: { x: number; y: number } | null = null;
    if (len > 0) { dx /= len; dy /= len; dir = { x: dx, y: dy }; }

    return {
      up: u, down: d, left: l, right: r,
      brake: isDown('brake'),
      interact: isDown('interact'),
      swapVehicle: isDown('swapVehicle'),
      map: isDown('map'),
      pause: isDown('pause'),
      quickRestart: isDown('quickRestart'),
      recover: isDown('recover'),
      dir,
    };
  }

  rebind(action: ActionName, keys: string[]): void {
    this.bindings[action] = keys;
  }

  release(): void {
    this.held.clear();
  }
}
