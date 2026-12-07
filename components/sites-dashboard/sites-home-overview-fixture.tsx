'use client';

import Link from 'next/link';
import { Plus } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';

const DEMO_SITES = [
  { id: 'demo-serveri', subdomain: 'serveri', orgSlug: 'serveri', planStatus: 'trial' },
  { id: 'demo-atrix', subdomain: 'atrix', orgSlug: 'atrix', planStatus: 'active' },
  { id: 'demo-knj', subdomain: 'knj', orgSlug: 'knj', planStatus: 'trial' },
] as const;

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

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DEMO_SITES.map((site) => (
          <li key={site.id}>
            <Link
              href="/sites-dashboard/visual-fixture"
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-0.5 hover:border-green/40 hover:shadow-[0_16px_40px_-24px_rgba(34,197,94,0.5)]"
            >
              <div className="relative aspect-[16/10] bg-gradient-to-br from-slate-800 via-slate-900 to-green/40">
                <SiteCardThumb subdomain={site.subdomain} />
                <span className="absolute right-3 top-3 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                  {site.planStatus}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="font-display text-lg font-bold group-hover:text-green">{site.subdomain}</p>
                <p className="text-sm text-muted-foreground">{site.orgSlug}</p>
                <p className="mt-auto pt-3 text-xs font-semibold text-green">Avaa editori →</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SiteCardThumb({ subdomain }: { subdomain: string }) {
  const initial = subdomain.slice(0, 2).toUpperCase();
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 font-display text-xl font-extrabold text-white backdrop-blur-sm">
        {initial}
      </div>
    </div>
  );
}