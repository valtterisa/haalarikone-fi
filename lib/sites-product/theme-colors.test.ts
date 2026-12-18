import { describe, expect, it } from 'vitest';
import { themeColorsFromOverallMetadata } from '@/lib/sites-product/theme-colors';

describe('themeColorsFromOverallMetadata', () => {
  it('uses white overall as primary and a readable accent', () => {
    const { primaryHex, accentHex } = themeColorsFromOverallMetadata('background: white;');
    expect(primaryHex).toBe('#FFFFFF');
    expect(accentHex).not.toBe('#FFFFFF');
  });
});
