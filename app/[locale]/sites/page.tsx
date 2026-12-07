import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import {
  Browser,
  ChatTeardropDots,
  Globe,
  Layout,
  Lightning,
  Palette,
  Sparkle,
  Steps,
  Translate,
  UsersThree,
  Wrench,
} from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { Page } from '@/components/page';
import { SitesInterestLink } from '@/components/sites/sites-interest-link';
import { buildSitesInterestMailto, formatSitesPremiumPrice } from '@/lib/sites-contact';
import { SITES_PRICING } from '@/lib/sites-config';
import type { Locale } from '@/lib/slug-translations';
import { absoluteUrl } from '@/lib/use-translated-routes';
import { cn } from '@/lib/utils';

const HREF = '/sites' as const;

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
      images: [
        {
          url: '/haalarikone-og.png',
          width: 1200,
          height: 630,
          alt: t('title'),
        },
      ],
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

type FeatureItem = {
  icon: typeof Lightning;
  title: string;
  description: string;
};

function FeatureCard({ icon: Icon, title, description }: FeatureItem) {
  return (
    <li className="rounded-xl border border-border bg-card p-5 transition hover:border-green/35 hover:bg-green/[0.03]">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-green/25 bg-green/10 text-green">
        <Icon className="h-5 w-5" weight="regular" aria-hidden="true" />
      </div>
      <h3 className="mt-3 text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
    </li>
  );
}

type PricingCardProps = {
  name: string;
  price: string;
  priceNote?: string;
  description: string;
  cta: string;
  ctaHref: string;
  highlighted?: boolean;
  badge?: string;
};

function PricingCard({
  name,
  price,
  priceNote,
  description,
  cta,
  ctaHref,
  highlighted,
  badge,
}: PricingCardProps) {
  return (
    <article
      className={cn(
        'relative flex h-full flex-col rounded-xl border p-6',
        highlighted ? 'border-green/50 bg-green/[0.06] shadow-sm' : 'border-border bg-card',
      )}
    >
      {badge ? (
        <span className="absolute right-4 top-4 rounded-full bg-green px-2.5 py-0.5 text-xs font-semibold text-white">
          {badge}
        </span>
      ) : null}
      <h3 className="pr-16 text-lg font-semibold text-foreground">{name}</h3>
      <p className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground">
        {price}
        {priceNote ? (
          <span className="ml-1.5 text-sm font-medium text-muted-foreground">{priceNote}</span>
        ) : null}
      </p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
      <SitesInterestLink
        href={ctaHref}
        variant={highlighted ? 'primary' : 'outline'}
        className="mt-6 w-full sm:w-auto"
      >
        {cta}
      </SitesInterestLink>
    </article>
  );
}

