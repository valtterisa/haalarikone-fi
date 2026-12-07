import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { SiteContent } from '@haalarikone/sites-shared';

export type SitesBuildMode = 'preview' | 'production';

export function sitesBasePath(subdomain: string, mode: SitesBuildMode): string {
  if (mode === 'preview') {
    return `/sites-preview/${subdomain}/`;
  }
  return '/';
}

export function runSitesAstroBuild(options: {
  repoRoot: string;
  subdomain: string;
  content: SiteContent | string;
  mode: SitesBuildMode;
  assetOrigin?: string;
}): { outputDir: string; contentFile: string } {
  const { repoRoot, subdomain, mode } = options;
  const contentJson =
    typeof options.content === 'string' ? options.content : JSON.stringify(options.content);
  const workDir = join(repoRoot, 'var', 'sites-work', subdomain);
  const contentFile = join(workDir, 'content.json');
  const outputDir = join(repoRoot, 'var', 'sites-dist', subdomain);
  mkdirSync(workDir, { recursive: true });
  writeFileSync(contentFile, contentJson, 'utf8');

  const basePath = sitesBasePath(subdomain, mode);
  const build = spawnSync('pnpm', ['--dir', 'packages/sites-template', 'build'], {
    cwd: repoRoot,
    env: {
      ...process.env,
      SITE_CONTENT_PATH: contentFile,
      SITE_OUTPUT_DIR: outputDir,
      SITE_BASE_PATH: basePath,
      SITE_ASSET_ORIGIN: options.assetOrigin ?? process.env.SITE_ASSET_ORIGIN ?? '',
    },
    stdio: 'inherit',
  });

  if (build.status !== 0) {
    throw new Error(`Astro build failed with code ${build.status ?? 'unknown'}`);
  }

  return { outputDir, contentFile };
}
