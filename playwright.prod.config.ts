import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.SITES_CAPTURE_BASE_URL ?? 'http://127.0.0.1:3100';

export default defineConfig({
  testDir: './e2e',
  testMatch: ['sites-capture-prod.spec.ts', 'sites-dashboard-ui.spec.ts'],
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 180_000,
  use: {
    ...devices['Desktop Chrome'],
    baseURL,
    trace: 'on-first-retry',
  },
  webServer: process.env.SITES_CAPTURE_SKIP_SERVER
    ? undefined
    : {
        command: 'PLAYWRIGHT_TEST=1 pnpm exec next start -p 3100',
        url: baseURL,
        reuseExistingServer: true,
        timeout: 120_000,
      },
});