'use client';

import { useConvexAuth } from 'convex/react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import type { Id } from '@/convex/_generated/dataModel';
import Link from 'next/link';
import { VisualSiteEditor } from '@/components/sites-dashboard/visual-site-editor';
import { siteContentSchema, type SiteContent } from '@haalarikone/sites-shared';
import { useMemo, useState } from 'react';

export function SiteEditorPage({ siteId }: { siteId: string }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const siteDoc = useQuery(
    api.sites.queries.getSite,
    isAuthenticated ? { siteId: siteId as Id<'sites'> } : 'skip',
  );

  const saveContent = useMutation(api.sites.mutations.saveSiteContent);
  const activatePlan = useMutation(api.sites.mutations.activatePlan);
  const requestPreview = useMutation(api.sites.mutations.requestPreviewBuild);
  const requestPublish = useMutation(api.sites.mutations.requestPublish);

  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const initialContent = useMemo<SiteContent | null>(() => {
    if (!siteDoc?.site.contentJson) return null;
    try {
      return siteContentSchema.parse(JSON.parse(siteDoc.site.contentJson));
    } catch {
      return null;
    }
  }, [siteDoc?.site.contentJson]);

  if (isLoading || siteDoc === undefined) {
    return <p className="text-sm text-muted-foreground">Ladataan…</p>;
  }

  if (!isAuthenticated) {
    return (
      <p className="text-sm text-muted-foreground">
        <Link href="/sites-dashboard/login" className="text-green">
          Kirjaudu
        </Link>{' '}
        muokataksesi sivustoja.
      </p>
    );
  }

  if (!siteDoc || !initialContent) {
    return (
      <p className="text-sm text-red-600">Sivustoa ei löytynyt tai sisältö on virheellinen.</p>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      {message ? (
        <p className="sr-only" aria-live="polite">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="border-b border-red-500/30 bg-red-500/10 px-3 py-2 text-center text-xs text-red-600">
          {error}
        </p>
      ) : null}
      <VisualSiteEditor
        initialContent={initialContent}
        planStatus={siteDoc.site.planStatus}
        onSave={async (content) => {
          setError(null);
          setMessage(null);
          try {
            const contentJson = JSON.stringify(siteContentSchema.parse(content));
            await saveContent({ siteId: siteId as Id<'sites'>, contentJson });
            setMessage('Tallennettu.');
          } catch {
            setError('Tallennus epäonnistui — tarkista kentät.');
          }
        }}
        onPreview={async () => {
          setError(null);
          setMessage('Rakennetaan esikatselua…');
          try {
            await requestPreview({ siteId: siteId as Id<'sites'> });
            setMessage('Esikatselu päivitetty. Avaa linkki yläreunasta.');
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Esikatselu epäonnistui');
          }
        }}
        onPublish={async () => {
          setError(null);
          setMessage('Julkaistaan…');
          try {
            const { version } = await requestPublish({ siteId: siteId as Id<'sites'> });
            setMessage(`Julkaistu (versio ${version}). Muutokset näkyvät sivustolla heti.`);
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Julkaisu epäonnistui');
          }
        }}
        onActivatePlan={async () => {
          setError(null);
          await activatePlan({ siteId: siteId as Id<'sites'> });
          setMessage('Paketti aktivoitu.');
        }}
        settingsHref={`/sites-dashboard/sites/${siteId}/settings`}
        siteOrigin={siteDoc.origin}
      />
    </div>
  );
}
