// Tuning scene — Tweakpane live tuning panel (DEV only).
// F4 toggles the panel. "Copy to clipboard" exports current vehicle values.

import Phaser from 'phaser';
import type { SimManager } from '../core/sim';

export class TuningScene extends Phaser.Scene {
  private simMgr!: SimManager;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private pane: any = null;
  private panelVisible = true;

  constructor() { super({ key: 'Tuning' }); }

  init(data: { simManager: SimManager }): void {
    this.simMgr = data.simManager;
  }

  async create(): Promise<void> {
    const { Pane } = await import('tweakpane');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.pane = new (Pane as any)({ title: 'Vehicle Tuning (dev)', expanded: false });

    const snap = this.simMgr.snapshot();
    const { VEHICLES } = await import('../content/vehicles');
    const v = VEHICLES[snap.vehicleId];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const folder = (this.pane as any).addFolder({ title: `${v.name} (${v.id})` });
    folder.addBinding(v, 'maxSpeed', { min: 20,  max: 300, step: 1,    label: 'maxSpeed' });
    folder.addBinding(v, 'accel',    { min: 10,  max: 400, step: 1,    label: 'accel' });
    folder.addBinding(v, 'brake',    { min: 10,  max: 600, step: 1,    label: 'brake' });
    folder.addBinding(v, 'coast',    { min: 1,   max: 100, step: 1,    label: 'coast' });
    folder.addBinding(v, 'turn',     { min: 30,  max: 360, step: 1,    label: 'turn deg/s' });
    folder.addBinding(v, 'grip',     { min: 0.1, max: 1.0, step: 0.01, label: 'grip' });
    folder.addBinding(v, 'stability',{ min: 0.0, max: 1.0, step: 0.01, label: 'stability' });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (this.pane as any).addButton({ title: 'Copy tuning to clipboard' }).on('click', async () => {
      const { VEHICLES: V } = await import('../content/vehicles');
      const json = JSON.stringify(V, null, 2);
      await navigator.clipboard.writeText(json);
      console.log('[Tuning] Copied vehicles to clipboard');
    });

    // F4 toggles panel element visibility
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.F4)?.on('down', () => {
      this.panelVisible = !this.panelVisible;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const el: HTMLElement | undefined = (this.pane as any)?.element;
      if (el) el.style.display = this.panelVisible ? '' : 'none';
    });
  }

  shutdown(): void {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (this.pane as any)?.dispose?.();
    this.pane = null;
  }
}
