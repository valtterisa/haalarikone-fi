import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const artifactDir = '/opt/cursor/artifacts/sites-pr';

test.beforeAll(() => {
  mkdirSync(artifactDir, { recursive: true });
});

test.describe('Sites dashboard UI', () => {
  test('editor, overview, onboarding, signup screenshots', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    await page.goto('/sites-dashboard/signup', { waitUntil: 'domcontentloaded' });
    await page.screenshot({ path: join(artifactDir, 'dashboard-signup.png'), fullPage: true });

    await page.goto('/sites-dashboard', { waitUntil: 'domcontentloaded' });
    await page.screenshot({
      path: join(artifactDir, 'dashboard-sites-overview.png'),
      fullPage: true,
    });

    await page.goto('/sites-dashboard/sites/new', { waitUntil: 'domcontentloaded' });
    await page.screenshot({ path: join(artifactDir, 'dashboard-onboarding.png'), fullPage: true });

    await page.goto('/sites-dashboard/visual-fixture', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('visual-site-editor')).toBeVisible();
    const preview = page.frameLocator('#preview-frame');
    await expect(preview.getByTestId('hero-block')).toBeVisible({ timeout: 30_000 });
    await page.screenshot({
      path: join(artifactDir, 'dashboard-visual-editor-desktop.png'),
      fullPage: true,
    });

    await page.getByTestId('editor-rail-blocks').click();
    await page.screenshot({
      path: join(artifactDir, 'dashboard-editor-blocks-open.png'),
      fullPage: true,
    });

    await preview.getByTestId('hero-block').click();
    await expect(page.getByText('Ominaisuudet')).toBeVisible();
    await page.screenshot({
      path: join(artifactDir, 'dashboard-editor-block-selected.png'),
      fullPage: true,
    });

    await page.locator('button[title="Mobile"]').click();
    await page.waitForTimeout(600);
    await page.screenshot({
      path: join(artifactDir, 'dashboard-visual-editor-mobile.png'),
      fullPage: true,
    });
  });
});
