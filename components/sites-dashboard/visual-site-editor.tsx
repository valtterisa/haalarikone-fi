'use client';

import { Puck } from '@puckeditor/core';
import '@puckeditor/core/puck.css';
import '@haalarikone/sites-blocks/styles.css';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SiteContent, SiteLocale, SitePageKey } from '@haalarikone/sites-shared';
import { createSitesPuckConfig } from '@/lib/sites-visual/puck-config';
import { applyPuckData, pageToPuckData } from '@/lib/sites-visual/puck-adapters';
import { ContentMetadataPanel } from '@/components/sites-dashboard/content-metadata-panel';
import { Button } from '@/components/ui/button';

type VisualSiteEditorProps = {
  initialContent: SiteContent;
  planStatus: string;
  onSave: (content: SiteContent) => Promise<void>;
  onPreview: () => Promise<void>;
  onPublish: () => Promise<void>;
  onActivatePlan: () => Promise<void>;
};

const LOCALES: SiteLocale[] = ['fi', 'en', 'sv'];

export function VisualSiteEditor({
  initialContent,
  planStatus,
  onSave,
  onPreview,
  onPublish,
  onActivatePlan,
}: VisualSiteEditorProps) {
  const [content, setContent] = useState(() => structuredClone(initialContent));
  const [pageKey, setPageKey] = useState<SitePageKey>('home');
  const [locale, setLocale] = useState<SiteLocale>('fi');
  const [pending, setPending] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [mode, setMode] = useState<'visual' | 'data'>('visual');
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const puckData = useMemo(
    () => pageToPuckData(content, pageKey, locale),
    [content, pageKey, locale],
  );
  const contentRef = useRef(content);
  contentRef.current = content;
  const puckConfig = useMemo(
    () =>
      createSitesPuckConfig(
        () => contentRef.current,
        locale,
        `/sites-preview/${content.subdomain}/`,
      ),
    [locale, content.subdomain],
  );

  const queueSave = useCallback(
    (next: SiteContent) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      setSaveState('saving');
      saveTimer.current = setTimeout(async () => {
        try {
          await onSave(next);
          setSaveState('saved');
        } catch {
          setSaveState('error');
        }
      }, 1200);
    },
    [onSave],
  );

  useEffect(
    () => () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    },
    [],
  );

  async function run(action: () => Promise<void>) {
    setPending(true);
    try {
      await action();
    } finally {
      setPending(false);
    }
  }

  const pageItems = content.pages.filter((p) =>
    ['home', 'organization', 'events', 'news', 'membership', 'contact', 'board'].includes(p.key),
  );

  return (
    <div className="hk-editor-shell space-y-4" data-testid="visual-site-editor">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-gradient-to-r from-card via-card to-green/5 p-4 shadow-sm">
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-xl font-bold">
            {content.theme.orgName.fi || content.subdomain}
          </h1>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {saveState === 'saving'
              ? 'Tallennetaan…'
              : saveState === 'saved'
                ? 'Tallennettu'
                : saveState === 'error'
                  ? 'Tallennusvirhe'
                  : 'Valmis'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={mode === 'visual' ? 'default' : 'outline'}
            onClick={() => setMode('visual')}
          >
            Sivu
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === 'data' ? 'default' : 'outline'}
            onClick={() => setMode('data')}
          >
            Tapahtumat & hallitus
          </Button>
        </div>
        <select
          className="rounded-md border border-border bg-background px-2 py-1.5 text-sm"
          value={pageKey}
          onChange={(e) => setPageKey(e.target.value as SitePageKey)}
          data-testid="editor-page-select"
        >
          {content.pages.map((p) => (
            <option key={p.key} value={p.key}>
              {p.navLabel.fi || p.key}
            </option>
          ))}
        </select>
        <div className="flex rounded-md border border-border p-0.5 text-xs font-semibold">
          {LOCALES.map((loc) => (
            <button
              key={loc}
              type="button"
              className={`rounded px-2 py-1 ${locale === loc ? 'bg-green text-white' : 'text-muted-foreground'}`}
              onClick={() => setLocale(loc)}
            >
              {loc.toUpperCase()}
            </button>
          ))}
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={pending}
          onClick={() => run(onPreview)}
        >
          Päivitä esikatselu
        </Button>
        <Button type="button" size="sm" variant="outline" asChild>
          <a href={`/sites-preview/${content.subdomain}/`} target="_blank" rel="noreferrer">
            Julkinen esikatselu
          </a>
        </Button>
      </div>

      {planStatus !== 'active' ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display font-bold">Aktivoi paketti ennen verkkojulkaisua</p>
              <p className="text-sm text-muted-foreground">
                Voit muokata ja esikatsella sivustoa kokeilun aikana.
              </p>
            </div>
            <Button type="button" disabled={pending} onClick={() => run(onActivatePlan)}>
              Aktivoi paketti
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex justify-end">
          <Button type="button" disabled={pending} onClick={() => run(onPublish)}>
            Julkaise sivusto
          </Button>
        </div>
      )}

      {mode === 'data' ? (
        <ContentMetadataPanel
          content={content}
          onChange={(next) => {
            setContent(next);
            queueSave(next);
          }}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[14rem_1fr]">
          <aside className="hidden rounded-2xl border border-border bg-card p-3 lg:block">
            <p className="px-2 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Sivut
            </p>
            <ul className="mt-2 space-y-1">
              {pageItems.map((p) => (
                <li key={p.key}>
                  <button
                    type="button"
                    className={`w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition ${pageKey === p.key ? 'bg-green text-white' : 'hover:bg-muted'}`}
                    onClick={() => setPageKey(p.key)}
                  >
                    {p.navLabel.fi || p.key}
                  </button>
                </li>
              ))}
            </ul>
          </aside>
          <div className="overflow-hidden rounded-2xl border border-border shadow-sm [&_.Puck]:min-h-[72vh] [&_[class*='PuckCanvas']]:bg-[radial-gradient(circle_at_top,#f8fafc,#e2e8f0)] dark:[&_[class*='PuckCanvas']]:bg-[radial-gradient(circle_at_top,#0f172a,#020617)]">
            <Puck
              config={puckConfig}
              data={puckData}
              viewports={[
                { width: 1280, height: 'auto', label: 'Desktop', icon: 'Monitor' },
                { width: 390, height: 'auto', label: 'Mobile', icon: 'Smartphone' },
              ]}
              onChange={(data) => {
                const next = applyPuckData(content, pageKey, locale, data);
                setContent(next);
                queueSave(next);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
