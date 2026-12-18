import brandingData from '@/data/organization_branding.json';

export type OrganizationBranding = {
  logo: string;
  logoBackground: string | null;
  logoSource: string;
};

type BrandingFile = {
  organizations: Record<
    string,
    {
      logo: string;
      logoBackground: string | null;
      logoSource: string;
    }
  >;
};

const bySlug = new Map(
  Object.entries((brandingData as BrandingFile).organizations).map(([slug, row]) => [
    slug.trim().toLowerCase(),
    row,
  ]),
);

export function getOrganizationBranding(orgSlug: string): OrganizationBranding | null {
  const key = orgSlug.trim().toLowerCase();
  if (!key) return null;
  return bySlug.get(key) ?? null;
}

export function resolveOrganizationImage(params: {
  orgSlug: string;
  universityFinnishName: string;
}): { src: string; alt: string; logoBackground: string | null } {
  const branding = getOrganizationBranding(params.orgSlug);
  if (branding) {
    const name = params.orgSlug;
    return {
      src: branding.logo,
      alt: `${name} logo`,
      logoBackground: branding.logoBackground,
    };
  }

  const logoName = params.universityFinnishName.startsWith('Aalto-yliopisto')
    ? 'Aalto-yliopisto'
    : params.universityFinnishName;

  return {
    src: `/logos/${logoName}.jpg`,
    alt: `${params.universityFinnishName} logo`,
    logoBackground: null,
  };
}
