import type { SiteBlock, SiteContent, SiteLocale } from '@haalarikone/sites-shared';
import {
  eventDateParts,
  formatEventDateTime,
  formatNewsDate,
  isPastEvent,
} from '@haalarikone/sites-shared';
import { assetUrl, localePath, t, useSiteBlocks } from './context';
import { overlayColors } from './contrast';
import { ui } from './ui-strings';
import { OrgArtFallback } from './visual-fallbacks';

type EventItem = SiteContent['events'][number];

/** Upcoming events first (soonest first), then past events (most recent first). */
function orderedEvents(site: SiteContent): EventItem[] {
  const now = new Date();
  const sorted = [...site.events].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const upcoming = sorted.filter((e) => !isPastEvent(e.startsAt, now));
  const past = sorted.filter((e) => isPastEvent(e.startsAt, now)).reverse();
  return [...upcoming, ...past];
}

/** Grid columns that never leave an awkward empty column for 1–2 items. */
function gridColsFor(count: number): string {
  if (count <= 1) return 'max-w-xl';
  if (count === 2) return 'sm:grid-cols-2';
  return 'sm:grid-cols-2 lg:grid-cols-3';
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return `${first}${last}`.toUpperCase();
}

/** Photo with a brand-coloured backdrop, so slow or broken images never look empty. */
function CoverImage({
  src,
  seed,
  className = '',
  imgClassName = '',
  label,
}: {
  src?: string;
  seed: string;
  className?: string;
  imgClassName?: string;
  label?: string;
}) {
  const { site } = useSiteBlocks();
  const accent = site.theme.accentHex ?? site.theme.primaryHex;
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <OrgArtFallback
        seed={seed}
        primaryHex={site.theme.primaryHex}
        accentHex={accent}
        className="absolute inset-0 h-full w-full"
        label={src ? undefined : label}
      />
      {src ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          className={`hk-img relative h-full w-full object-cover ${imgClassName}`}
        />
      ) : null}
    </div>
  );
}

