import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import {
  ArrowRight,
  ArrowsClockwise,
  ChatTeardropDots,
  Check,
  CursorClick,
  Globe,
  Lightning,
  Palette,
  SquaresFour,
  Translate,
} from '@phosphor-icons/react/ssr';
import Image from 'next/image';
import { Page } from '@/components/page';
import { SitesInterestLink } from '@/components/sites/sites-interest-link';
import { SitesThemeShowcase } from '@/components/sites/sites-theme-showcase';
import { getLandingShowcaseOrgs } from '@/lib/sites-product/landing-showcase';
import { buildSitesInterestMailto, formatSitesPremiumPrice } from '@/lib/sites-contact';
import { SITES_PRICING } from '@/lib/sites-config';
import type { Locale } from '@/lib/slug-translations';
import { absoluteUrl } from '@/lib/use-translated-routes';
import { cn } from '@/lib/utils';

const HREF = '/sites' as const;
/** Dashboard lives outside next-intl routing (Finnish UI, beta). */
const DASHBOARD_SIGNUP = '/sites-dashboard/signup';

export const revalidate = 86400;

export function generateStaticParams() {
  return ['fi', 'en', 'sv'].map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'sites.meta' });
  const url = absoluteUrl(locale, HREF);

  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      type: 'website',
      siteName: 'Haalarikone',
      locale: locale === 'fi' ? 'fi_FI' : locale === 'en' ? 'en_US' : 'sv_SE',
      url,
      images: [{ url: '/haalarikone-og.png', width: 1200, height: 630, alt: t('title') }],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
      images: ['/haalarikone-og.png'],
    },
    alternates: {
      canonical: url,
      languages: {
        fi: absoluteUrl('fi', HREF),
        en: absoluteUrl('en', HREF),
        sv: absoluteUrl('sv', HREF),
        'x-default': absoluteUrl('fi', HREF),
      },
    },
  };
}

