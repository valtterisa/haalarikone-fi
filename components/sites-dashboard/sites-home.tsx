'use client';

import Link from 'next/link';
import { Globe, Plus, Sparkle } from '@phosphor-icons/react';
import { useConvexAuth } from '@convex-dev/auth/react';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Button } from '@/components/ui/button';

export function SitesHome() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const sites = useQuery(api.sites.queries.listMySites, isAuthenticated ? {} : 'skip');
  const isAdmin = useQuery(api.sites.admin.amIAdmin, isAuthenticated ? {} : 'skip');

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Ladataan…</p>;
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <Sparkle className="mx-auto h-10 w-10 text-green" weight="duotone" />
        <h1 className="mt-4 font-display text-2xl font-bold">Haalarikone Sites</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Kirjaudu hallitaksesi yhdistyksen verkkosivuja, editoria ja julkaisuja.
        </p>
        <Button asChild className="mt-6 bg-green hover:bg-green/90">
          <Link href="/sites-dashboard/login">Kirjaudu sisään</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-green">Työtila</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight">Sivustosi</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Muokkaa, esikatsele ja julkaise yhdistyksen sivusto. Sivustot, joihin sinut on kutsuttu,
            näkyvät myös täällä.
          </p>
        </div>
        <div className="flex gap-2">
          {isAdmin ? (
            <Button asChild variant="outline">
              <Link href="/sites-dashboard/admin">Ylläpito</Link>
            </Button>
          ) : null}
          <Button asChild className="gap-2 bg-green hover:bg-green/90">
            <Link href="/sites-dashboard/sites/new">
              <Plus className="h-4 w-4" weight="bold" />
              Uusi sivusto
            </Link>
          </Button>
        </div>
      </div>

      {!sites?.length ? (
        <div className="rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-16 text-center">
          <Globe className="mx-auto h-12 w-12 text-muted-foreground/60" />
          <p className="mt-4 font-display text-lg font-bold">Ei sivustoja vielä</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Aloita kolmen vaiheen ohjauksesta — järjestö, tyyli ja subdomain.
          </p>
          <Button asChild className="mt-6" variant="outline">
            <Link href="/sites-dashboard/sites/new">Luo ensimmäinen sivusto</Link>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sites.map((site) => (
            <li key={site._id}>
              <Link
                href={`/sites-dashboard/sites/${site._id}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-0.5 hover:border-green/40 hover:shadow-[0_16px_40px_-24px_rgba(34,197,94,0.5)]"
              >
                <div className="relative aspect-[16/10] bg-gradient-to-br from-slate-800 via-slate-900 to-green/40">
                  <SiteCardThumb subdomain={site.subdomain} />
                  <span className="absolute right-3 top-3 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                    {site.role === 'editor' ? 'muokkaaja' : site.planStatus}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="font-display text-lg font-bold group-hover:text-green">
                    {site.subdomain}
                  </p>
                  <p className="text-sm text-muted-foreground">{site.orgSlug}</p>
                  <p className="mt-auto pt-3 text-xs font-semibold text-green">Avaa editori →</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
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
