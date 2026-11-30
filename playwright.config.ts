import { defineConfig } from '@playwright/test';

// Playwright teardown hangs on Windows: the webServer is spawned with `shell: true`,
// killing it relies on `taskkill /T /F` of the whole process tree, and on Windows
// Playwright's `gracefulShutdown` is unsupported (it falls back to force-kill).
// Mitigations here:
//  - spawn `vite` directly with `node` (no `npx`, no `.cmd`/`.bin` shim, fewer
//    shell grandchildren for `taskkill` to miss on Windows),
//  - `reuseExistingServer` so an already-running server isn't spawned/torn down,
//  - `gracefulShutdown` for platforms that support it (no-op on Windows).
const viteBin = 'node_modules/vite/bin/vite.js';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  retries: 0,
  use: {
    baseURL: 'http://localhost:3000',
    headless: true,
    launchOptions: {
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
    },
  },
  webServer: {
    command: `node ${viteBin} --port 3000 --strictPort`,
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 20_000,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
  },
});
