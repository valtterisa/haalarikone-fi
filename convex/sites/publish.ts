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

// ── Custom domains (Cloudflare for SaaS) ────────────────────────────────────
// The org points a CNAME at SITES_CNAME_TARGET; Cloudflare issues the certificate
// and routes the hostname to the renderer Worker. We only register and poll.

type CloudflareHostname = {
  id: string;
  status: string;
  ssl?: { status?: string };
  verification_errors?: string[];
};

async function cloudflareHostnames(
  method: 'GET' | 'POST' | 'DELETE',
  path: string,
  body?: unknown,
): Promise<{ ok: boolean; result?: CloudflareHostname | CloudflareHostname[]; error?: string }> {
  const zone = process.env.CLOUDFLARE_ZONE_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!zone || !token) return { ok: false, error: 'NOT_CONFIGURED' };
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/zones/${zone}/custom_hostnames${path}`,
    {
      method,
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    },
  );
  const json = (await res.json()) as {
    success: boolean;
    result?: CloudflareHostname | CloudflareHostname[];
    errors?: Array<{ message: string }>;
  };
  return {
    ok: json.success,
    result: json.result,
    error: json.errors?.map((e) => e.message).join('; '),
  };
}

const cnameHint = () =>
  `Lisää DNS-tietue: CNAME → ${process.env.SITES_CNAME_TARGET ?? 'sites.haalarikone.fi'}`;

export const registerCustomDomain = internalAction({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const payload = await ctx.runQuery(internal.sites.internalQueries.getBuildPayload, { siteId });
    const domain = payload?.customDomain;
    if (!domain) return;
    const created = await cloudflareHostnames('POST', '', {
      hostname: domain,
      ssl: { method: 'http', type: 'dv' },
    });
    if (!created.ok && created.error === 'NOT_CONFIGURED') {
      await ctx.runMutation(internal.sites.mutationsInternal.setCustomDomainStatusInternal, {
        siteId,
        domain,
        status: 'error',
        message: 'Omat domainit eivät ole vielä käytössä tässä ympäristössä.',
      });
      return;
    }
    // "Duplicate" just means it was registered before; polling picks it up either way.
    await ctx.runMutation(internal.sites.mutationsInternal.setCustomDomainStatusInternal, {
      siteId,
      domain,
      status: 'pending',
      message: cnameHint(),
    });
    await ctx.scheduler.runAfter(30_000, internal.sites.publish.checkCustomDomain, {
      siteId,
      domain,
      attempt: 1,
    });
  },
});

export const checkCustomDomain = internalAction({
  args: { siteId: v.id('sites'), domain: v.string(), attempt: v.number() },
  handler: async (ctx, { siteId, domain, attempt }) => {
    const found = await cloudflareHostnames('GET', `?hostname=${encodeURIComponent(domain)}`);
    const record = Array.isArray(found.result) ? found.result[0] : undefined;
    if (record && record.status === 'active' && record.ssl?.status === 'active') {
      await ctx.runMutation(internal.sites.mutationsInternal.setCustomDomainStatusInternal, {
        siteId,
        domain,
        status: 'active',
        message: undefined,
      });
      return;
    }
    // Back off up to 10 min between checks; give up after ~24 h.
    if (attempt >= 150) {
      await ctx.runMutation(internal.sites.mutationsInternal.setCustomDomainStatusInternal, {
        siteId,
        domain,
        status: 'error',
        message: `${cnameHint()}. ${record?.verification_errors?.join(' ') ?? ''}`.trim(),
      });
      return;
    }
    await ctx.scheduler.runAfter(
      Math.min(attempt * 60_000, 600_000),
      internal.sites.publish.checkCustomDomain,
      {
        siteId,
        domain,
        attempt: attempt + 1,
      },
    );
  },
});

/** Remove a custom hostname from Cloudflare (domain changed, cleared or site deleted). */
export const removeCustomDomain = internalAction({
  args: { domain: v.string() },
  handler: async (_ctx, { domain }) => {
    const found = await cloudflareHostnames('GET', `?hostname=${encodeURIComponent(domain)}`);
    const record = Array.isArray(found.result) ? found.result[0] : undefined;
    const id = (record as { id?: string } | undefined)?.id;
    if (id) await cloudflareHostnames('DELETE', `/${id}`);
  },
});
