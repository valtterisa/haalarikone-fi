'use client';

import { useEffect, useId, useState } from 'react';
import type { SiteContent, SiteLocale } from '@haalarikone/sites-shared';
import { assetUrl, localePath, t } from './context';

const NAV_KEYS = [
  'organization',
  'events',
  'news',
  'membership',
  'studies',
  'partners',
  'contact',
] as const;

type Props = {
  site: SiteContent;
  locale: SiteLocale;
  previewPath?: string;
  assetOrigin?: string;
};

export function SiteHeaderNav({ site, locale, previewPath = '/', assetOrigin }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const orgName = t(site.theme.orgName, locale);
  const logoSrc = assetUrl(site.theme.logoUrl, assetOrigin);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const localeLinks = (['fi', 'en', 'sv'] as SiteLocale[]).map((loc) => (
    <a
      key={loc}
      href={localePath(loc, '/', previewPath)}
      className={`rounded-md px-2 py-1 ${loc === locale ? 'bg-brand text-white' : 'text-slate-300 hover:text-white'}`}
      hrefLang={loc}
    >
      {loc.toUpperCase()}
    </a>
  ));

  return (
    <>
      <a
        href={localePath(locale, '/', previewPath)}
        className="flex min-w-0 shrink-0 items-center gap-3"
      >
        {logoSrc ? (
          <img
            src={logoSrc}
            alt=""
            className="h-11 w-11 rounded-xl border border-slate-200 object-contain p-1 shadow-sm dark:border-slate-700"
            style={
              site.theme.logoBackground ? { background: site.theme.logoBackground } : undefined
            }
          />
        ) : (
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-base font-bold text-white shadow-md">
            {orgName.slice(0, 1)}
          </span>
        )}
        <span className="truncate hk-font-display text-lg font-bold tracking-tight text-white">
          {orgName}
        </span>
      </a>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          className="hk-site-nav-mobile-btn inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">Avaa valikko</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M4 7h16M4 12h16M4 17h16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <nav
          className="hk-site-nav-desktop min-w-0 max-w-full flex-wrap items-center justify-end gap-0.5 text-xs font-medium lg:gap-1 lg:text-sm"
          aria-label="Main"
        >
          {NAV_KEYS.map((key) => {
            const page = site.pages.find((p) => p.key === key);
            if (!page) return null;
            return (
              <a
                key={key}
                href={localePath(locale, page.path, previewPath)}
                className="rounded-lg px-2 py-1.5 text-slate-200 transition hover:bg-white/10 hover:text-white lg:px-3 lg:py-2"
              >
                {t(page.navLabel, locale)}
              </a>
            );
          })}
        </nav>
        <div className="hk-site-locale-desktop ml-2 items-center gap-1 text-xs font-semibold">
          {localeLinks}
        </div>
      </div>

      {open ? (
        <div
          id={panelId}
          className="hk-site-mobile-panel absolute left-0 right-0 top-full z-50 border-t border-slate-200 bg-white px-4 py-4 shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          <nav className="flex flex-col gap-1" aria-label="Main">
            {NAV_KEYS.map((key) => {
              const page = site.pages.find((p) => p.key === key);
              if (!page) return null;
              return (
                <a
                  key={key}
                  href={localePath(locale, page.path, previewPath)}
                  className="rounded-lg px-3 py-2 text-base text-slate-700 dark:text-slate-100"
                  onClick={() => setOpen(false)}
                >
                  {t(page.navLabel, locale)}
                </a>
              );
            })}
          </nav>
          <div className="mt-4 flex items-center gap-1 border-t border-slate-200 pt-4 dark:border-slate-700">
            {localeLinks}
          </div>
        </div>
      ) : null}
    </>
  );
}
