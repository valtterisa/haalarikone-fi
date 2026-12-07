import { test, expect } from '@playwright/test';
import { copyFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
const artifactDir = '/opt/cursor/artifacts/sites-pr';
const previewBase = '/sites-preview/serveri-smoke/';
const repoRoot = process.cwd();

test.beforeAll(() => {
  mkdirSync(artifactDir, { recursive: true });
  for (const file of readdirSync(artifactDir)) {
    if (file.endsWith('.png')) {
      rmSync(join(artifactDir, file));
    }
  }
});

async function applyOrgDark(page: import('@playwright/test').Page) {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.evaluate(() => {
    localStorage.setItem('hk-sites-theme', 'dark');
    document.documentElement.classList.add('dark');
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
}

async function clearOrgDark(page: import('@playwright/test').Page) {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.evaluate(() => {
    localStorage.setItem('hk-sites-theme', 'light');
    document.documentElement.classList.remove('dark');
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
}

test.describe('Sites PR captures (production server)', () => {
  test('dashboard + editor', async ({ page }) => {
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

    await page.goto('/sites-dashboard/settings-fixture', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('site-settings')).toBeVisible();
    await page.screenshot({ path: join(artifactDir, 'dashboard-settings.png'), fullPage: true });

    await page.goto('/sites-dashboard/visual-fixture', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('visual-site-editor')).toBeVisible({ timeout: 30_000 });
    const preview = page.frameLocator('#preview-frame');
    await expect(preview.getByTestId('hero-block')).toBeVisible({ timeout: 45_000 });
    await preview.getByTestId('hero-block').scrollIntoViewIfNeeded();

    await page.getByTestId('editor-rail-pages').click();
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
    await page.locator('.hk-editor-outline').getByText(/Hero/i).first().click();
    await expect(page.getByText('Title', { exact: false }).first()).toBeVisible({ timeout: 10_000 });
    await page.screenshot({
      path: join(artifactDir, 'dashboard-editor-block-selected.png'),
      fullPage: true,
    });

    await page.locator('button[title="Mobile"]').click();
    await page.waitForTimeout(800);
    await page.screenshot({
      path: join(artifactDir, 'dashboard-visual-editor-mobile.png'),
      fullPage: true,
    });

    copyFileSync(
      join(artifactDir, 'dashboard-editor-blocks-open.png'),
      join(repoRoot, 'public/sites/marketing/editor-preview.png'),
    );
  });

  test('landing light + dark', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/fi/sites', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('sites-landing')).toBeVisible();
    await page.screenshot({ path: join(artifactDir, 'landing-fi-light.png'), fullPage: true });

    await page.emulateMedia({ colorScheme: 'dark' });
    await page.evaluate(() => document.documentElement.classList.add('dark'));
    await page.screenshot({ path: join(artifactDir, 'landing-fi-dark.png'), fullPage: true });
  });

  test('org templates', async ({ page }) => {
    const shots: {
      path: string;
      url: string;
      mobile?: boolean;
      dark?: boolean;
    }[] = [
      { path: 'org-home-desktop-light.png', url: previewBase },
      { path: 'org-home-desktop-dark.png', url: previewBase, dark: true },
      { path: 'org-home-mobile-light.png', url: previewBase, mobile: true },
      { path: 'org-home-mobile-dark.png', url: previewBase, mobile: true, dark: true },
      { path: 'org-events-desktop-light.png', url: `${previewBase}events/` },
      { path: 'org-events-desktop-dark.png', url: `${previewBase}events/`, dark: true },
      { path: 'org-events-mobile-light.png', url: `${previewBase}events/`, mobile: true },
      { path: 'org-events-mobile-dark.png', url: `${previewBase}events/`, mobile: true, dark: true },
      { path: 'org-board-desktop-light.png', url: `${previewBase}organization/board/` },
      { path: 'org-board-desktop-dark.png', url: `${previewBase}organization/board/`, dark: true },
      { path: 'org-board-mobile-light.png', url: `${previewBase}organization/board/`, mobile: true },
      {
        path: 'org-board-mobile-dark.png',
        url: `${previewBase}organization/board/`,
        mobile: true,
        dark: true,
      },
    ];

    for (const shot of shots) {
      if (shot.mobile) {
        await page.setViewportSize({ width: 390, height: 844 });
      } else {
        await page.setViewportSize({ width: 1280, height: 900 });
      }
      await page.goto(shot.url, { waitUntil: 'domcontentloaded' });
      if (shot.dark) await applyOrgDark(page);
      else await clearOrgDark(page);
      if (shot.dark) {
        await expect(page.locator('html.dark')).toBeAttached({ timeout: 10_000 });
      } else {
        await expect(page.locator('html.dark')).toHaveCount(0);
      }
      await expect(page.getByTestId('site-header')).toBeVisible({ timeout: 20_000 });
      await page.screenshot({ path: join(artifactDir, shot.path), fullPage: true });
    }

    copyFileSync(
      join(artifactDir, 'org-home-desktop-light.png'),
      join(repoRoot, 'public/sites/marketing/org-preview.png'),
    );
  });
});