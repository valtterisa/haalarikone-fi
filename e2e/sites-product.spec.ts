import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { contrastRatio } from '../packages/sites-blocks/src/contrast';

const artifactDir = '/opt/cursor/artifacts/sites-pr';
const smokeSubdomain = 'serveri-smoke';
const previewBase = `/sites-preview/${smokeSubdomain}/`;
const wranglerSubdomain = 'serveri-smoke-prod';

function parseRgb(color: string): [number, number, number] | null {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function rgbToHex([r, g, b]: [number, number, number]): string {
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

async function assertA11y(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2aa', 'wcag21aa'])
    .disableRules(['color-contrast'])
    .analyze();
  const serious = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
}

async function assertTextContrast(
  page: import('@playwright/test').Page,
  selector: string,
  minRatio = 4.5,
) {
  const sample = await page
    .locator(selector)
    .first()
    .evaluate((element) => {
      const title = element.querySelector('h1, h2, h3') ?? element.querySelector('p') ?? element;
      let bgNode: HTMLElement | null = element;
      let bg = 'rgba(0, 0, 0, 0)';
      while (bgNode) {
        bg = getComputedStyle(bgNode).backgroundColor;
        if (bg !== 'rgba(0, 0, 0, 0)') break;
        bgNode = bgNode.parentElement;
      }
      return {
        bg,
        fg: getComputedStyle(title).color,
      };
    });
  const bgRgb = parseRgb(sample.bg);
  const fgRgb = parseRgb(sample.fg);
  expect(bgRgb).not.toBeNull();
  expect(fgRgb).not.toBeNull();
  const ratio = contrastRatio(rgbToHex(bgRgb!), rgbToHex(fgRgb!));
  expect(ratio).toBeGreaterThanOrEqual(minRatio);
}

async function assertDarkCardContrast(page: import('@playwright/test').Page) {
  const card = page.getByTestId('event-list').locator('ul a').first();
  await expect(card).toBeVisible({ timeout: 10_000 });
  const sample = await card.evaluate((element) => {
    const title = element.querySelector('h3, h1');
    if (!title) return null;
    let bgNode: HTMLElement | null = element;
    let bg = 'rgba(0, 0, 0, 0)';
    while (bgNode) {
      bg = getComputedStyle(bgNode).backgroundColor;
      if (bg !== 'rgba(0, 0, 0, 0)') break;
      bgNode = bgNode.parentElement;
    }
    return {
      bg,
      fg: getComputedStyle(title).color,
    };
  });
  expect(sample).not.toBeNull();
  const bgRgb = parseRgb(sample!.bg);
  const fgRgb = parseRgb(sample!.fg);
  expect(bgRgb).not.toBeNull();
  expect(fgRgb).not.toBeNull();
  const ratio = contrastRatio(rgbToHex(bgRgb!), rgbToHex(fgRgb!));
  expect(ratio).toBeGreaterThanOrEqual(4.5);
}

async function assertStyledOrgPage(
  page: import('@playwright/test').Page,
  opts?: { dark?: boolean; mobileNav?: boolean },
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
    await page.reload({ waitUntil: 'domcontentloaded' });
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
    await assertDarkCardContrast(page);
    await assertTextContrast(
      page,
      '[data-testid="membership-band"], [data-block-type="membershipBand"]',
    );
  }

  await assertA11y(page);

  if (opts?.mobileNav) {
    const menu = page.getByRole('button', { name: /avaa valikko|menu/i });
    await expect(menu).toBeVisible();
    await menu.click();
    await expect(page.getByRole('link', { name: /tapahtumat|events/i }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'FI' })).toBeVisible();
  }

  expect(failed, `asset 404s: ${failed.join(', ')}`).toEqual([]);
}

async function waitForHttpOk(
  page: import('@playwright/test').Page,
  url: string,
  timeoutMs: number,
): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await page.request.get(url);
      if (res.status() === 200) return true;
    } catch {
      // retry
    }
    await page.waitForTimeout(500);
  }
  return false;
}

function startStaticServer(outputDir: string, port: number): ChildProcess {
  return spawn(
    'python3',
    ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', outputDir],
    { stdio: 'ignore', detached: true },
  );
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
    await page.goto('/sites-dashboard/visual-fixture', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('visual-site-editor')).toBeVisible();
    const preview = page.locator('#preview-frame');
    await expect(preview.getByTestId('hero-block')).toBeVisible({ timeout: 30_000 });
    const heroHeading = preview.getByTestId('hero-block').getByRole('heading', { level: 1 });
    await expect(heroHeading).not.toBeEmpty();
    await page.getByTestId('editor-rail-layers').click();
    await page.locator('.hk-editor-outline').getByText(/Hero/i).first().click();
    await expect(page.getByText('Otsikko', { exact: false }).first()).toBeVisible({
      timeout: 10_000,
    });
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

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${previewBase}`, { waitUntil: 'networkidle' });
    await assertStyledOrgPage(page, { dark: true });
    await page.screenshot({ path: join(artifactDir, 'org-home-desktop-dark.png'), fullPage: true });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${previewBase}`, { waitUntil: 'networkidle' });
    await assertStyledOrgPage(page, { mobileNav: true });
    await page.screenshot({ path: join(artifactDir, 'org-home-mobile-light.png'), fullPage: true });

    await page.goto(`${previewBase}`, { waitUntil: 'networkidle' });
    await assertStyledOrgPage(page, { dark: true, mobileNav: true });
    await page.screenshot({ path: join(artifactDir, 'org-home-mobile-dark.png'), fullPage: true });

    try {
      copyFileSync(
        join(artifactDir, 'org-home-desktop-light.png'),
        join(process.cwd(), 'public/sites/marketing/org-preview.png'),
      );
      copyFileSync(
        join(artifactDir, 'dashboard-visual-editor-desktop.png'),
        join(process.cwd(), 'public/sites/marketing/editor-preview.png'),
      );
    } catch {
      // ignore if paths missing
    }
  });

  test('org site via static dist server (wrangler fallback)', async ({ page }) => {
    test.setTimeout(180_000);
    const outputDir = join(process.cwd(), 'var', 'sites-dist', wranglerSubdomain);
    const port = 8788;
    let proc: ChildProcess | null = null;
    let usedWrangler = false;

    const wrangler = spawn(
      'pnpm',
      ['exec', 'wrangler', 'pages', 'dev', outputDir, '--port', String(port), '--ip', '127.0.0.1'],
      { stdio: 'ignore', detached: true },
    );
    wrangler.unref();

    let ready = await waitForHttpOk(page, `http://127.0.0.1:${port}/`, 25_000);
    if (ready) {
      usedWrangler = true;
      proc = wrangler;
    } else {
      try {
        if (wrangler.pid) process.kill(wrangler.pid, 'SIGTERM');
      } catch {
        // ignore
      }
      proc = startStaticServer(outputDir, port);
      proc.unref();
      ready = await waitForHttpOk(page, `http://127.0.0.1:${port}/`, 20_000);
    }

    expect(
      ready,
      usedWrangler
        ? 'wrangler pages dev responded'
        : 'wrangler did not start in time; python static server should respond',
    ).toBe(true);

    await page.goto(`http://127.0.0.1:${port}/`);
    await assertStyledOrgPage(page);
    await page.screenshot({ path: join(artifactDir, 'org-static-dist-home.png'), fullPage: true });

    try {
      if (proc?.pid) process.kill(proc.pid, 'SIGTERM');
    } catch {
      // ignore
    }
  });
});
