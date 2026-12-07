'use node';

import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { internalAction } from '../_generated/server';
import { internal } from '../_generated/api';
import { v } from 'convex/values';

function runNodeBuild(repoRoot: string, contentJson: string, subdomain: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const workDir = join(repoRoot, 'var', 'sites-work', subdomain);
    const contentFile = join(workDir, 'content.json');
    const outputDir = join(repoRoot, 'var', 'sites-dist', subdomain);
    mkdirSync(workDir, { recursive: true });
    writeFileSync(contentFile, contentJson, 'utf8');

    const child = spawn('pnpm', ['--dir', 'packages/sites-template', 'build'], {
      cwd: repoRoot,
      env: {
        ...process.env,
        SITE_CONTENT_PATH: contentFile,
        SITE_OUTPUT_DIR: outputDir,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let log = '';
    child.stdout.on('data', (chunk) => {
      log += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      log += chunk.toString();
    });
    child.on('close', (code) => {
      if (code === 0) resolve(outputDir);
      else reject(new Error(log || `Build failed with code ${code}`));
    });
  });
}

async function maybeDeployPages(repoRoot: string, outputDir: string, subdomain: string) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;
  const pagesProject = process.env.CLOUDFLARE_PAGES_PROJECT ?? `hk-sites-${subdomain}`;

  if (!accountId || !apiToken) {
    return {
      deployed: false as const,
      message:
        'Skipped Cloudflare Pages deploy (missing CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN).',
    };
  }

  await new Promise<void>((resolve, reject) => {
    const child = spawn(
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
        env: {
          ...process.env,
          CLOUDFLARE_ACCOUNT_ID: accountId,
          CLOUDFLARE_API_TOKEN: apiToken,
        },
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
    let log = '';
    child.stdout.on('data', (chunk) => {
      log += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      log += chunk.toString();
    });
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(log || 'Wrangler deploy failed'));
    });
  });

  return {
    deployed: true as const,
    message: `Deployed to Cloudflare Pages project ${pagesProject}`,
  };
}

export const runPreviewBuild = internalAction({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const payload = await ctx.runQuery(internal.sites.internalQueries.getBuildPayload, { siteId });
    const repoRoot = process.env.SITES_REPO_ROOT;
    if (!repoRoot) {
      throw new Error(
        'SITES_REPO_ROOT is not set on the Convex action environment. For local dev run `npx convex dev --local` from the repo root and set SITES_REPO_ROOT to the absolute repo path.',
      );
    }

    const outputDir = await runNodeBuild(repoRoot, payload.contentJson, payload.subdomain);
    await ctx.runMutation(internal.sites.mutationsInternal.markPublishedInternal, {
      siteId,
      publishOutputDir: outputDir,
    });

    return { outputDir, mode: 'preview' as const };
  },
});

export const runPublishBuild = internalAction({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const payload = await ctx.runQuery(internal.sites.internalQueries.getBuildPayload, { siteId });
    if (payload.planStatus !== 'active') {
      throw new Error('PLAN_INACTIVE');
    }
    const repoRoot = process.env.SITES_REPO_ROOT;
    if (!repoRoot) {
      throw new Error('SITES_REPO_ROOT is not set on the Convex action environment.');
    }

    const outputDir = await runNodeBuild(repoRoot, payload.contentJson, payload.subdomain);
    const deploy = await maybeDeployPages(repoRoot, outputDir, payload.subdomain);

    await ctx.runMutation(internal.sites.mutationsInternal.markPublishedInternal, {
      siteId,
      publishOutputDir: outputDir,
    });

    return { outputDir, deploy };
  },
});
