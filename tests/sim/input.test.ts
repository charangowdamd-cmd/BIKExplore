// InputService press-edge buffering + injectable event source (Vitest, node).
// A quick tap of Q / E / R / Space that starts AND ends between frames is
// never missed; each buffered press edge is reported on exactly one snapshot.
import { describe, expect, it, vi } from 'vitest';
import { InputService, type KeyEventListener, type KeyEventLike } from '../../src/platform/input';

/** Minimal injectable event source for node tests (no DOM/window needed). */
class FakeEventSource {
  private listeners = new Map<string, Set<KeyEventListener>>();

  addEventListener(type: string, listener: KeyEventListener): void {
    const set = this.listeners.get(type) ?? new Set<KeyEventListener>();
    set.add(listener);
    this.listeners.set(type, set);
  }

  removeEventListener(type: string, listener: KeyEventListener): void {
    this.listeners.get(type)?.delete(listener);
  }

  emit(type: string, event: KeyEventLike = { code: '', repeat: false }): void {
    this.listeners.get(type)?.forEach(fn => fn(event));
  }

  listenerCount(type: string): number {
    return this.listeners.get(type)?.size ?? 0;
  }
}

function makeInput(): { input: InputService; source: FakeEventSource } {
  const source = new FakeEventSource();
  const input = new InputService(undefined, source);
  return { input, source };
}

describe('InputService press-edge buffering', () => {
  it.each([
    ['KeyQ', 'swapVehicle'],
    ['KeyE', 'interact'],
    ['KeyR', 'recover'],
    ['KeyR', 'quickRestart'],
    ['Space', 'brake'],
  ] as const)('keeps a %s tap shorter than one frame visible for one snapshot', (code, field) => {
    const { input, source } = makeInput();
    const onSwapPress = vi.fn();
    input.onSwapPress = onSwapPress;

    // Sub-frame tap: keydown AND keyup both happen between two frames.
    source.emit('keydown', { code, repeat: false });
    source.emit('keyup', { code, repeat: false });

    const first = input.snapshot() as Record<string, unknown>;
    expect(first[field]).toBe(true);
    if (field === 'swapVehicle') expect(onSwapPress).toHaveBeenCalledTimes(1);

    const second = input.snapshot() as Record<string, unknown>;
    expect(second[field]).toBe(false);

    input.destroy();
  });

  it('buffers a press edge between frames (pressed before the frame, released after)', () => {
    const { input, source } = makeInput();

    source.emit('keydown', { code: 'KeyQ', repeat: false });
    source.emit('keyup', { code: 'KeyQ', repeat: false });
    // No snapshot occurred while the key was down — edge must still survive.
    expect(input.snapshot().swapVehicle).toBe(true);
    expect(input.snapshot().swapVehicle).toBe(false);

    input.destroy();
  });

  it('reports a held buffered key while it remains down, then stops', () => {
    const { input, source } = makeInput();

    source.emit('keydown', { code: 'KeyE', repeat: false });
    expect(input.snapshot().interact).toBe(true); // held
    expect(input.snapshot().interact).toBe(true); // still held
    source.emit('keyup', { code: 'KeyE', repeat: false });
    expect(input.snapshot().interact).toBe(false);

    input.destroy();
  });

  it('does not buffer auto-repeat keydowns or duplicate edges', () => {
    const { input, source } = makeInput();
    const onSwapPress = vi.fn();
    input.onSwapPress = onSwapPress;

    source.emit('keydown', { code: 'KeyQ', repeat: false });
    source.emit('keydown', { code: 'KeyQ', repeat: true });  // OS auto-repeat
    source.emit('keydown', { code: 'KeyQ', repeat: false }); // duplicate while held
    source.emit('keyup', { code: 'KeyQ', repeat: false });

    expect(input.snapshot().swapVehicle).toBe(true);
    expect(onSwapPress).toHaveBeenCalledTimes(1);
    expect(input.snapshot().swapVehicle).toBe(false);
    expect(onSwapPress).toHaveBeenCalledTimes(1);

    input.destroy();
  });

  it('does not buffer unlisted keys', () => {
    const { input, source } = makeInput();

    source.emit('keydown', { code: 'ArrowRight', repeat: false });
    source.emit('keyup', { code: 'ArrowRight', repeat: false });

    expect(input.snapshot().right).toBe(false);

    input.destroy();
  });

  it('clears held + buffered keys on blur', () => {
    const { input, source } = makeInput();

    source.emit('keydown', { code: 'Space', repeat: false });
    source.emit('blur');

    expect(input.snapshot().brake).toBe(false);

    input.destroy();
  });
});

describe('InputService injectable event source', () => {
  it('works in node with no window when a source is injected', () => {
    const source = new FakeEventSource();
    const input = new InputService(undefined, source);
    expect(input.snapshot().swapVehicle).toBe(false);
    source.emit('keydown', { code: 'KeyQ', repeat: false });
    expect(input.snapshot().swapVehicle).toBe(true);
    input.destroy();
  });

  it('attaches and detaches listeners on the injected source', () => {
    const source = new FakeEventSource();
    const input = new InputService(undefined, source);

    expect(source.listenerCount('keydown')).toBe(1);
    expect(source.listenerCount('keyup')).toBe(1);
    expect(source.listenerCount('blur')).toBe(1);

    input.destroy();

    expect(source.listenerCount('keydown')).toBe(0);
    expect(source.listenerCount('keyup')).toBe(0);
    expect(source.listenerCount('blur')).toBe(0);
  });

  it('accepts an injected source as the first argument', () => {
    const source = new FakeEventSource();
    const input = new InputService(source);
    source.emit('keydown', { code: 'Space', repeat: false });
    expect(input.snapshot().brake).toBe(true);
    input.destroy();
    expect(source.listenerCount('keydown')).toBe(0);
  });

  it('is a no-op (no throw) in node with no window and no injected source', () => {
    const input = new InputService(undefined, null);
    expect(() => input.snapshot()).not.toThrow();
    expect(input.snapshot().brake).toBe(false);
    expect(() => input.destroy()).not.toThrow();
  });

  it('honours custom rebinding on an injected source', () => {
    const source = new FakeEventSource();
    const input = new InputService(undefined, source);
    input.rebind('brake', ['KeyB']);
    source.emit('keydown', { code: 'KeyB', repeat: false });
    expect(input.snapshot().brake).toBe(true);
    source.emit('keyup', { code: 'KeyB', repeat: false });
    source.emit('keydown', { code: 'Space', repeat: false });
    expect(input.snapshot().brake).toBe(false); // default Space no longer bound to brake
    input.destroy();
  });
});
