import type { SiteContent, SiteLocale } from '@haalarikone/sites-shared';
import { DEMO_PHOTO_CREDIT } from '@haalarikone/sites-shared';
import { presetCssVariables } from '@haalarikone/sites-shared';
import { localePath, t } from './context';
import { SiteHeaderNav } from './site-header-nav';
import './styles.css';

type SiteLayoutProps = {
  site: SiteContent;
  locale: SiteLocale;
  previewPath?: string;
  assetOrigin?: string;
  children: React.ReactNode;
  chrome?: boolean;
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
  return (
    <style>{`
      .hk-sites-brand-vars { --hk-brand: ${brand}; --hk-overall: ${overall}; --brand: ${brand}; --overall: ${overall}; ${presetCssVariables(site.theme)} }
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
  const social = site.theme.social;
  const footerKeys = ['links', 'privacy', 'aboutSite', 'contact', 'membership'] as const;
  const footerPages = site.pages.filter((p) =>
    footerKeys.includes(p.key as (typeof footerKeys)[number]),
  );
  const mapLink = site.contact.mapEmbedUrl?.replace('/embed', '') ?? undefined;

  return (
    <div
      lang={locale}
      className="hk-sites-brand-vars min-h-full overflow-x-hidden bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100"
    >
      <SiteThemeStyle site={site} />
      {chrome ? (
        <header
          data-testid="site-header"
          className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 shadow-lg backdrop-blur-xl dark:border-slate-800"
        >
          <div className="relative mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
            <SiteHeaderNav
              site={site}
              locale={locale}
              previewPath={previewPath}
              assetOrigin={assetOrigin}
            />
          </div>
        </header>
      ) : null}
      <main className="min-w-0 overflow-x-hidden">{children}</main>
      {chrome ? (
        <footer className="border-t border-slate-200 bg-slate-900 text-slate-200 dark:border-slate-800">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <p className="hk-font-display text-2xl font-extrabold text-white">{orgName}</p>
              {site.contact.address ? (
                <p className="mt-3 max-w-sm text-sm text-slate-300">
                  {t(site.contact.address, locale)}
                </p>
              ) : null}
              {site.contact.email ? (
                <a
                  className="mt-2 inline-block text-sm font-semibold text-white hover:text-brand"
                  href={`mailto:${site.contact.email}`}
                >
                  {site.contact.email}
                </a>
              ) : null}
              {mapLink ? (
                <a
                  className="mt-3 inline-block text-sm text-slate-400 hover:text-white"
                  href={mapLink}
                  target="_blank"
                  rel="noreferrer"
                >
                  {locale === 'fi' ? 'Avaa kartalla →' : 'Open map →'}
                </a>
              ) : null}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Sivut</p>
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
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Some</p>
              <ul className="mt-3 space-y-2 text-sm">
                {social
                  ? (Object.entries(social) as [keyof typeof SOCIAL_LABELS, string | undefined][])
                      .filter(([, href]) => Boolean(href))
                      .map(([key, href]) => (
                        <li key={key}>
                          <a
                            className="text-slate-300 hover:text-white"
                            href={href!}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {SOCIAL_LABELS[key]}
                          </a>
                        </li>
                      ))
                  : null}
              </ul>
            </div>
          </div>
          <FooterScrollMark orgName={orgName} />
          <div className="border-t border-slate-800 px-4 py-6 text-center text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} {orgName}
            </p>
            <p className="mt-1">{DEMO_PHOTO_CREDIT[locale]}</p>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
