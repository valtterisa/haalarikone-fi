import { describe, expect, it } from 'vitest';
import { SITE_DARK_PALETTE, meetsWcagAaText } from '../../packages/sites-blocks/src/contrast';

describe('sites dark mode contrast tokens', () => {
  it('meets WCAG AA for card text on card background', () => {
    expect(meetsWcagAaText(SITE_DARK_PALETTE.cardTitle, SITE_DARK_PALETTE.cardBg)).toBe(true);
    expect(meetsWcagAaText(SITE_DARK_PALETTE.cardBody, SITE_DARK_PALETTE.cardBg)).toBe(true);
    expect(meetsWcagAaText(SITE_DARK_PALETTE.cardMuted, SITE_DARK_PALETTE.cardBg)).toBe(true);
  });
});
