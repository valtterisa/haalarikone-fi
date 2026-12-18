import { readFileSync } from 'node:fs';
import { siteContentSchema, type SiteContent } from '@haalarikone/sites-shared';

let cached: SiteContent | undefined;

/** Static export: the site comes from `SITE_CONTENT_PATH` (written by scripts/sites-build.ts). */
export function loadFileSite(): SiteContent {
  if (cached) return cached;
  const path = process.env.SITE_CONTENT_PATH;
  if (!path) throw new Error('SITE_CONTENT_PATH is required for a static build');
  cached = siteContentSchema.parse(JSON.parse(readFileSync(path, 'utf8')));
  return cached;
}

export function fileSeoOptions(site: SiteContent) {
  return {
    origin: process.env.SITE_ORIGIN || `https://${site.subdomain}.haalarikone.fi`,
    basePath: process.env.SITE_BASE_PATH || '/',
    assetOrigin: process.env.SITE_ASSET_ORIGIN || undefined,
    noindex: process.env.SITE_NOINDEX === '1',
  };
}
