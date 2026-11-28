import { defineConfig } from 'vite';
import path from 'path';

// BIKExplore Vite config
// Phaser 4 / WebGL only — no Canvas fallback
export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        // Split Phaser into its own chunk so the game code stays small
        manualChunks: { phaser: ['phaser'] },
      },
    },
  },
  server: {
    port: 3000,
    open: true,
  },
});
