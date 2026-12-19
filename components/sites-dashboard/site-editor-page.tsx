'use client';

import { useConvexAuth } from 'convex/react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import type { Id } from '@/convex/_generated/dataModel';
import Link from 'next/link';
import { VisualSiteEditor } from '@/components/sites-dashboard/visual-site-editor';
import { siteContentSchema, type SiteContent } from '@haalarikone/sites-shared';
import { useMemo, useRef, useState } from 'react';

/** Finnish text for the error codes our mutations throw. */
export function siteErrorText(e: unknown, fallback: string): string {
  const raw = e instanceof Error ? e.message : String(e);
  const known: Array<[string, string]> = [
    [
      'NOT_VERIFIED',
      'Sivusto pitää vahvistaa ennen ensimmäistä julkaisua. Lähetä vahvistuspyyntö asetuksista.',
    ],
    ['PLAN_INACTIVE', 'Aktivoi paketti ennen julkaisua.'],
    ['SUSPENDED', 'Sivusto on poistettu käytöstä. Ota yhteyttä ylläpitoon.'],
    [
      'INVALID_PAGES',
      'Joidenkin sivujen osoitteet ovat päällekkäin tai virheellisiä. Tarkista Sivut-paneeli.',
    ],
    ['IMAGE_INVALID', 'Kuva on liian suuri tai väärää tiedostotyyppiä.'],
    ['CONFLICT', 'Joku muu tallensi sivustoon muutoksia samaan aikaan.'],
  ];
  return known.find(([code]) => raw.includes(code))?.[1] ?? fallback;
}

export function SiteEditorPage({ siteId }: { siteId: string }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const siteDoc = useQuery(
    api.sites.queries.getSite,
    isAuthenticated ? { siteId: siteId as Id<'sites'> } : 'skip',
  );

  const saveContent = useMutation(api.sites.mutations.saveSiteContent);
  const activatePlan = useMutation(api.sites.mutations.activatePlan);
  const createPreviewLink = useMutation(api.sites.mutations.createPreviewLink);
  const generateUploadUrl = useMutation(api.sites.mutations.generateImageUploadUrl);
  const registerImage = useMutation(api.sites.mutations.registerImage);
  /** Draft revision this tab last saw; sent with every save (see saveSiteContent). */
  const revision = useRef<number | undefined>(undefined);
  const [conflict, setConflict] = useState(false);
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

  if (siteDoc && revision.current === undefined) revision.current = siteDoc.site.draftRevision ?? 0;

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
      {conflict ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-center gap-3 border-b border-amber-500/40 bg-amber-500/15 px-3 py-2 text-center text-xs font-medium text-amber-900 dark:text-amber-100"
        >
          Toinen hallituksen jäsen tallensi sivustoon muutoksia. Tallennus on keskeytetty, jotta
          kenenkään muutokset eivät katoa.
          <button
            type="button"
            className="rounded-full bg-amber-900 px-3 py-1 text-[11px] font-bold text-amber-50"
            onClick={() => window.location.reload()}
          >
            Lataa uusin versio
          </button>
        </div>
      ) : error ? (
        <p className="border-b border-red-500/30 bg-red-500/10 px-3 py-2 text-center text-xs text-red-600">
          {error}
        </p>
      ) : null}
      <VisualSiteEditor
        initialContent={initialContent}
        planStatus={siteDoc.site.planStatus}
        onSave={async (content) => {
          if (conflict) throw new Error('CONFLICT');
          setError(null);
          setMessage(null);
          try {
            const contentJson = JSON.stringify(siteContentSchema.parse(content));
            const res = await saveContent({
              siteId: siteId as Id<'sites'>,
              contentJson,
              baseRevision: revision.current,
            });
            revision.current = res.revision;
            setMessage('Tallennettu.');
          } catch (e) {
            if (String(e).includes('CONFLICT')) setConflict(true);
            else setError(siteErrorText(e, 'Tallennus epäonnistui — tarkista kentät.'));
            throw e;
          }
        }}
        uploadImage={async (file) => {
          const uploadUrl = await generateUploadUrl({ siteId: siteId as Id<'sites'> });
          const res = await fetch(uploadUrl, {
            method: 'POST',
            headers: { 'Content-Type': file.type },
            body: file,
          });
          if (!res.ok) throw new Error('Lataus epäonnistui.');
          const { storageId } = (await res.json()) as { storageId: Id<'_storage'> };
          try {
            const { url } = await registerImage({ siteId: siteId as Id<'sites'>, storageId });
            return url;
          } catch (e) {
            throw new Error(siteErrorText(e, 'Kuvaa ei voitu tallentaa.'));
          }
        }}
        onPreview={async () => {
          setError(null);
          // Open the tab synchronously (popup blockers), then point it at the link.
          const tab = window.open('about:blank', '_blank');
          try {
            const { url } = await createPreviewLink({ siteId: siteId as Id<'sites'> });
            if (tab) tab.location.href = url;
            else window.location.href = url;
            setMessage(
              'Esikatselulinkki avattu. Voit jakaa sen hallitukselle (voimassa 14 päivää).',
            );
          } catch (e) {
            tab?.close();
            setError(siteErrorText(e, 'Esikatselu epäonnistui'));
          }
        }}
        onPublish={async () => {
          setError(null);
          setMessage('Julkaistaan…');
          try {
            const { version } = await requestPublish({ siteId: siteId as Id<'sites'> });
            setMessage(`Julkaistu (versio ${version}). Muutokset näkyvät sivustolla heti.`);
          } catch (e) {
            setError(siteErrorText(e, 'Julkaisu epäonnistui'));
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
