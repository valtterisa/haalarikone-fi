import {
  defaultSiteLocale,
  pageNavPlacement,
  siteLocales,
  type SiteContent,
  type SiteLocale,
} from '@haalarikone/sites-shared';
import { assetUrl, localePath, t } from './context';
import { ui } from './ui-strings';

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

  const defaultLocale = defaultSiteLocale(site);
  const locales = siteLocales(site);
  const navItems = site.pages
    .filter((page) => pageNavPlacement(page) === 'header')
    .map((page) => {
      const path = page.path.replace(/\/$/, '') || '/';
      const active = normalizedCurrent === path || normalizedCurrent.startsWith(`${path}/`);
      return {
        key: page.key,
        label: t(page.navLabel, locale),
        href: localePath(locale, page.path, previewPath, defaultLocale),
        active,
      };
    });

  const localeLinks = (locales.length > 1 ? locales : []).map((loc: SiteLocale) => (
    <a
      key={loc}
      href={localePath(loc, currentPath, previewPath, defaultLocale)}
      className={`rounded-full px-2 py-1 ${
        loc === locale ? 'bg-[var(--ink)] text-[var(--paper)]' : 'opacity-75 hover:opacity-100'
      }`}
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
        href={localePath(locale, '/', previewPath, defaultLocale)}
        className="flex min-w-0 shrink-0 items-center gap-3"
      >
        {logoSrc ? (
          <img
            src={logoSrc}
            alt=""
            className="h-11 w-11 rounded-full border-2 border-[var(--ink)] bg-white object-contain p-1"
            style={
              site.theme.logoBackground ? { background: site.theme.logoBackground } : undefined
            }
          />
        ) : (
          <span className="hk-patch hk-font-display h-11 w-11 bg-[var(--overall)] text-base font-extrabold text-[var(--on-overall)] shadow-none [border-width:2px]">
            {orgName.slice(0, 1)}
          </span>
        )}
        <span className="hk-font-display truncate text-xl font-extrabold tracking-tight">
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
              className={`hk-nav-link rounded-full px-2 py-1.5 font-semibold transition lg:px-3 ${
                item.active
                  ? 'bg-[var(--ink)] text-[var(--paper)]'
                  : 'hover:bg-[color-mix(in_srgb,var(--on-overall)_14%,transparent)]'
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
          <summary className="hk-menu-button inline-flex h-10 cursor-pointer list-none items-center gap-2 rounded-full border-2 border-current px-4 text-sm font-bold">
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
          <div className="hk-menu-panel absolute left-0 right-0 top-full z-50 border-b-2 border-[var(--ink)] bg-[var(--card)] px-4 py-4 text-[var(--ink)] shadow-[0_6px_0_0_var(--ink)]">
            <nav className="flex flex-col gap-1" aria-label={ui(locale, 'mainNav')}>
              {navItems.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  className={`hk-font-display rounded-xl px-3 py-2.5 text-xl font-bold ${
                    item.active ? 'bg-[var(--overall)] text-[var(--on-overall)]' : ''
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="hk-site-locale-mobile mt-4 flex items-center gap-1 border-t-2 border-dashed border-[color-mix(in_srgb,var(--ink)_30%,transparent)] pt-4 text-sm font-semibold">
              {localeLinks}
            </div>
          </div>
        </details>
      </div>
    </>
  );
}
