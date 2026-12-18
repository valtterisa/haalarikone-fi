import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  testMatch: 'capture-our-screenshots.spec.ts',
  workers: 1,
  timeout: 120_000,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: process.env.SITES_CAPTURE_BASE_URL ?? 'http://127.0.0.1:3001',
  },
});
