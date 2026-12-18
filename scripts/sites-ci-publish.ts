import { ConvexHttpClient } from 'convex/browser';
import { api } from '../convex/_generated/api';
import type { Id } from '../convex/_generated/dataModel';
import { spawnSync } from 'node:child_process';
import { runSitesAstroBuild } from './sites-build';

async function main() {
  const siteId = process.env.SITES_CI_SITE_ID;
  const secret = process.env.SITES_CI_BUILD_SECRET;
  const convexUrl = process.env.CONVEX_URL;
  const mode = (process.env.SITES_CI_MODE ?? 'production') as 'preview' | 'production';

  if (!siteId || !secret || !convexUrl) {
    console.error('Missing SITES_CI_SITE_ID, SITES_CI_BUILD_SECRET, or CONVEX_URL');
    process.exit(1);
  }

  const client = new ConvexHttpClient(convexUrl);
  const payload = await client.query(api.sites.buildCi.getContentForCiBuild, {
    siteId: siteId as Id<'sites'>,
    secret,
  });

  const repoRoot = process.cwd();
  const { outputDir } = runSitesAstroBuild({
    repoRoot,
    subdomain: payload.subdomain,
    content: payload.contentJson,
    mode,
    assetOrigin: process.env.SITE_ASSET_ORIGIN ?? 'https://haalarikone.fi',
  });

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;
  if (mode === 'production' && accountId && apiToken) {
    const pagesProject = process.env.CLOUDFLARE_PAGES_PROJECT ?? `hk-sites-${payload.subdomain}`;
    const deploy = spawnSync(
      'pnpm',
      [
        'exec',
        'wrangler',
        'pages',
        'deploy',
        outputDir,
        '--project-name',
        pagesProject,
        '--branch',
        'main',
      ],
      {
        cwd: repoRoot,
        env: { ...process.env, CLOUDFLARE_ACCOUNT_ID: accountId, CLOUDFLARE_API_TOKEN: apiToken },
        stdio: 'inherit',
      },
    );
    if (deploy.status !== 0) process.exit(deploy.status ?? 1);
    console.log(`Deployed ${payload.subdomain} to Cloudflare Pages project ${pagesProject}`);
  } else {
    console.log(`Build complete at ${outputDir} (deploy skipped or preview mode).`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
