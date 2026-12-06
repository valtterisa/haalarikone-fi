import { chromium, devices } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT = '/opt/cursor/artifacts/theme-no-flash';
const PAGES = ['/fi', '/fi/haalari/eidos', '/fi/oppilaitos/aalto-yliopisto', '/fi/vari'];

async function capture(label, colorScheme) {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    ...devices['Desktop Chrome'],
    colorScheme,
    baseURL: 'http://127.0.0.1:3000',
  });
  const page = await context.newPage();
  await page.emulateMedia({ colorScheme });

  for (const route of PAGES) {
    await page.goto(`${route}`, { waitUntil: 'domcontentloaded' });
    const slug = route.replace(/\//g, '_').replace(/^_/, '') || 'home';
    const token = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--background').trim(),
    );
    console.log(`${label} ${route} --background=${token}`);
    await page.screenshot({
      path: path.join(OUT, `${label}-${slug}-first-paint.png`),
      fullPage: false,
    });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.screenshot({
      path: path.join(OUT, `${label}-${slug}-hard-refresh.png`),
      fullPage: false,
    });
  }

  await context.close();
  await browser.close();
}

await mkdir(OUT, { recursive: true });
await capture('os-dark', 'dark');
await capture('os-light', 'light');

const browser = await chromium.launch();
const context = await browser.newContext({
  ...devices['Desktop Chrome'],
  colorScheme: 'light',
  baseURL: 'http://127.0.0.1:3000',
  javaScriptEnabled: false,
});
const page = await context.newPage();
await page.emulateMedia({ colorScheme: 'dark' });
await page.goto('/fi', { waitUntil: 'domcontentloaded' });
await page.screenshot({ path: path.join(OUT, 'no-js-os-dark-commit.png') });
await context.close();
await browser.close();

console.log(`Evidence saved under ${OUT}`);