// InputService — maps devices to named actions (GDD §4).
// Game code never reads keys directly; use ActionState snapshots.
// swap callback added for M1 vehicle cycling.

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

const BUFFERED_CODES = new Set(['Space', 'KeyE', 'KeyR', 'KeyQ']);

export class InputService {
  private held     = new Set<string>();
  private buffered = new Set<string>();
  private bindings: Record<ActionName, string[]>;
  private swapWasDown = false;

  /** Phaser keyboard plugin reference — set by World scene for F-key listeners. */
  keyboard: Phaser.Input.Keyboard.KeyboardPlugin | null = null;

  /** Called once per frame when swapVehicle is newly pressed (edge-trigger). */
  onSwapPress: (() => void) | null = null;

  private onKeyDown = (e: KeyboardEvent): void => {
    if (!e.repeat && !this.held.has(e.code) && BUFFERED_CODES.has(e.code)) {
      this.buffered.add(e.code);
    }
    this.held.add(e.code);
  };
  private onKeyUp   = (e: KeyboardEvent): void => { this.held.delete(e.code); };
  private onBlur    = (): void => { this.held.clear(); this.buffered.clear(); };

  constructor(bindings = DEFAULT_KEYS) {
    this.bindings = { ...bindings };
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup',   this.onKeyUp);
    // On blur, clear all held keys so nothing sticks (FR-30)
    window.addEventListener('blur',    this.onBlur);
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur',    this.onBlur);
    this.held.clear();
    this.buffered.clear();
  }

  snapshot(): ActionState {
    const isDown = (action: ActionName): boolean =>
      this.bindings[action].some(k => this.held.has(k) || this.buffered.has(k));


    const u = isDown('up'),    d = isDown('down');
    const l = isDown('left'),  r = isDown('right');
    let dx = (r ? 1 : 0) - (l ? 1 : 0);
    let dy = (d ? 1 : 0) - (u ? 1 : 0);
    const len = Math.hypot(dx, dy);
    let dir: { x: number; y: number } | null = null;
    if (len > 0) { dx /= len; dy /= len; dir = { x: dx, y: dy }; }

    const brake = isDown('brake');
    const interact = isDown('interact');
    const swapNow = isDown('swapVehicle');
    const map = isDown('map');
    const pause = isDown('pause');
    const quickRestart = isDown('quickRestart');
    const recover = isDown('recover');

    if (swapNow && !this.swapWasDown) this.onSwapPress?.();
    this.swapWasDown = swapNow;
    this.buffered.clear();

    return {
      up: u, down: d, left: l, right: r,
      brake, interact, swapVehicle: swapNow,
      map, pause, quickRestart, recover,
      dir,
    };
  }

  rebind(action: ActionName, keys: string[]): void {
    this.bindings[action] = keys;
  }

  release(): void {
    this.held.clear();
    this.buffered.clear();
    this.swapWasDown = false;
  }
}
