import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const artifactDir = '/opt/cursor/artifacts/sites-pr';
const smokeSubdomain = 'serveri-smoke';
const previewBase = `/sites-preview/${smokeSubdomain}/`;

async function assertStyledOrgPage(
  page: import('@playwright/test').Page,
  opts?: { dark?: boolean },
) {
  const failed: string[] = [];
  page.on('response', (res) => {
    if (res.status() >= 400 && /\.(css|js|woff2|png|jpg|svg)$/i.test(res.url())) {
      failed.push(`${res.status()} ${res.url()}`);
    }
  });

  if (opts?.dark) {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.evaluate(() => {
      localStorage.setItem('hk-sites-theme', 'dark');
      document.documentElement.classList.add('dark');
    });
  }

  await expect(page.locator('[data-testid="site-header"]')).toBeVisible({ timeout: 15_000 });
  const mainBlock = page
    .getByTestId('hero-block')
    .or(page.getByTestId('event-list'))
    .or(page.getByTestId('board-grid'))
    .or(page.locator('main h2').first());
  await expect(mainBlock.first()).toBeVisible({ timeout: 15_000 });

  const bodyFont = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(bodyFont.toLowerCase()).not.toContain('times');
  expect(bodyFont.toLowerCase()).toMatch(/inter|system-ui|segoe/);

  const headerPosition = await page
    .locator('[data-testid="site-header"]')
    .evaluate((el) => getComputedStyle(el).position);
  expect(headerPosition).toBe('sticky');

  const brandLink = page
    .locator('main a')
    .filter({ has: page.locator('.bg-brand, [class*="bg-brand"]') })
    .first();
  if (await brandLink.count()) {
    const brandBg = await brandLink.evaluate((el) => {
      const style = getComputedStyle(el);
      return { bg: style.backgroundColor, color: style.color };
    });
    expect(brandBg.bg).not.toBe('rgba(0, 0, 0, 0)');
    expect(brandBg.color).not.toBe('rgb(0, 0, 255)');
  }

  if (opts?.dark) {
    const darkOn = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    expect(darkOn).toBe(true);
  }

  expect(failed, `asset 404s: ${failed.join(', ')}`).toEqual([]);
}

test.beforeAll(() => {
  mkdirSync(artifactDir, { recursive: true });
  const smoke = spawnSync('pnpm', ['sites:smoke'], { cwd: process.cwd(), stdio: 'inherit' });
  if (smoke.status !== 0) throw new Error('sites:smoke failed');
  const prod = spawnSync('pnpm', ['exec', 'tsx', 'scripts/sites-production-smoke.ts'], {
    cwd: process.cwd(),
    stdio: 'inherit',
  });
  if (prod.status !== 0) throw new Error('production smoke build failed');
});

const wranglerSubdomain = 'serveri-smoke-prod';

test.describe('Haalarikone Sites', () => {
  test('landing page fi light + dark', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/sites');
    await expect(page.getByTestId('sites-landing')).toBeVisible();
    await page.screenshot({ path: join(artifactDir, 'landing-fi-light.png'), fullPage: true });
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.evaluate(() => document.documentElement.classList.add('dark'));
    await page.screenshot({ path: join(artifactDir, 'landing-fi-dark.png'), fullPage: true });
  });

  test('dashboard signup', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/sites-dashboard/signup');
    await page.screenshot({ path: join(artifactDir, 'dashboard-signup.png'), fullPage: true });
  });

  test('visual editor desktop + mobile preview', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/sites-dashboard/visual-fixture', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('visual-site-editor')).toBeVisible();
    const preview = page.frameLocator('iframe').first();
    await expect(preview.getByTestId('hero-block')).toBeVisible({ timeout: 20_000 });
    await preview.getByTestId('hero-block').click();
    await page.screenshot({
      path: join(artifactDir, 'dashboard-visual-editor-desktop.png'),
      fullPage: true,
    });

    await page.getByRole('button', { name: /mobile viewport/i }).click();
    await page.waitForTimeout(500);
    await page.screenshot({
      path: join(artifactDir, 'dashboard-visual-editor-mobile.png'),
      fullPage: true,
    });
  });

  test('org site via Next preview — styled', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${previewBase}`, { waitUntil: 'networkidle' });
    await assertStyledOrgPage(page);
    await page.screenshot({
      path: join(artifactDir, 'org-home-desktop-light.png'),
      fullPage: true,
    });

    await page.goto(`${previewBase}events/`);
    await assertStyledOrgPage(page);
    await page.screenshot({
      path: join(artifactDir, 'org-events-desktop-light.png'),
      fullPage: true,
    });

    await page.goto(`${previewBase}organization/board/`);
    await assertStyledOrgPage(page);
    await page.screenshot({
      path: join(artifactDir, 'org-board-desktop-light.png'),
      fullPage: true,
    });

    await page.goto(`${previewBase}contact/`);
    await assertStyledOrgPage(page);
    await page.screenshot({
      path: join(artifactDir, 'org-contact-desktop-light.png'),
      fullPage: true,
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${previewBase}`, { waitUntil: 'networkidle' });
    await assertStyledOrgPage(page, { dark: true });
    await page.screenshot({ path: join(artifactDir, 'org-home-mobile-dark.png'), fullPage: true });
  });

  test.skip('org site via wrangler pages dev — styled', async ({ page }) => {
    const outputDir = join(process.cwd(), 'var', 'sites-dist', wranglerSubdomain);
    const wrangler = spawn(
      'pnpm',
      ['exec', 'wrangler', 'pages', 'dev', outputDir, '--port', '8788', '--ip', '127.0.0.1'],
      { stdio: 'ignore', detached: true },
    );
    wrangler.unref();

    await expect
      .poll(async () => {
        try {
          const res = await page.request.get('http://127.0.0.1:8788/');
          return res.status();
        } catch {
          return 0;
        }
      })
      .toBe(200, { timeout: 60_000 });

    await page.goto('http://127.0.0.1:8788/');
    await assertStyledOrgPage(page);
    await page.screenshot({ path: join(artifactDir, 'org-wrangler-home.png'), fullPage: true });
  });
});