function HeroBlock({ block }: { block: Extract<SiteBlock, { type: 'hero' }> }) {
  const { site, locale, previewPath, assetOrigin } = useSiteBlocks();
  const overall = site.theme.primaryHex;
  const { overlay, accent: brand } = overlayColors(overall, site.theme.accentHex);
  const heroImg = assetUrl(block.imageUrl ?? site.theme.heroImageUrl, assetOrigin);
  const logoSrc = assetUrl(site.theme.logoUrl, assetOrigin);
  const ctaHref = block.ctaHref ? localePath(locale, block.ctaHref, previewPath) : undefined;
  const preset = site.theme.preset ?? 'bold';
  const orgName = t(site.theme.orgName, locale);

  return (
    <section
      data-block-type="hero"
      data-block-id={block.id}
      data-testid="hero-block"
      className="hk-animate-in relative isolate flex min-h-[26rem] items-center sm:min-h-[min(74vh,46rem)] overflow-hidden"
    >
      <div className="absolute inset-0">
        <OrgArtFallback
          seed={`${site.subdomain}-hero`}
          primaryHex={overall}
          accentHex={brand}
          className="absolute inset-0 h-full w-full"
        />
        {heroImg ? (
          <img
            src={heroImg}
            alt=""
            fetchPriority="high"
            className="hk-img relative h-full w-full object-cover"
          />
        ) : null}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(105deg, color-mix(in srgb, ${overlay} 88%, #020617) 0%, color-mix(in srgb, ${overlay} 70%, #020617) 45%, rgb(2 6 23 / 0.35) 100%)`,
          }}
        />
      </div>

      <div
        className={`hk-hero-split relative mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:py-24 ${
          preset === 'editorial' ? 'hk-hero-editorial' : ''
        }`}
      >
        <div className="max-w-2xl text-white">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-black/25 py-1 pl-1.5 pr-3 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-sm">
            <span
              className="h-4 w-4 rounded-full ring-2 ring-white/70"
              style={{ background: overall }}
              aria-hidden
            />
            {orgName}
          </p>
          <h1
            lang={locale}
            className="hk-font-display max-w-3xl hyphens-manual break-words text-[clamp(2rem,3vw+1rem,4rem)] font-extrabold leading-[1.04] tracking-tight"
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
              className="hk-card-hover mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-slate-900 shadow-xl"
            >
              {t(block.ctaLabel, locale)}
              <span aria-hidden>→</span>
            </a>
          ) : null}
        </div>
        {logoSrc ? (
          <div className="hk-hero-badge-col min-w-0 items-center justify-end">
            <img
              src={logoSrc}
              alt={orgName}
              className="hk-img h-44 w-44 rounded-[2rem] bg-white/95 object-contain p-5 shadow-2xl ring-1 ring-white/40"
              style={
                site.theme.logoBackground ? { background: site.theme.logoBackground } : undefined
              }
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}

function DateBadge({ iso, size = 'md' }: { iso: string; size?: 'sm' | 'md' }) {
  const { site, locale } = useSiteBlocks();
  const { overlay } = overlayColors(site.theme.primaryHex, site.theme.accentHex);
  const { day, month } = eventDateParts(iso, locale);
  return (
    <div
      className={`hk-font-display flex shrink-0 flex-col items-center justify-center rounded-2xl text-center font-extrabold leading-none text-white shadow-lg ${
        size === 'sm' ? 'h-14 w-14' : 'h-16 w-16'
      }`}
      style={{ background: overlay }}
      aria-hidden
    >
      <span className={size === 'sm' ? 'text-xl' : 'text-2xl'}>{day}</span>
      <span className="mt-1 text-[10px] uppercase tracking-wider opacity-90">{month}</span>
    </div>
  );
}

function FeaturedEventBlock({ block }: { block: Extract<SiteBlock, { type: 'featuredEvent' }> }) {
  const { site, locale, previewPath, assetOrigin } = useSiteBlocks();
  const upcoming = orderedEvents(site).filter((e) => !isPastEvent(e.startsAt));
  const next = upcoming[0];
  if (!next) return null;
  const when = formatEventDateTime(next.startsAt, locale);
  const href = localePath(locale, `/events/${next.slug}`, previewPath);

  return (
    <section
      data-block-type="featuredEvent"
      data-block-id={block.id}
      data-testid="featured-event"
      className="hk-section-contained hk-animate-in py-8"
    >
      <a
        href={href}
        className="hk-sites-card hk-card-hover group grid overflow-hidden lg:grid-cols-[1.05fr_0.95fr]"
      >
        <CoverImage
          src={assetUrl(next.coverImageUrl, assetOrigin)}
          seed={next.id}
          className="min-h-[14rem] lg:min-h-[22rem]"
          imgClassName="absolute inset-0 transition duration-700 group-hover:scale-[1.03]"
        />
        <div className="flex flex-col justify-center gap-4 p-6 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
            {block.title && t(block.title, locale)
              ? t(block.title, locale)
              : ui(locale, 'nextEvent')}
          </p>
          <div className="flex items-start gap-4">
            <DateBadge iso={next.startsAt} />
            <div className="min-w-0">
              <h2 className="hk-font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                {t(next.title, locale)}
              </h2>
              <p className="hk-sites-card-muted mt-2 text-sm font-semibold">{when}</p>
              {next.location ? (
                <p className="hk-sites-card-muted mt-0.5 text-sm">{t(next.location, locale)}</p>
              ) : null}
            </div>
          </div>
          <p className="hk-sites-card-muted leading-relaxed">{t(next.summary, locale)}</p>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white">
            {ui(locale, 'readMore')} <span aria-hidden>→</span>
          </span>
        </div>
      </a>
    </section>
  );
}

function EventListBlock({ block }: { block: Extract<SiteBlock, { type: 'eventList' }> }) {
  const { site, locale, previewPath, assetOrigin } = useSiteBlocks();
  const events = orderedEvents(site).slice(0, block.limit);

  return (
    <section
      data-block-type="eventList"
      data-block-id={block.id}
      data-testid="event-list"
      className="hk-section-contained hk-animate-in py-8"
    >
      <SectionHeader
        title={t(block.title, locale)}
        href={localePath(locale, '/events', previewPath)}
      />
      {events.length === 0 ? (
        <p className="hk-sites-card hk-sites-card-muted mt-6 p-6 text-sm">
          {ui(locale, 'noEvents')}
        </p>
      ) : (
        <ul className={`mt-6 grid gap-5 ${gridColsFor(events.length)}`}>
          {events.map((event) => {
            const past = isPastEvent(event.startsAt);
            return (
              <li key={event.id}>
                <a
                  href={localePath(locale, `/events/${event.slug}`, previewPath)}
                  className={`hk-sites-card hk-card-hover group flex h-full flex-col overflow-hidden ${past ? 'opacity-75' : ''}`}
                >
                  <CoverImage
                    src={assetUrl(event.coverImageUrl, assetOrigin)}
                    seed={event.id}
                    className="aspect-[16/9]"
                    imgClassName="transition duration-500 group-hover:scale-105"
                  />
                  <div className="flex flex-1 gap-4 p-5">
                    <DateBadge iso={event.startsAt} size="sm" />
                    <div className="min-w-0">
                      <h3 className="hk-font-display text-lg font-bold leading-snug">
                        {t(event.title, locale)}
                      </h3>
                      <p className="hk-sites-card-muted mt-1 text-xs font-semibold">
                        {past
                          ? ui(locale, 'pastEvent')
                          : formatEventDateTime(event.startsAt, locale)}
                        {event.location ? ` · ${t(event.location, locale)}` : ''}
                      </p>
                      <p className="hk-sites-card-muted mt-2 line-clamp-2 text-sm">
                        {t(event.summary, locale)}
                      </p>
                    </div>
                  </div>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function NewsListBlock({ block }: { block: Extract<SiteBlock, { type: 'newsList' }> }) {
  const { site, locale, previewPath, assetOrigin } = useSiteBlocks();
  const news = [...site.news]
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, block.limit);

  return (
    <section
      data-block-type="newsList"
      data-block-id={block.id}
      className="hk-section-contained hk-animate-in py-8"
    >
      <SectionHeader
        title={t(block.title, locale)}
        href={localePath(locale, '/news', previewPath)}
      />
      {news.length === 0 ? (
        <p className="hk-sites-card hk-sites-card-muted mt-6 p-6 text-sm">{ui(locale, 'noNews')}</p>
      ) : (
        <ul className={`mt-6 grid gap-5 ${news.length === 1 ? '' : 'lg:grid-cols-2'}`}>
          {news.map((item) => (
            <li key={item.id}>
              <a
                href={localePath(locale, `/news/${item.slug}`, previewPath)}
                className="hk-sites-card hk-card-hover group flex h-full flex-col overflow-hidden sm:flex-row"
              >
                <CoverImage
                  src={assetUrl(item.coverImageUrl, assetOrigin)}
                  seed={item.id}
                  className={`aspect-[16/9] w-full shrink-0 sm:aspect-auto sm:min-h-[10rem] ${
                    news.length === 1 ? 'sm:w-80' : 'sm:w-44'
                  }`}
                  imgClassName="absolute inset-0"
                />
                <div className="flex flex-1 flex-col justify-center p-5">
                  <p className="hk-sites-card-muted text-xs font-semibold uppercase tracking-wide">
                    {formatNewsDate(item.publishedAt, locale)}
                  </p>
                  <h3 className="hk-font-display mt-2 text-xl font-bold">
                    {t(item.title, locale)}
                  </h3>
                  <p className="hk-sites-card-muted mt-2 line-clamp-3 text-sm">
                    {t(item.summary, locale)}
                  </p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}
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
      className="hk-animate-in relative mt-8 overflow-hidden py-14"
      style={{ background: `linear-gradient(125deg, ${bandFrom}, ${bandTo})` }}
    >
      <div className="hk-section-contained relative z-10 flex flex-col items-start gap-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <h2 className="hk-font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t(block.title, locale)}
          </h2>
          <p className="mt-3 text-lg text-white/90">{t(block.body, locale)}</p>
        </div>
        <a
          href={localePath(locale, block.buttonHref, previewPath)}
          className="hk-card-hover inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-slate-900 shadow-xl"
        >
          {t(block.buttonLabel, locale)} <span aria-hidden>→</span>
        </a>
      </div>
      <div
        className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full opacity-25 blur-3xl"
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
      <div className="max-w-3xl">
        {block.title ? <h2>{t(block.title, locale)}</h2> : null}
        <div className="mt-4 whitespace-pre-wrap">{t(block.body, locale)}</div>
      </div>
    </section>
  );
}

function BoardGridBlock({ block }: { block: Extract<SiteBlock, { type: 'boardGrid' }> }) {
  const { site, locale, assetOrigin } = useSiteBlocks();
  const { overlay } = overlayColors(site.theme.primaryHex, site.theme.accentHex);
  return (
    <section
      data-block-type="boardGrid"
      data-block-id={block.id}
      data-testid="board-grid"
      className="hk-section-contained hk-animate-in py-8"
    >
      <h2 className="hk-font-display text-3xl font-extrabold tracking-tight">
        {t(block.title, locale)}
      </h2>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {site.board.map((member) => {
          const photo = assetUrl(member.imageUrl, assetOrigin);
          return (
            <li key={member.id} className="hk-sites-card flex items-center gap-4 p-5">
              <div
                className="hk-font-display relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full text-lg font-extrabold text-white"
                style={{ background: overlay }}
                aria-hidden
              >
                {initials(member.name)}
                {photo ? (
                  <img
                    src={photo}
                    alt=""
                    className="hk-img absolute inset-0 h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className="min-w-0">
                <p className="hk-font-display truncate text-lg font-bold">{member.name}</p>
                <p className="text-sm font-semibold text-brand">{t(member.role, locale)}</p>
                {member.email ? (
                  <a
                    className="hk-sites-card-muted mt-1 block truncate text-sm hover:text-brand hover:underline"
                    href={`mailto:${member.email}`}
                  >
                    {member.email}
                  </a>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function SponsorLogosBlock({ block }: { block: Extract<SiteBlock, { type: 'sponsorLogos' }> }) {
  const { site, locale, assetOrigin } = useSiteBlocks();
  if (site.sponsors.length === 0) return null;
  return (
    <section
      data-block-type="sponsorLogos"
      data-block-id={block.id}
      className="hk-section-contained hk-animate-in py-8"
    >
      <p className="hk-sites-card-muted text-center text-xs font-bold uppercase tracking-[0.2em]">
        {t(block.title, locale)}
      </p>
      <ul className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {site.sponsors.map((sponsor) => {
          const logo = assetUrl(sponsor.logoUrl, assetOrigin);
          const inner = logo ? (
            <img
              src={logo}
              alt={sponsor.name}
              className="hk-img max-h-10 max-w-[8rem] object-contain"
            />
          ) : (
            <span className="hk-font-display text-base font-bold">{sponsor.name}</span>
          );
          const cls =
            'hk-sites-card flex h-16 min-w-[9rem] items-center justify-center px-6 text-center sm:h-20';
          return (
            <li key={sponsor.id}>
              {sponsor.href ? (
                <a
                  href={sponsor.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${cls} hk-card-hover`}
                >
                  {inner}
                </a>
              ) : (
                <div className={cls}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function CtaBlock({ block }: { block: Extract<SiteBlock, { type: 'cta' }> }) {
  const { locale, previewPath } = useSiteBlocks();
  return (
    <section
      data-block-type="cta"
      data-block-id={block.id}
      className="hk-section-contained hk-animate-in py-8"
    >
      <div className="hk-section-band flex flex-col gap-6 rounded-[var(--hk-radius)] border border-brand p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <div className="max-w-2xl">
          <h2 className="hk-font-display text-2xl font-bold sm:text-3xl">
            {t(block.title, locale)}
          </h2>
          <p className="hk-sites-card-muted mt-3">{t(block.body, locale)}</p>
        </div>
        <a
          href={localePath(locale, block.buttonHref, previewPath)}
          className="hk-card-hover inline-flex shrink-0 items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-bold text-white"
        >
          {t(block.buttonLabel, locale)} <span aria-hidden>→</span>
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
      className="hk-section-contained hk-animate-in py-8"
    >
      <h2 className="hk-font-display text-3xl font-extrabold tracking-tight">
        {t(block.title, locale)}
      </h2>
      <div className={`mt-6 grid gap-6 ${mapUrl ? 'lg:grid-cols-2' : ''}`}>
        <div className="hk-sites-card space-y-4 p-6 sm:p-8">
          {site.contact.address ? (
            <p className="hk-sites-card-muted whitespace-pre-line text-lg">
              {t(site.contact.address, locale)}
            </p>
          ) : null}
          {site.contact.email ? (
            <a
              className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white"
              href={`mailto:${site.contact.email}`}
            >
              {site.contact.email}
            </a>
          ) : null}
        </div>
        {mapUrl ? (
          <iframe
            title={ui(locale, 'map')}
            src={mapUrl}
            className="hk-sites-card h-64 w-full border-0 lg:h-full lg:min-h-[16rem]"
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
      className="hk-section-contained hk-animate-in py-8"
    >
      <h2 className="hk-font-display text-3xl font-extrabold tracking-tight">
        {t(block.title, locale)}
      </h2>
      <div className="mt-6 max-w-3xl space-y-3">
        {site.faq.map((item) => (
          <details key={item.id} className="hk-sites-card hk-faq group p-0">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold">
              {t(item.question, locale)}
              <span className="text-brand transition-transform group-open:rotate-45" aria-hidden>
                +
              </span>
            </summary>
            <p className="hk-sites-card-muted px-5 pb-5 text-sm leading-relaxed">
              {t(item.answer, locale)}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}

function ImageGalleryBlock({ block }: { block: Extract<SiteBlock, { type: 'imageGallery' }> }) {
  const { locale, assetOrigin } = useSiteBlocks();
  if (block.imageUrls.length === 0) return null;
  return (
    <section
      data-block-type="imageGallery"
      data-block-id={block.id}
      className="hk-section-contained hk-animate-in py-8"
    >
      <h2 className="hk-font-display text-3xl font-extrabold tracking-tight">
        {t(block.title, locale)}
      </h2>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {block.imageUrls.map((url, index) => (
          <li key={`${index}-${url}`} className="overflow-hidden rounded-[var(--hk-radius)]">
            <CoverImage
              src={assetUrl(url, assetOrigin)}
              seed={`${block.id}-${index}`}
              className="aspect-[4/3]"
              imgClassName="transition duration-500 hover:scale-105"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function SectionHeader({ title, href }: { title: string; href: string }) {
  const { locale } = useSiteBlocks();
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 className="hk-font-display text-3xl font-extrabold tracking-tight">{title}</h2>
      <a
        className="shrink-0 rounded-full border border-brand px-4 py-1.5 text-sm font-bold transition hover:bg-brand hover:text-white"
        href={href}
      >
        {ui(locale, 'all')} <span aria-hidden>→</span>
      </a>
    </div>
  );
}

/** Google Calendar "add event" link (2h default duration). */
function calendarHref(event: EventItem, locale: SiteLocale): string {
  const start = new Date(event.startsAt);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}/, '');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: t(event.title, locale),
    dates: `${fmt(start)}/${fmt(end)}`,
    details: t(event.summary, locale),
    location: event.location ? t(event.location, locale) : '',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function EventDetail({ slug }: { slug: string }) {
  const { site, locale, previewPath, assetOrigin } = useSiteBlocks();
  const event = site.events.find((e) => e.slug === slug);
  if (!event) return null;
  const past = isPastEvent(event.startsAt);
  return (
    <article className="hk-animate-in" data-testid="event-detail">
      <CoverImage
        src={assetUrl(event.coverImageUrl, assetOrigin)}
        seed={event.id}
        className="h-56 w-full sm:h-80"
      />
      <div className="hk-section-contained -mt-16 pb-16">
        <div className="hk-sites-card relative mx-auto max-w-3xl p-6 shadow-xl sm:p-10">
          <a
            className="text-sm font-semibold text-brand hover:underline"
            href={localePath(locale, '/events', previewPath)}
          >
            ← {ui(locale, 'backToEvents')}
          </a>
          <div className="mt-5 flex items-start gap-4">
            <DateBadge iso={event.startsAt} />
            <h1 className="hk-font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t(event.title, locale)}
            </h1>
          </div>
          <dl className="mt-6 grid gap-4 rounded-2xl bg-slate-100 p-5 text-sm dark:bg-slate-800 sm:grid-cols-2">
            <div>
              <dt className="hk-sites-card-muted text-xs font-bold uppercase tracking-wide">
                {ui(locale, 'when')}
              </dt>
              <dd className="mt-1 font-semibold">
                {formatEventDateTime(event.startsAt, locale)}
                {past ? ` · ${ui(locale, 'pastEvent')}` : ''}
              </dd>
            </div>
            {event.location ? (
              <div>
                <dt className="hk-sites-card-muted text-xs font-bold uppercase tracking-wide">
                  {ui(locale, 'where')}
                </dt>
                <dd className="mt-1 font-semibold">{t(event.location, locale)}</dd>
              </div>
            ) : null}
          </dl>
          <p className="mt-6 text-lg font-medium leading-relaxed">{t(event.summary, locale)}</p>
          <div className="hk-prose mt-4 whitespace-pre-wrap">{t(event.body, locale)}</div>
          {!past ? (
            <a
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white"
              href={calendarHref(event, locale)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {ui(locale, 'addToCalendar')}
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function NewsDetail({ slug }: { slug: string }) {
  const { site, locale, previewPath, assetOrigin } = useSiteBlocks();
  const item = site.news.find((n) => n.slug === slug);
  if (!item) return null;
  return (
    <article className="hk-animate-in" data-testid="news-detail">
      <CoverImage
        src={assetUrl(item.coverImageUrl, assetOrigin)}
        seed={item.id}
        className="h-56 w-full sm:h-80"
      />
      <div className="hk-section-contained -mt-16 pb-16">
        <div className="hk-sites-card relative mx-auto max-w-3xl p-6 shadow-xl sm:p-10">
          <a
            className="text-sm font-semibold text-brand hover:underline"
            href={localePath(locale, '/news', previewPath)}
          >
            ← {ui(locale, 'backToNews')}
          </a>
          <p className="hk-sites-card-muted mt-5 text-xs font-semibold uppercase tracking-wide">
            {formatNewsDate(item.publishedAt, locale)}
          </p>
          <h1 className="hk-font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t(item.title, locale)}
          </h1>
          <p className="mt-6 text-lg font-medium leading-relaxed">{t(item.summary, locale)}</p>
          <div className="hk-prose mt-4 whitespace-pre-wrap">{t(item.body, locale)}</div>
        </div>
      </div>
    </article>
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
