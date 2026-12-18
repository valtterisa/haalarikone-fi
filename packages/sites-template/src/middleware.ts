import { defineMiddleware } from 'astro:middleware';
import type { RemoteEnv } from './lib/site-remote';

type CloudflareRuntime = {
  env?: RemoteEnv;
  ctx?: { waitUntil(promise: Promise<unknown>): void };
};

function runtimeOf(locals: App.Locals): CloudflareRuntime | undefined {
  return (locals as App.Locals & { runtime?: CloudflareRuntime }).runtime;
}

const HAS_EXTENSION = /\.[a-z0-9]+$/i;

export const onRequest = defineMiddleware(async (context, next) => {
  // ── Static export: one site, read from SITE_CONTENT_PATH at build time. ──
  if (import.meta.env.SITES_RENDER_MODE === 'static') {
    const { fileSeoOptions, loadFileSite } = await import('./lib/site-file');
    const site = loadFileSite();
    context.locals.site = site;
    context.locals.seo = fileSeoOptions(site);
    return next();
  }

  // ── Server renderer: every org site, chosen by Host header. ──
  const { edgeCache, loadSnapshot, normalizeHost, resolveHostPointer } =
    await import('./lib/site-remote');
  const runtime = runtimeOf(context.locals);
  const env: RemoteEnv = {
    ...(typeof process !== 'undefined' ? (process.env as RemoteEnv) : {}),
    ...(runtime?.env ?? {}),
  };
  const waitUntil = runtime?.ctx ? (p: Promise<unknown>) => runtime.ctx!.waitUntil(p) : undefined;
  const url = context.url;
  const host = normalizeHost(context.request.headers.get('host') ?? url.host);

  // Built assets are served by the platform before the renderer; anything else is a page.
  if (url.pathname.startsWith('/_astro/')) return next();

  // Hosts that share the wildcard route but aren't org sites (the main app, www, …)
  // go straight through to their origin. Only meaningful on Cloudflare zone routes.
  const passthrough = (env.SITES_PASSTHROUGH_HOSTS ?? '')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  if (runtime && passthrough.includes(host)) return fetch(context.request);

  const pointer = await resolveHostPointer(host, env, waitUntil);
  if (!pointer) {
    return new Response('Site not found', {
      status: 404,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    });
  }

  // One URL per page: redirect aliases (subdomain when a custom domain exists, www) to canonical.
  const canonical = new URL(pointer.origin);
  if (normalizeHost(canonical.host) !== host) {
    return context.redirect(`${canonical.origin}${url.pathname}${url.search}`, 301);
  }
  if (!url.pathname.endsWith('/') && !HAS_EXTENSION.test(url.pathname)) {
    return context.redirect(`${url.pathname}/${url.search}`, 301);
  }

  // HTML is cached per published version: publishing bumps the version, so the next
  // request misses the cache and renders fresh content. Nothing is ever purged.
  const cache = edgeCache();
  const cacheKey = `https://render.cache/${host}/v${pointer.version}${url.pathname}`;
  if (cache && context.request.method === 'GET') {
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
  }

  context.locals.site = await loadSnapshot(pointer, env, waitUntil);
  context.locals.siteVersion = pointer.version;
  context.locals.seo = {
    origin: canonical.origin,
    basePath: '/',
    assetOrigin: env.SITE_ASSET_ORIGIN || undefined,
    noindex: pointer.noindex,
  };

  const response = await next();
  const headers = new Headers(response.headers);
  headers.set('x-site-version', String(pointer.version));
  // Browsers revalidate every time; the edge cache above does the heavy lifting.
  headers.set('cache-control', 'public, max-age=0, must-revalidate');
  const final = new Response(response.body, { status: response.status, headers });

  if (cache && context.request.method === 'GET' && response.status === 200) {
    const copy = final.clone();
    const stored = new Response(copy.body, copy);
    stored.headers.set('cache-control', 'public, max-age=86400');
    const put = cache.put(cacheKey, stored);
    if (waitUntil) waitUntil(put);
    else await put;
  }
  return final;
});
