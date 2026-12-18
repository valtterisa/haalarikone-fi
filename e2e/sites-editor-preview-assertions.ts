import { expect, type Locator } from '@playwright/test';

/** Fails when the org site shell is wider than its viewport (no horizontal page overflow). */
export async function expectNoPreviewHorizontalOverflow(preview: Locator) {
  const result = await preview.evaluate((root) => {
    const site = root.querySelector('.hk-sites-brand-vars') as HTMLElement | null;
    if (!site) return { ok: false as const, reason: 'missing .hk-sites-brand-vars' };
    if (site.scrollWidth > site.clientWidth + 2) {
      return {
        ok: false as const,
        reason: `site shell ${site.scrollWidth}px > ${site.clientWidth}px`,
      };
    }
    return { ok: true as const };
  });

  expect(result.ok, result.ok ? undefined : result.reason).toBe(true);
}