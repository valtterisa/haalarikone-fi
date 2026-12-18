/** WCAG relative luminance for sRGB hex. */
function luminance(hex: string): number {
  const normalized = hex.replace('#', '');
  const r = Number.parseInt(normalized.slice(0, 2), 16) / 255;
  const g = Number.parseInt(normalized.slice(2, 4), 16) / 255;
  const b = Number.parseInt(normalized.slice(4, 6), 16) / 255;
  const convert = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * convert(r) + 0.7152 * convert(g) + 0.0722 * convert(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = luminance(hexA);
  const l2 = luminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/** WCAG AA normal text ≥ 4.5:1. */
export function meetsWcagAaText(foreground: string, background: string): boolean {
  return contrastRatio(foreground, background) >= 4.5;
}

export function isLightHex(hex: string): boolean {
  return contrastRatio(hex, '#ffffff') < 2.1;
}

/** Colors safe for text overlays on photography (avoids white-haalari washing out). */
export function overlayColors(primaryHex: string, accentHex?: string) {
  const accent = accentHex ?? primaryHex;
  const overlay = isLightHex(primaryHex) ? (isLightHex(accent) ? '#0f4c81' : accent) : primaryHex;
  const bandFrom = isLightHex(accent) ? '#1e3a5f' : accent;
  const bandTo = '#020617';
  return { overlay, accent, bandFrom, bandTo };
}

export const SITE_DARK_PALETTE = {
  cardBg: '#1e293b',
  cardTitle: '#f8fafc',
  cardBody: '#cbd5e1',
  cardMuted: '#94a3b8',
  pageBg: '#020617',
} as const;

const INK = '#16130f';

/**
 * Colour tokens for the "haalari" look: the overall colour is used as a surface,
 * so every surface gets a matching readable text colour.
 */
export function siteColorTokens(primaryHex: string, accentHex?: string) {
  const { overlay } = overlayColors(primaryHex, accentHex);
  const onOverall =
    contrastRatio(primaryHex, '#ffffff') >= contrastRatio(primaryHex, INK) ? '#ffffff' : INK;
  return {
    overall: primaryHex,
    onOverall,
    /** Dark-enough brand for white text and for text on the paper background. */
    deep: overlay,
    ink: INK,
  };
}
