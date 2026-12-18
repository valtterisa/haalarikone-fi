import type { SiteContent, SiteLocale } from '@haalarikone/sites-shared';
import { presetCssVariables, siteUsesDemoMedia } from '@haalarikone/sites-shared';
import { localePath, t } from './context';
import { SiteHeaderNav } from './site-header-nav';
import { overlayColors } from './contrast';
import { ui } from './ui-strings';
import './styles.css';

type SiteLayoutProps = {
  site: SiteContent;
  locale: SiteLocale;
  previewPath?: string;
  assetOrigin?: string;
  children: React.ReactNode;
  chrome?: boolean;
  /** Locale-neutral path of the current page, e.g. `/events`. */
  currentPath?: string;
};

function FooterScrollMark({ orgName }: { orgName: string }) {
  return (
    <div className="overflow-hidden border-t border-slate-800 py-6">
      <p
        className="select-none text-center hk-font-display text-[clamp(2.5rem,12vw,6rem)] font-extrabold leading-none tracking-tight text-slate-800/80"
        aria-hidden
      >
        {orgName}
      </p>
    </div>
  );
}

const SOCIAL_LABELS = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  telegram: 'Telegram',
  discord: 'Discord',
} as const;

export function SiteThemeStyle({ site }: { site: SiteContent }) {
  const overall = site.theme.primaryHex;
  const brand = site.theme.accentHex ?? site.theme.primaryHex;
  // Solid brand that keeps white text readable even for white/yellow overalls.
  const { overlay: brandSolid } = overlayColors(overall, site.theme.accentHex);
  return (
    <style>{`
      .hk-sites-brand-vars { --hk-brand: ${brand}; --hk-overall: ${overall}; --brand: ${brand}; --brand-solid: ${brandSolid}; --overall: ${overall}; ${presetCssVariables(site.theme)} }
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
  currentPath = '/',
}: SiteLayoutProps) {
  const orgName = t(site.theme.orgName, locale);
  const social = site.theme.social;
  const footerKeys = ['links', 'privacy', 'aboutSite', 'contact', 'membership'] as const;
  const footerPages = site.pages.filter((p) =>
    footerKeys.includes(p.key as (typeof footerKeys)[number]),
  );
  const mapLink = site.contact.mapEmbedUrl?.replace('/embed', '') ?? undefined;
  const socialLinks = social
    ? (Object.entries(social) as [keyof typeof SOCIAL_LABELS, string | undefined][]).filter(
        (entry): entry is [keyof typeof SOCIAL_LABELS, string] => Boolean(entry[1]),
      )
    : [];
  const usesDemoPhotos = siteUsesDemoMedia(site);

  return (
    <div
      lang={locale}
      className="hk-sites-brand-vars min-h-full overflow-x-hidden bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100"
    >
      <SiteThemeStyle site={site} />
      {chrome ? (
        <header
          data-testid="site-header"
          className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/85 shadow-lg backdrop-blur-xl dark:border-slate-800"
        >
          <div className="relative mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
            <SiteHeaderNav
              site={site}
              locale={locale}
              previewPath={previewPath}
              assetOrigin={assetOrigin}
              currentPath={currentPath}
            />
          </div>
        </header>
      ) : null}
      <main className="min-w-0 overflow-x-hidden">{children}</main>
      {chrome ? (
        <footer className="border-t border-slate-200 bg-slate-950 text-slate-200 dark:border-slate-800">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3">
                <span
                  className="h-5 w-5 rounded-full ring-2 ring-white/40"
                  style={{ background: site.theme.primaryHex }}
                  aria-hidden
                />
                <p className="hk-font-display text-2xl font-extrabold text-white">{orgName}</p>
              </div>
              {site.contact.address ? (
                <p className="mt-4 max-w-sm whitespace-pre-line text-sm text-slate-300">
                  {t(site.contact.address, locale)}
                </p>
              ) : null}
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                {site.contact.email ? (
                  <a
                    className="font-semibold text-white underline-offset-4 hover:underline"
                    href={`mailto:${site.contact.email}`}
                  >
                    {site.contact.email}
                  </a>
                ) : null}
                {mapLink ? (
                  <a
                    className="text-slate-400 hover:text-white"
                    href={mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {ui(locale, 'openMap')} →
                  </a>
                ) : null}
              </div>
            </div>
            {footerPages.length > 0 ? (
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                  {ui(locale, 'pages')}
                </p>
                <ul className="mt-3 space-y-2 text-sm">
                  {footerPages.map((page) => (
                    <li key={page.key}>
                      <a
                        className="text-slate-300 hover:text-white"
                        href={localePath(locale, page.path, previewPath)}
                      >
                        {t(page.navLabel, locale)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {socialLinks.length > 0 ? (
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                  {ui(locale, 'social')}
                </p>
                <ul className="mt-3 space-y-2 text-sm">
                  {socialLinks.map(([key, href]) => (
                    <li key={key}>
                      <a
                        className="text-slate-300 hover:text-white"
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {SOCIAL_LABELS[key]}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
          <FooterScrollMark orgName={orgName} />
          <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-800 px-4 py-6 text-xs text-slate-400 sm:flex-row sm:px-8">
            <p>
              © {new Date().getFullYear()} {orgName}
              {usesDemoPhotos ? ` · ${ui(locale, 'demoPhotos')}` : ''}
            </p>
            <a
              className="hover:text-white"
              href="https://haalarikone.fi/sites"
              target="_blank"
              rel="noopener"
            >
              {ui(locale, 'builtWith')}
            </a>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
