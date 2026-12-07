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

export function t(value: LocalizedString, locale: SiteLocale) {
  return value[locale] || value.fi;
}

export function localePath(locale: SiteLocale, path: string) {
  if (locale === 'fi') return path.startsWith('/') ? path : `/${path}`;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `/${locale}${clean === '/' ? '/' : clean}`;
}

export function pageHref(locale: SiteLocale, path: string) {
  const base = localePath(locale, path);
  return base.endsWith('/') ? base : `${base}/`;
}
