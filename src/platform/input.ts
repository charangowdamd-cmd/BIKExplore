// InputService — maps devices to named actions (GDD §4).
// Game code never reads keys directly; use ActionState snapshots.
// swap callback added for M1 vehicle cycling.
//
// Press edges are buffered between frames: a key tap that starts AND ends
// between two snapshots is still reported once on the next snapshot, so a
// quick tap of Q / E / R / Space is never missed.
// The event source is injectable so the service is unit-testable under
// Vitest (node); it defaults to `window` when one exists.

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

/** Keys whose press edges are buffered between frames so a sub-frame tap is never dropped. */
export const BUFFERED_CODES: ReadonlySet<string> = new Set(['Space', 'KeyE', 'KeyR', 'KeyQ']);

/** Minimal shape of a keyboard event the service needs. */
export interface KeyEventLike {
  code: string;
  repeat?: boolean;
}

export type KeyEventListener = (event: KeyEventLike) => void;

/**
 * Injectable event source — a subset of `EventTarget`.
 * Browser `window` satisfies this; tests can supply a fake emitter.
 */
export interface EventSourceLike {
  addEventListener(type: string, listener: KeyEventListener): void;
  removeEventListener(type: string, listener: KeyEventListener): void;
}

function defaultEventSource(): EventSourceLike | null {
  if (typeof window === 'undefined') return null;
  return window as unknown as EventSourceLike;
}

function isEventSourceLike(value: unknown): value is EventSourceLike {
  if (value === null || typeof value !== 'object') return false;
  const v = value as { addEventListener?: unknown; removeEventListener?: unknown };
  return typeof v.addEventListener === 'function' && typeof v.removeEventListener === 'function';
}

export class InputService {
  private held     = new Set<string>();
  private buffered = new Set<string>();
  private bindings: Record<ActionName, string[]>;
  private swapWasDown = false;
  private source: EventSourceLike | null;

  /** Called once per frame when swapVehicle is newly pressed (edge-trigger). */
  onSwapPress: (() => void) | null = null;

  private onKeyDown: KeyEventListener = (e) => {
    // Record one press edge per physical key-down; ignore auto-repeat and
    // duplicate keydowns while the key is already held. Buffered until the
    // next snapshot() drains it, so sub-frame taps survive.
    if (!e.repeat && !this.held.has(e.code) && BUFFERED_CODES.has(e.code)) {
      this.buffered.add(e.code);
    }
    this.held.add(e.code);
  };
  private onKeyUp: KeyEventListener = (e) => { this.held.delete(e.code); };
  private onBlur = (): void => { this.held.clear(); this.buffered.clear(); };

  constructor(
    bindingsOrSource: Record<ActionName, string[]> | EventSourceLike | null = DEFAULT_KEYS,
    source?: EventSourceLike | null,
  ) {
    let bindings: Record<ActionName, string[]> = DEFAULT_KEYS;
    let resolvedSource: EventSourceLike | null;

    if (isEventSourceLike(bindingsOrSource)) {
      // new InputService(source)
      bindings = DEFAULT_KEYS;
      resolvedSource = bindingsOrSource;
    } else if (bindingsOrSource === null) {
      // new InputService(null[, source]) — no default window
      bindings = DEFAULT_KEYS;
      resolvedSource = source ?? null;
    } else {
      bindings = bindingsOrSource ?? DEFAULT_KEYS;
      // explicit `null` source disables listeners; omitted uses window when available
      resolvedSource = source === undefined ? defaultEventSource() : source;
    }

    this.bindings = { ...bindings };
    this.source = resolvedSource;
    if (this.source) {
      this.source.addEventListener('keydown', this.onKeyDown);
      this.source.addEventListener('keyup',   this.onKeyUp);
      // On blur, clear all held keys so nothing sticks (FR-30)
      this.source.addEventListener('blur',    this.onBlur);
    }
  }

  destroy(): void {
    if (this.source) {
      this.source.removeEventListener('keydown', this.onKeyDown);
      this.source.removeEventListener('keyup', this.onKeyUp);
      this.source.removeEventListener('blur',    this.onBlur);
    }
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
    // Drain buffered press edges — each is reported on exactly one snapshot.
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
