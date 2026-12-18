import { siteDesignSchema, siteThemePresetSchema } from '@haalarikone/sites-shared';
import { buildSiteContentForOrg } from '../lib/sites-product/org-seed';
import { runSitesAstroBuild } from './sites-build';

const repoRoot = process.cwd();
const subdomain = 'serveri-smoke';
// Optional: SMOKE_ORG=lok-ry SMOKE_THEME=clean SMOKE_DESIGN=clean pnpm sites:smoke
const preset = siteThemePresetSchema.optional().parse(process.env.SMOKE_THEME || undefined);
const design = siteDesignSchema.optional().parse(process.env.SMOKE_DESIGN || undefined);
const content = buildSiteContentForOrg(process.env.SMOKE_ORG || 'serveri', subdomain, preset);
if (design) content.theme.design = design;

runSitesAstroBuild({
  repoRoot,
  subdomain,
  content,
  mode: 'preview',
  assetOrigin: process.env.SITE_ASSET_ORIGIN ?? 'http://127.0.0.1:3000',
});

console.log(`Built static site at ${repoRoot}/var/sites-dist/${subdomain}`);
