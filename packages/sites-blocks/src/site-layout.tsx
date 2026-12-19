import type { SiteContent, SiteLocale } from '@haalarikone/sites-shared';
import {
  defaultSiteLocale,
  pageNavPlacement,
  presetCssVariables,
  presetDarkCssVariables,
  resolveDesign,
  siteUsesDemoMedia,
} from '@haalarikone/sites-shared';
import { localePath, t } from './context';
import { SiteHeaderNav } from './site-header-nav';
import { siteColorTokens } from './contrast';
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
  /** Link to the platform's abuse report form (published sites only). */
  reportHref?: string;
  /** Show the "not published" bar (draft preview links). */
  preview?: boolean;
};

function FooterScrollMark({ orgName }: { orgName: string }) {
  return (
    <div className="overflow-hidden pb-2 pt-4">
      <p
        className="hk-outline-text hk-font-display select-none whitespace-nowrap text-center text-[clamp(3rem,15vw,10rem)] font-extrabold uppercase leading-[0.85] tracking-tight"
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

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
/** Theme colours are user content that ends up in raw CSS: accept plain hex only. */
function safeHex(value: string | undefined, fallback: string): string {
  return value && HEX.test(value.trim()) ? value.trim() : fallback;
}

export function SiteThemeStyle({ site }: { site: SiteContent }) {
  const primary = safeHex(site.theme.primaryHex, '#65a30d');
  const accent = site.theme.accentHex ? safeHex(site.theme.accentHex, primary) : undefined;
  const brand = accent ?? primary;
  // The overall colour is a surface; `--on-overall` keeps text readable on it
  // (white/yellow overalls get dark ink), `--brand-solid` is safe for white text.
  const tokens = siteColorTokens(primary, accent);
  const css = `
      .hk-sites-brand-vars { --hk-brand: ${brand}; --brand: ${brand}; --hk-overall: ${tokens.overall}; --overall: ${tokens.overall}; --on-overall: ${tokens.onOverall}; --brand-solid: ${tokens.deep}; ${presetCssVariables(site.theme)} }
      .dark .hk-sites-brand-vars, .hk-sites-brand-vars.dark { ${presetDarkCssVariables(site.theme)} }
    `;
  // Raw HTML: React would escape the quotes in font names, which breaks the CSS.
  // `<` can never appear in valid output here; escaping it keeps `</style>` out regardless.
  return <style dangerouslySetInnerHTML={{ __html: css.replace(/</g, '\\3c ') }} />;
}

export function SiteLayout({
  site,
  locale,
  previewPath = '/',
  assetOrigin,
  children,
  chrome = true,
  currentPath = '/',
  reportHref,
  preview = false,
}: SiteLayoutProps) {
  const orgName = t(site.theme.orgName, locale);
  const social = site.theme.social;
  const defaultLocale = defaultSiteLocale(site);
  // Secondary pages (privacy, links, …); header pages are already in the top bar.
  const footerPages = site.pages.filter((p) => pageNavPlacement(p) === 'footer');
  const mapLink = site.contact.mapEmbedUrl?.replace('/embed', '') ?? undefined;
  const socialLinks = social
    ? (Object.entries(social) as [keyof typeof SOCIAL_LABELS, string | undefined][]).filter(
        (entry): entry is [keyof typeof SOCIAL_LABELS, string] => Boolean(entry[1]),
      )
    : [];
  const usesDemoPhotos = siteUsesDemoMedia(site);
  const design = resolveDesign(site.theme);

  return (
    <div
      lang={locale}
      className={`hk-sites-brand-vars hk-design-${design} min-h-full overflow-x-hidden antialiased`}
    >
      <SiteThemeStyle site={site} />
      {preview ? (
        <div
          role="status"
          data-testid="site-preview-banner"
          className="sticky top-0 z-[60] bg-[#16130f] px-4 py-2 text-center text-xs font-bold tracking-wide text-[#fff7d6]"
        >
          {ui(locale, 'previewBanner')}
        </div>
      ) : null}
      {chrome ? (
        <header
          data-testid="site-header"
          className="hk-site-header hk-overall hk-seam-bottom sticky top-0 z-50 border-b-2 border-[var(--ink)]"
        >
          <div className="relative mx-auto flex max-w-6xl items-center gap-3 px-4 pb-4 pt-3">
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
        <footer className="hk-site-footer hk-overall relative border-t-2 border-[var(--ink)]">
          <div className="hk-tape h-4" aria-hidden />
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3">
                <span
                  className="h-5 w-5 rounded-full border-2 border-[var(--ink)]"
                  style={{ background: site.theme.primaryHex }}
                  aria-hidden
                />
                <p className="hk-font-display text-3xl font-extrabold tracking-tight">{orgName}</p>
              </div>
              {site.contact.address ? (
                <p className="mt-4 max-w-sm whitespace-pre-line text-sm hk-on-overall-muted">
                  {t(site.contact.address, locale)}
                </p>
              ) : null}
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                {site.contact.email ? (
                  <a
                    className="font-bold underline decoration-2 underline-offset-4"
                    href={`mailto:${site.contact.email}`}
                  >
                    {site.contact.email}
                  </a>
                ) : null}
                {mapLink ? (
                  <a
                    className="hk-on-overall-muted font-semibold hover:underline"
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
                <p className="hk-on-overall-muted text-xs font-bold uppercase tracking-[0.16em]">
                  {ui(locale, 'pages')}
                </p>
                <ul className="mt-3 space-y-2 text-sm">
                  {footerPages.map((page) => (
                    <li key={page.key}>
                      <a
                        className="font-semibold hover:underline"
                        href={localePath(locale, page.path, previewPath, defaultLocale)}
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
                <p className="hk-on-overall-muted text-xs font-bold uppercase tracking-[0.16em]">
                  {ui(locale, 'social')}
                </p>
                <ul className="mt-3 space-y-2 text-sm">
                  {socialLinks.map(([key, href]) => (
                    <li key={key}>
                      <a
                        className="font-semibold hover:underline"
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
          <div className="flex flex-col items-center justify-between gap-2 hk-seam-top hk-on-overall-muted relative px-4 py-6 text-xs font-medium sm:flex-row sm:px-8">
            <p>
              © {new Date().getFullYear()} {orgName}
              {usesDemoPhotos ? ` · ${ui(locale, 'demoPhotos')}` : ''}
            </p>
            <span className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              <a
                className="underline-offset-4 hover:underline"
                href="https://haalarikone.fi/sites"
                target="_blank"
                rel="noopener"
              >
                {ui(locale, 'builtWith')}
              </a>
              {reportHref ? (
                <a
                  className="underline-offset-4 opacity-80 hover:underline"
                  href={reportHref}
                  rel="nofollow noopener"
                  target="_blank"
                >
                  {ui(locale, 'reportAbuse')}
                </a>
              ) : null}
            </span>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
