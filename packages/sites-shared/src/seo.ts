import {
  defaultSiteLocale,
  type LocalizedString,
  type SiteContent,
  type SiteLocale,
} from './site-content';
import { listRoutes, routeAlternates, routeUrlPath, type SiteRoute } from './routes';

export type SeoHead = {
  title: string;
  description?: string;
  canonical: string;
  robots: 'index,follow' | 'noindex,nofollow';
  alternates: Array<{ hreflang: string; href: string }>;
  og: {
    type: 'website' | 'article';
    title: string;
    description?: string;
    url: string;
    image?: string;
    locale: string;
    siteName: string;
  };
  /** Ready-to-embed JSON-LD documents (already escaped for `<script>`). */
  jsonLd: string[];
  /** Google Search Console verification token (`google-site-verification` meta). */
  googleSiteVerification?: string;
};

export type SeoOptions = {
  /** Public origin of the site, e.g. `https://serveri.haalarikone.fi` (no trailing slash). */
  origin: string;
  /** Base path when not served at the domain root (previews). */
  basePath?: string;
  /** Origin for root-relative asset paths such as `/org-logos/x.png`. */
  assetOrigin?: string;
  /** Force noindex (previews, unpublished sites). */
  noindex?: boolean;
};

const OG_LOCALES: Record<SiteLocale, string> = { fi: 'fi_FI', en: 'en_GB', sv: 'sv_FI' };

function tr(value: LocalizedString | undefined, locale: SiteLocale): string {
  if (!value) return '';
  return (value[locale] || value.fi || '').trim();
}

/** Plain-text excerpt that ends on a word boundary, for meta descriptions. */
export function excerpt(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:–-]+$/, '')}…`;
}

function absolute(url: string | undefined, opts: SeoOptions): string | undefined {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  if (!url.startsWith('/')) return undefined;
  return `${(opts.assetOrigin || opts.origin).replace(/\/$/, '')}${url}`;
}

export function siteUrl(urlPath: string, opts: Pick<SeoOptions, 'origin' | 'basePath'>): string {
  const base = (opts.basePath ?? '/').replace(/\/$/, '');
  return `${opts.origin.replace(/\/$/, '')}${base}${urlPath}`;
}

/** JSON for a `<script type="application/ld+json">`; `<` is escaped so content can't close the tag. */
function ld(doc: Record<string, unknown>): string {
  return JSON.stringify({ '@context': 'https://schema.org', ...doc }).replace(/</g, '\\u003c');
}

function organizationLd(site: SiteContent, locale: SiteLocale, opts: SeoOptions) {
  const social = Object.values(site.theme.social ?? {}).filter(
    (v): v is string => typeof v === 'string' && /^https?:\/\//.test(v),
  );
  const address = tr(site.contact.address, locale);
  return {
    '@type': 'Organization',
    '@id': `${siteUrl('/', opts)}#organization`,
    name: tr(site.theme.orgName, locale),
    url: siteUrl('/', opts),
    ...(absolute(site.theme.logoUrl, opts) ? { logo: absolute(site.theme.logoUrl, opts) } : {}),
    ...(site.contact.email ? { email: site.contact.email } : {}),
    ...(address ? { address: { '@type': 'PostalAddress', streetAddress: address } } : {}),
    ...(social.length ? { sameAs: social } : {}),
  };
}

function pageDescription(site: SiteContent, route: SiteRoute): string {
  const { locale } = route;
  if (route.kind === 'event') return tr(route.event.summary, locale);
  if (route.kind === 'news') return tr(route.item.summary, locale);
  const page = route.page;
  const own = tr(page.seo?.description, locale);
  if (own) return own;
  for (const block of page.blocks) {
    if (block.type === 'hero' && tr(block.subtitle, locale)) return tr(block.subtitle, locale);
    if (block.type === 'richText' && tr(block.body, locale)) return tr(block.body, locale);
  }
  return tr(site.seo?.description, locale);
}

function pageImage(site: SiteContent, route: SiteRoute): string | undefined {
  if (route.kind === 'event' && route.event.coverImageUrl) return route.event.coverImageUrl;
  if (route.kind === 'news' && route.item.coverImageUrl) return route.item.coverImageUrl;
  if (route.kind === 'page') {
    if (route.page.seo?.ogImageUrl) return route.page.seo.ogImageUrl;
    const hero = route.page.blocks.find((b) => b.type === 'hero');
    if (hero?.type === 'hero' && hero.imageUrl) return hero.imageUrl;
  }
  return site.seo?.ogImageUrl ?? site.theme.heroImageUrl ?? site.theme.logoUrl;
}

function pageTitle(site: SiteContent, route: SiteRoute): string {
  const org = tr(site.theme.orgName, route.locale);
  if (route.kind === 'event') return `${tr(route.event.title, route.locale)} · ${org}`;
  if (route.kind === 'news') return `${tr(route.item.title, route.locale)} · ${org}`;
  const own = tr(route.page.seo?.title, route.locale);
  if (own) return own;
  if (route.page.path === '/') return org;
  return `${tr(route.page.navLabel, route.locale)} · ${org}`;
}

