import type { SiteBlock } from '@haalarikone/sites-shared';
import { assetUrl, localePath, t, useSiteBlocks } from './context';

function HeroBlock({ block }: { block: Extract<SiteBlock, { type: 'hero' }> }) {
  const { site, locale, previewPath } = useSiteBlocks();
  const overall = site.theme.primaryHex;
  const ctaHref = block.ctaHref ? localePath(locale, block.ctaHref, previewPath) : undefined;
  return (
    <section
      data-block-type="hero"
      data-block-id={block.id}
      data-testid="hero-block"
      className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900"
    >
      <div
        className="absolute inset-0 opacity-20 dark:opacity-30"
        style={{
          background: `linear-gradient(135deg, ${overall} 0%, var(--brand) 55%, #0f172a 100%)`,
        }}
      />
      <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand/20 blur-3xl" />
      <div className="relative grid gap-6 p-8 sm:p-10 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600 ring-1 ring-slate-200 dark:bg-slate-950/70 dark:text-slate-300 dark:ring-slate-700">
            <span className="h-2 w-2 rounded-full" style={{ background: overall }} />
            {t(site.theme.orgName, locale)}
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
            {t(block.title, locale)}
          </h1>
          {block.subtitle ? (
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-700 dark:text-slate-200">
              {t(block.subtitle, locale)}
            </p>
          ) : null}
          {block.ctaLabel && ctaHref ? (
            <a
              href={ctaHref}
              className="mt-8 inline-flex rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:translate-y-px hover:opacity-95"
            >
              {t(block.ctaLabel, locale)}
            </a>
          ) : null}
        </div>
        <div
          className="hidden h-28 w-28 shrink-0 rounded-2xl border-4 border-white shadow-xl md:block dark:border-slate-800"
          style={{ background: `linear-gradient(160deg, ${overall}, var(--brand))` }}
          aria-hidden
        />
      </div>
    </section>
  );
}

function RichTextBlock({ block }: { block: Extract<SiteBlock, { type: 'richText' }> }) {
  const { locale } = useSiteBlocks();
  return (
    <section
      data-block-type="richText"
      data-block-id={block.id}
      className="prose-site rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      {block.title ? (
        <h2 className="font-display text-2xl font-bold">{t(block.title, locale)}</h2>
      ) : null}
      <div className="mt-4 whitespace-pre-wrap">{t(block.body, locale)}</div>
    </section>
  );
}

