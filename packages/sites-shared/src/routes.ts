import {
  defaultSiteLocale,
  pagePathSchema,
  siteLocales,
  type SiteContent,
  type SiteLocale,
  type SitePage,
} from './site-content';

type EventItem = SiteContent['events'][number];
type NewsItem = SiteContent['news'][number];

/**
 * One public URL of an org site. `path` is locale-neutral (`/events/sitsit`),
 * `urlPath` is what the browser sees (`/en/events/sitsit/`), without any base path.
 */
export type SiteRoute =
  | { kind: 'page'; locale: SiteLocale; path: string; urlPath: string; page: SitePage }
  | { kind: 'event'; locale: SiteLocale; path: string; urlPath: string; event: EventItem }
  | { kind: 'news'; locale: SiteLocale; path: string; urlPath: string; item: NewsItem };

export const EVENTS_BASE = '/events';
export const NEWS_BASE = '/news';

/** `/` or `/a/b` → browser path with locale prefix and trailing slash. */
export function routeUrlPath(
  site: Pick<SiteContent, 'locales'>,
  locale: SiteLocale,
  path: string,
): string {
  const clean = path.replace(/^\/+|\/+$/g, '');
  const prefix = locale === defaultSiteLocale(site) ? '' : locale;
  const joined = [prefix, clean].filter(Boolean).join('/');
  return joined ? `/${joined}/` : '/';
}

/** Every public route of the site, for static builds and sitemaps. */
export function listRoutes(site: SiteContent): SiteRoute[] {
  const routes: SiteRoute[] = [];
  for (const locale of siteLocales(site)) {
    for (const page of site.pages) {
      routes.push({
        kind: 'page',
        locale,
        path: page.path,
        urlPath: routeUrlPath(site, locale, page.path),
        page,
      });
    }
    for (const event of site.events) {
      const path = `${EVENTS_BASE}/${event.slug}`;
      routes.push({
        kind: 'event',
        locale,
        path,
        urlPath: routeUrlPath(site, locale, path),
        event,
      });
    }
    for (const item of site.news) {
      const path = `${NEWS_BASE}/${item.slug}`;
      routes.push({ kind: 'news', locale, path, urlPath: routeUrlPath(site, locale, path), item });
    }
  }
  return routes;
}

/**
 * Find the route for a request path (base path already stripped). Returns null
 * for unknown paths and for languages the site does not publish.
 */
function splitLocale(
  site: SiteContent,
  pathname: string,
): { locale: SiteLocale; segments: string[]; path: string } | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const segments = decoded.split('/').filter(Boolean);
  const locales = siteLocales(site);
  const fallback = defaultSiteLocale(site);
  let locale = fallback;
  const first = segments[0] as SiteLocale | undefined;
  if (first && first !== fallback && locales.includes(first)) {
    locale = first;
    segments.shift();
  }
  return { locale, segments, path: `/${segments.join('/')}` };
}

export function resolveRoute(site: SiteContent, pathname: string): SiteRoute | null {
  const parts = splitLocale(site, pathname);
  if (!parts) return null;
  const { locale, segments, path } = parts;
  const urlPath = routeUrlPath(site, locale, path);

  const page = site.pages.find((p) => p.path === path);
  if (page) return { kind: 'page', locale, path, urlPath, page };

  if (segments.length === 2 && `/${segments[0]}` === EVENTS_BASE) {
    const event = site.events.find((e) => e.slug === segments[1]);
    if (event) return { kind: 'event', locale, path, urlPath, event };
  }
  if (segments.length === 2 && `/${segments[0]}` === NEWS_BASE) {
    const item = site.news.find((n) => n.slug === segments[1]);
    if (item) return { kind: 'news', locale, path, urlPath, item };
  }
  return null;
}

/**
 * Where an unknown path has moved to (see `content.redirects`), as a URL path in the
 * request's language, or null. Only call this when `resolveRoute` found nothing.
 */
export function resolveRedirect(site: SiteContent, pathname: string): string | null {
  const parts = splitLocale(site, pathname);
  if (!parts || !site.redirects?.length) return null;
  const hit = site.redirects.find((r) => r.from === parts.path);
  if (!hit || hit.to === parts.path) return null;
  return routeUrlPath(site, parts.locale, hit.to);
}

/**
 * Record redirects for everything whose URL changed between two drafts: page paths
 * (matched by page key) and event/news slugs (matched by id). Chains collapse
 * (a→b, b→c becomes a→c, b→c) and a redirect is dropped once a page lives at its source.
 */
export function addPathRedirects(previous: SiteContent, next: SiteContent): SiteContent {
  const moves: Array<{ from: string; to: string }> = [];
  for (const page of next.pages) {
    const old = previous.pages.find((p) => p.key === page.key);
    if (old && old.path !== page.path && old.path !== '/')
      moves.push({ from: old.path, to: page.path });
  }
  for (const [base, prevItems, nextItems] of [
    [EVENTS_BASE, previous.events, next.events],
    [NEWS_BASE, previous.news, next.news],
  ] as const) {
    for (const item of nextItems) {
      const old = prevItems.find((p) => p.id === item.id);
      if (old && old.slug !== item.slug && old.slug && item.slug) {
        moves.push({ from: `${base}/${old.slug}`, to: `${base}/${item.slug}` });
      }
    }
  }
  const existing = next.redirects ?? previous.redirects ?? [];
  if (!moves.length && existing === next.redirects) return next;

  let redirects = [...existing];
  for (const move of moves) {
    redirects = redirects.map((r) => (r.to === move.from ? { ...r, to: move.to } : r));
    redirects = redirects.filter((r) => r.from !== move.from);
    redirects.push(move);
  }
  const live = new Set(next.pages.map((p) => p.path));
  redirects = redirects.filter(
    (r) =>
      r.from !== r.to &&
      !live.has(r.from) &&
      pagePathSchema.safeParse(r.from).success &&
      pagePathSchema.safeParse(r.to).success,
  );
  return { ...next, redirects: redirects.slice(-500) };
}

/** The same content in every published language. */
export function routeAlternates(
  site: SiteContent,
  route: Pick<SiteRoute, 'path'>,
): Array<{ locale: SiteLocale; urlPath: string }> {
  return siteLocales(site).map((locale) => ({
    locale,
    urlPath: routeUrlPath(site, locale, route.path),
  }));
}

/** Problems that would make two pages share a URL or produce an invalid one. */
export function validatePagePaths(site: Pick<SiteContent, 'pages'>): string[] {
  const errors: string[] = [];
  const seen = new Map<string, string>();
  for (const page of site.pages) {
    const other = seen.get(page.path);
    if (other) errors.push(`"${page.key}" and "${other}" both use ${page.path}`);
    seen.set(page.path, page.key);
    const first = page.path.split('/')[1];
    if (first === 'en' || first === 'sv' || first === 'fi') {
      errors.push(`${page.path} starts with a language code`);
    }
    if (
      page.key !== 'events' &&
      page.key !== 'news' &&
      (page.path.startsWith(`${EVENTS_BASE}/`) || page.path.startsWith(`${NEWS_BASE}/`))
    ) {
      errors.push(`${page.path} is reserved for events and news`);
    }
  }
  if (!site.pages.some((p) => p.path === '/')) errors.push('The site needs a home page at /');
  return errors;
}