function breadcrumbLd(site: SiteContent, route: SiteRoute, opts: SeoOptions) {
  if (route.path === '/') return null;
  const { locale } = route;
  const items: Array<{ name: string; path: string }> = [
    { name: tr(site.theme.orgName, locale), path: '/' },
  ];
  const parts = route.path.split('/').filter(Boolean);
  for (let i = 1; i <= parts.length; i += 1) {
    const path = `/${parts.slice(0, i).join('/')}`;
    if (path === route.path) break;
    const parent = site.pages.find((p) => p.path === path);
    if (parent) items.push({ name: tr(parent.navLabel, locale), path });
  }
  items.push({ name: pageTitle(site, route).split(' · ')[0] ?? '', path: route.path });
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: siteUrl(routeUrlPath(site, locale, item.path), opts),
    })),
  };
}

export function buildSeoHead(site: SiteContent, route: SiteRoute, opts: SeoOptions): SeoHead {
  const { locale } = route;
  const orgName = tr(site.theme.orgName, locale);
  const title = pageTitle(site, route);
  const rawDescription = pageDescription(site, route);
  const description = rawDescription ? excerpt(rawDescription) : undefined;
  const canonical = siteUrl(route.urlPath, opts);
  const image = absolute(pageImage(site, route), opts);
  const noindex =
    opts.noindex || site.seo?.noindex || (route.kind === 'page' && route.page.seo?.noindex);

  const alternates: SeoHead['alternates'] = routeAlternates(site, route).map((alt) => ({
    hreflang: alt.locale,
    href: siteUrl(alt.urlPath, opts),
  }));
  if (alternates.length > 1) {
    alternates.push({
      hreflang: 'x-default',
      href: siteUrl(routeUrlPath(site, defaultSiteLocale(site), route.path), opts),
    });
  }

  const org = organizationLd(site, locale, opts);
  const jsonLd: string[] = [];
  if (route.kind === 'event') {
    const e = route.event;
    const place = tr(e.location, locale);
    jsonLd.push(
      ld({
        '@type': 'Event',
        name: tr(e.title, locale),
        description: description ?? '',
        startDate: e.startsAt,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        ...(place
          ? { location: { '@type': 'Place', name: place, address: place } }
          : { location: { '@type': 'Place', name: orgName } }),
        ...(image ? { image: [image] } : {}),
        organizer: { '@type': 'Organization', name: orgName, url: siteUrl('/', opts) },
        url: canonical,
        inLanguage: locale,
      }),
    );
  } else if (route.kind === 'news') {
    const n = route.item;
    jsonLd.push(
      ld({
        '@type': 'NewsArticle',
        headline: tr(n.title, locale),
        description: description ?? '',
        datePublished: n.publishedAt,
        ...(image ? { image: [image] } : {}),
        author: { '@id': org['@id'] },
        publisher: org,
        mainEntityOfPage: canonical,
        inLanguage: locale,
      }),
    );
  } else if (route.path === '/') {
    jsonLd.push(ld(org));
    jsonLd.push(
      ld({
        '@type': 'WebSite',
        name: orgName,
        url: siteUrl('/', opts),
        inLanguage: locale,
        publisher: { '@id': org['@id'] },
      }),
    );
  }
  const crumbs = breadcrumbLd(site, route, opts);
  if (crumbs) jsonLd.push(ld(crumbs));

  return {
    title,
    description,
    canonical,
    robots: noindex ? 'noindex,nofollow' : 'index,follow',
    googleSiteVerification: site.seo?.googleSiteVerification,
    alternates,
    og: {
      type: route.kind === 'news' ? 'article' : 'website',
      title,
      description,
      url: canonical,
      image,
      locale: OG_LOCALES[locale],
      siteName: orgName,
    },
    jsonLd,
  };
}

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** sitemap.xml with hreflang alternates. Excludes noindex pages; empty when the site is noindex. */
export function buildSitemapXml(site: SiteContent, opts: SeoOptions): string {
  const head =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">';
  if (opts.noindex || site.seo?.noindex) return `${head}\n</urlset>\n`;
  const entries = listRoutes(site)
    .filter((route) => !(route.kind === 'page' && route.page.seo?.noindex))
    .map((route) => {
      const alternates = routeAlternates(site, route);
      const lastmod = route.kind === 'news' ? route.item.publishedAt.slice(0, 10) : undefined;
      const links =
        alternates.length > 1
          ? alternates
              .map(
                (alt) =>
                  `\n    <xhtml:link rel="alternate" hreflang="${alt.locale}" href="${xmlEscape(siteUrl(alt.urlPath, opts))}"/>`,
              )
              .join('')
          : '';
      return `  <url>\n    <loc>${xmlEscape(siteUrl(route.urlPath, opts))}</loc>${
        lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''
      }${links}\n  </url>`;
    });
  return `${head}\n${entries.join('\n')}\n</urlset>\n`;
}

export function buildRobotsTxt(site: SiteContent, opts: SeoOptions): string {
  if (opts.noindex || site.seo?.noindex) return 'User-agent: *\nDisallow: /\n';
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl('/sitemap.xml', opts)}\n`;
}
