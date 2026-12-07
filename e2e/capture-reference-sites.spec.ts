import { test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const outDir = '/opt/cursor/artifacts/sites-pr/references';

const sites = [
  { slug: 'skripti-fi-parked', url: 'https://skripti.fi' },
  { slug: 'skripti-org', url: 'https://skripti.org' },
  { slug: 'drophost', url: 'https://drophost.space' },
  { slug: 'quickshops', url: 'https://quickshops.app' },
];

test.describe('Reference site captures', () => {
  test.beforeAll(() => {
    mkdirSync(outDir, { recursive: true });
  });

  for (const site of sites) {
    test(`${site.slug} desktop + mobile`, async ({ page }) => {
      await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 60_000 });
      await page.waitForTimeout(2000);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.screenshot({
        path: join(outDir, `${site.slug}-desktop.png`),
        fullPage: true,
      });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(800);
      await page.screenshot({
        path: join(outDir, `${site.slug}-mobile.png`),
        fullPage: true,
      });
    });
  }
});
