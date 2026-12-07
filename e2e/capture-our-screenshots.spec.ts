import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
const artifactDir = '/opt/cursor/artifacts/sites-pr';

test.beforeAll(() => {
  mkdirSync(artifactDir, { recursive: true });
});

test('capture landing, org, editor', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/sites', { waitUntil: 'domcontentloaded' });
  await expect(page.getByTestId('sites-landing')).toBeVisible();
  await page.screenshot({ path: join(artifactDir, 'landing-fi-light.png'), fullPage: true });

  await page.goto('/sites-preview/serveri-smoke/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByTestId('hero-block')).toBeVisible({ timeout: 20_000 });
  await page.screenshot({ path: join(artifactDir, 'org-home-desktop-light.png'), fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.evaluate(() => {
    localStorage.setItem('hk-sites-theme', 'dark');
    document.documentElement.classList.add('dark');
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.screenshot({ path: join(artifactDir, 'org-home-mobile-dark.png'), fullPage: true });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/sites-dashboard/visual-fixture', { waitUntil: 'domcontentloaded' });
  await expect(page.getByTestId('visual-site-editor')).toBeVisible();
  await page.screenshot({
    path: join(artifactDir, 'dashboard-visual-editor-desktop.png'),
    fullPage: true,
  });
});
