import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const artifactDir = '/opt/cursor/artifacts/sites-pr';

test.beforeAll(() => {
  mkdirSync(artifactDir, { recursive: true });
});

test.describe('Haalarikone Sites', () => {
  test('landing page fi + dark', async ({ page }) => {
    await page.goto('/sites');
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.getByTestId('sites-landing')).toBeVisible();
    await page.screenshot({ path: join(artifactDir, 'landing-fi-dark.png'), fullPage: true });
  });

  test('dashboard signup', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/sites-dashboard/signup');
    await page.screenshot({ path: join(artifactDir, 'dashboard-signup.png'), fullPage: true });
  });

  test('dashboard editor flow', async ({ page }) => {
    test.setTimeout(120_000);
    const email = `sites-e2e-${Date.now()}@example.com`;
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/sites-dashboard/signup');
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill('test-password-123');
    await page.locator('button[type="submit"]').click();
    await page.waitForURL('**/sites-dashboard', { timeout: 30_000 });
    await page.goto('/sites-dashboard/sites/new');
    await page.locator('select[name="orgSlug"]').selectOption('serveri');
    await page.locator('input[name="subdomain"]').fill(`serveri-e2e-${Date.now()}`);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL('**/sites-dashboard/sites/*', { timeout: 30_000 });
    await expect(page.getByTestId('site-editor')).toBeVisible();
    await page.screenshot({ path: join(artifactDir, 'dashboard-editor.png'), fullPage: true });
  });

  test('generated org site pages', async ({ page }) => {
    const base = '/sites-preview/serveri-smoke';
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${base}/`);
    await page.screenshot({ path: join(artifactDir, 'org-home-desktop.png'), fullPage: true });
    await page.goto(`${base}/events/`);
    await page.screenshot({ path: join(artifactDir, 'org-events-desktop.png'), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${base}/organization/board/`);
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.screenshot({ path: join(artifactDir, 'org-board-mobile-dark.png'), fullPage: true });
  });
});
