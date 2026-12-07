import { readFileSync } from 'node:fs';
import {
  siteContentSchema,
  type LocalizedString,
  type SiteContent,
  type SiteLocale,
} from '@haalarikone/sites-shared';

function loadContent(): SiteContent {
  const path = process.env.SITE_CONTENT_PATH;
  if (!path) {
    throw new Error('SITE_CONTENT_PATH is required for Astro build');
  }
  const raw = readFileSync(path, 'utf8');
  return siteContentSchema.parse(JSON.parse(raw));
}

export const site = loadContent();

const astroBase = import.meta.env.BASE_URL;

function withBase(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const combined = `${astroBase}${normalized.replace(/^\//, '')}`;
  if (combined === astroBase) return astroBase;
  return combined.endsWith('/') ? combined : `${combined}/`;
}

export function t(value: LocalizedString, locale: SiteLocale) {
  return value[locale] || value.fi;
}

export function localePath(locale: SiteLocale, path: string) {
  if (locale === 'fi') {
    return withBase(path.startsWith('/') ? path : `/${path}`);
  }
  const clean = path.startsWith('/') ? path : `/${path}`;
  return withBase(`/${locale}${clean === '/' ? '' : clean}`);
}

export function pageHref(locale: SiteLocale, path: string) {
  return localePath(locale, path);
}

export function assetUrl(path: string | undefined): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  const origin = import.meta.env.SITE_ASSET_ORIGIN;
  if (origin && path.startsWith('/')) return `${origin.replace(/\/$/, '')}${path}`;
  return path;
}
