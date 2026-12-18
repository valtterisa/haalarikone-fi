import { test, expect } from '@playwright/test';
import { copyFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { expectEditorPublishedHeroFontParity } from './sites-editor-font-parity';
import { expectNoPreviewHorizontalOverflow } from './sites-editor-preview-assertions';
const artifactDir = '/opt/cursor/artifacts/sites-pr';
const previewBase = '/sites-preview/serveri-smoke/';
const repoRoot = process.cwd();

function editorPreview(page: import('@playwright/test').Page) {
  return page.locator('#preview-frame');
}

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
    await expect(page.getByTestId('dashboard-app-shell')).toBeVisible();
    await expect(page.getByTestId('sites-overview-fixture')).toBeVisible();
    await expect(page.getByTestId('dashboard-user-menu')).toBeVisible();
    await page.screenshot({
      path: join(artifactDir, 'dashboard-sites-overview.png'),
      fullPage: true,
    });

    await page.goto('/sites-dashboard/sites/new', { waitUntil: 'domcontentloaded' });
    await page.screenshot({ path: join(artifactDir, 'dashboard-onboarding.png'), fullPage: true });

    await page.goto('/sites-dashboard/settings-fixture', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('dashboard-app-shell')).toBeVisible();
    await expect(page.getByTestId('site-settings')).toBeVisible();
    await page.screenshot({ path: join(artifactDir, 'dashboard-settings.png'), fullPage: true });

    await page.goto('/sites-dashboard/visual-fixture', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('visual-site-editor')).toBeVisible({ timeout: 30_000 });
    let preview = editorPreview(page);
    await expect(preview.getByTestId('hero-block')).toBeVisible({ timeout: 45_000 });
    await expect(
      preview.getByTestId('hero-block').getByRole('heading', { level: 1 }),
    ).toBeVisible();
    const previewHeight = await preview.evaluate((el) => el.scrollHeight);
    expect(previewHeight).toBeGreaterThan(1200);
    await expect(page.getByTestId('editor-preview-scaler')).toHaveAttribute(
      'data-design-width',
      '1280',
    );
    await expect(page.getByTestId('editor-viewport-desktop')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expectNoPreviewHorizontalOverflow(preview);
    await expectEditorPublishedHeroFontParity(page, preview, previewBase);

    await page.goto('/sites-dashboard/visual-fixture', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('visual-site-editor')).toBeVisible({ timeout: 30_000 });
    preview = editorPreview(page);
    await expect(preview.getByTestId('hero-block')).toBeVisible({ timeout: 45_000 });

    const canvas = page.getByTestId('editor-canvas-scroll');
    await canvas.evaluate((el) => {
      el.scrollTop = 900;
    });
    await expect(
      preview.getByTestId('event-list').getByRole('heading', { name: /Tapahtumat/i }),
    ).toBeVisible({ timeout: 15_000 });
    await canvas.evaluate((el) => {
      el.scrollTop = 0;
    });
    await page.getByTestId('editor-viewport-desktop').click();

    await page.getByTestId('editor-rail-pages').click();
    await expect(page.getByTestId('editor-viewport-desktop')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await canvas.evaluate((el) => {
      el.scrollTop = 380;
    });
    await page.screenshot({
      path: join(artifactDir, 'dashboard-visual-editor-desktop.png'),
      fullPage: true,
    });
    await canvas.evaluate((el) => {
      el.scrollTop = 0;
    });

    await page.getByTestId('editor-rail-blocks').click();
    await page.screenshot({
      path: join(artifactDir, 'dashboard-editor-blocks-open.png'),
      fullPage: true,
    });

    await page.getByTestId('editor-viewport-desktop').click();
    await page.getByTestId('editor-rail-layers').click();
    await page
      .locator('.hk-editor-outline')
      .getByText(/Pääkuva/i)
      .first()
      .click();
    await expect(page.getByText('Otsikko', { exact: false }).first()).toBeVisible({
      timeout: 10_000,
    });
    await expect(page.getByText('Block ID', { exact: true })).toHaveCount(0);
    await expect(page.getByTestId('editor-viewport-desktop')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expectNoPreviewHorizontalOverflow(preview);
    const heroH1 = preview.getByTestId('hero-block').getByRole('heading', { level: 1 });
    const clipped = await heroH1.evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = range.getClientRects();
      const box = el.getBoundingClientRect();
      for (const r of rects) {
        if (r.right > box.right + 2) return true;
      }
      return false;
    });
    expect(clipped).toBe(false);
    await page.screenshot({
      path: join(artifactDir, 'dashboard-editor-block-selected.png'),
      fullPage: true,
    });

    await page.getByTestId('editor-viewport-mobile').click();
    await expect(page.getByTestId('editor-preview-scaler')).toHaveAttribute(
      'data-design-width',
      '390',
    );
    await expectNoPreviewHorizontalOverflow(preview);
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
      {
        path: 'org-events-mobile-dark.png',
        url: `${previewBase}events/`,
        mobile: true,
        dark: true,
      },
      { path: 'org-board-desktop-light.png', url: `${previewBase}organization/board/` },
      { path: 'org-board-desktop-dark.png', url: `${previewBase}organization/board/`, dark: true },
      {
        path: 'org-board-mobile-light.png',
        url: `${previewBase}organization/board/`,
        mobile: true,
      },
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
      await page.waitForTimeout(shot.mobile ? 700 : 400);
      await page.screenshot({ path: join(artifactDir, shot.path), fullPage: true });
    }

    copyFileSync(
      join(artifactDir, 'org-home-desktop-light.png'),
      join(repoRoot, 'public/sites/marketing/org-preview.png'),
    );
  });

  test('artifact count', async () => {
    const pngs = readdirSync(artifactDir).filter((f) => f.endsWith('.png') && !f.startsWith('.'));
    expect(pngs).toEqual(
      expect.arrayContaining([
        'dashboard-signup.png',
        'dashboard-sites-overview.png',
        'dashboard-onboarding.png',
        'dashboard-settings.png',
        'dashboard-visual-editor-desktop.png',
        'dashboard-editor-blocks-open.png',
        'dashboard-editor-block-selected.png',
        'dashboard-visual-editor-mobile.png',
        'landing-fi-light.png',
        'landing-fi-dark.png',
        'org-home-desktop-light.png',
        'org-home-mobile-dark.png',
      ]),
    );
    expect(pngs.length).toBeGreaterThanOrEqual(22);
  });
});
