import { siteContentSchema, type SiteContent } from '@haalarikone/sites-shared';

/**
 * Multi-tenant lookup for the server renderer.
 *
 * Convex is the source of truth and is strongly consistent:
 *   GET {SITES_API_URL}/sites/host?host=…                → pointer { siteId, version, origin, noindex }
 *   GET {SITES_API_URL}/sites/snapshot?siteId=…&version=… → published content (immutable)
 *
 * Pointers are cached for a few seconds, snapshots forever (a new publish is a new
 * version, so nothing ever needs purging). That makes publishing near-instant while
 * Convex only sees cache misses.
 */
export type HostPointer = {
  siteId: string;
  version: number;
  /** Canonical origin, e.g. https://serveri.haalarikone.fi or https://serveri.fi */
  origin: string;
  noindex?: boolean;
};

export type RemoteEnv = {
  SITES_API_URL?: string;
  /** Seconds a host → version pointer may be served from cache (default 5). */
  SITES_POINTER_TTL?: string;
  SITE_ASSET_ORIGIN?: string;
  /** Comma-separated hosts on the wildcard route that are not org sites (passed to origin). */
  SITES_PASSTHROUGH_HOSTS?: string;
};

const MAX_MEMORY_SNAPSHOTS = 200;
const memory = new Map<string, SiteContent>();

function remember(key: string, site: SiteContent) {
  if (memory.size >= MAX_MEMORY_SNAPSHOTS) {
    const oldest = memory.keys().next().value;
    if (oldest) memory.delete(oldest);
  }
  memory.set(key, site);
}

type EdgeCache = {
  match(key: string): Promise<Response | undefined>;
  put(key: string, res: Response): Promise<void>;
};

export function edgeCache(): EdgeCache | undefined {
  const c = (globalThis as { caches?: { default?: EdgeCache } }).caches;
  return c?.default;
}

async function cachedJson(
  url: string,
  ttlSeconds: number,
  waitUntil?: (p: Promise<unknown>) => void,
) {
  const cache = edgeCache();
  if (cache) {
    const hit = await cache.match(url);
    if (hit) return { status: hit.status, body: await hit.text() };
  }
  const res = await fetch(url, { headers: { accept: 'application/json' } });
  const body = await res.text();
  if (cache && (res.ok || res.status === 404)) {
    const copy = new Response(body, {
      status: res.status,
      headers: {
        'content-type': 'application/json',
        'cache-control': `public, max-age=${ttlSeconds}`,
      },
    });
    const put = cache.put(url, copy);
    if (waitUntil) waitUntil(put);
    else await put;
  }
  return { status: res.status, body };
}

export function normalizeHost(host: string): string {
  return host.trim().toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');
}

export async function resolveHostPointer(
  host: string,
  env: RemoteEnv,
  waitUntil?: (p: Promise<unknown>) => void,
): Promise<HostPointer | null> {
  const api = env.SITES_API_URL?.replace(/\/$/, '');
  if (!api) throw new Error('SITES_API_URL is not configured');
  const ttl = Number(env.SITES_POINTER_TTL ?? '5') || 5;
  const res = await cachedJson(
    `${api}/sites/host?host=${encodeURIComponent(normalizeHost(host))}`,
    ttl,
    waitUntil,
  );
  if (res.status === 404) return null;
  if (res.status !== 200) throw new Error(`Host lookup failed (${res.status})`);
  return JSON.parse(res.body) as HostPointer;
}

export async function loadSnapshot(
  pointer: HostPointer,
  env: RemoteEnv,
  waitUntil?: (p: Promise<unknown>) => void,
): Promise<SiteContent> {
  const key = `${pointer.siteId}:${pointer.version}`;
  const hit = memory.get(key);
  if (hit) return hit;
  const api = env.SITES_API_URL!.replace(/\/$/, '');
  const res = await cachedJson(
    `${api}/sites/snapshot?siteId=${encodeURIComponent(pointer.siteId)}&version=${pointer.version}`,
    31_536_000,
    waitUntil,
  );
  if (res.status !== 200) throw new Error(`Snapshot fetch failed (${res.status})`);
  const site = siteContentSchema.parse(JSON.parse(res.body));
  remember(key, site);
  return site;
}
