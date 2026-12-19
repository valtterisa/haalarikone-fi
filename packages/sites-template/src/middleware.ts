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
const BOOTED_AT = new Date().toISOString();

const text = (body: string, status: number, extra: Record<string, string> = {}) =>
  new Response(body, {
    status,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', ...extra },
  });

/** Structured log line; Workers Observability / `wrangler tail` index the JSON fields. */
function logError(event: string, host: string, path: string, error: unknown) {
  const err = error instanceof Error ? error : new Error(String(error));
  console.error(
    JSON.stringify({
      level: 'error',
      event,
      host,
      path,
      message: err.message,
      stack: err.stack?.split('\n').slice(0, 6).join('\n'),
    }),
  );
}

const UNAVAILABLE_HTML = `<!doctype html><html lang="fi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Hetkellinen häiriö</title><body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#f7f4ec;color:#16130f"><main style="max-width:28rem;padding:2rem;text-align:center"><h1 style="font-size:1.5rem">Sivusto ei vastaa juuri nyt</h1><p>Yritä hetken päästä uudelleen. · The site is temporarily unavailable, please try again shortly.</p></main></body></html>`;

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
  const { edgeCache, loadDraft, loadSnapshot, normalizeHost, resolveHostPointer } =
    await import('./lib/site-remote');
  const runtime = runtimeOf(context.locals);
  const env: RemoteEnv = {
    ...(typeof process !== 'undefined' ? (process.env as RemoteEnv) : {}),
    ...(runtime?.env ?? {}),
  };
  const waitUntil = runtime?.ctx ? (p: Promise<unknown>) => runtime.ctx!.waitUntil(p) : undefined;
  const url = context.url;
  const host = normalizeHost(context.request.headers.get('host') ?? url.host);

  // Liveness for uptime checks and the pre-deploy smoke test (no Convex call).
  if (url.pathname === '/__hk/health') {
    return new Response(
      JSON.stringify({
        ok: true,
        mode: 'server',
        bootedAt: BOOTED_AT,
        apiConfigured: Boolean(env.SITES_API_URL),
      }),
      { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } },
    );
  }

  // Built assets are served by the platform before the renderer; anything else is a page.
  if (url.pathname.startsWith('/_astro/')) return next();

  // Hosts that share the wildcard route but aren't org sites (the main app, www, …)
  // go straight through to their origin. Only meaningful on Cloudflare zone routes.
  const passthrough = (env.SITES_PASSTHROUGH_HOSTS ?? '')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  if (runtime && passthrough.includes(host)) return fetch(context.request);

  try {
    const pointer = await resolveHostPointer(host, env, waitUntil);
    if (!pointer) return text('Site not found', 404, { 'cache-control': 'public, max-age=60' });

    // One URL per page: redirect aliases (subdomain when a custom domain exists, www) to canonical.
    const canonical = new URL(pointer.origin);
    if (normalizeHost(canonical.host) !== host) {
      return context.redirect(`${canonical.origin}${url.pathname}${url.search}`, 301);
    }
    if (!url.pathname.endsWith('/') && !HAS_EXTENSION.test(url.pathname)) {
      return context.redirect(`${url.pathname}/${url.search}`, 301);
    }

    const platform = (env.SITES_PLATFORM_ORIGIN || 'https://haalarikone.fi').replace(/\/$/, '');
    context.locals.reportHref = `${platform}/sites-dashboard/report?host=${encodeURIComponent(host)}`;

    // ── Draft preview: always fresh, never indexed or cached. ──
    if (pointer.preview) {
      const draft = await loadDraft(host, env);
      if (!draft) return text('Preview link expired', 404);
      context.locals.site = draft;
      context.locals.preview = true;
      context.locals.siteVersion = 0;
      context.locals.seo = {
        origin: canonical.origin,
        basePath: '/',
        assetOrigin: env.SITE_ASSET_ORIGIN || undefined,
        noindex: true,
      };
      const response = await next();
      const headers = new Headers(response.headers);
      headers.set('cache-control', 'private, no-store');
      headers.set('x-robots-tag', 'noindex, nofollow');
      headers.set('referrer-policy', 'no-referrer');
      return new Response(response.body, { status: response.status, headers });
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

    // 200s and 404s are cached (both are deterministic for a version); redirects are cheap.
    if (
      cache &&
      context.request.method === 'GET' &&
      (response.status === 200 || response.status === 404)
    ) {
      const copy = final.clone();
      const stored = new Response(copy.body, copy);
      stored.headers.set('cache-control', 'public, max-age=86400');
      const put = cache.put(cacheKey, stored);
      if (waitUntil) waitUntil(put);
      else await put;
    }
    return final;
  } catch (error) {
    logError('render_failed', host, url.pathname, error);
    return new Response(UNAVAILABLE_HTML, {
      status: 503,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-store',
        'retry-after': '30',
      },
    });
  }
});
