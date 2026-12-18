'use client';

import { useState } from 'react';
import type { SiteContent, SitePageKey } from '@haalarikone/sites-shared';
import { BlockEditorPanel } from '@/components/sites-dashboard/block-editor-panel';
import { ContentMetadataPanel } from '@/components/sites-dashboard/content-metadata-panel';
import { Button } from '@/components/ui/button';

type SiteEditorProps = {
  projectId: string;
  initialContent: SiteContent;
  planStatus: string;
  onSave: (content: SiteContent) => Promise<void>;
  onPreview: () => Promise<void>;
  onPublish: () => Promise<void>;
  onActivatePlan: () => Promise<void>;
};

type EditorTab = 'pages' | 'content' | 'advanced';

export function SiteEditor({
  initialContent,
  planStatus,
  onSave,
  onPreview,
  onPublish,
  onActivatePlan,
}: SiteEditorProps) {
  const [content, setContent] = useState<SiteContent>(() => structuredClone(initialContent));
  const [selectedPage, setSelectedPage] = useState<SitePageKey>('home');
  const [tab, setTab] = useState<EditorTab>('pages');
  const [pending, setPending] = useState(false);
  const [advancedJson, setAdvancedJson] = useState('');

  async function run(action: () => Promise<void>) {
    setPending(true);
    try {
      await action();
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6" data-testid="site-editor">
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">
              {content.theme.orgName.fi || content.subdomain}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {content.subdomain}.haalarikone.sites · {content.orgSlug}
            </p>
          </div>
          <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold uppercase tracking-wide">
            {planStatus === 'active'
              ? 'Aktiivinen'
              : planStatus === 'trial'
                ? 'Kokeilu'
                : planStatus}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={pending} onClick={() => run(onPreview)}>
            Päivitä esikatselu
          </Button>
          <Button type="button" disabled={pending} onClick={() => run(() => onSave(content))}>
            Tallenna
          </Button>
          <Button type="button" variant="outline" asChild>
            <a href={`/sites-preview/${content.subdomain}/`} target="_blank" rel="noreferrer">
              Avaa esikatselu
            </a>
          </Button>
        </div>
      </div>

      {planStatus !== 'active' ? (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
          <h2 className="font-display text-lg font-bold">Aktivoi paketti</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Julkaise sivusto verkossa aktivoimalla Haalarikone Sites -paketti. Maksu käsitellään
            myöhemmin laskutuksella — tässä vaiheessa voit testata julkaisua.
          </p>
          <Button
            type="button"
            className="mt-4"
            disabled={pending}
            onClick={() => run(onActivatePlan)}
          >
            Aktivoi paketti
          </Button>
        </div>
      ) : (
        <div className="rounded-2xl border border-green/30 bg-green/5 p-5">
          <h2 className="font-display text-lg font-bold">Julkaisu</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Luo tuotantoversion staattisesta sivustosta ja julkaise Cloudflare Pagesiin.
          </p>
          <Button type="button" className="mt-4" disabled={pending} onClick={() => run(onPublish)}>
            Julkaise sivusto
          </Button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['pages', 'Sivut ja lohkot'],
            ['content', 'Tapahtumat ja hallitus'],
            ['advanced', 'Lisäasetukset'],
          ] as const
        ).map(([key, label]) => (
          <Button
            key={key}
            type="button"
            size="sm"
            variant={tab === key ? 'default' : 'outline'}
            onClick={() => setTab(key)}
          >
            {label}
          </Button>
        ))}
      </div>

      {tab === 'pages' ? (
        <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
          <div className="rounded-xl border border-border bg-card p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Sivut
            </p>
            <ul className="mt-2 space-y-1">
              {content.pages.map((entry) => (
                <li key={entry.key}>
                  <button
                    type="button"
                    onClick={() => setSelectedPage(entry.key)}
                    className={`w-full rounded-lg px-2 py-1.5 text-left text-sm font-medium ${
                      selectedPage === entry.key ? 'bg-green/15 text-green' : 'hover:bg-muted'
                    }`}
                  >
                    {entry.navLabel.fi || entry.key}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <BlockEditorPanel content={content} pageKey={selectedPage} onChange={setContent} />
        </div>
      ) : null}

      {tab === 'content' ? <ContentMetadataPanel content={content} onChange={setContent} /> : null}

      {tab === 'advanced' ? (
        <details className="rounded-xl border border-border p-4">
          <summary className="cursor-pointer text-sm font-semibold">JSON (edistynyt)</summary>
          <textarea
            className="mt-3 min-h-[240px] w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-xs"
            value={advancedJson || JSON.stringify(content, null, 2)}
            onFocus={() => {
              if (!advancedJson) setAdvancedJson(JSON.stringify(content, null, 2));
            }}
            onChange={(e) => setAdvancedJson(e.target.value)}
            onBlur={() => {
              try {
                const parsed = JSON.parse(advancedJson || JSON.stringify(content)) as SiteContent;
                setContent(parsed);
              } catch {
                // keep structured editor state
              }
            }}
          />
        </details>
      ) : null}
    </div>
  );
}
