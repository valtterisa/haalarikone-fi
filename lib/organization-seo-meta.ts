import { getOgLabels } from '@/lib/og/labels';
import { withPocketAccentDescription } from '@/lib/pocket-accent';
import type { Locale } from '@/lib/slug-translations';
import { capitalizeFirstLetter } from '@/lib/utils';
import type { University } from '@/types/university';

export type OrganizationSeoMeta = {
  documentTitle: string;
  openGraphTitle: string;
  fallbackDescription: string;
  primaryName: string;
};

/**
 * Org-first titles/descriptions for student organization pages.
 * Color is included in the title after the org name so shares still surface it.
 */
export function buildOrganizationSeoMeta(overall: University, locale: Locale): OrganizationSeoMeta {
  const labels = getOgLabels(locale);
  const orgName = overall.ainejarjesto?.trim() || null;
  const primaryName = orgName ?? labels.unknownOrganization;
  const color = capitalizeFirstLetter(overall.vari);
  const colorRaw = overall.vari;
  const university = overall.oppilaitos;
  const field = overall.ala?.trim() || null;

  const openGraphTitle = orgName
    ? `${orgName} (${color}) - ${university}`
    : `${university} (${color})`;

  const documentTitle = `${openGraphTitle} | Haalarikone`;
  const overallWord = labels.overallSingular;

  const baseFallback = orgName
    ? [`${orgName}: ${colorRaw} ${overallWord}, ${university}`, field ? `– ${field}` : null]
        .filter(Boolean)
        .join(' ')
    : [`${colorRaw} ${overallWord}, ${university}`, field ? `– ${field}` : null]
        .filter(Boolean)
        .join(' ');

  const fallbackDescription =
    withPocketAccentDescription(baseFallback, overall.hex, locale) ?? baseFallback;

  return {
    documentTitle,
    openGraphTitle,
    fallbackDescription,
    primaryName,
  };
}
