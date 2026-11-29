import { afterEach, describe, expect, it, vi } from 'vitest';
import { InputService } from '../../src/platform/input';

type Handler = (event: { code: string; repeat: boolean }) => void;

class FakeWindow {
  private listeners = new Map<string, Set<Handler>>();

  addEventListener(type: string, fn: Handler): void {
    const set = this.listeners.get(type) ?? new Set<Handler>();
    set.add(fn);
    this.listeners.set(type, set);
  }

  removeEventListener(type: string, fn: Handler): void {
    this.listeners.get(type)?.delete(fn);
  }

  emit(type: string, code: string): void {
    this.listeners.get(type)?.forEach(fn => fn({ code, repeat: false }));
  }
}

const originalWindow = (globalThis as any).window;

function installFakeWindow(): FakeWindow {
  const fake = new FakeWindow();
  Object.defineProperty(globalThis, 'window', { value: fake, configurable: true, writable: true });
  return fake;
}

afterEach(() => {
  Object.defineProperty(globalThis, 'window', { value: originalWindow, configurable: true, writable: true });
});

describe('InputService press-edge buffering', () => {
  it.each([
    ['KeyQ', 'swapVehicle'],
    ['KeyE', 'interact'],
    ['KeyR', 'recover'],
    ['Space', 'brake'],
  ] as const)('keeps a %s tap shorter than one frame visible for one snapshot', (code, field) => {
    const fake = installFakeWindow();
    const input = new InputService();
    const onSwapPress = vi.fn();
    input.onSwapPress = onSwapPress;

    fake.emit('keydown', code);
    fake.emit('keyup', code);

    const first = input.snapshot() as any;
    expect(first[field]).toBe(true);
    if (field === 'swapVehicle') expect(onSwapPress).toHaveBeenCalledTimes(1);

    const second = input.snapshot() as any;
    expect(second[field]).toBe(false);

    input.destroy();
  });

  it('does not buffer unlisted keys', () => {
    const fake = installFakeWindow();
    const input = new InputService();

    fake.emit('keydown', 'ArrowRight');
    fake.emit('keyup', 'ArrowRight');

    expect(input.snapshot().right).toBe(false);

    input.destroy();
  });
});
