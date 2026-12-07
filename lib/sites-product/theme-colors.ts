import { resolveColorHex, textOnColor } from '@/lib/og/resolve-color-hex';

export function themeColorsFromOverallMetadata(
  hexField?: string | null,
  logoBackground?: string | null,
) {
  const primaryHex = resolveColorHex(hexField ?? undefined);
  const onPrimary = textOnColor(primaryHex);

  let accentHex = primaryHex;
  if (onPrimary === '#1A1814') {
    if (logoBackground && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/i.test(logoBackground.trim())) {
      accentHex = logoBackground.trim();
    } else {
      accentHex = '#0f4c81';
    }
  }

  return { primaryHex, accentHex };
}

export function absoluteAssetUrl(
  relativePath: string | undefined,
  origin?: string,
): string | undefined {
  if (!relativePath) return undefined;
  if (/^https?:\/\//i.test(relativePath)) return relativePath;
  const base =
    origin ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.SITE_ASSET_ORIGIN ??
    'https://haalarikone.fi';
  return `${base.replace(/\/$/, '')}${relativePath.startsWith('/') ? relativePath : `/${relativePath}`}`;
}