function EventListBlock({ block }: { block: Extract<SiteBlock, { type: 'eventList' }> }) {
  const { site, locale, previewPath } = useSiteBlocks();
  const events = [...site.events]
    .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt))
    .slice(0, block.limit);
  return (
    <section data-block-type="eventList" data-block-id={block.id} data-testid="event-list">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-bold">{t(block.title, locale)}</h2>
        <a
          className="text-sm font-semibold text-brand"
          href={localePath(locale, '/events', previewPath)}
        >
          {locale === 'fi' ? 'Kaikki' : locale === 'sv' ? 'Alla' : 'All'}
        </a>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {events.map((event) => (
          <li key={event.id}>
            <a
              href={localePath(locale, `/events/${event.slug}`, previewPath)}
              className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="font-semibold">{t(event.title, locale)}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {new Date(event.startsAt).toLocaleString(locale)}
              </p>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                {t(event.summary, locale)}
              </p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function NewsListBlock({ block }: { block: Extract<SiteBlock, { type: 'newsList' }> }) {
  const { site, locale, previewPath } = useSiteBlocks();
  const news = [...site.news].slice(0, block.limit);
  return (
    <section data-block-type="newsList" data-block-id={block.id}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-bold">{t(block.title, locale)}</h2>
        <a
          className="text-sm font-semibold text-brand"
          href={localePath(locale, '/news', previewPath)}
        >
          {locale === 'fi' ? 'Kaikki' : locale === 'sv' ? 'Alla' : 'All'}
        </a>
      </div>
      <ul className="space-y-3">
        {news.map((item) => (
          <li key={item.id}>
            <a
              href={localePath(locale, `/news/${item.slug}`, previewPath)}
              className="block rounded-xl border border-slate-200 bg-white p-4 transition hover:border-brand dark:border-slate-800 dark:bg-slate-900"
            >
              <p className="text-xs font-medium text-slate-500">{item.publishedAt}</p>
              <h3 className="mt-1 font-semibold">{t(item.title, locale)}</h3>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                {t(item.summary, locale)}
              </p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function BoardGridBlock({ block }: { block: Extract<SiteBlock, { type: 'boardGrid' }> }) {
  const { site, locale } = useSiteBlocks();
  const initials = (name: string) =>
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
  return (
    <section data-block-type="boardGrid" data-block-id={block.id} data-testid="board-grid">
      <h2 className="font-display text-2xl font-bold">{t(block.title, locale)}</h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {site.board.map((member) => (
          <li
            key={member.id}
            className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            {member.imageUrl ? (
              <img
                src={member.imageUrl}
                alt=""
                className="h-14 w-14 rounded-xl object-cover ring-2 ring-brand/20"
              />
            ) : (
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-lg font-bold text-brand">
                {initials(member.name)}
              </span>
            )}
            <div className="min-w-0">
              <p className="font-semibold text-slate-900 dark:text-white">{member.name}</p>
              <p className="text-sm font-medium text-brand">{t(member.role, locale)}</p>
              {member.email ? (
                <a
                  className="mt-2 block truncate text-sm text-slate-600 hover:text-brand dark:text-slate-400"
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
    <section data-block-type="sponsorLogos" data-block-id={block.id}>
      <h2 className="font-display text-2xl font-bold">{t(block.title, locale)}</h2>
      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {site.sponsors.map((sponsor) => (
          <li key={sponsor.id}>
            <a
              href={sponsor.href ?? '#'}
              className="flex h-24 items-center justify-center rounded-2xl border border-slate-200 bg-white px-3 text-center text-sm font-semibold shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              {sponsor.logoUrl ? (
                <img src={sponsor.logoUrl} alt={sponsor.name} className="max-h-14 object-contain" />
              ) : (
                sponsor.name
              )}
            </a>
          </li>
        ))}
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
      className="rounded-2xl border border-brand/30 bg-brand/5 p-8 dark:bg-brand/10"
    >
      <h2 className="font-display text-2xl font-bold">{t(block.title, locale)}</h2>
      <p className="mt-3 max-w-2xl text-slate-700 dark:text-slate-200">{t(block.body, locale)}</p>
      <a
        href={localePath(locale, block.buttonHref, previewPath)}
        className="mt-6 inline-flex rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white"
      >
        {t(block.buttonLabel, locale)}
      </a>
    </section>
  );
}

function ContactBlock({ block }: { block: Extract<SiteBlock, { type: 'contact' }> }) {
  const { site, locale } = useSiteBlocks();
  return (
    <section
      data-block-type="contact"
      data-block-id={block.id}
      className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 className="font-display text-2xl font-bold">{t(block.title, locale)}</h2>
      <div className="mt-4 space-y-2 text-slate-700 dark:text-slate-200">
        {site.contact.email ? (
          <p>
            <a className="text-brand hover:underline" href={`mailto:${site.contact.email}`}>
              {site.contact.email}
            </a>
          </p>
        ) : null}
        {site.contact.address ? <p>{t(site.contact.address, locale)}</p> : null}
      </div>
    </section>
  );
}

function FaqBlock({ block }: { block: Extract<SiteBlock, { type: 'faq' }> }) {
  const { site, locale } = useSiteBlocks();
  return (
    <section data-block-type="faq" data-block-id={block.id}>
      <h2 className="font-display text-2xl font-bold">{t(block.title, locale)}</h2>
      <ul className="mt-4 space-y-3">
        {site.faq.map((item) => (
          <li
            key={item.id}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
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
    <section data-block-type="imageGallery" data-block-id={block.id}>
      <h2 className="font-display text-2xl font-bold">{t(block.title, locale)}</h2>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {block.imageUrls.map((url) => (
          <li key={url}>
            <img src={url} alt="" className="h-32 w-full rounded-xl object-cover" />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SiteBlockView({ block }: { block: SiteBlock }) {
  switch (block.type) {
    case 'hero':
      return <HeroBlock block={block} />;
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

export function SitePageBlocks({ blocks }: { blocks: SiteBlock[] }) {
  return (
    <div className="space-y-10">
      {blocks.map((block) => (
        <SiteBlockView key={block.id} block={block} />
      ))}
    </div>
  );
}
