/**
 * "Selkeä" (clean) design: a calm, modern organisation site. Same blocks and
 * data as the haalari design; all styling goes through the theme's Tailwind
 * tokens (`bg-site-card`, `rounded-site`, `shadow-site`, `font-site-display`…).
 */
import type { SiteBlock, SiteLocale } from '@haalarikone/sites-shared';
import {
  eventDateParts,
  formatEventDateTime,
  formatNewsDate,
  isPastEvent,
} from '@haalarikone/sites-shared';
import {
  CoverImage,
  type EventItem,
  gridColsFor,
  initials,
  orderedEvents,
  useTokens,
} from './block-utils';
import { assetUrl, localePath, t, useSiteBlocks } from './context';
import { ui } from './ui-strings';

export const CARD =
  'bg-site-card text-site-ink border-site border-site-line rounded-site shadow-site';
const CARD_HOVER = 'transition duration-300 hover:-translate-y-1 hover:shadow-site-hover';
export const BTN =
  'inline-flex items-center gap-2 rounded-site-btn bg-site-brand px-6 py-3 text-sm font-bold text-white transition hover:brightness-110';
const EYEBROW = 'text-brand text-xs font-bold uppercase tracking-[0.16em]';
const IMG_RADIUS = 'rounded-t-[calc(var(--hk-radius)-var(--hk-border))]';

export function SectionHeader({ title, href }: { title: string; href?: string }) {
  const { locale } = useSiteBlocks();
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 className="hk-font-display text-3xl leading-tight sm:text-4xl">{title}</h2>
      {href ? (
        <a
          className="text-brand shrink-0 text-sm font-bold underline-offset-4 hover:underline"
          href={href}
        >
          {ui(locale, 'all')} <span aria-hidden>→</span>
        </a>
      ) : null}
    </div>
  );
}

function DateChip({ iso, className = '' }: { iso: string; className?: string }) {
  const { locale } = useSiteBlocks();
  const { day, month } = eventDateParts(iso, locale);
  return (
    <div
      className={`flex h-14 w-14 flex-col items-center justify-center rounded-[calc(var(--hk-radius)*0.7)] bg-site-card text-center leading-none text-site-ink shadow-site ${className}`}
      aria-hidden
    >
      <span className="hk-font-display text-xl font-bold">{day}</span>
      <span className="text-brand mt-1 text-[10px] font-bold uppercase tracking-wider">
        {month}
      </span>
    </div>
  );
}

