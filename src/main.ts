// BIKExplore entry point — M0 skeleton
// Phaser 4 / WebGL / 320×180 logical canvas

import Phaser from 'phaser';
import { BootScene } from './scenes/Boot';
import { PreloadScene } from './scenes/Preload';
import { TitleScene } from './scenes/Title';

// Logical resolution — LOCKED (GDD §11)
export const LOGICAL_W = 320;
export const LOGICAL_H = 180;

// Detect WebGL support
function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch { return false; }
}

if (!hasWebGL()) {
  document.body.innerHTML =
    '<div style="color:#fff;font-family:monospace;padding:2rem">' +
    '<h2>WebGL is not available</h2>' +
    '<p>BIKExplore requires WebGL. Please try Chrome, Firefox or Edge.</p>' +
    '</div>';
} else {
  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    width: LOGICAL_W,
    height: LOGICAL_H,
    backgroundColor: '#1a1a1a',
    pixelArt: true,         // sets nearest-neighbour texture filter
    roundPixels: true,      // MUST be explicit — Phaser 4 defaults to false (GDD §13)
    parent: document.body,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [BootScene, PreloadScene, TitleScene],
  });

  // Expose for debugging in dev
  if (import.meta.env.DEV) {
    (window as unknown as Record<string, unknown>).__BIKEXPLORE__ = game;
  }
}
