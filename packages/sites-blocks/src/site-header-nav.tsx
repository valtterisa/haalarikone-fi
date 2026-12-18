import type { SiteContent, SiteLocale } from '@haalarikone/sites-shared';
import { assetUrl, localePath, t } from './context';
import { ui } from './ui-strings';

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
  /** Locale-neutral path of the current page (e.g. `/events`), so language links stay on it. */
  currentPath?: string;
};

/**
 * Site header. Rendered as static HTML on published sites (no hydration), so the
 * mobile menu uses a native `<details>` element instead of React state.
 */
export function SiteHeaderNav({
  site,
  locale,
  previewPath = '/',
  assetOrigin,
  currentPath = '/',
}: Props) {
  const orgName = t(site.theme.orgName, locale);
  const logoSrc = assetUrl(site.theme.logoUrl, assetOrigin);
  const normalizedCurrent = currentPath.replace(/\/$/, '') || '/';

  const navItems = NAV_KEYS.flatMap((key) => {
    const page = site.pages.find((p) => p.key === key);
    if (!page) return [];
    const path = page.path.replace(/\/$/, '') || '/';
    const active = normalizedCurrent === path || normalizedCurrent.startsWith(`${path}/`);
    return [
      {
        key,
        label: t(page.navLabel, locale),
        href: localePath(locale, page.path, previewPath),
        active,
      },
    ];
  });

  const localeLinks = (['fi', 'en', 'sv'] as SiteLocale[]).map((loc) => (
    <a
      key={loc}
      href={localePath(loc, currentPath, previewPath)}
      className={`rounded-md px-2 py-1 ${loc === locale ? 'bg-brand text-white' : 'text-slate-300 hover:text-white'}`}
      hrefLang={loc}
      lang={loc}
      aria-current={loc === locale ? 'true' : undefined}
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
            className="h-11 w-11 rounded-xl bg-white object-contain p-1 shadow-sm"
            style={
              site.theme.logoBackground ? { background: site.theme.logoBackground } : undefined
            }
          />
        ) : (
          <span className="hk-font-display flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-base font-bold text-white shadow-md">
            {orgName.slice(0, 1)}
          </span>
        )}
        <span className="hk-font-display truncate text-lg font-bold tracking-tight text-white">
          {orgName}
        </span>
      </a>

      <div className="ml-auto flex items-center gap-2">
        <nav
          className="hk-site-nav-desktop min-w-0 max-w-full flex-wrap items-center justify-end gap-0.5 text-xs font-medium lg:gap-1 lg:text-sm"
          aria-label={ui(locale, 'mainNav')}
        >
          {navItems.map((item) => (
            <a
              key={item.key}
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              className={`rounded-lg px-2 py-1.5 transition lg:px-3 lg:py-2 ${
                item.active
                  ? 'bg-white/15 text-white'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div
          className="hk-site-locale-desktop ml-2 items-center gap-1 text-xs font-semibold"
          aria-label={ui(locale, 'language')}
        >
          {localeLinks}
        </div>

        <details className="hk-site-nav-mobile group">
          <summary className="inline-flex h-10 cursor-pointer list-none items-center gap-2 rounded-lg border border-white/20 px-3 text-sm font-semibold text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            {ui(locale, 'menu')}
          </summary>
          <div className="absolute left-0 right-0 top-full z-50 border-t border-slate-200 bg-white px-4 py-4 shadow-lg dark:border-slate-700 dark:bg-slate-900">
            <nav className="flex flex-col gap-1" aria-label={ui(locale, 'mainNav')}>
              {navItems.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  className={`rounded-lg px-3 py-2.5 text-base font-medium ${
                    item.active
                      ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                      : 'text-slate-700 dark:text-slate-100'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="hk-site-locale-mobile mt-4 flex items-center gap-1 border-t border-slate-200 pt-4 text-sm font-semibold dark:border-slate-700">
              {localeLinks}
            </div>
          </div>
        </details>
      </div>
    </>
  );
}
