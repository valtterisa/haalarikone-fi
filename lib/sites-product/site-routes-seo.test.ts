import { describe, expect, it } from 'vitest';
import {
  buildRobotsTxt,
  buildSeoHead,
  buildSitemapXml,
  createDefaultSiteContent,
  emptyLocalized,
  excerpt,
  listRoutes,
  pageNavPlacement,
  resolveRoute,
  routeUrlPath,
  siteContentSchema,
  validatePagePaths,
  type SiteContent,
} from '@haalarikone/sites-shared';

const ORIGIN = 'https://demo.haalarikone.fi';

function seed(overrides: Partial<SiteContent> = {}): SiteContent {
  const site = createDefaultSiteContent({
    orgSlug: 'demo',
    subdomain: 'demo',
    orgName: emptyLocalized('Demo ry'),
    primaryHex: '#14780a',
    now: new Date('2026-12-01T12:00:00Z'),
  });
  return { ...site, ...overrides };
}

describe('site routes', () => {
  it('serves the default language without a prefix', () => {
    const site = seed();
    expect(routeUrlPath(site, 'fi', '/')).toBe('/');
    expect(routeUrlPath(site, 'en', '/events')).toBe('/en/events/');
    expect(routeUrlPath({ locales: ['sv', 'fi'] }, 'sv', '/news')).toBe('/news/');
    expect(routeUrlPath({ locales: ['sv', 'fi'] }, 'fi', '/news')).toBe('/fi/news/');
  });

  it('resolves pages, events, news and rejects unknown paths', () => {
    const site = seed();
    expect(resolveRoute(site, '/')?.kind).toBe('page');
    expect(resolveRoute(site, '/en/')?.locale).toBe('en');
    const board = resolveRoute(site, '/organization/board/');
    expect(board?.kind === 'page' && board.page.key).toBe('board');
    const event = site.events[0]!;
    const resolved = resolveRoute(site, `/sv/events/${event.slug}/`);
    expect(resolved?.kind).toBe('event');
    expect(resolved?.locale).toBe('sv');
    expect(resolveRoute(site, '/does-not-exist/')).toBeNull();
    expect(resolveRoute(site, '/events/nope/')).toBeNull();
    expect(resolveRoute(site, '/%E0%A4%A/')).toBeNull();
  });

  it('only publishes enabled languages', () => {
    const site = seed({ locales: ['fi'] });
    expect(resolveRoute(site, '/en/')).toBeNull();
    expect(new Set(listRoutes(site).map((r) => r.locale))).toEqual(new Set(['fi']));
  });

  it('supports custom pages and validates paths', () => {
    const site = seed();
    site.pages.push({
      key: 'custom-wappu',
      path: '/wappu',
      navLabel: emptyLocalized('Wappu'),
      blocks: [],
    });
    expect(siteContentSchema.safeParse(site).success).toBe(true);
    expect(pageNavPlacement(site.pages.at(-1)!)).toBe('header');
    expect(resolveRoute(site, '/wappu/')?.kind).toBe('page');
    expect(validatePagePaths(site)).toEqual([]);

    site.pages.push({ key: 'dup', path: '/wappu', navLabel: emptyLocalized('x'), blocks: [] });
    site.pages.push({ key: 'lang', path: '/en/foo', navLabel: emptyLocalized('x'), blocks: [] });
    site.pages.push({ key: 'ev', path: '/events/foo', navLabel: emptyLocalized('x'), blocks: [] });
    expect(validatePagePaths(site)).toHaveLength(3);
    expect(
      siteContentSchema.safeParse({
        ...site,
        pages: [{ key: 'bad', path: '/Bad Path', navLabel: emptyLocalized('x'), blocks: [] }],
      }).success,
    ).toBe(false);
  });
});

describe('seo head', () => {
  it('builds canonical, hreflang and organization data for the home page', () => {
    const site = seed();
    const head = buildSeoHead(site, resolveRoute(site, '/')!, { origin: ORIGIN });
    expect(head.title).toBe('Demo ry');
    expect(head.canonical).toBe(`${ORIGIN}/`);
    expect(head.robots).toBe('index,follow');
    expect(head.alternates.map((a) => a.hreflang)).toEqual(['fi', 'en', 'sv', 'x-default']);
    expect(head.alternates.find((a) => a.hreflang === 'en')?.href).toBe(`${ORIGIN}/en/`);
    expect(head.jsonLd.some((doc) => doc.includes('"Organization"'))).toBe(true);
  });

  it('emits Event structured data and escapes script-closing content', () => {
    const site = seed();
    site.events[0]!.title = emptyLocalized('Sitsit </script><script>alert(1)</script>');
    const event = site.events[0]!;
    const head = buildSeoHead(site, resolveRoute(site, `/events/${event.slug}/`)!, {
      origin: ORIGIN,
    });
    const doc = head.jsonLd.find((d) => d.includes('"Event"'))!;
    expect(doc).not.toContain('</script>');
    expect(JSON.parse(doc).startDate).toBe(event.startsAt);
  });

  it('honours noindex and per-page overrides', () => {
    const site = seed();
    const board = site.pages.find((p) => p.key === 'board')!;
    board.seo = { title: emptyLocalized('Meidän hallitus'), noindex: true };
    const head = buildSeoHead(site, resolveRoute(site, '/organization/board/')!, {
      origin: ORIGIN,
    });
    expect(head.title).toBe('Meidän hallitus');
    expect(head.robots).toBe('noindex,nofollow');
    expect(buildSitemapXml(site, { origin: ORIGIN })).not.toContain('/organization/board/');
    expect(buildSitemapXml(site, { origin: ORIGIN })).toContain(`<loc>${ORIGIN}/</loc>`);
    expect(buildRobotsTxt(site, { origin: ORIGIN })).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
    expect(buildRobotsTxt(site, { origin: ORIGIN, noindex: true })).toContain('Disallow: /');
  });

  it('cuts descriptions on a word boundary', () => {
    const long = 'sana '.repeat(60);
    const short = excerpt(long);
    expect(short.length).toBeLessThanOrEqual(160);
    expect(short.endsWith('…')).toBe(true);
  });
});
