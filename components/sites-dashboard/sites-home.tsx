'use client';

import Link from 'next/link';
import { useConvexAuth } from '@convex-dev/auth/react';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';

export function SitesHome() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const sites = useQuery(api.sites.queries.listMySites, isAuthenticated ? {} : 'skip');

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (!isAuthenticated) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">Log in to manage organization sites.</p>
        <Link
          href="/sites-dashboard/login"
          className="mt-3 inline-flex text-sm font-semibold text-green"
        >
          Log in →
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Your sites</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Convex-backed dashboard · static publish to Cloudflare Pages.
          </p>
        </div>
        <Link
          href="/sites-dashboard/sites/new"
          className="rounded-xl bg-green px-4 py-2 text-sm font-semibold text-white hover:bg-green/90"
        >
          Create site
        </Link>
      </div>
      <ul className="space-y-3">
        {!sites?.length ? (
          <li className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
            No sites yet.
          </li>
        ) : (
          sites.map((site) => (
            <li key={site._id}>
              <Link
                href={`/sites-dashboard/sites/${site._id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 transition hover:border-green/40"
              >
                <div>
                  <span className="font-semibold">{site.subdomain}</span>
                  <span className="ml-2 text-sm text-muted-foreground">({site.orgSlug})</span>
                </div>
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {site.planStatus}
                </span>
              </Link>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
