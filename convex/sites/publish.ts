'use node';

import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { internalAction } from '../_generated/server';
import { internal } from '../_generated/api';
import { v } from 'convex/values';
import { dispatchSitesBuild } from './githubDispatch';

function runLocalAstroBuild(
  repoRoot: string,
  subdomain: string,
  contentJson: string,
  mode: 'preview' | 'production',
): Promise<string> {
  const workDir = join(repoRoot, 'var', 'sites-work', subdomain);
  const contentFile = join(workDir, 'content.json');
  mkdirSync(workDir, { recursive: true });
  writeFileSync(contentFile, contentJson, 'utf8');

  const basePath = mode === 'preview' ? `/sites-preview/${subdomain}/` : '/';
  const outputDir = join(repoRoot, 'var', 'sites-dist', subdomain);

  return new Promise((resolve, reject) => {
    const child = spawn('pnpm', ['--dir', 'packages/sites-template', 'build'], {
      cwd: repoRoot,
      env: {
        ...process.env,
        SITE_CONTENT_PATH: contentFile,
        SITE_OUTPUT_DIR: outputDir,
        SITE_BASE_PATH: basePath,
        SITE_ASSET_ORIGIN: process.env.SITE_ASSET_ORIGIN ?? '',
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

async function buildSite(
  siteId: string,
  payload: { contentJson: string; subdomain: string; planStatus: string },
  mode: 'preview' | 'production',
) {
  const repoRoot = process.env.SITES_REPO_ROOT;

  if (repoRoot) {
    const outputDir = await runLocalAstroBuild(
      repoRoot,
      payload.subdomain,
      payload.contentJson,
      mode,
    );
    return { outputDir, via: 'local' as const };
  }

  const dispatch = await dispatchSitesBuild({ siteId, subdomain: payload.subdomain, mode });
  return { outputDir: '', via: 'github' as const, dispatch };
}

export const runPreviewBuild = internalAction({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const payload = await ctx.runQuery(internal.sites.internalQueries.getBuildPayload, { siteId });
    const result = await buildSite(siteId, payload, 'preview');

    if (result.via === 'local') {
      await ctx.runMutation(internal.sites.mutationsInternal.markPublishedInternal, {
        siteId,
        publishOutputDir: result.outputDir,
      });
    } else {
      await ctx.runMutation(internal.sites.mutationsInternal.markBuildQueuedInternal, {
        siteId,
        message: 'GitHub Actions preview build queued',
      });
    }

    return { ...result, mode: 'preview' as const };
  },
});

export const runPublishBuild = internalAction({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const payload = await ctx.runQuery(internal.sites.internalQueries.getBuildPayload, { siteId });
    if (payload.planStatus !== 'active') {
      throw new Error('PLAN_INACTIVE');
    }

    const result = await buildSite(siteId, payload, 'production');

    if (result.via === 'local') {
      const deploy = await maybeDeployPages(
        process.env.SITES_REPO_ROOT!,
        result.outputDir,
        payload.subdomain,
      );
      await ctx.runMutation(internal.sites.mutationsInternal.markPublishedInternal, {
        siteId,
        publishOutputDir: result.outputDir,
      });
      return { ...result, deploy, mode: 'production' as const };
    }

    await ctx.runMutation(internal.sites.mutationsInternal.markBuildQueuedInternal, {
      siteId,
      message: 'GitHub Actions publish build queued',
    });

    return { ...result, mode: 'production' as const };
  },
});