/** Breaks out of the site's narrow page column for a wider marketing layout. */
function Wide({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={cn(
        'relative left-1/2 w-[min(72rem,calc(100vw-2rem))] -translate-x-1/2',
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}

function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
  center,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  intro?: string;
  center?: boolean;
}) {
  return (
    <div className={cn('max-w-2xl', center && 'mx-auto text-center')}>
      {eyebrow ? (
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-green">{eyebrow}</p>
      ) : null}
      <h2
        id={id}
        className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
      >
        {title}
      </h2>
      {intro ? <p className="mt-3 text-lg text-muted-foreground">{intro}</p> : null}
    </div>
  );
}

export default async function SitesLandingPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'sites' });

  const mailto = (subjectKey: 'subject' | 'setupSubject' | 'premiumSubject') =>
    buildSitesInterestMailto({ subject: t(`mailto.${subjectKey}`), body: t('mailto.body') });

  const premiumPrice = formatSitesPremiumPrice(
    SITES_PRICING.premiumExclusiveThemeYearlyEur,
    t('pricing.premium.askPrice'),
  );

  const showcaseOrgs = getLandingShowcaseOrgs();

  const features = [
    { key: 'branding', icon: Palette },
    { key: 'editor', icon: CursorClick },
    { key: 'blocks', icon: SquaresFour },
    { key: 'languages', icon: Translate },
    { key: 'performance', icon: Lightning },
    { key: 'handover', icon: ArrowsClockwise },
    { key: 'domain', icon: Globe },
    { key: 'ai', icon: ChatTeardropDots, soon: true },
  ] as const;

  const includes = t.raw('pricing.subscription.includes') as string[];
  const faqItems = t.raw('faq.items') as { q: string; a: string }[];

  const addons = [
    {
      key: 'setup',
      price: t('pricing.setup.price'),
      href: mailto('setupSubject'),
    },
    {
      key: 'custom',
      price: t('pricing.custom.price'),
      href: mailto('subject'),
    },
    {
      key: 'premium',
      price: premiumPrice,
      href: mailto('premiumSubject'),
    },
  ] as const;

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  return (
    <Page data-testid="sites-landing" className="pt-6 sm:pt-10">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger -- static JSON-LD from our own translations
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero */}
      <Wide className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-green/30 bg-green/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-green">
            <span className="h-1.5 w-1.5 rounded-full bg-green" aria-hidden />
            {t('hero.eyebrow')}
          </p>
          <h1 className="mt-5 font-display text-[clamp(2.4rem,5vw,4rem)] font-extrabold leading-[1.03] tracking-tight text-foreground">
            {t('hero.titleLead')} <span className="text-green">{t('hero.titleAccent')}</span>
          </h1>
          <p className="mt-5 max-w-[48ch] text-lg leading-relaxed text-muted-foreground">
            {t('hero.subtitle')}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <SitesInterestLink
              href={DASHBOARD_SIGNUP}
              data-testid="sites-hero-cta"
              className="h-12 gap-2 !rounded-full !px-6 text-base"
            >
              {t('hero.primaryCta')}
              <ArrowRight className="h-4 w-4" weight="bold" aria-hidden />
            </SitesInterestLink>
            <SitesInterestLink
              href="#pricing"
              variant="outline"
              className="h-12 !rounded-full !px-6 text-base"
            >
              {t('hero.secondaryCta')}
            </SitesInterestLink>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {(['trust1', 'trust2', 'trust3'] as const).map((key) => (
              <li key={key} className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-green" weight="bold" aria-hidden />
                {t(`hero.${key}`)}
              </li>
            ))}
          </ul>
        </div>
        <SitesThemeShowcase
          orgs={showcaseOrgs}
          labels={{
            pickOrg: t('showcase.pickOrg'),
            nav: t.raw('showcase.nav') as [string, string, string, string],
            heroTitle: t('showcase.heroTitle'),
            heroBody: t('showcase.heroBody'),
            join: t('showcase.join'),
            nextEvent: t('showcase.nextEvent'),
            eventTitle: t('showcase.eventTitle'),
            eventMonth: t('showcase.eventMonth'),
            board: t('showcase.board'),
            overallColor: t('showcase.overallColor'),
          }}
        />
      </Wide>

      {/* Features */}
      <Wide className="mt-24 sm:mt-32" aria-labelledby="sites-features-heading">
        <SectionHeading
          id="sites-features-heading"
          title={t('features.title')}
          intro={t('features.intro')}
        />
        <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ key, icon: Icon, ...rest }) => (
            <li key={key} className="relative bg-card p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green/10 text-green">
                <Icon className="h-5 w-5" weight="bold" aria-hidden />
              </div>
              <h3 className="mt-4 flex items-center gap-2 font-semibold tracking-tight text-foreground">
                {t(`features.${key}.title`)}
                {'soon' in rest ? (
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                    {t('features.ai.badge')}
                  </span>
                ) : null}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t(`features.${key}.description`)}
              </p>
            </li>
          ))}
        </ul>
      </Wide>

      {/* Editor showcase */}
      <Wide
        className="mt-24 overflow-hidden rounded-3xl border border-border bg-muted/30 sm:mt-32"
        aria-labelledby="sites-editor-heading"
      >
        <div className="grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:p-12">
          <div>
            <SectionHeading
              id="sites-editor-heading"
              eyebrow={t('editorShowcase.eyebrow')}
              title={t('editorShowcase.title')}
              intro={t('editorShowcase.description')}
            />
            <ul className="mt-6 space-y-3">
              {(['point1', 'point2', 'point3'] as const).map((key) => (
                <li key={key} className="flex items-start gap-3 text-foreground">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green text-white">
                    <Check className="h-3 w-3" weight="bold" aria-hidden />
                  </span>
                  {t(`editorShowcase.${key}`)}
                </li>
              ))}
            </ul>
          </div>
          <div className="overflow-hidden rounded-xl border border-border bg-background shadow-[0_32px_80px_-32px_rgba(0,0,0,0.4)]">
            <Image
              src="/sites/marketing/editor-preview.png"
              alt={t('editorShowcase.imageAlt')}
              width={1440}
              height={900}
              className="h-auto w-full"
              sizes="(max-width: 1024px) 100vw, 680px"
            />
          </div>
        </div>
      </Wide>

      {/* How it works */}
      <Wide className="mt-24 sm:mt-32" aria-labelledby="sites-how-heading">
        <SectionHeading id="sites-how-heading" title={t('howItWorks.title')} center />
        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {([1, 2, 3] as const).map((step) => (
            <li key={step} className="relative rounded-2xl border border-border bg-card p-6">
              <span className="font-display text-5xl font-extrabold leading-none text-green/25">
                {step}
              </span>
              <h3 className="mt-3 text-lg font-bold text-foreground">
                {t(`howItWorks.step${step}.title`)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t(`howItWorks.step${step}.description`)}
              </p>
            </li>
          ))}
        </ol>
      </Wide>

      {/* Pricing */}
      <Wide
        id="pricing"
        className="mt-24 scroll-mt-24 sm:mt-32"
        aria-labelledby="sites-pricing-heading"
      >
        <SectionHeading
          id="sites-pricing-heading"
          title={t('pricing.title')}
          intro={t('pricing.intro')}
          center
        />
        <div className="mx-auto mt-10 grid max-w-5xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <article className="relative flex flex-col rounded-3xl border-2 border-green bg-card p-8 shadow-[0_30px_70px_-40px_rgba(101,163,13,0.7)]">
            <h3 className="text-lg font-semibold text-foreground">
              {t('pricing.subscription.name')}
            </h3>
            <p className="mt-3 flex items-baseline gap-1.5">
              <span className="font-display text-5xl font-extrabold tracking-tight text-foreground">
                {t('pricing.subscription.price')}
              </span>
              <span className="text-muted-foreground">{t('pricing.subscription.period')}</span>
            </p>
            <p className="mt-2 text-muted-foreground">{t('pricing.subscription.description')}</p>
            <ul className="mt-6 flex-1 space-y-3">
              {includes.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-foreground">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-green" weight="bold" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
            <SitesInterestLink
              href={DASHBOARD_SIGNUP}
              className="mt-8 h-12 w-full !rounded-full text-base"
            >
              {t('pricing.subscription.cta')}
            </SitesInterestLink>
          </article>

          <div className="rounded-3xl border border-border bg-muted/30 p-6 sm:p-8">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
              {t('pricing.addonsTitle')}
            </h3>
            <ul className="mt-4 divide-y divide-border">
              {addons.map((addon) => (
                <li key={addon.key} className="py-5 first:pt-2 last:pb-0">
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="font-semibold text-foreground">
                      {t(`pricing.${addon.key}.name`)}
                    </p>
                    <p className="shrink-0 text-sm font-semibold text-foreground">{addon.price}</p>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t(`pricing.${addon.key}.description`)}
                  </p>
                  <a
                    href={addon.href}
                    className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-green hover:underline"
                  >
                    {t(`pricing.${addon.key}.cta`)}
                    <ArrowRight className="h-3.5 w-3.5" weight="bold" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Wide>

      {/* FAQ */}
      <section className="mt-24 sm:mt-32" aria-labelledby="sites-faq-heading">
        <SectionHeading id="sites-faq-heading" title={t('faq.title')} center />
        <div className="mx-auto mt-8 max-w-3xl divide-y divide-border rounded-2xl border border-border bg-card">
          {faqItems.map((item) => (
            <details key={item.q} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  className="text-xl leading-none text-green transition-transform group-open:rotate-45"
                  aria-hidden
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <Wide
        className="mt-24 overflow-hidden rounded-3xl bg-slate-950 px-6 py-14 text-center text-white sm:mt-32 sm:px-12"
        aria-labelledby="sites-final-cta-heading"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(60% 80% at 50% 0%, rgba(101,163,13,0.45), transparent 70%)',
          }}
          aria-hidden
        />
        <div className="relative">
          <h2
            id="sites-final-cta-heading"
            className="mx-auto max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl"
          >
            {t('finalCta.title')}
          </h2>
          <p className="mx-auto mt-3 max-w-[46ch] text-lg text-white/75">
            {t('finalCta.description')}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <SitesInterestLink
              href={DASHBOARD_SIGNUP}
              className="h-12 !rounded-full !px-7 text-base"
            >
              {t('finalCta.button')}
            </SitesInterestLink>
            <a
              href={mailto('subject')}
              className="inline-flex h-12 items-center rounded-full px-6 font-semibold text-white/80 transition hover:text-white"
            >
              {t('finalCta.secondary')}
            </a>
          </div>
        </div>
      </Wide>
    </Page>
  );
}
