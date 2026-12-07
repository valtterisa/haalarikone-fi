import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  testMatch: 'capture-reference-sites.spec.ts',
  workers: 1,
  timeout: 90_000,
  use: {
    ...devices['Desktop Chrome'],
  },
});
