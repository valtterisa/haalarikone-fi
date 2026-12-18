'use client';

import { useConvexAuth, useQuery } from 'convex/react';
import Link from 'next/link';
import { api } from '@/convex/_generated/api';
import type { Id } from '@/convex/_generated/dataModel';
import { SiteSettingsPanel } from '@/components/sites-dashboard/site-settings-panel';

export function SiteSettingsPage({ siteId }: { siteId: string }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const siteDoc = useQuery(
    api.sites.queries.getSite,
    isAuthenticated ? { siteId: siteId as Id<'sites'> } : 'skip',
  );

  if (isLoading || siteDoc === undefined) {
    return <p className="text-sm text-muted-foreground">Ladataan…</p>;
  }

  if (!isAuthenticated) {
    return (
      <p className="text-sm text-muted-foreground">
        <Link href="/sites-dashboard/login" className="text-green">
          Kirjaudu
        </Link>{' '}
        nähdäksesi asetukset.
      </p>
    );
  }

  if (!siteDoc) {
    return <p className="text-sm text-red-600">Sivustoa ei löytynyt.</p>;
  }

  return (
    <SiteSettingsPanel
      backHref={`/sites-dashboard/sites/${siteId}`}
      model={{
        siteId,
        subdomain: siteDoc.site.subdomain,
        orgSlug: siteDoc.site.orgSlug,
        planStatus: siteDoc.site.planStatus,
        lastPublishedAt: siteDoc.site.lastPublishedAt,
      }}
    />
  );
}