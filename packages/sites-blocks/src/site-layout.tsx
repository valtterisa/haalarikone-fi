import type { SiteContent, SiteLocale } from '@haalarikone/sites-shared';
import { assetUrl, localePath, t } from './context';
import './styles.css';

type SiteLayoutProps = {
  site: SiteContent;
  locale: SiteLocale;
  previewPath?: string;
  assetOrigin?: string;
  children: React.ReactNode;
  chrome?: boolean;
};

export function SiteThemeStyle({ site }: { site: SiteContent }) {
  const overall = site.theme.primaryHex;
  const brand = site.theme.accentHex ?? site.theme.primaryHex;
  return (
    <style>{`
      .hk-sites-brand-vars { --hk-brand: ${brand}; --hk-overall: ${overall}; --brand: ${brand}; --overall: ${overall}; }
    `}</style>
  );
}

export function SiteLayout({
  site,
  locale,
  previewPath = '/',
  assetOrigin,
  children,
  chrome = true,
}: SiteLayoutProps) {
  const orgName = t(site.theme.orgName, locale);
  const logoSrc = assetUrl(site.theme.logoUrl, assetOrigin);
  const footerKeys = ['links', 'privacy', 'aboutSite'] as const;
  const footerPages = site.pages.filter((p) =>
    footerKeys.includes(p.key as (typeof footerKeys)[number]),
  );
  const navKeys = [
    'organization',
    'events',
    'news',
    'membership',
    'studies',
    'partners',
    'contact',
  ] as const;

  return (
    <div className="hk-sites-brand-vars min-h-full bg-slate-50 font-sans text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
      <SiteThemeStyle site={site} />
      {chrome ? (
        <header
          data-testid="site-header"
          className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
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
                    site.theme.logoBackground
                      ? { background: site.theme.logoBackground }
                      : undefined
                  }
                />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-base font-bold text-white shadow-md">
                  {orgName.slice(0, 1)}
                </span>
              )}
              <span className="truncate font-display text-lg font-bold tracking-tight">
                {orgName}
              </span>
            </a>
            <nav
              className="ml-auto hidden items-center gap-1 text-sm font-medium md:flex"
              aria-label="Main"
            >
              {navKeys.map((key) => {
                const page = site.pages.find((p) => p.key === key);
                if (!page) return null;
                return (
                  <a
                    key={key}
                    href={localePath(locale, page.path, previewPath)}
                    className="rounded-lg px-3 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white"
                  >
                    {t(page.navLabel, locale)}
                  </a>
                );
              })}
            </nav>
            <div className="ml-2 hidden items-center gap-1 text-xs font-semibold md:flex">
              {(['fi', 'en', 'sv'] as SiteLocale[]).map((loc) => (
                <a
                  key={loc}
                  href={localePath(loc, '/', previewPath)}
                  className={`rounded-md px-2 py-1 ${loc === locale ? 'bg-brand text-white' : 'text-slate-500'}`}
                  hrefLang={loc}
                >
                  {loc.toUpperCase()}
                </a>
              ))}
            </div>
          </div>
        </header>
      ) : null}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">{children}</main>
      {chrome ? (
        <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              © {new Date().getFullYear()} {orgName}
            </p>
            <ul className="flex flex-wrap gap-3 text-sm">
              {footerPages.map((page) => (
                <li key={page.key}>
                  <a
                    className="text-slate-600 hover:text-brand dark:text-slate-400"
                    href={localePath(locale, page.path, previewPath)}
                  >
                    {t(page.navLabel, locale)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
