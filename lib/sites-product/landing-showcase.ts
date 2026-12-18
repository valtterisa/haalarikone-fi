import overallData from '@/data/overall_data.json';
import { textOnColor } from '@/lib/og/resolve-color-hex';
import { themeColorsFromOverallMetadata } from '@/lib/sites-product/theme-colors';

export type ShowcaseOrg = {
  slug: string;
  name: string;
  school: string;
  colorLabel: string;
  /** Overall colour (may be light, e.g. yellow). */
  overallHex: string;
  /** Text colour that reads on `overallHex`. */
  onOverallHex: string;
};

/** Hand-picked orgs with clearly different overall colours for the landing hero demo. */
const SHOWCASE_SLUGS = ['lok-ry', 'bunsen', 'epsilon', 'kotex', 'oidipus', 'tarmo'] as const;

type Row = {
  content: {
    ainejarjesto?: string;
    ainejarjestoSlug?: string;
    oppilaitos?: string;
    vari?: { label?: string } | string;
  };
  metadata?: { hex?: string };
};

/**
 * Builds the demo list from bundled JSON (no fs access, so it also works when
 * the page is revalidated on Cloudflare Workers).
 */
export function getLandingShowcaseOrgs(): ShowcaseOrg[] {
  const rows = overallData as Row[];
  return SHOWCASE_SLUGS.flatMap((slug) => {
    const row = rows.find((r) => r.content.ainejarjestoSlug === slug);
    if (!row?.content.ainejarjesto) return [];
    const { primaryHex } = themeColorsFromOverallMetadata(row.metadata?.hex);
    const vari = row.content.vari;
    return [
      {
        slug,
        name: row.content.ainejarjesto,
        school: row.content.oppilaitos ?? '',
        colorLabel: typeof vari === 'string' ? vari : (vari?.label ?? ''),
        overallHex: primaryHex,
        onOverallHex: textOnColor(primaryHex),
      },
    ];
  });
}
