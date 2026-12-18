import { expect, type Locator, type Page } from '@playwright/test';

export function normalizeFontFamily(value: string): string {
  return value
    .toLowerCase()
    .replace(/['"]/g, '')
    .split(',')[0]
    .trim();
}

export async function readHeroH1Font(locator: Locator): Promise<string> {
  return locator.evaluate((el) => getComputedStyle(el).fontFamily);
}

export async function expectEditorPublishedHeroFontParity(
  page: Page,
  editorPreview: Locator,
  publishedUrl: string,
) {
  await editorPreview
    .getByTestId('hero-block')
    .locator('h1')
    .evaluate((el) => {
      const family = getComputedStyle(el).fontFamily.toLowerCase();
      if (!family.includes('dm sans')) {
        throw new Error(`editor hero font not ready: ${family}`);
      }
    });
  const editorFont = normalizeFontFamily(
    await readHeroH1Font(editorPreview.getByTestId('hero-block').locator('h1')),
  );
  await page.goto(publishedUrl, { waitUntil: 'domcontentloaded' });
  await expect(page.getByTestId('hero-block').locator('h1')).toBeVisible({ timeout: 30_000 });
  await page.waitForFunction(() => {
    const el = document.querySelector('[data-testid="hero-block"] h1');
    if (!el) return false;
    return getComputedStyle(el).fontFamily.toLowerCase().includes('dm sans');
  });
  const publishedFont = normalizeFontFamily(
    await readHeroH1Font(page.getByTestId('hero-block').locator('h1')),
  );
  expect(editorFont, `editor=${editorFont} published=${publishedFont}`).toBe(publishedFont);
}