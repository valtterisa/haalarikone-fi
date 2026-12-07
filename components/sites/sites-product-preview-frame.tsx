import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';

function DeviceChrome({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-border/80 bg-background shadow-[0_32px_80px_-24px_rgba(0,0,0,0.35)] ${className ?? ''}`}
    >
      <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-green/80" />
        <p className="ml-2 truncate text-xs text-muted-foreground">{title}</p>
      </div>
      {children}
    </div>
  );
}

/** Marketing device frames (Drophost / Quickshops style) with real product screenshots. */
export function SitesProductPreviewFrame() {
  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <div
        className="absolute -inset-8 rounded-[2.5rem] bg-gradient-to-br from-green/30 via-transparent to-sky-500/10 blur-3xl"
        aria-hidden
      />
      <div className="relative grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <DeviceChrome title="serveri.sites · julkaistu sivu" className="lg:translate-y-6">
          <div className="relative aspect-[4/3] bg-slate-950">
            <Image
              src="/sites/marketing/org-preview.png"
              alt="Esimerkkiyhdistyksen etusivu desktop-näkymässä"
              fill
              className="object-cover object-top"
              sizes="(max-width: 1024px) 100vw, 560px"
              priority
            />
          </div>
        </DeviceChrome>
        <DeviceChrome title="Haalarikone Sites · editori" className="lg:-translate-y-2">
          <div className="relative aspect-[3/4] max-h-[22rem] bg-slate-900 sm:max-h-none">
            <Image
              src="/sites/marketing/editor-preview.png"
              alt="Visuaalinen sivueditori esikatselulla"
              fill
              className="object-cover object-top"
              sizes="(max-width: 1024px) 100vw, 420px"
            />
          </div>
        </DeviceChrome>
      </div>
      <Link
        href="/sites-dashboard/sites/new"
        className="relative mt-5 inline-flex rounded-full bg-green px-5 py-2.5 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
      >
        Kokeile editoria
      </Link>
    </div>
  );
}

export function SitesLandingBento({ locale }: { locale: string }) {
  const fi = locale === 'fi';
  return (
    <section className="mt-20" aria-labelledby="sites-bento-heading">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-green">
        {fi ? 'Tuote' : 'Product'}
      </p>
      <h2
        id="sites-bento-heading"
        className="mt-2 max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl"
      >
        {fi
          ? 'Julkaistu sivu ja editori jakavat samat lohkot — ei “näyttää eri tuotannossa”.'
          : 'Published site and editor share the same blocks.'}
      </h2>
      <div className="mt-8 grid gap-4 md:grid-cols-6 md:grid-rows-2">
        <article className="overflow-hidden rounded-2xl border border-border bg-card md:col-span-4 md:row-span-2">
          <div className="relative aspect-[16/10] bg-slate-900">
            <Image
              src="/sites/marketing/org-preview.png"
              alt=""
              fill
              className="object-cover object-top"
              sizes="(max-width: 768px) 100vw, 720px"
            />
          </div>
          <div className="p-6">
            <h3 className="font-display text-xl font-bold">
              {fi ? 'Yhdistyksen ilme valmiiksi' : 'Club-ready branding'}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {fi
                ? 'Hero, tapahtumat, jäsenyyskaista ja kumppanit — pohjana avoimen lähdekoodin AstroWind-tyylinen asettelu (MIT).'
                : 'Hero, events, membership band, sponsors — AstroWind-inspired layout (MIT).'}
            </p>
          </div>
        </article>
        <article className="rounded-2xl border border-border bg-gradient-to-br from-green/15 to-card p-6 md:col-span-2">
          <h3 className="font-display text-lg font-bold">
            {fi ? 'Visuaalinen editori' : 'Visual editor'}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {fi
              ? 'Puck-canvas, mobiili preview ja sama CSS kuin julkaisussa.'
              : 'Puck canvas with mobile preview.'}
          </p>
        </article>
        <article className="overflow-hidden rounded-2xl border border-border bg-card md:col-span-2">
          <div className="relative aspect-video bg-slate-900">
            <Image
              src="/sites/marketing/editor-preview.png"
              alt=""
              fill
              className="object-cover object-top"
              sizes="360px"
            />
          </div>
        </article>
      </div>
    </section>
  );
}
