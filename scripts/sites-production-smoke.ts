import { buildSiteContentForOrg } from '../lib/sites-product/org-seed';
import { runSitesAstroBuild } from './sites-build';

const repoRoot = process.cwd();
const subdomain = 'serveri-smoke-prod';
const content = buildSiteContentForOrg('serveri', subdomain);

runSitesAstroBuild({
  repoRoot,
  subdomain,
  content,
  mode: 'production',
  assetOrigin: process.env.SITE_ASSET_ORIGIN ?? 'https://haalarikone.fi',
});

console.log(`Built production static site at ${repoRoot}/var/sites-dist/${subdomain}`);
