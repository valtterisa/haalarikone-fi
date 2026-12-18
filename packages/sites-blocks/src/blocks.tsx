import type { SiteBlock } from '@haalarikone/sites-shared';
import { formatEventDateTime, formatNewsDate } from '@haalarikone/sites-shared';
import { assetUrl, localePath, t, useSiteBlocks } from './context';
import { overlayColors } from './contrast';
import { OrgArtFallback } from './visual-fallbacks';

function HeroBlock({ block }: { block: Extract<SiteBlock, { type: 'hero' }> }) {
  const { site, locale, previewPath, assetOrigin } = useSiteBlocks();
  const overall = site.theme.primaryHex;
  const { overlay, accent: brand } = overlayColors(overall, site.theme.accentHex);
  const heroImg = assetUrl(block.imageUrl ?? site.theme.heroImageUrl, assetOrigin);
  const logoSrc = assetUrl(site.theme.logoUrl, assetOrigin);
  const ctaHref = block.ctaHref ? localePath(locale, block.ctaHref, previewPath) : undefined;
  const preset = site.theme.preset ?? 'bold';
  const orgInitial = t(site.theme.orgName, locale).trim().slice(0, 1).toUpperCase() || 'O';

  return (
    <section
      data-block-type="hero"
      data-block-id={block.id}
      data-testid="hero-block"
      className="hk-animate-in relative isolate min-h-[min(82vh,52rem)] overflow-hidden"
    >
      <div className="absolute inset-0">
        {heroImg ? (
          <img src={heroImg} alt="" className="h-full w-full object-cover" />
        ) : (
          <OrgArtFallback
            seed={`${site.subdomain}-hero`}
            primaryHex={overall}
            accentHex={brand}
            className="h-full w-full"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(115deg, rgb(2 6 23 / 0.5) 0%, color-mix(in srgb, ${overlay} 82%, #020617) 48%, rgb(2 6 23 / 0.9) 100%)`,
          }}
        />
      </div>

      <div
        className={`hk-hero-split relative mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:py-20 ${
          preset === 'editorial' ? 'hk-hero-editorial' : ''
        }`}
      >
        <div className="max-w-2xl text-white">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white ring-1 ring-white/25 backdrop-blur-sm">
            {t(site.theme.orgName, locale)}
          </p>
          <h1
            lang={locale}
            className="hk-font-display max-w-3xl hyphens-auto break-words text-[clamp(1.75rem,2.75vw+0.75rem,3.5rem)] font-extrabold leading-[1.08] tracking-tight"
          >
            {t(block.title, locale)}
          </h1>
          {block.subtitle ? (
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/90 sm:text-xl">
              {t(block.subtitle, locale)}
            </p>
          ) : null}
          {block.ctaLabel && ctaHref ? (
            <a
              href={ctaHref}
              className="hk-card-hover mt-8 inline-flex rounded-full bg-white px-7 py-3.5 text-sm font-bold text-slate-900 shadow-xl"
            >
              {t(block.ctaLabel, locale)}
            </a>
          ) : null}
        </div>
        <div className="hk-hero-badge-col min-w-0 justify-end overflow-hidden">
          {logoSrc ? (
            <img
              src={logoSrc}
              alt=""
              className="h-48 w-48 rotate-3 rounded-[2rem] border-4 border-white/40 bg-white/95 object-contain p-4 shadow-2xl"
              style={
                site.theme.logoBackground ? { background: site.theme.logoBackground } : undefined
              }
            />
          ) : (
            <div
              className="flex h-48 w-48 rotate-3 items-center justify-center rounded-[2rem] border-4 border-white/50 bg-white/10 shadow-2xl backdrop-blur-sm"
              style={{ background: `linear-gradient(145deg, color-mix(in srgb, ${brand} 75%, #020617), #0f172a)` }}
              aria-hidden
            >
              <span className="hk-font-display text-6xl font-extrabold tracking-tight text-white drop-shadow-md">
                {orgInitial}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function FeaturedEventBlock({ block }: { block: Extract<SiteBlock, { type: 'featuredEvent' }> }) {
  const { site, locale, previewPath, assetOrigin } = useSiteBlocks();
  const next = [...site.events].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))[0];
  if (!next) return null;
  const when = formatEventDateTime(next.startsAt, locale);
  const cover = assetUrl(next.coverImageUrl, assetOrigin);
  const href = localePath(locale, `/events/${next.slug}`, previewPath);
  const dayMatch = when.match(/^(\d{1,2})/);
  const day = dayMatch?.[1] ?? '–';

  return (
    <section
      data-block-type="featuredEvent"
      data-block-id={block.id}
      data-testid="featured-event"
      className="hk-section-contained hk-animate-in py-6"
    >
      <div className="overflow-hidden rounded-[calc(var(--hk-radius)+0.5rem)] border border-slate-200 bg-white dark:border-slate-600 dark:bg-slate-900">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative min-h-[16rem] lg:min-h-[22rem]">
            {cover ? (
              <img src={cover} alt="" className="h-full w-full object-cover" />
            ) : (
              <OrgArtFallback
                seed={next.id}
                primaryHex={site.theme.primaryHex}
                accentHex={site.theme.accentHex ?? site.theme.primaryHex}
                className="h-full min-h-[16rem] w-full"
                label={locale === 'fi' ? 'Tapahtuma' : 'Event'}
              />
            )}
          </div>
          <div className="flex flex-col justify-center gap-4 p-6 sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
              {block.title
                ? t(block.title, locale)
                : locale === 'fi'
                  ? 'Seuraava tapahtuma'
                  : 'Next event'}
            </p>
            <div className="flex items-start gap-4">
              <EventDateBadge
                primary={overlayColors(site.theme.primaryHex, site.theme.accentHex).overlay}
                day={day.replace(/\D/g, '').slice(0, 2) || '–'}
              />
              <div>
                <h2 className="hk-font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {t(next.title, locale)}
                </h2>
                <p className="mt-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                  {when}
                </p>
                {next.location ? (
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {t(next.location, locale)}
                  </p>
                ) : null}
              </div>
            </div>
            <p className="text-slate-700 dark:text-slate-200">{t(next.summary, locale)}</p>
            <a
              href={href}
              className="hk-card-hover inline-flex w-fit rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white"
            >
              {locale === 'fi' ? 'Ilmoittaudu' : locale === 'sv' ? 'Anmäl dig' : 'Sign up'}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function EventDateBadge({ primary, day }: { primary: string; day: string }) {
  return (
    <div
      className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl text-center hk-font-display font-extrabold leading-none text-white shadow-lg"
      style={{ background: primary }}
    >
      <span className="text-2xl">{day}</span>
      <span className="text-[10px] uppercase tracking-wider opacity-90">pv</span>
    </div>
  );
}

function EventListBlock({ block }: { block: Extract<SiteBlock, { type: 'eventList' }> }) {
  const { site, locale, previewPath, assetOrigin } = useSiteBlocks();
  const events = [...site.events]
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
    .slice(0, block.limit);

  return (
    <section
      data-block-type="eventList"
      data-block-id={block.id}
      data-testid="event-list"
      className="hk-section-contained hk-animate-in py-6"
    >
      <SectionHeader
        title={t(block.title, locale)}
        href={localePath(locale, '/events', previewPath)}
        locale={locale}
      />
      <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => {
          const cover = assetUrl(event.coverImageUrl, assetOrigin);
          return (
            <li key={event.id}>
              <a
                href={localePath(locale, `/events/${event.slug}`, previewPath)}
                className="hk-sites-card hk-card-hover group block overflow-hidden"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  {cover ? (
                    <img
                      src={cover}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <OrgArtFallback
                      seed={event.id}
                      primaryHex={site.theme.primaryHex}
                      accentHex={site.theme.accentHex ?? site.theme.primaryHex}
                      className="h-full w-full"
                    />
                  )}
                </div>
                <div className="p-5">
                  <p className="hk-sites-card-muted text-xs font-bold uppercase tracking-wide">
                    {formatEventDateTime(event.startsAt, locale)}
                  </p>
                  <h3 className="mt-2 hk-font-display text-xl font-bold">{t(event.title, locale)}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
                    {t(event.summary, locale)}
                  </p>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function NewsListBlock({ block }: { block: Extract<SiteBlock, { type: 'newsList' }> }) {
  const { site, locale, previewPath, assetOrigin } = useSiteBlocks();
  const news = [...site.news].slice(0, block.limit);

  return (
    <section
      data-block-type="newsList"
      data-block-id={block.id}
      className="hk-section-contained hk-animate-in py-6"
    >
      <SectionHeader
        title={t(block.title, locale)}
        href={localePath(locale, '/news', previewPath)}
        locale={locale}
      />
      <ul className="mt-6 grid gap-5 lg:grid-cols-2">
        {news.map((item) => {
          const cover = assetUrl(item.coverImageUrl, assetOrigin);
          return (
            <li key={item.id}>
              <a
                href={localePath(locale, `/news/${item.slug}`, previewPath)}
                className="hk-sites-card hk-card-hover flex flex-col overflow-hidden sm:flex-row"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-auto sm:h-auto sm:w-44">
                  {cover ? (
                    <img src={cover} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <OrgArtFallback
                      seed={item.id}
                      primaryHex={site.theme.primaryHex}
                      accentHex={site.theme.accentHex ?? site.theme.primaryHex}
                      className="h-full min-h-[10rem] w-full sm:min-h-full"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="hk-sites-card-muted text-xs font-semibold uppercase tracking-wide">
                    {formatNewsDate(item.publishedAt, locale)}
                  </p>
                  <h3 className="mt-2 hk-font-display text-xl font-bold">{t(item.title, locale)}</h3>
                  <p className="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">
                    {t(item.summary, locale)}
                  </p>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function MembershipBandBlock({ block }: { block: Extract<SiteBlock, { type: 'membershipBand' }> }) {
  const { site, locale, previewPath } = useSiteBlocks();
  const { bandFrom, bandTo, accent } = overlayColors(site.theme.primaryHex, site.theme.accentHex);
  return (
    <section
      data-block-type="membershipBand"
      data-block-id={block.id}
      data-testid="membership-band"
      className="hk-animate-in relative overflow-hidden py-12"
      style={{ background: `linear-gradient(125deg, ${bandFrom}, ${bandTo})` }}
    >
      <div className="hk-section-contained relative z-10 flex flex-col items-start gap-5 text-white sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <h2 className="hk-font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t(block.title, locale)}
          </h2>
          <p className="mt-3 text-lg text-white/90">{t(block.body, locale)}</p>
        </div>
        <a
          href={localePath(locale, block.buttonHref, previewPath)}
          className="hk-card-hover rounded-full bg-white px-7 py-3 text-sm font-bold text-slate-900 shadow-xl"
        >
          {t(block.buttonLabel, locale)}
        </a>
      </div>
      <div
        className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full opacity-20 blur-3xl"
        style={{ background: accent }}
      />
    </section>
  );
}

function RichTextBlock({ block }: { block: Extract<SiteBlock, { type: 'richText' }> }) {
  const { locale } = useSiteBlocks();
  return (
    <section
      data-block-type="richText"
      data-block-id={block.id}
      className="hk-section-contained hk-prose hk-animate-in py-10"
    >
      {block.title ? <h2>{t(block.title, locale)}</h2> : null}
      <div className="mt-4 whitespace-pre-wrap">{t(block.body, locale)}</div>
    </section>
  );
}

function BoardGridBlock({ block }: { block: Extract<SiteBlock, { type: 'boardGrid' }> }) {
  const { site, locale, assetOrigin } = useSiteBlocks();
  return (
    <section
      data-block-type="boardGrid"
      data-block-id={block.id}
      data-testid="board-grid"
      className="hk-section-contained hk-animate-in py-6"
    >
      <h2 className="hk-font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        {t(block.title, locale)}
      </h2>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {site.board.map((member) => (
          <li key={member.id} className="hk-sites-card hk-card-hover overflow-hidden">
            <div className="relative aspect-[4/3]">
              {member.imageUrl ? (
                <img
                  src={assetUrl(member.imageUrl, assetOrigin)}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <OrgArtFallback
                  seed={member.id}
                  primaryHex={site.theme.primaryHex}
                  accentHex={site.theme.accentHex ?? site.theme.primaryHex}
                  className="h-full w-full"
                  label={member.name.slice(0, 1)}
                />
              )}
            </div>
            <div className="p-5">
              <p className="hk-font-display text-xl font-bold">{member.name}</p>
              <p className="text-sm font-semibold text-brand">{t(member.role, locale)}</p>
              {member.email ? (
                <a
                  className="mt-2 block text-sm text-slate-600 hover:text-brand dark:text-slate-300"
                  href={`mailto:${member.email}`}
                >
                  {member.email}
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SponsorLogosBlock({ block }: { block: Extract<SiteBlock, { type: 'sponsorLogos' }> }) {
  const { site, locale } = useSiteBlocks();
  return (
    <section
      data-block-type="sponsorLogos"
      data-block-id={block.id}
      className="hk-section-contained hk-animate-in py-6"
    >
      <h2 className="hk-font-display text-xl font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300">
        {t(block.title, locale)}
      </h2>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {site.sponsors.map((sponsor) => (
          <a
            key={sponsor.id}
            href={sponsor.href ?? '#'}
            className="hk-sites-card hk-card-hover flex h-20 items-center justify-center px-4 text-center text-sm font-semibold text-slate-800 dark:text-slate-100 sm:h-24"
          >
            {sponsor.logoUrl ? (
              <img src={sponsor.logoUrl} alt={sponsor.name} className="max-h-12 object-contain" />
            ) : (
              sponsor.name
            )}
          </a>
        ))}
      </div>
    </section>
  );
}

function CtaBlock({ block }: { block: Extract<SiteBlock, { type: 'cta' }> }) {
  const { locale, previewPath } = useSiteBlocks();
  return (
    <section
      data-block-type="cta"
      data-block-id={block.id}
      className="hk-section-contained hk-animate-in py-6"
    >
      <div className="hk-section-band rounded-[var(--hk-radius)] border border-brand/30 p-8">
        <h2 className="hk-font-display text-2xl font-bold">{t(block.title, locale)}</h2>
        <p className="mt-3 max-w-2xl text-slate-700 dark:text-slate-200">{t(block.body, locale)}</p>
        <a
          href={localePath(locale, block.buttonHref, previewPath)}
          className="mt-6 inline-flex rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white"
        >
          {t(block.buttonLabel, locale)}
        </a>
      </div>
    </section>
  );
}

function ContactBlock({ block }: { block: Extract<SiteBlock, { type: 'contact' }> }) {
  const { site, locale } = useSiteBlocks();
  const mapUrl = site.contact.mapEmbedUrl;
  return (
    <section
      data-block-type="contact"
      data-block-id={block.id}
      className="hk-section-contained hk-animate-in py-6"
    >
      <h2 className="hk-font-display text-3xl font-extrabold">{t(block.title, locale)}</h2>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="hk-sites-card space-y-3 p-6 text-slate-700 dark:text-slate-200">
          {site.contact.email ? (
            <p>
              <a
                className="font-semibold text-brand hover:underline"
                href={`mailto:${site.contact.email}`}
              >
                {site.contact.email}
              </a>
            </p>
          ) : null}
          {site.contact.address ? (
            <p className="whitespace-pre-line">{t(site.contact.address, locale)}</p>
          ) : null}
        </div>
        {mapUrl ? (
          <iframe
            title="map"
            src={mapUrl}
            className="hk-sites-card h-64 w-full border-0 lg:h-full"
            loading="lazy"
          />
        ) : null}
      </div>
    </section>
  );
}

function FaqBlock({ block }: { block: Extract<SiteBlock, { type: 'faq' }> }) {
  const { site, locale } = useSiteBlocks();
  return (
    <section
      data-block-type="faq"
      data-block-id={block.id}
      className="hk-section-contained hk-animate-in py-6"
    >
      <h2 className="hk-font-display text-2xl font-bold">{t(block.title, locale)}</h2>
      <ul className="mt-4 space-y-3">
        {site.faq.map((item) => (
          <li key={item.id} className="hk-sites-card p-4">
            <h3 className="font-semibold">{t(item.question, locale)}</h3>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
              {t(item.answer, locale)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ImageGalleryBlock({ block }: { block: Extract<SiteBlock, { type: 'imageGallery' }> }) {
  const { locale } = useSiteBlocks();
  return (
    <section
      data-block-type="imageGallery"
      data-block-id={block.id}
      className="hk-section-contained hk-animate-in py-6"
    >
      <h2 className="hk-font-display text-2xl font-bold">{t(block.title, locale)}</h2>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {block.imageUrls.map((url) => (
          <li key={url}>
            <img
              src={url}
              alt=""
              className="hk-card-hover h-40 w-full rounded-[var(--hk-radius)] object-cover"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function SectionHeader({ title, href, locale }: { title: string; href: string; locale: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 className="hk-font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        {title}
      </h2>
      <a
        className="shrink-0 text-sm font-bold text-slate-700 underline-offset-2 hover:text-brand hover:underline dark:text-slate-100"
        href={href}
      >
        {locale === 'fi' ? 'Kaikki →' : locale === 'sv' ? 'Alla →' : 'All →'}
      </a>
    </div>
  );
}

export function SiteBlockView({ block }: { block: SiteBlock }) {
  switch (block.type) {
    case 'hero':
      return <HeroBlock block={block} />;
    case 'featuredEvent':
      return <FeaturedEventBlock block={block} />;
    case 'membershipBand':
      return <MembershipBandBlock block={block} />;
    case 'richText':
      return <RichTextBlock block={block} />;
    case 'eventList':
      return <EventListBlock block={block} />;
    case 'newsList':
      return <NewsListBlock block={block} />;
    case 'boardGrid':
      return <BoardGridBlock block={block} />;
    case 'sponsorLogos':
      return <SponsorLogosBlock block={block} />;
    case 'cta':
      return <CtaBlock block={block} />;
    case 'contact':
      return <ContactBlock block={block} />;
    case 'faq':
      return <FaqBlock block={block} />;
    case 'imageGallery':
      return <ImageGalleryBlock block={block} />;
    default:
      return null;
  }
}

const FULL_BLEED: SiteBlock['type'][] = ['hero', 'membershipBand'];

export function SitePageBlocks({ blocks }: { blocks: SiteBlock[] }) {
  return (
    <div className="space-y-0">
      {blocks.map((block) => (
        <div
          key={block.id}
          className={FULL_BLEED.includes(block.type) ? 'hk-section-full' : undefined}
        >
          <SiteBlockView block={block} />
        </div>
      ))}
    </div>
  );
}
