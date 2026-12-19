import type { Doc } from '../_generated/dataModel';
import type { QueryCtx } from '../_generated/server';

/**
 * Hosting rules for published org sites.
 *
 * Every site gets `<subdomain>.<SITES_ROOT_DOMAIN>` and may add one custom domain.
 * The renderer asks Convex which site a Host header belongs to (see http.ts), so
 * these rules are the single source of truth for routing.
 */
export function sitesRootDomain(): string {
  return (process.env.SITES_ROOT_DOMAIN ?? 'haalarikone.fi').toLowerCase();
}

/** Subdomains we never hand out: infrastructure, the main site, look-alikes. */
const RESERVED_SUBDOMAINS = new Set([
  'www',
  'api',
  'app',
  'admin',
  'dashboard',
  'sites',
  'site',
  'preview',
  'static',
  'assets',
  'cdn',
  'mail',
  'email',
  'smtp',
  'ftp',
  'status',
  'help',
  'support',
  'docs',
  'blog',
  'haalarikone',
  'auth',
  'login',
  'convex',
  'report',
  'abuse',
  'security',
  'legal',
]);

/** Draft preview hosts look like `pv-<token>.<root>`; see `previewHost`. */
export const PREVIEW_PREFIX = 'pv-';

export function previewHost(token: string): string {
  return `${PREVIEW_PREFIX}${token}.${sitesRootDomain()}`;
}

/** The preview token if `host` is a preview host, else null. */
export function previewTokenFromHost(host: string): string | null {
  const root = sitesRootDomain();
  const clean = normalizeHostname(host);
  if (!clean.endsWith(`.${root}`)) return null;
  const label = clean.slice(0, -root.length - 1);
  if (!label.startsWith(PREVIEW_PREFIX) || label.includes('.')) return null;
  const token = label.slice(PREVIEW_PREFIX.length);
  return /^[a-z0-9]{20,40}$/.test(token) ? token : null;
}

const SUBDOMAIN = /^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])$/;
const HOSTNAME = /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

export function normalizeSubdomain(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function subdomainError(subdomain: string): string | null {
  if (!SUBDOMAIN.test(subdomain)) return 'SUBDOMAIN_INVALID';
  if (RESERVED_SUBDOMAINS.has(subdomain) || subdomain.startsWith(PREVIEW_PREFIX)) {
    return 'SUBDOMAIN_RESERVED';
  }
  return null;
}

export function normalizeHostname(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/[/?#].*$/, '')
    .replace(/:\d+$/, '')
    .replace(/\.$/, '');
}

/** Custom domains: a valid public hostname that is not under our root domain. */
export function customDomainError(domain: string): string | null {
  if (!HOSTNAME.test(domain)) return 'DOMAIN_INVALID';
  const root = sitesRootDomain();
  if (domain === root || domain.endsWith(`.${root}`)) return 'DOMAIN_RESERVED';
  return null;
}

export function siteOrigin(
  site: Pick<Doc<'sites'>, 'subdomain' | 'customDomain' | 'customDomainStatus'>,
) {
  if (site.customDomain && site.customDomainStatus === 'active') {
    return `https://${site.customDomain}`;
  }
  return `https://${site.subdomain}.${sitesRootDomain()}`;
}

/** Which site does this Host header belong to? Accepts `www.` on custom domains. */
export async function findSiteByHost(ctx: QueryCtx, rawHost: string) {
  const host = normalizeHostname(rawHost);
  const root = sitesRootDomain();
  if (host.endsWith(`.${root}`)) {
    const label = host.slice(0, -(root.length + 1));
    if (label.includes('.')) return null;
    return await ctx.db
      .query('sites')
      .withIndex('by_subdomain', (q) => q.eq('subdomain', label))
      .first();
  }
  for (const candidate of [host, host.replace(/^www\./, '')]) {
    const site = await ctx.db
      .query('sites')
      .withIndex('by_custom_domain', (q) => q.eq('customDomain', candidate))
      .first();
    if (site) return site;
  }
  return null;
}
