// Typed event bus — closed set of game events (GDD §13)
// Game code emits and listens through this; no raw string events

type Listener<T = void> = (payload: T) => void;

class TypedEventBus {
  private listeners = new Map<string, Set<Listener<unknown>>>();

  on<T>(event: string, fn: Listener<T>): () => void {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.listeners.get(event)!.add(fn as Listener<any>);
    return () => this.off(event, fn);
  }

  off<T>(event: string, fn: Listener<T>): void {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.listeners.get(event)?.delete(fn as Listener<any>);
  }

  emit<T = void>(event: string, payload?: T): void {
    this.listeners.get(event)?.forEach(fn => fn(payload as unknown));
  }
}

export const eventBus = new TypedEventBus();

// All game events — extend here, never use ad-hoc strings
export const GameEvent = {
  AudioUnlocked: 'AudioUnlocked',
  CheckpointReached: 'CheckpointReached',
  RaceFinished: 'RaceFinished',
  StampFound: 'StampFound',
  MissionCompleted: 'MissionCompleted',
  MissionStarted: 'MissionStarted',
  VehicleUnlocked: 'VehicleUnlocked',
  VehicleSwapped: 'VehicleSwapped',
  GateBlocked: 'GateBlocked',
  RegionChanged: 'RegionChanged',
  SaveCompleted: 'SaveCompleted',
  SaveFailed: 'SaveFailed',
  CreditsChanged: 'CreditsChanged',
} as const;

export type GameEventKey = keyof typeof GameEvent;