export function Hero({ block }: { block: Extract<SiteBlock, { type: 'hero' }> }) {
  const { site, locale, previewPath, assetOrigin } = useSiteBlocks();
  const tokens = useTokens();
  const heroImg = assetUrl(block.imageUrl ?? site.theme.heroImageUrl, assetOrigin);
  const ctaHref = block.ctaHref ? localePath(locale, block.ctaHref, previewPath) : undefined;
  const orgName = t(site.theme.orgName, locale);
  const nextEvent = orderedEvents(site).find((e) => !isPastEvent(e.startsAt));
  const title = t(block.title, locale);
  const longestWord = Math.max(8, ...title.split(/\s+/).map((w) => w.length));

  return (
    <section
      data-block-type="hero"
      data-block-id={block.id}
      data-testid="hero-block"
      className="hk-animate-in px-2 pt-2 sm:px-4 sm:pt-4"
    >
      <div className="relative isolate flex min-h-[34rem] items-end overflow-hidden rounded-[calc(var(--hk-radius)*1.5)] text-white sm:min-h-[min(80vh,46rem)]">
        <CoverImage
          src={heroImg}
          seed={`${site.subdomain}-hero`}
          className="absolute inset-0 -z-10"
          imgClassName="absolute inset-0"
        />
        <div
          className="absolute inset-0 -z-10"
          style={{
            background: `linear-gradient(to top, color-mix(in srgb, ${tokens.deep} 55%, #020617) 0%, color-mix(in srgb, ${tokens.deep} 35%, rgb(2 6 23 / 0.6)) 45%, rgb(2 6 23 / 0.15) 100%)`,
          }}
        />
        <div className="mx-auto w-full max-w-6xl px-5 pb-10 pt-24 sm:px-8 sm:pb-16">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 py-1 pl-1.5 pr-3 text-xs font-semibold ring-1 ring-white/30 backdrop-blur-md">
            <span
              className="h-4 w-4 rounded-full ring-2 ring-white/70"
              style={{ background: tokens.overall }}
              aria-hidden
            />
            {orgName}
          </p>
          <h1
            lang={locale}
            className="hk-hero-title hk-hero-title-wide hk-font-display mt-5 max-w-4xl hyphens-manual leading-[1.02]"
            style={{ '--hk-longest': longestWord } as React.CSSProperties}
          >
            {title}
          </h1>
          {block.subtitle ? (
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl">
              {t(block.subtitle, locale)}
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {block.ctaLabel && ctaHref ? (
              <a
                href={ctaHref}
                className="inline-flex items-center gap-2 rounded-site-btn bg-white px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-white/90"
              >
                {t(block.ctaLabel, locale)} <span aria-hidden>→</span>
              </a>
            ) : null}
            {nextEvent ? (
              <a
                href={localePath(locale, `/events/${nextEvent.slug}`, previewPath)}
                className="inline-flex items-center gap-3 rounded-site-btn bg-white/10 py-2 pl-2 pr-4 text-sm ring-1 ring-white/25 backdrop-blur-md transition hover:bg-white/20"
              >
                <span className="rounded-[calc(var(--hk-btn-radius)*0.8)] bg-white px-2 py-1 text-xs font-bold text-slate-950">
                  {eventDateParts(nextEvent.startsAt, locale).day}.{' '}
                  {eventDateParts(nextEvent.startsAt, locale).month}
                </span>
                <span className="font-semibold">{t(nextEvent.title, locale)}</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FeaturedEvent({ block }: { block: Extract<SiteBlock, { type: 'featuredEvent' }> }) {
  const { site, locale, previewPath, assetOrigin } = useSiteBlocks();
  const next = orderedEvents(site).find((e) => !isPastEvent(e.startsAt));
  if (!next) return null;
  const label =
    block.title && t(block.title, locale) ? t(block.title, locale) : ui(locale, 'nextEvent');
  return (
    <section
      data-block-type="featuredEvent"
      data-block-id={block.id}
      data-testid="featured-event"
      className="hk-section-contained hk-animate-in pb-4 pt-14"
    >
      <a
        href={localePath(locale, `/events/${next.slug}`, previewPath)}
        className={`${CARD} ${CARD_HOVER} group grid overflow-hidden md:grid-cols-2`}
      >
        <CoverImage
          src={assetUrl(next.coverImageUrl, assetOrigin)}
          seed={next.id}
          className="min-h-[14rem] md:min-h-[24rem]"
          imgClassName="absolute inset-0 transition duration-700 group-hover:scale-[1.03]"
        />
        <div className="flex flex-col justify-center gap-5 p-7 sm:p-12">
          <p className={EYEBROW}>{label}</p>
          <h2 className="hk-font-display text-3xl leading-tight sm:text-4xl">
            {t(next.title, locale)}
          </h2>
          <div className="flex items-center gap-4">
            <DateChip iso={next.startsAt} className="border-site border-site-line shadow-none" />
            <div className="text-sm">
              <p className="font-semibold">{formatEventDateTime(next.startsAt, locale)}</p>
              {next.location ? <p className="text-site-muted">{t(next.location, locale)}</p> : null}
            </div>
          </div>
          <p className="leading-relaxed text-site-muted">{t(next.summary, locale)}</p>
          <span className={`${BTN} w-fit`}>
            {ui(locale, 'readMore')} <span aria-hidden>→</span>
          </span>
        </div>
      </a>
    </section>
  );
}

function EventCard({ event }: { event: EventItem }) {
  const { locale, previewPath, assetOrigin } = useSiteBlocks();
  const past = isPastEvent(event.startsAt);
  return (
    <a
      href={localePath(locale, `/events/${event.slug}`, previewPath)}
      className={`${CARD} ${CARD_HOVER} group flex h-full flex-col overflow-hidden ${past ? 'opacity-70' : ''}`}
    >
      <div className="relative">
        <CoverImage
          src={assetUrl(event.coverImageUrl, assetOrigin)}
          seed={event.id}
          className={`aspect-[16/10] ${IMG_RADIUS}`}
          imgClassName="transition duration-500 group-hover:scale-105"
        />
        <DateChip iso={event.startsAt} className="absolute left-4 top-4" />
        {past ? (
          <span className="absolute right-4 top-4 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white">
            {ui(locale, 'pastEvent')}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="hk-font-display text-xl leading-snug">{t(event.title, locale)}</h3>
        <p className="mt-1.5 text-sm font-medium text-site-muted">
          {formatEventDateTime(event.startsAt, locale)}
          {event.location ? ` · ${t(event.location, locale)}` : ''}
        </p>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-site-muted">
          {t(event.summary, locale)}
        </p>
      </div>
    </a>
  );
}

export function EventList({ block }: { block: Extract<SiteBlock, { type: 'eventList' }> }) {
  const { site, locale, previewPath } = useSiteBlocks();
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
        <p className={`${CARD} mt-8 p-6 text-sm text-site-muted`}>{ui(locale, 'noEvents')}</p>
      ) : (
        <ul className={`mt-8 grid gap-6 ${gridColsFor(events.length)}`}>
          {events.map((event) => (
            <li key={event.id}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function NewsList({ block }: { block: Extract<SiteBlock, { type: 'newsList' }> }) {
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
        <p className={`${CARD} mt-8 p-6 text-sm text-site-muted`}>{ui(locale, 'noNews')}</p>
      ) : (
        <ul className={`mt-8 grid gap-6 ${gridColsFor(news.length)}`}>
          {news.map((item) => (
            <li key={item.id}>
              <a
                href={localePath(locale, `/news/${item.slug}`, previewPath)}
                className={`${CARD} ${CARD_HOVER} group flex h-full flex-col overflow-hidden`}
              >
                <CoverImage
                  src={assetUrl(item.coverImageUrl, assetOrigin)}
                  seed={item.id}
                  className={`aspect-[16/9] ${IMG_RADIUS}`}
                  imgClassName="transition duration-500 group-hover:scale-105"
                />
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <p className="text-xs font-semibold uppercase tracking-wide text-site-muted">
                    {formatNewsDate(item.publishedAt, locale)}
                  </p>
                  <h3 className="hk-font-display mt-2 text-xl leading-snug">
                    {t(item.title, locale)}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-site-muted">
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

export function MembershipBand({
  block,
}: {
  block: Extract<SiteBlock, { type: 'membershipBand' }>;
}) {
  const { locale, previewPath } = useSiteBlocks();
  return (
    <section
      data-block-type="membershipBand"
      data-block-id={block.id}
      data-testid="membership-band"
      className="bg-site-brand hk-animate-in relative mt-12 overflow-hidden text-white"
    >
      <div
        className="pointer-events-none absolute -top-1/2 left-1/2 h-[42rem] w-[42rem] -translate-x-1/2 rounded-full opacity-30 blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--overall), transparent 65%)' }}
        aria-hidden
      />
      <div className="hk-section-contained relative py-20 text-center sm:py-24">
        <h2 className="hk-font-display mx-auto max-w-3xl text-4xl leading-tight sm:text-5xl">
          {t(block.title, locale)}
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-white/90">{t(block.body, locale)}</p>
        <a
          href={localePath(locale, block.buttonHref, previewPath)}
          className="mt-9 inline-flex items-center gap-2 rounded-site-btn bg-white px-7 py-3.5 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-white/90"
        >
          {t(block.buttonLabel, locale)} <span aria-hidden>→</span>
        </a>
      </div>
    </section>
  );
}

export function BoardGrid({ block }: { block: Extract<SiteBlock, { type: 'boardGrid' }> }) {
  const { site, locale, assetOrigin } = useSiteBlocks();
  return (
    <section
      data-block-type="boardGrid"
      data-block-id={block.id}
      data-testid="board-grid"
      className="hk-section-contained hk-animate-in py-12"
    >
      <SectionHeader title={t(block.title, locale)} />
      <ul className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {site.board.map((member) => {
          const photo = assetUrl(member.imageUrl, assetOrigin);
          return (
            <li
              key={member.id}
              className={`${CARD} flex flex-col items-center p-5 text-center sm:p-7`}
            >
              <div
                className="hk-font-display text-brand relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full text-2xl"
                style={{ background: 'color-mix(in srgb, var(--brand-solid) 12%, var(--card))' }}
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
              <p className="hk-font-display mt-4 text-lg leading-tight">{member.name}</p>
              <p className="mt-1 text-sm font-medium text-site-muted">{t(member.role, locale)}</p>
              {member.email ? (
                <a
                  className="text-brand mt-2 max-w-full truncate text-sm font-semibold hover:underline"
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

export function SponsorLogos({ block }: { block: Extract<SiteBlock, { type: 'sponsorLogos' }> }) {
  const { site, locale, assetOrigin } = useSiteBlocks();
  if (site.sponsors.length === 0) return null;
  return (
    <section
      data-block-type="sponsorLogos"
      data-block-id={block.id}
      className="hk-section-contained hk-animate-in py-12"
    >
      <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-site-muted">
        {t(block.title, locale)}
      </p>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:justify-center sm:gap-4">
        {site.sponsors.map((sponsor) => {
          const logo = assetUrl(sponsor.logoUrl, assetOrigin);
          const inner = logo ? (
            <img
              src={logo}
              alt={sponsor.name}
              className="hk-img max-h-10 max-w-[8rem] object-contain opacity-80 grayscale transition hover:opacity-100 hover:grayscale-0"
            />
          ) : (
            <span className="hk-font-display text-base text-site-muted">{sponsor.name}</span>
          );
          const cls = `${CARD} flex h-20 items-center justify-center px-8 shadow-none sm:min-w-[11rem]`;
          return (
            <li key={sponsor.id}>
              {sponsor.href ? (
                <a href={sponsor.href} target="_blank" rel="noopener noreferrer" className={cls}>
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

export function Cta({ block }: { block: Extract<SiteBlock, { type: 'cta' }> }) {
  const { locale, previewPath } = useSiteBlocks();
  return (
    <section
      data-block-type="cta"
      data-block-id={block.id}
      className="hk-section-contained hk-animate-in py-12"
    >
      <div
        className={`${CARD} flex flex-col gap-6 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-12`}
        style={{ background: 'color-mix(in srgb, var(--brand-solid) 7%, var(--card))' }}
      >
        <div className="max-w-2xl">
          <h2 className="hk-font-display text-3xl leading-tight sm:text-4xl">
            {t(block.title, locale)}
          </h2>
          <p className="mt-3 text-lg text-site-muted">{t(block.body, locale)}</p>
        </div>
        <a href={localePath(locale, block.buttonHref, previewPath)} className={`${BTN} shrink-0`}>
          {t(block.buttonLabel, locale)} <span aria-hidden>→</span>
        </a>
      </div>
    </section>
  );
}

export function EventDetail({
  event,
  calendarHref,
}: {
  event: EventItem;
  calendarHref: (event: EventItem, locale: SiteLocale) => string;
}) {
  const { locale, previewPath, assetOrigin } = useSiteBlocks();
  const past = isPastEvent(event.startsAt);
  return (
    <article className="hk-animate-in" data-testid="event-detail">
      <div className="hk-section-contained max-w-4xl pb-16 pt-10 sm:pt-14">
        <a
          className="text-sm font-semibold text-site-muted underline-offset-4 hover:underline"
          href={localePath(locale, '/events', previewPath)}
        >
          ← {ui(locale, 'backToEvents')}
        </a>
        <p className={`${EYEBROW} mt-8`}>
          {formatEventDateTime(event.startsAt, locale)}
          {past ? ` · ${ui(locale, 'pastEvent')}` : ''}
        </p>
        <h1 className="hk-font-display mt-3 text-4xl leading-[1.05] sm:text-6xl">
          {t(event.title, locale)}
        </h1>
        <p className="mt-5 max-w-2xl text-xl leading-relaxed text-site-muted">
          {t(event.summary, locale)}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {event.location ? (
            <span className={`${CARD} px-4 py-2 text-sm font-semibold shadow-none`}>
              {ui(locale, 'where')}: {t(event.location, locale)}
            </span>
          ) : null}
          {!past ? (
            <a
              className={BTN}
              href={calendarHref(event, locale)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {ui(locale, 'addToCalendar')}
            </a>
          ) : null}
        </div>
        <CoverImage
          src={assetUrl(event.coverImageUrl, assetOrigin)}
          seed={event.id}
          className="mt-10 aspect-[2/1] w-full rounded-site"
          imgClassName="absolute inset-0"
        />
        <div className="hk-prose mt-10 max-w-3xl whitespace-pre-wrap">{t(event.body, locale)}</div>
      </div>
    </article>
  );
}
