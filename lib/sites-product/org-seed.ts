import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  createDefaultSiteContent,
  emptyLocalized,
  type LocalizedString,
  type SiteThemePreset,
} from '@haalarikone/sites-shared';
import type { SiteContent } from '@haalarikone/sites-shared';
import { absoluteAssetUrl, themeColorsFromOverallMetadata } from '@/lib/sites-product/theme-colors';

type OverallRow = {
  id: string;
  content: {
    ainejarjesto?: string;
    ainejarjestoSlug?: string;
    vari?: { label: string };
    oppilaitos?: string;
  };
  metadata?: { hex?: string };
};

type EnrichmentOrg = {
  slug: string;
  name: string;
  descriptions?: { fi?: string; en?: string; sv?: string };
  website?: string;
};

type BrandingFile = {
  organizations: Record<string, { logo?: string; logoBackground?: string | null }>;
};

function loadEnrichment(slug: string): EnrichmentOrg | undefined {
  const raw = readFileSync(join(process.cwd(), 'data/enriched_orgs_and_schools.json'), 'utf8');
  const data = JSON.parse(raw) as { organizations?: EnrichmentOrg[] };
  return data.organizations?.find((o) => o.slug === slug);
}

function loadOverall(slug: string): OverallRow | undefined {
  const raw = readFileSync(join(process.cwd(), 'data/overall_data.json'), 'utf8');
  const data = JSON.parse(raw) as OverallRow[];
  return data.find((row) => row.content.ainejarjestoSlug === slug || row.id === slug);
}

function loadBranding(slug: string) {
  const raw = readFileSync(join(process.cwd(), 'data/organization_branding.json'), 'utf8');
  const data = JSON.parse(raw) as BrandingFile;
  return data.organizations[slug];
}

export function buildSiteContentForOrg(
  orgSlug: string,
  subdomain: string,
  preset: SiteThemePreset = 'bold',
): SiteContent {
  const overall = loadOverall(orgSlug);
  const enrichment = loadEnrichment(orgSlug);
  const branding = loadBranding(orgSlug);

  const nameFi = enrichment?.name ?? overall?.content.ainejarjesto ?? orgSlug;
  const orgName: LocalizedString = {
    fi: nameFi,
    en: nameFi,
    sv: nameFi,
  };

  const about: LocalizedString = {
    fi: enrichment?.descriptions?.fi ?? '',
    en: enrichment?.descriptions?.en ?? enrichment?.descriptions?.fi ?? '',
    sv: enrichment?.descriptions?.sv ?? enrichment?.descriptions?.fi ?? '',
  };

  const { primaryHex, accentHex } = themeColorsFromOverallMetadata(
    overall?.metadata?.hex,
    branding?.logoBackground ?? null,
  );

  const site = createDefaultSiteContent({
    orgSlug,
    subdomain,
    orgName,
    primaryHex,
    accentHex,
    logoUrl: absoluteAssetUrl(branding?.logo),
    logoBackground: branding?.logoBackground ?? null,
    preset,
    about:
      about.fi || about.en || about.sv
        ? about
        : emptyLocalized(
            'Esimerkkiteksti: tämä on paikkamerkki ainejärjestön esittelylle. Korvaa oikealla kuvauksella editorissa.',
          ),
  });

  if (enrichment?.website) {
    site.linkItems.unshift({
      id: 'link-website',
      label: emptyLocalized('Verkkosivu'),
      href: enrichment.website,
    });
  }

  return site;
}
