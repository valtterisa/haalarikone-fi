import { chromium, devices } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT = '/opt/cursor/artifacts/theme-no-flash';
const BASE = 'http://127.0.0.1:3000/fi';

async function shot(page, file) {
  await page.screenshot({ path: path.join(OUT, file), fullPage: false });
}

async function openDesktopMenu(page, colorScheme) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ colorScheme });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    localStorage.removeItem('theme');
    document.documentElement.classList.remove('light', 'dark');
  });
  if (colorScheme === 'light') {
    await page.getByTestId('theme-switcher-trigger-desktop').click();
    await page.getByTestId('theme-option-light-desktop').click();
  } else {
    await page.getByTestId('theme-switcher-trigger-desktop').click();
    await page.getByTestId('theme-option-dark-desktop').click();
  }
  await page.getByTestId('theme-switcher-trigger-desktop').click();
}

async function openMobileMenu(page, colorScheme) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.removeItem('theme'));
  await page.getByTestId('theme-switcher-trigger-mobile').click();
}

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ ...devices['Desktop Chrome'] });
const page = await context.newPage();

await openDesktopMenu(page, 'light');
await shot(page, 'theme-menu-desktop-light.png');

await openDesktopMenu(page, 'dark');
await shot(page, 'theme-menu-desktop-dark.png');

await openMobileMenu(page, 'light');
await shot(page, 'theme-menu-mobile-light.png');

await openMobileMenu(page, 'dark');
await shot(page, 'theme-menu-mobile-dark.png');

await context.close();
await browser.close();
console.log(`Theme control UI screenshots saved under ${OUT}`);