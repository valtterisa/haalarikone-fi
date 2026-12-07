import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  createDefaultSiteContent,
  emptyLocalized,
  type LocalizedString,
} from '@haalarikone/sites-shared';
import type { SiteContent } from '@haalarikone/sites-shared';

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

function parsePrimaryHex(hexField?: string): string {
  if (!hexField) return '#65a30d';
  const match = hexField.match(/#([0-9a-fA-F]{3,8})\b/);
  if (match) return `#${match[1]}`;
  if (/white/i.test(hexField)) return '#1e293b';
  return '#65a30d';
}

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

export function buildSiteContentForOrg(orgSlug: string, subdomain: string): SiteContent {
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

  const site = createDefaultSiteContent({
    orgSlug,
    subdomain,
    orgName,
    primaryHex: parsePrimaryHex(overall?.metadata?.hex),
    logoUrl: branding?.logo,
    logoBackground: branding?.logoBackground ?? null,
    about:
      about.fi || about.en || about.sv
        ? about
        : emptyLocalized('Organization description — edit in the dashboard.'),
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
