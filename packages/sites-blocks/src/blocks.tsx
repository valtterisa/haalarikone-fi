import type { SiteBlock, SiteContent, SiteLocale } from '@haalarikone/sites-shared';
import {
  eventDateParts,
  formatEventDateTime,
  formatNewsDate,
  isPastEvent,
} from '@haalarikone/sites-shared';
import { assetUrl, localePath, t, useSiteBlocks } from './context';
import { siteColorTokens } from './contrast';
import { OrgPatch } from './org-patch';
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

/** Small alternating tilts make sticker/patch rows feel hand-placed. */
const TILTS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', 'rotate-0', '-rotate-3'];
const tilt = (i: number) => TILTS[i % TILTS.length];

function useTokens() {
  const { site } = useSiteBlocks();
  return siteColorTokens(site.theme.primaryHex, site.theme.accentHex);
}

/** Black cloth label with white print, like a nimilappu sewn on an overall. */
function NameTape({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`hk-name-tape hk-font-display inline-flex items-center gap-2 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.18em] ${className}`}
    >
      {children}
    </span>
  );
}

function HeroBlock({ block }: { block: Extract<SiteBlock, { type: 'hero' }> }) {
  const { site, locale, previewPath, assetOrigin } = useSiteBlocks();
  const tokens = useTokens();
  const heroImg = assetUrl(block.imageUrl ?? site.theme.heroImageUrl, assetOrigin);
  const logoSrc = assetUrl(site.theme.logoUrl, assetOrigin);
  const ctaHref = block.ctaHref ? localePath(locale, block.ctaHref, previewPath) : undefined;
  const orgName = t(site.theme.orgName, locale);
  const nextEvent = orderedEvents(site).find((e) => !isPastEvent(e.startsAt));
  const title = t(block.title, locale);
  // Long Finnish compounds must never break mid-word: size the headline by its longest word.
  const longestWord = Math.max(8, ...title.split(/\s+/).map((w) => w.length));

  const patch = (size: number, className: string) => (
    <OrgPatch
      id={`${block.id}-${size}`}
      ringText={orgName}
      centerText={initials(orgName)}
      logoSrc={logoSrc}
      logoBackground={site.theme.logoBackground ?? (logoSrc ? '#ffffff' : null)}
      fill={tokens.overall}
      ink="#16130f"
      thread={tokens.onOverall}
      size={size}
      className={className}
    />
  );

  return (
    <section
      data-block-type="hero"
      data-block-id={block.id}
      data-testid="hero-block"
      className="hk-overall hk-hero relative isolate overflow-hidden"
    >
      <div className="hk-hero-split relative mx-auto grid w-full max-w-6xl gap-10 px-4 pb-32 pt-10 sm:pt-16 lg:pb-20">
        <div className="hk-animate-in relative z-10 min-w-0">
          <NameTape>
            <span
              className="h-2.5 w-2.5 rounded-full border border-white/70"
              style={{ background: tokens.overall }}
              aria-hidden
            />
            {orgName}
          </NameTape>
          <h1
            lang={locale}
            className="hk-hero-title hk-font-display mt-6 hyphens-manual font-extrabold leading-[0.92] tracking-[-0.035em]"
            style={{ '--hk-longest': longestWord } as React.CSSProperties}
          >
            {title}
          </h1>
          {block.subtitle ? (
            <p className="hk-on-overall-muted mt-6 max-w-xl text-lg font-medium leading-relaxed sm:text-xl">
              {t(block.subtitle, locale)}
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            {block.ctaLabel && ctaHref ? (
              <a href={ctaHref} className="hk-btn hk-btn-light text-base">
                {t(block.ctaLabel, locale)}
                <span aria-hidden>→</span>
              </a>
            ) : null}
            {nextEvent ? (
              <a
                href={localePath(locale, `/events/${nextEvent.slug}`, previewPath)}
                className="group inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold"
              >
                <span className="hk-on-overall-muted whitespace-nowrap text-xs uppercase tracking-[0.16em]">
                  {ui(locale, 'nextEvent')}
                </span>
                <span className="underline decoration-2 underline-offset-4 group-hover:decoration-4">
                  {t(nextEvent.title, locale)} · {eventDateParts(nextEvent.startsAt, locale).day}.{' '}
                  {eventDateParts(nextEvent.startsAt, locale).month}
                </span>
              </a>
            ) : null}
          </div>
        </div>

        <div className="hk-hero-badge-col relative min-w-0 items-center justify-center">
          {heroImg ? (
            <div className="relative w-full max-w-md">
              <div className="hk-photo-frame rotate-2">
                <CoverImage
                  src={heroImg}
                  seed={`${site.subdomain}-hero`}
                  className="aspect-[4/5] w-full"
                  imgClassName="absolute inset-0"
                />
                <span className="hk-tape-piece -left-6 top-6 -rotate-[32deg]" aria-hidden />
                <span className="hk-tape-piece -right-6 bottom-10 -rotate-[28deg]" aria-hidden />
              </div>
              {patch(150, 'absolute -bottom-10 -left-12 -rotate-12 drop-shadow-none')}
            </div>
          ) : (
            patch(320, 'hk-spin-slow -rotate-6')
          )}
        </div>
      </div>
      {/* Mobile: show the patch small, overlapping the tape */}
      <div className="hk-hero-mobile-patch pointer-events-none absolute -bottom-2 right-3 z-10">
        {patch(104, 'rotate-12')}
      </div>
      <div className="hk-tape relative" aria-hidden />
    </section>
  );
}

function DateBadge({
  iso,
  size = 'md',
  className = '',
}: {
  iso: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const { locale } = useSiteBlocks();
  const { day, month } = eventDateParts(iso, locale);
  const dims = { sm: 'h-14 w-14', md: 'h-[4.5rem] w-[4.5rem]', lg: 'h-24 w-24' }[size];
  const dayText = { sm: 'text-xl', md: 'text-3xl', lg: 'text-4xl' }[size];
  return (
    <div
      className={`hk-overall hk-font-display flex shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-[var(--ink)] text-center font-extrabold leading-none shadow-[3px_3px_0_0_var(--ink)] ${dims} ${className}`}
      aria-hidden
    >
      <span className={dayText}>{day}</span>
      <span className="mt-1 text-[10px] uppercase tracking-[0.14em]">{month}</span>
    </div>
  );
}

function FeaturedEventBlock({ block }: { block: Extract<SiteBlock, { type: 'featuredEvent' }> }) {
  const { site, locale, previewPath, assetOrigin } = useSiteBlocks();
  const next = orderedEvents(site).find((e) => !isPastEvent(e.startsAt));
  if (!next) return null;
  const when = formatEventDateTime(next.startsAt, locale);
  const { day, month } = eventDateParts(next.startsAt, locale);
  const href = localePath(locale, `/events/${next.slug}`, previewPath);
  const label =
    block.title && t(block.title, locale) ? t(block.title, locale) : ui(locale, 'nextEvent');

  return (
    <section
      data-block-type="featuredEvent"
      data-block-id={block.id}
      data-testid="featured-event"
      className="hk-section-contained hk-animate-in pb-6 pt-14"
    >
      <a
        href={href}
        className="hk-sticker hk-card-hover group grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_auto]"
      >
        <CoverImage
          src={assetUrl(next.coverImageUrl, assetOrigin)}
          seed={next.id}
          className="col-span-2 min-h-[13rem] rounded-t-[calc(var(--hk-radius)-2px)] border-b-2 border-[var(--ink)] md:col-span-1 md:min-h-[20rem] md:rounded-l-[calc(var(--hk-radius)-2px)] md:rounded-tr-none md:border-b-0 md:border-r-2"
          imgClassName="absolute inset-0 transition duration-700 group-hover:scale-[1.03]"
        />
        <div className="flex min-w-0 flex-col justify-center gap-4 p-6 sm:p-9">
          <NameTape className="w-fit">{label}</NameTape>
          <h2 className="hk-font-display text-3xl font-extrabold leading-[1] tracking-tight sm:text-[2.6rem]">
            {t(next.title, locale)}
          </h2>
          <p className="hk-muted text-sm font-bold">
            {when}
            {next.location ? ` · ${t(next.location, locale)}` : ''}
          </p>
          <p className="hk-muted leading-relaxed">{t(next.summary, locale)}</p>
          <span className="hk-btn bg-brand w-fit text-white">
            {ui(locale, 'readMore')} <span aria-hidden>→</span>
          </span>
        </div>
        <div className="hk-ticket-stub flex w-20 flex-col items-center justify-center gap-1 sm:w-28">
          <span className="hk-font-display text-4xl font-extrabold leading-none sm:text-5xl">
            {day}
          </span>
          <span className="hk-font-display text-xs font-extrabold uppercase tracking-[0.18em]">
            {month}
          </span>
          <span className="hk-barcode mt-4" aria-hidden />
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
      className="hk-section-contained hk-animate-in py-12"
    >
      <SectionHeader
        title={t(block.title, locale)}
        href={localePath(locale, '/events', previewPath)}
      />
      {events.length === 0 ? (
        <p className="hk-sticker hk-muted mt-8 p-6 text-sm">{ui(locale, 'noEvents')}</p>
      ) : (
        <ul className={`mt-8 grid gap-7 ${gridColsFor(events.length)}`}>
          {events.map((event, index) => {
            const past = isPastEvent(event.startsAt);
            return (
              <li key={event.id}>
                <a
                  href={localePath(locale, `/events/${event.slug}`, previewPath)}
                  className={`hk-sticker hk-card-hover group flex h-full flex-col ${past ? 'hk-past' : ''}`}
                >
                  <CoverImage
                    src={assetUrl(event.coverImageUrl, assetOrigin)}
                    seed={event.id}
                    className="aspect-[16/9] rounded-t-[calc(var(--hk-radius)-2px)] border-b-2 border-[var(--ink)]"
                    imgClassName="transition duration-500 group-hover:scale-105"
                  />
                  <div className="relative flex flex-1 flex-col px-5 pb-5 pt-10">
                    <DateBadge
                      iso={event.startsAt}
                      size="md"
                      className={`absolute -top-9 left-5 ${tilt(index)}`}
                    />
                    {past ? (
                      <NameTape className="absolute right-4 top-3 text-[10px]">
                        {ui(locale, 'pastEvent')}
                      </NameTape>
                    ) : null}
                    <h3 className="hk-font-display text-xl font-extrabold leading-tight">
                      {t(event.title, locale)}
                    </h3>
                    <p className="hk-muted mt-1.5 text-xs font-bold uppercase tracking-wide">
                      {formatEventDateTime(event.startsAt, locale)}
                      {event.location ? ` · ${t(event.location, locale)}` : ''}
                    </p>
                    <p className="hk-muted mt-3 line-clamp-2 text-sm leading-relaxed">
                      {t(event.summary, locale)}
                    </p>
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
      className="hk-section-contained hk-animate-in py-12"
    >
      <SectionHeader
        title={t(block.title, locale)}
        href={localePath(locale, '/news', previewPath)}
      />
      {news.length === 0 ? (
        <p className="hk-sticker hk-muted mt-8 p-6 text-sm">{ui(locale, 'noNews')}</p>
      ) : (
        <ol className="mt-6 border-t-2 border-[var(--ink)]">
          {news.map((item, index) => (
            <li key={item.id} className="border-b-2 border-dashed border-[var(--rule)]">
              <a
                href={localePath(locale, `/news/${item.slug}`, previewPath)}
                className="group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5 py-6 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-8"
              >
                <span
                  className="hk-news-num hk-font-display w-12 text-4xl font-extrabold leading-none sm:w-20 sm:text-6xl"
                  aria-hidden
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <p className="hk-muted text-xs font-bold uppercase tracking-[0.14em]">
                    {formatNewsDate(item.publishedAt, locale)}
                  </p>
                  <h3 className="hk-font-display mt-1.5 text-2xl font-extrabold leading-tight tracking-tight underline decoration-transparent decoration-2 underline-offset-4 transition group-hover:decoration-current sm:text-3xl">
                    {t(item.title, locale)}
                  </h3>
                  <p className="hk-muted mt-2 line-clamp-2 max-w-2xl text-sm leading-relaxed">
                    {t(item.summary, locale)}
                  </p>
                </div>
                <div
                  className={`hk-photo-frame hidden w-36 transition group-hover:rotate-0 sm:block ${tilt(index + 1)}`}
                >
                  <CoverImage
                    src={assetUrl(item.coverImageUrl, assetOrigin)}
                    seed={item.id}
                    className="aspect-[4/3] w-full"
                    imgClassName="absolute inset-0"
                  />
                </div>
              </a>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function MembershipBandBlock({ block }: { block: Extract<SiteBlock, { type: 'membershipBand' }> }) {
  const { locale, previewPath } = useSiteBlocks();
  return (
    <section
      data-block-type="membershipBand"
      data-block-id={block.id}
      data-testid="membership-band"
      className="bg-brand hk-animate-in relative mt-10 overflow-hidden text-white"
    >
      <div className="hk-tape" aria-hidden />
      <div className="hk-band-dots relative py-16 sm:py-20">
        <div className="hk-section-contained relative z-10 grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="max-w-2xl">
            <h2 className="hk-font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.03em] sm:text-6xl">
              {t(block.title, locale)}
            </h2>
            <p className="mt-5 max-w-xl text-lg font-medium text-white/90">
              {t(block.body, locale)}
            </p>
          </div>
          <a
            href={localePath(locale, block.buttonHref, previewPath)}
            className="hk-stamp hk-font-display group relative flex h-40 w-40 shrink-0 -rotate-6 items-center justify-center rounded-full text-center text-lg font-extrabold leading-tight transition hover:rotate-0 sm:h-48 sm:w-48 sm:text-xl"
          >
            <span className="max-w-[7.5rem]">{t(block.buttonLabel, locale)} →</span>
          </a>
        </div>
      </div>
      <div className="hk-tape" aria-hidden />
    </section>
  );
}

function RichTextBlock({ block }: { block: Extract<SiteBlock, { type: 'richText' }> }) {
  const { locale } = useSiteBlocks();
  return (
    <section
      data-block-type="richText"
      data-block-id={block.id}
      className="hk-section-contained hk-prose hk-animate-in py-12"
    >
      <div className="max-w-3xl">
        {block.title ? (
          <h2>
            <span className="hk-marker">{t(block.title, locale)}</span>
          </h2>
        ) : null}
        <div className="mt-5 whitespace-pre-wrap">{t(block.body, locale)}</div>
      </div>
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
      className="hk-section-contained hk-animate-in py-12"
    >
      <SectionTitle title={t(block.title, locale)} />
      <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
        {site.board.map((member, index) => {
          const photo = assetUrl(member.imageUrl, assetOrigin);
          return (
            <li key={member.id} className="flex flex-col items-center text-center">
              <div
                className={`hk-patch hk-overall hk-font-display h-28 w-28 overflow-hidden text-3xl font-extrabold sm:h-32 sm:w-32 ${tilt(index)}`}
                aria-hidden
              >
                {initials(member.name)}
                {photo ? (
                  <img
                    src={photo}
                    alt=""
                    className="hk-img absolute inset-0 h-full w-full rounded-full object-cover"
                  />
                ) : null}
              </div>
              <p className="hk-font-display mt-5 text-lg font-extrabold leading-tight">
                {member.name}
              </p>
              <NameTape className="mt-2 text-[10px]">{t(member.role, locale)}</NameTape>
              {member.email ? (
                <a
                  className="hk-muted mt-2 max-w-full truncate text-sm font-medium underline-offset-4 hover:underline"
                  href={`mailto:${member.email}`}
                >
                  {member.email}
                </a>
              ) : null}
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
      className="hk-section-contained hk-animate-in py-12"
    >
      <div className="flex items-center gap-4">
        <span className="hk-seam-rule mb-0" aria-hidden />
        <p className="hk-font-display text-sm font-extrabold uppercase tracking-[0.22em]">
          {t(block.title, locale)}
        </p>
        <span className="hk-seam-rule mb-0" aria-hidden />
      </div>
      <ul className="mt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-8">
        {site.sponsors.map((sponsor, index) => {
          const logo = assetUrl(sponsor.logoUrl, assetOrigin);
          const inner = logo ? (
            <img
              src={logo}
              alt={sponsor.name}
              className="hk-img max-h-12 max-w-[5.5rem] object-contain"
            />
          ) : (
            <span className="hk-font-display max-w-[6.5rem] text-sm font-extrabold uppercase leading-tight tracking-wide">
              {sponsor.name}
            </span>
          );
          const cls = `hk-patch h-32 w-32 bg-[var(--card)] p-4 text-center sm:h-36 sm:w-36 ${tilt(index + 2)}`;
          return (
            <li key={sponsor.id}>
              {sponsor.href ? (
                <a
                  href={sponsor.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${cls} transition hover:rotate-0 hover:scale-105`}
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
      className="hk-section-contained hk-animate-in py-12"
    >
      <div className="hk-sticker hk-overall hk-stitched flex flex-col gap-6 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-12">
        <div className="relative max-w-2xl">
          <h2 className="hk-font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            {t(block.title, locale)}
          </h2>
          <p className="hk-on-overall-muted mt-3 text-lg">{t(block.body, locale)}</p>
        </div>
        <a
          href={localePath(locale, block.buttonHref, previewPath)}
          className="hk-btn hk-btn-light relative shrink-0"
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
      className="hk-section-contained hk-animate-in py-12"
    >
      <SectionTitle title={t(block.title, locale)} />
      <div className={`mt-8 grid gap-7 ${mapUrl ? 'lg:grid-cols-2' : ''}`}>
        <div className="hk-sticker space-y-5 p-6 sm:p-9">
          {site.contact.address ? (
            <p className="hk-font-display whitespace-pre-line text-2xl font-bold leading-snug">
              {t(site.contact.address, locale)}
            </p>
          ) : null}
          {site.contact.email ? (
            <a className="hk-btn bg-brand text-white" href={`mailto:${site.contact.email}`}>
              {site.contact.email}
            </a>
          ) : null}
        </div>
        {mapUrl ? (
          <iframe
            title={ui(locale, 'map')}
            src={mapUrl}
            className="hk-sticker h-64 w-full lg:h-full lg:min-h-[16rem]"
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
      className="hk-section-contained hk-animate-in py-12"
    >
      <SectionTitle title={t(block.title, locale)} />
      <div className="mt-8 max-w-3xl space-y-4">
        {site.faq.map((item) => (
          <details key={item.id} className="hk-sticker hk-faq group">
            <summary className="hk-font-display flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-lg font-bold">
              {t(item.question, locale)}
              <span
                className="hk-overall flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[var(--ink)] text-xl leading-none transition-transform group-open:rotate-45"
                aria-hidden
              >
                +
              </span>
            </summary>
            <p className="hk-muted border-t-2 border-dashed border-[var(--rule)] px-5 py-4 leading-relaxed">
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
      className="hk-section-contained hk-animate-in py-12"
    >
      <SectionTitle title={t(block.title, locale)} />
      <ul className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 sm:gap-7">
        {block.imageUrls.map((url, index) => (
          <li
            key={`${index}-${url}`}
            className={`hk-photo-frame transition hover:z-10 hover:rotate-0 hover:scale-[1.03] ${tilt(index)}`}
          >
            <CoverImage
              src={assetUrl(url, assetOrigin)}
              seed={`${block.id}-${index}`}
              className="aspect-[4/3]"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <h2 className="hk-font-display text-4xl font-extrabold leading-none tracking-[-0.03em] sm:text-5xl">
      {title}
    </h2>
  );
}

function SectionHeader({ title, href }: { title: string; href: string }) {
  const { locale } = useSiteBlocks();
  return (
    <div className="flex items-end gap-4">
      <SectionTitle title={title} />
      <span className="hk-seam-rule hidden sm:block" aria-hidden />
      <a className="hk-btn ml-auto shrink-0 bg-[var(--card)] px-4 py-2 text-sm sm:ml-0" href={href}>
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
      <div className="hk-overall border-b-2 border-[var(--ink)]">
        <div className="hk-section-contained pb-24 pt-8 sm:pt-12">
          <a
            className="text-sm font-bold underline-offset-4 hover:underline"
            href={localePath(locale, '/events', previewPath)}
          >
            ← {ui(locale, 'backToEvents')}
          </a>
          <div className="mt-6 flex items-start gap-5">
            <DateBadge iso={event.startsAt} size="lg" className="hk-btn-light -rotate-3" />
            <h1 className="hk-font-display max-w-3xl text-4xl font-extrabold leading-[0.95] tracking-[-0.03em] sm:text-6xl">
              {t(event.title, locale)}
            </h1>
          </div>
        </div>
      </div>
      <div className="hk-section-contained -mt-16 pb-16">
        <div className="hk-sticker relative mx-auto max-w-3xl overflow-hidden">
          <CoverImage
            src={assetUrl(event.coverImageUrl, assetOrigin)}
            seed={event.id}
            className="h-56 w-full border-b-2 border-[var(--ink)] sm:h-80"
          />
          <div className="p-6 sm:p-10">
            <dl className="grid gap-4 border-b-2 border-dashed border-[var(--rule)] pb-6 text-sm sm:grid-cols-2">
              <div>
                <dt className="hk-muted text-xs font-bold uppercase tracking-[0.14em]">
                  {ui(locale, 'when')}
                </dt>
                <dd className="hk-font-display mt-1 text-lg font-bold">
                  {formatEventDateTime(event.startsAt, locale)}
                  {past ? ` · ${ui(locale, 'pastEvent')}` : ''}
                </dd>
              </div>
              {event.location ? (
                <div>
                  <dt className="hk-muted text-xs font-bold uppercase tracking-[0.14em]">
                    {ui(locale, 'where')}
                  </dt>
                  <dd className="hk-font-display mt-1 text-lg font-bold">
                    {t(event.location, locale)}
                  </dd>
                </div>
              ) : null}
            </dl>
            <p className="mt-6 text-xl font-semibold leading-relaxed">{t(event.summary, locale)}</p>
            <div className="hk-prose mt-4 whitespace-pre-wrap">{t(event.body, locale)}</div>
            {!past ? (
              <a
                className="hk-btn bg-brand mt-8 text-white"
                href={calendarHref(event, locale)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {ui(locale, 'addToCalendar')}
              </a>
            ) : null}
          </div>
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
      <div className="hk-section-contained max-w-3xl pb-6 pt-10 sm:pt-14">
        <a
          className="hk-muted text-sm font-bold underline-offset-4 hover:underline"
          href={localePath(locale, '/news', previewPath)}
        >
          ← {ui(locale, 'backToNews')}
        </a>
        <p className="mt-8">
          <NameTape>{formatNewsDate(item.publishedAt, locale)}</NameTape>
        </p>
        <h1 className="hk-font-display mt-5 text-4xl font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-6xl">
          {t(item.title, locale)}
        </h1>
        <p className="mt-6 text-xl font-semibold leading-relaxed">{t(item.summary, locale)}</p>
      </div>
      <div className="hk-section-contained max-w-4xl">
        <div className="hk-photo-frame -rotate-1">
          <CoverImage
            src={assetUrl(item.coverImageUrl, assetOrigin)}
            seed={item.id}
            className="h-56 w-full sm:h-96"
          />
        </div>
      </div>
      <div className="hk-section-contained max-w-3xl pb-16 pt-10">
        <div className="hk-prose whitespace-pre-wrap">{t(item.body, locale)}</div>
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
    <div>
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
