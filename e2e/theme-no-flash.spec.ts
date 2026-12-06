import { test, expect, type Page } from '@playwright/test';

const PAGES = [
  '/fi',
  '/fi/haalari/eidos',
  '/fi/oppilaitos/aalto-yliopisto',
  '/fi/vari',
] as const;

const LIGHT_BACKGROUND = '60 100% 98.6%';
const DARK_BACKGROUND = '40 10% 8%';

async function readBackgroundToken(page: Page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    if (!root) return '';
    return getComputedStyle(root).getPropertyValue('--background').trim();
  });
}

async function prepareStorage(page: Page, theme: 'light' | 'dark' | 'clear') {
  await page.goto('/fi', { waitUntil: 'domcontentloaded' });
  await page.evaluate((value) => {
    if (value === 'clear') localStorage.removeItem('theme');
    else localStorage.setItem('theme', value);
  }, theme);
}

async function collectConsoleWarnings(page: Page) {
  const warnings: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'warning' && /hydrat/i.test(msg.text())) {
      warnings.push(msg.text());
    }
  });
  return warnings;
}

async function hardRefresh(page: Page) {
  await page.reload({ waitUntil: 'commit' });
}

for (const path of PAGES) {
  test(`system dark: first paint is dark on ${path}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await prepareStorage(page, 'clear');
    await page.goto(path, { waitUntil: 'commit' });
    await expect.poll(() => readBackgroundToken(page)).toBe(DARK_BACKGROUND);
    await hardRefresh(page);
    await expect.poll(() => readBackgroundToken(page)).toBe(DARK_BACKGROUND);
  });

  test(`system light: first paint is light on ${path}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await prepareStorage(page, 'clear');
    await page.goto(path, { waitUntil: 'commit' });
    await expect.poll(() => readBackgroundToken(page)).toBe(LIGHT_BACKGROUND);
    await hardRefresh(page);
    await expect.poll(() => readBackgroundToken(page)).toBe(LIGHT_BACKGROUND);
  });
}

test('manual dark override survives refresh without wrong flash', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await prepareStorage(page, 'dark');
  await page.goto('/fi', { waitUntil: 'commit' });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.className))
    .toContain('dark');
  await expect.poll(() => readBackgroundToken(page)).toBe(DARK_BACKGROUND);
  await hardRefresh(page);
  await expect.poll(() => readBackgroundToken(page)).toBe(DARK_BACKGROUND);
});

test('manual light override survives refresh in dark OS', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await prepareStorage(page, 'light');
  await page.goto('/fi', { waitUntil: 'commit' });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.className))
    .toContain('light');
  await expect.poll(() => readBackgroundToken(page)).toBe(LIGHT_BACKGROUND);
  await hardRefresh(page);
  await expect.poll(() => readBackgroundToken(page)).toBe(LIGHT_BACKGROUND);
});

test('clearing override falls back to OS dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await prepareStorage(page, 'light');
  await page.goto('/fi', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.removeItem('theme');
    document.documentElement.classList.remove('light', 'dark');
  });
  await hardRefresh(page);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.className))
    .not.toContain('light');
  await expect.poll(() => readBackgroundToken(page)).toBe(DARK_BACKGROUND);
});

test('no hydration warnings on home', async ({ page }) => {
  const warnings = await collectConsoleWarnings(page);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/fi', { waitUntil: 'networkidle' });
  expect(warnings).toEqual([]);
});

test('theme follows OS with JavaScript disabled', async ({ browser }) => {
  const context = await browser.newContext({
    colorScheme: 'dark',
    javaScriptEnabled: false,
  });
  const page = await context.newPage();
  await page.goto('/fi', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => readBackgroundToken(page)).toBe(DARK_BACKGROUND);
  await context.close();
});

test('header theme toggle sets override', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await prepareStorage(page, 'clear');
  await page.goto('/fi', { waitUntil: 'networkidle' });
  const toggle = page.getByRole('button', { name: /tumma|dark|mörk/i });
  await toggle.click();
  await expect.poll(() => readBackgroundToken(page)).toBe(DARK_BACKGROUND);
  await hardRefresh(page);
  await expect.poll(() => readBackgroundToken(page)).toBe(DARK_BACKGROUND);
});