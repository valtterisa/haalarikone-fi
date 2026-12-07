import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildSiteContentForOrg } from '../lib/sites-product/org-seed';

const repoRoot = process.cwd();
const subdomain = 'serveri-smoke';
const content = buildSiteContentForOrg('serveri', subdomain);
const workDir = join(repoRoot, 'var', 'sites-work', subdomain);
const contentFile = join(workDir, 'content.json');
const outputDir = join(repoRoot, 'var', 'sites-dist', subdomain);

mkdirSync(workDir, { recursive: true });
writeFileSync(contentFile, JSON.stringify(content, null, 2));

const build = spawnSync('pnpm', ['--dir', 'packages/sites-template', 'build'], {
  cwd: repoRoot,
  env: { ...process.env, SITE_CONTENT_PATH: contentFile, SITE_OUTPUT_DIR: outputDir },
  stdio: 'inherit',
});

if (build.status !== 0) process.exit(build.status ?? 1);
console.log(`Built static site at ${outputDir}`);
