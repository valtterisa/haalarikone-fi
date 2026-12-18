'use client';

import Link from 'next/link';
import { Plus } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';

type DemoSite = {
  id: string;
  subdomain: string;
  orgDisplayName: string;
  orgLine: string;
  brandColor: string;
  overallColor: string;
  planStatus: string;
  planLabel: string;
  lastPublishedLabel: string;
  domain: string;
  thumbSrc: string;
};

const DEMO_SITES: DemoSite[] = [
  {
    id: 'demo-serveri',
    subdomain: 'serveri',
    orgDisplayName: 'Serveri ry',
    orgLine: 'Itä-Suomen yliopisto · tietotekniikka',
    brandColor: '#0f4c81',
    overallColor: '#ffffff',
    planStatus: 'trial',
    planLabel: 'Kokeilu',
    lastPublishedLabel: 'Ei julkaistu',
    domain: 'serveri.sites-preview.local',
    thumbSrc: '/sites/marketing/org-preview.png',
  },
  {
    id: 'demo-atrix',
    subdomain: 'atrix',
    orgDisplayName: 'Atrix ry',
    orgLine: 'Aalto-yliopisto',
    brandColor: '#b91c1c',
    overallColor: '#f8fafc',
    planStatus: 'active',
    planLabel: 'Aktiivinen',
    lastPublishedLabel: '4.12.2025 klo 14:22',
    domain: 'atrix.sites-preview.local',
    thumbSrc:
      'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'demo-knj',
    subdomain: 'knj',
    orgDisplayName: 'KNJ ry',
    orgLine: 'Kauppakorkeakoulu',
    brandColor: '#047857',
    overallColor: '#ecfdf5',
    planStatus: 'trial',
    planLabel: 'Kokeilu',
    lastPublishedLabel: 'Esikatselu 1.12.2025',
    domain: 'knj.sites-preview.local',
    thumbSrc:
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
  },
];

export function SitesHomeOverviewFixture() {
  return (
    <div className="space-y-8" data-testid="sites-overview-fixture">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-green">Työtila</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight">Sivustosi</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Visuaalinen editori, staattinen julkaisu ja esikatselu samassa paketissa.
          </p>
        </div>
        <Button asChild className="gap-2 bg-green hover:bg-green/90">
          <Link href="/sites-dashboard/sites/new">
            <Plus className="h-4 w-4" weight="bold" />
            Uusi sivusto
          </Link>
        </Button>
      </div>

      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {DEMO_SITES.map((site) => (
          <li key={site.id}>
            <Link
              href="/sites-dashboard/visual-fixture"
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-0.5 hover:border-green/40 hover:shadow-[0_16px_40px_-24px_rgba(34,197,94,0.5)]"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={site.thumbSrc}
                  alt=""
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.02]"
                />
                <div
                  className="pointer-events-none absolute inset-0 opacity-40"
                  style={{
                    background: `linear-gradient(135deg, ${site.brandColor} 0%, transparent 55%)`,
                  }}
                />
                <span className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
                  <span
                    className="h-3 w-3 rounded-full ring-2 ring-white/40"
                    style={{ background: site.overallColor }}
                  />
                  {site.planLabel}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-1 p-4">
                <p className="font-display text-lg font-bold leading-tight group-hover:text-green">
                  {site.orgDisplayName}
                </p>
                <p className="text-sm text-muted-foreground">{site.orgLine}</p>
                <p className="mt-2 truncate font-mono text-xs text-muted-foreground">{site.domain}</p>
                <p className="text-xs text-muted-foreground">
                  Viimeisin julkaisu:{' '}
                  <span className="font-medium text-foreground">{site.lastPublishedLabel}</span>
                </p>
                <p className="mt-auto pt-3 text-xs font-semibold text-green">Avaa editori →</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}