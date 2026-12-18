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

    await page.goto('/sites-dashboard/overview-fixture', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('sites-overview-fixture')).toBeVisible();
    await page.screenshot({
      path: join(artifactDir, 'dashboard-sites-overview.png'),
      fullPage: true,
    });

    await page.goto('/sites-dashboard/sites/new', { waitUntil: 'domcontentloaded' });
    await page.screenshot({ path: join(artifactDir, 'dashboard-onboarding.png'), fullPage: true });

    await page.goto('/sites-dashboard/visual-fixture', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('visual-site-editor')).toBeVisible();
    const preview = page.locator('#preview-frame');
    await expect(preview.getByTestId('hero-block')).toBeVisible({ timeout: 30_000 });
    const canvas = page.getByTestId('editor-canvas-scroll');
    await canvas.evaluate((el) => {
      el.scrollTop = 900;
    });
    await expect(
      preview.getByTestId('event-list').getByRole('heading', { name: /Tapahtumat/i }),
    ).toBeVisible({ timeout: 15_000 });
    await page.screenshot({
      path: join(artifactDir, 'dashboard-visual-editor-desktop.png'),
      fullPage: true,
    });

    await page.getByTestId('editor-rail-blocks').click();
    await page.screenshot({
      path: join(artifactDir, 'dashboard-editor-blocks-open.png'),
      fullPage: true,
    });

    await page.getByTestId('editor-rail-layers').click();
    await page
      .locator('.hk-editor-outline')
      .getByText(/Pääkuva/i)
      .first()
      .click();
    await expect(page.getByText('Otsikko', { exact: false }).first()).toBeVisible({
      timeout: 10_000,
    });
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
