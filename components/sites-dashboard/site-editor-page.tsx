'use client';

import { useConvexAuth } from 'convex/react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import type { Id } from '@/convex/_generated/dataModel';
import Link from 'next/link';
import { SiteEditor } from '@/components/sites-dashboard/site-editor';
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
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (!isAuthenticated) {
    return (
      <p className="text-sm text-muted-foreground">
        <Link href="/sites-dashboard/login" className="text-green">
          Log in
        </Link>{' '}
        to edit sites.
      </p>
    );
  }

  if (!siteDoc || !initialContent) {
    return <p className="text-sm text-red-600">Site not found or invalid content.</p>;
  }

  return (
    <div className="space-y-4">
      {message ? <p className="text-sm text-green">{message}</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <SiteEditor
        projectId={siteId}
        initialContent={initialContent}
        planStatus={siteDoc.site.planStatus}
        onSave={async (contentJson) => {
          setError(null);
          setMessage(null);
          try {
            siteContentSchema.parse(JSON.parse(contentJson));
            await saveContent({ siteId: siteId as Id<'sites'>, contentJson });
            setMessage('Saved to Convex (pages + blocks synced).');
          } catch {
            setError('Invalid site content JSON.');
          }
        }}
        onPreview={async () => {
          setError(null);
          setMessage('Building preview via Convex action…');
          try {
            await requestPreview({ siteId: siteId as Id<'sites'> });
            setMessage('Preview build scheduled. Open /sites-preview/ when ready.');
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Preview failed');
          }
        }}
        onPublish={async () => {
          setError(null);
          try {
            await requestPublish({ siteId: siteId as Id<'sites'> });
            setMessage('Publish scheduled (Astro build + optional Cloudflare deploy).');
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Publish failed');
          }
        }}
        onActivatePlan={async () => {
          setError(null);
          await activatePlan({ siteId: siteId as Id<'sites'> });
          setMessage('Plan activated (stub — no real charge).');
        }}
      />
    </div>
  );
}
