import { EVENTS_BASE, NEWS_BASE } from './routes';
import {
  emptyLocalized,
  pagePathSchema,
  type LocalizedString,
  type SiteBlock,
  type SiteContent,
  type SitePage,
} from './site-content';

/** Starting layouts for a new custom page. */
export const PAGE_TEMPLATES = {
  text: { label: 'Tekstisivu', description: 'Otsikko ja vapaa teksti' },
  info: { label: 'Esittely + toimintakehote', description: 'Teksti ja painike lopussa' },
  gallery: { label: 'Kuvagalleria', description: 'Otsikko ja kuvaruudukko' },
  faq: { label: 'Usein kysytyt', description: 'Otsikko ja kysymyslista' },
  blank: { label: 'Tyhjä', description: 'Pelkkä otsikko — rakenna itse' },
} as const;
export type PageTemplate = keyof typeof PAGE_TEMPLATES;

const FI_MAP: Record<string, string> = { ä: 'a', å: 'a', ö: 'o', æ: 'ae', ø: 'o', ß: 'ss' };

/** "Vuosijuhlat 2027!" → "vuosijuhlat-2027" (valid single path segment, may be empty). */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[äåöæøß]/g, (c) => FI_MAP[c] ?? c)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
}

/** Normalise free text typed into a path field: "/Tietoa meistä/" → "/tietoa-meista". */
export function normalizePagePath(input: string): string {
  const segments = input
    .split('/')
    .map((s) => slugify(s))
    .filter(Boolean);
  return `/${segments.join('/')}`;
}

/** Finnish validation message for a page path, or null when the path is fine. */
export function pagePathError(
  site: Pick<SiteContent, 'pages'>,
  pageKey: string,
  path: string,
): string | null {
  if (!pagePathSchema.safeParse(path).success) {
    return 'Käytä pieniä kirjaimia, numeroita ja väliviivoja, esim. /vuosijuhlat.';
  }
  const first = path.split('/')[1];
  if (first === 'fi' || first === 'en' || first === 'sv') {
    return 'Osoite ei voi alkaa kielikoodilla (fi, en, sv).';
  }
  if (
    pageKey !== 'events' &&
    pageKey !== 'news' &&
    (path === EVENTS_BASE ||
      path === NEWS_BASE ||
      path.startsWith(`${EVENTS_BASE}/`) ||
      path.startsWith(`${NEWS_BASE}/`))
  ) {
    return `${EVENTS_BASE} ja ${NEWS_BASE} on varattu tapahtumille ja uutisille.`;
  }
  const clash = site.pages.find((p) => p.key !== pageKey && p.path === path);
  if (clash) return `Osoite on jo sivun "${clash.navLabel.fi || clash.key}" käytössä.`;
  if (path === '/' && pageKey !== 'home') return 'Etusivun osoite on varattu.';
  return null;
}

function uniquePath(site: Pick<SiteContent, 'pages'>, base: string): string {
  const root = base === '/' ? '/sivu' : base;
  let path = root;
  for (let i = 2; site.pages.some((p) => p.path === path); i++) path = `${root}-${i}`;
  return path;
}

function shortId() {
  return Math.random().toString(36).slice(2, 8);
}

function templateBlocks(template: PageTemplate, title: LocalizedString): SiteBlock[] {
  const id = (t: string) => `${t}-${shortId()}`;
  const hero: SiteBlock = { type: 'hero', id: id('hero'), title, subtitle: emptyLocalized() };
  switch (template) {
    case 'text':
      return [
        hero,
        { type: 'richText', id: id('text'), body: emptyLocalized('Kirjoita sisältö tähän.') },
      ];
    case 'info':
      return [
        hero,
        {
          type: 'richText',
          id: id('text'),
          body: emptyLocalized('Kerro aiheesta muutamalla kappaleella.'),
        },
        {
          type: 'cta',
          id: id('cta'),
          title: emptyLocalized('Kiinnostuitko?'),
          body: emptyLocalized('Ota yhteyttä, niin kerrotaan lisää.'),
          buttonLabel: emptyLocalized('Ota yhteyttä'),
          buttonHref: '/contact',
        },
      ];
    case 'gallery':
      return [
        hero,
        { type: 'imageGallery', id: id('gallery'), title: emptyLocalized('Kuvia'), imageUrls: [] },
      ];
    case 'faq':
      return [hero, { type: 'faq', id: id('faq'), title: emptyLocalized('Usein kysytyt') }];
    case 'blank':
    default:
      return [hero];
  }
}

/** Add a custom page; returns the new content and the page key. */
export function addCustomPage(
  site: SiteContent,
  label: string,
  template: PageTemplate = 'text',
): { site: SiteContent; key: string } {
  const name = label.trim() || 'Uusi sivu';
  const navLabel: LocalizedString = { fi: name, en: '', sv: '' };
  const key = `custom-${shortId()}`;
  const page: SitePage = {
    key,
    path: uniquePath(site, normalizePagePath(name)),
    navLabel,
    nav: 'header',
    blocks: templateBlocks(template, navLabel),
  };
  return { site: { ...site, pages: [...site.pages, page] }, key };
}

export function updatePage(site: SiteContent, key: string, patch: Partial<SitePage>): SiteContent {
  return {
    ...site,
    pages: site.pages.map((p) => (p.key === key ? { ...p, ...patch, key: p.key } : p)),
  };
}

/** The home page can't be removed; everything else can (built-ins too). */
export function removePage(site: SiteContent, key: string): SiteContent {
  if (key === 'home') return site;
  return { ...site, pages: site.pages.filter((p) => p.key !== key) };
}

export function duplicatePage(site: SiteContent, key: string): { site: SiteContent; key: string } {
  const src = site.pages.find((p) => p.key === key);
  if (!src) return { site, key };
  const nextKey = `custom-${shortId()}`;
  const copy: SitePage = {
    ...structuredClone(src),
    key: nextKey,
    path: uniquePath(site, src.path === '/' ? '/sivu' : `${src.path}-kopio`),
    navLabel: { ...src.navLabel, fi: `${src.navLabel.fi || src.key} (kopio)` },
    nav: 'none',
    blocks: src.blocks.map((b) => ({ ...structuredClone(b), id: `${b.type}-${shortId()}` })),
  };
  const idx = site.pages.findIndex((p) => p.key === key);
  const pages = [...site.pages];
  pages.splice(idx + 1, 0, copy);
  return { site: { ...site, pages }, key: nextKey };
}

/** Move a page up/down in the list (list order = menu order). Home stays first. */
export function movePage(site: SiteContent, key: string, delta: -1 | 1): SiteContent {
  const idx = site.pages.findIndex((p) => p.key === key);
  const to = idx + delta;
  if (idx < 0 || to < 0 || to >= site.pages.length) return site;
  if (site.pages[idx].key === 'home' || site.pages[to].key === 'home') return site;
  const pages = [...site.pages];
  [pages[idx], pages[to]] = [pages[to], pages[idx]];
  return { ...site, pages };
}
