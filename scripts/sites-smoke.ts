import { buildSiteContentForOrg } from '../lib/sites-product/org-seed';
import { runSitesAstroBuild } from './sites-build';

const repoRoot = process.cwd();
const subdomain = 'serveri-smoke';
const content = buildSiteContentForOrg('serveri', subdomain);

runSitesAstroBuild({
  repoRoot,
  subdomain,
  content,
  mode: 'preview',
  assetOrigin: process.env.SITE_ASSET_ORIGIN ?? 'http://127.0.0.1:3000',
});

console.log(`Built static site at ${repoRoot}/var/sites-dist/${subdomain}`);
