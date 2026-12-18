import { createContext, useContext } from 'react';
import { defaultSiteLocale, type SiteContent, type SiteLocale } from '@haalarikone/sites-shared';

export type SiteBlocksContextValue = {
  site: SiteContent;
  locale: SiteLocale;
  assetOrigin?: string;
  previewPath?: string;
};

const SiteBlocksContext = createContext<SiteBlocksContextValue | null>(null);

export function SiteBlocksProvider({
  value,
  children,
}: {
  value: SiteBlocksContextValue;
  children: React.ReactNode;
}) {
  return <SiteBlocksContext.Provider value={value}>{children}</SiteBlocksContext.Provider>;
}

export function useSiteBlocks() {
  const ctx = useContext(SiteBlocksContext);
  if (!ctx) throw new Error('SiteBlocksProvider required');
  return ctx;
}

export function t(value: { fi: string; en: string; sv: string }, locale: SiteLocale): string {
  const raw = value[locale] || value.fi;
  return typeof raw === 'string' ? raw : '';
}

/** Site-internal URL. The default language has no prefix; others get `/en/`, `/sv/`. */
export function localePath(
  locale: SiteLocale,
  path: string,
  basePath = '/',
  defaultLocale: SiteLocale = 'fi',
): string {
  // External and anchor links pass through untouched.
  if (/^(?:[a-z]+:|#|\/\/)/i.test(path)) return path;
  const base = basePath.endsWith('/') ? basePath : `${basePath}/`;
  const normalized = path.startsWith('/') ? path.slice(1) : path;
  if (locale === defaultLocale) {
    return normalized ? `${base}${normalized}${normalized.endsWith('/') ? '' : '/'}` : base;
  }
  const prefix = `${locale}/`;
  const combined = normalized ? `${prefix}${normalized}` : prefix;
  return `${base}${combined}${combined.endsWith('/') ? '' : '/'}`;
}

/** `href(path, locale?)` for the current site, page language and preview base. */
export function useHref() {
  const { site, locale, previewPath } = useSiteBlocks();
  const fallback = defaultSiteLocale(site);
  return (path: string, loc: SiteLocale = locale) => localePath(loc, path, previewPath, fallback);
}

export function assetUrl(path: string | undefined, origin?: string): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  if (origin && path.startsWith('/')) return `${origin.replace(/\/$/, '')}${path}`;
  return path;
}