export default async function SitesLandingPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'sites' });

  const defaultMailto = buildSitesInterestMailto({
    subject: t('mailto.subject'),
    body: t('mailto.body'),
  });
  const setupMailto = buildSitesInterestMailto({
    subject: t('mailto.setupSubject'),
    body: t('mailto.body'),
  });
  const premiumMailto = buildSitesInterestMailto({
    subject: t('mailto.premiumSubject'),
    body: t('mailto.body'),
  });

  const premiumPrice = formatSitesPremiumPrice(
    SITES_PRICING.premiumExclusiveThemeYearlyEur,
    t('pricing.premium.askPrice'),
  );

  const features: FeatureItem[] = [
    {
      icon: Lightning,
      title: t('features.performance.title'),
      description: t('features.performance.description'),
    },
    {
      icon: Palette,
      title: t('features.branding.title'),
      description: t('features.branding.description'),
    },
    {
      icon: Layout,
      title: t('features.blocks.title'),
      description: t('features.blocks.description'),
    },
    {
      icon: Translate,
      title: t('features.languages.title'),
      description: t('features.languages.description'),
    },
    {
      icon: Globe,
      title: t('features.domain.title'),
      description: t('features.domain.description'),
    },
    {
      icon: UsersThree,
      title: t('features.handover.title'),
      description: t('features.handover.description'),
    },
    {
      icon: ChatTeardropDots,
      title: t('features.ai.title'),
      description: t('features.ai.description'),
    },
  ];

  const steps = [1, 2, 3, 4] as const;

  return (
    <Page data-testid="sites-landing">
      <section className="relative overflow-hidden rounded-2xl border border-border bg-card px-6 py-10 sm:px-10 sm:py-14">
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-green/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-10 h-48 w-48 rounded-full bg-green/10 blur-3xl"
          aria-hidden="true"
        />
        <p className="text-sm font-semibold uppercase tracking-wide text-green">
          {t('hero.eyebrow')}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {t('hero.title')}
        </h1>
        <p className="mt-4 max-w-[48ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t('hero.subtitle')}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <SitesInterestLink href={defaultMailto} data-testid="sites-hero-cta">
            {t('hero.primaryCta')}
          </SitesInterestLink>
          <SitesInterestLink href="#pricing" variant="outline">
            {t('hero.secondaryCta')}
          </SitesInterestLink>
          <Link
            href="/sites-dashboard/signup"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-border px-4 text-sm font-semibold text-foreground transition hover:border-green/40 hover:bg-green/5"
          >
            Dashboard (beta)
          </Link>
        </div>
        <TechBadges />
      </section>

      <section className="mt-14" aria-labelledby="sites-features-heading">
        <h2 id="sites-features-heading" className="font-display text-2xl font-bold text-foreground">
          {t('features.title')}
        </h2>
        <p className="mt-2 max-w-[58ch] text-muted-foreground">{t('features.intro')}</p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </ul>
        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">{t('mcpFootnote')}</p>
      </section>

      <section className="mt-14" aria-labelledby="sites-how-heading">
        <h2 id="sites-how-heading" className="font-display text-2xl font-bold text-foreground">
          {t('howItWorks.title')}
        </h2>
        <ol className="mt-6 space-y-4">
          {steps.map((step) => (
            <li
              key={step}
              className="flex gap-4 rounded-xl border border-border bg-card p-5 sm:items-start"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green/15 text-sm font-bold text-green">
                {step}
              </span>
              <div>
                <h3 className="font-semibold text-foreground">
                  {t(`howItWorks.step${step}.title`)}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t(`howItWorks.step${step}.description`)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="pricing" className="mt-14 scroll-mt-24" aria-labelledby="sites-pricing-heading">
        <h2 id="sites-pricing-heading" className="font-display text-2xl font-bold text-foreground">
          {t('pricing.title')}
        </h2>
        <p className="mt-2 max-w-[58ch] text-muted-foreground">{t('pricing.intro')}</p>
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <PricingCard
            name={t('pricing.subscription.name')}
            price={t('pricing.subscription.price')}
            description={t('pricing.subscription.description')}
            cta={t('pricing.subscription.cta')}
            ctaHref={defaultMailto}
            highlighted
            badge={t('pricing.popular')}
          />
          <PricingCard
            name={t('pricing.setup.name')}
            price={t('pricing.setup.price')}
            priceNote={t('pricing.setup.priceNote')}
            description={t('pricing.setup.description')}
            cta={t('pricing.setup.cta')}
            ctaHref={setupMailto}
          />
          <PricingCard
            name={t('pricing.custom.name')}
            price={t('pricing.custom.price')}
            description={t('pricing.custom.description')}
            cta={t('pricing.custom.cta')}
            ctaHref={defaultMailto}
          />
          <PricingCard
            name={t('pricing.premium.name')}
            price={premiumPrice}
            description={t('pricing.premium.description')}
            cta={t('pricing.premium.cta')}
            ctaHref={premiumMailto}
          />
        </div>
      </section>

      <section
        className="mt-14 rounded-2xl border border-border bg-muted/30 px-6 py-10 text-center sm:px-10"
        aria-labelledby="sites-final-cta-heading"
      >
        <Sparkle className="mx-auto h-8 w-8 text-green" weight="regular" aria-hidden="true" />
        <h2
          id="sites-final-cta-heading"
          className="mt-3 font-display text-2xl font-bold text-foreground"
        >
          {t('finalCta.title')}
        </h2>
        <p className="mx-auto mt-2 max-w-[46ch] text-muted-foreground">
          {t('finalCta.description')}
        </p>
        <SitesInterestLink href={defaultMailto} className="mt-6">
          {t('finalCta.button')}
        </SitesInterestLink>
      </section>
    </Page>
  );
}

function TechBadges() {
  return (
    <div
      className="mt-8 flex flex-wrap items-center gap-3 text-xs text-muted-foreground"
      aria-hidden="true"
    >
      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1">
        <Browser className="h-3.5 w-3.5 text-green" weight="regular" />
        Astro
      </span>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1">
        <Steps className="h-3.5 w-3.5 text-green" weight="regular" />
        SEO
      </span>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1">
        <Wrench className="h-3.5 w-3.5 text-green" weight="regular" />
        MCP
      </span>
    </div>
  );
}
