'use client';

import { Puck, usePuck } from '@puckeditor/core';
import {
  DeviceMobile,
  DeviceMobileSpeaker,
  Desktop,
  ArrowCounterClockwise,
  ArrowClockwise,
  Eye,
  SquaresFour,
  ListBullets,
  Database,
} from '@phosphor-icons/react';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import type { SiteContent, SiteLocale, SitePageKey } from '@haalarikone/sites-shared';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ContentMetadataPanel } from '@/components/sites-dashboard/content-metadata-panel';
import { EditorPreviewAutoHeight } from '@/components/sites-dashboard/editor/editor-preview-auto-height';
import { EditorPreviewZoomSync } from '@/components/sites-dashboard/editor/editor-preview-zoom-sync';
import { useEditorPreviewScale } from '@/components/sites-dashboard/editor/use-editor-preview-scale';

const LOCALES: SiteLocale[] = ['fi', 'en', 'sv'];

type RailTab = 'pages' | 'blocks' | 'layers';

export type SitesEditorLayoutProps = {
  content: SiteContent;
  pageKey: SitePageKey;
  onPageKeyChange: (key: SitePageKey) => void;
  locale: SiteLocale;
  onLocaleChange: (loc: SiteLocale) => void;
  planStatus: string;
  saveState: 'idle' | 'saving' | 'saved' | 'error';
  pending: boolean;
  mode: 'visual' | 'data';
  onModeChange: (mode: 'visual' | 'data') => void;
  onPreview: () => void;
  onPublish: () => void;
  onActivatePlan: () => void;
  onContentChange: (next: SiteContent) => void;
  previewHref: string;
  settingsHref?: string;
};

export function SitesEditorLayout(props: SitesEditorLayoutProps) {
  const {
    content,
    pageKey,
    onPageKeyChange,
    locale,
    onLocaleChange,
    planStatus,
    saveState,
    pending,
    mode,
    onModeChange,
    onPreview,
    onPublish,
    onActivatePlan,
    onContentChange,
    previewHref,
    settingsHref,
  } = props;

  const { dispatch, history, appState } = usePuck();
  const viewports = appState.ui.viewports;
  const viewportWidth = viewports.current.width;
  const [rail, setRail] = useState<RailTab>('blocks');

  const pageItems = content.pages.filter((p) =>
    ['home', 'organization', 'events', 'news', 'membership', 'contact', 'board'].includes(p.key),
  );

  const isMobileViewport = viewportWidth === 390;

  const viewportPresets = [
    { width: 1280, height: 'auto' as const },
    { width: 390, height: 'auto' as const },
  ];

  function setViewport(width: number) {
    const options =
      viewports.options && viewports.options.length > 0 ? viewports.options : viewportPresets;
    const match =
      options.find((v) => v.width === width) ?? options.find((v) => v.width === 1280) ?? options[0];
    dispatch({
      type: 'setUi',
      ui: {
        viewports: {
          ...viewports,
          options,
          current: {
            ...viewports.current,
            width: typeof match.width === 'number' ? match.width : 1280,
            height: match.height ?? 'auto',
          },
        },
      },
      recordHistory: false,
    });
  }

  useLayoutEffect(() => {
    setViewport(1280);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- default to desktop on mount
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) history.forward();
        else history.back();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [history]);

  const saveLabel =
    saveState === 'saving'
      ? 'Tallennetaan…'
      : saveState === 'saved'
        ? 'Tallennettu'
        : saveState === 'error'
          ? 'Virhe'
          : 'Valmis';

  return (
    <div className="flex min-h-0 flex-1 flex-col" data-testid="visual-site-editor">
      <EditorPreviewAutoHeight />
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border bg-background/95 px-3 backdrop-blur-md">
        <SaveStatusDot status={saveState} />
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-bold leading-tight">
            {content.theme.orgName.fi || content.subdomain}
          </p>
          <p className="text-[10px] text-muted-foreground" aria-live="polite">
            {saveLabel}
          </p>
        </div>

        <select
          className="ml-2 hidden h-8 max-w-[9rem] rounded-lg border border-border bg-muted/40 px-2 text-xs font-medium sm:block"
          value={pageKey}
          onChange={(e) => onPageKeyChange(e.target.value as SitePageKey)}
          data-testid="editor-page-select"
        >
          {content.pages.map((p) => (
            <option key={p.key} value={p.key}>
              {p.navLabel.fi || p.key}
            </option>
          ))}
        </select>

        <div className="ml-auto flex items-center gap-1">
          <div className="flex rounded-lg border border-border p-0.5">
            <ViewportButton
              active={!isMobileViewport}
              title="Desktop"
              testId="editor-viewport-desktop"
              onClick={() => setViewport(1280)}
            >
              <Desktop className="h-4 w-4" weight="bold" />
            </ViewportButton>
            <ViewportButton
              active={isMobileViewport}
              title="Mobile"
              testId="editor-viewport-mobile"
              onClick={() => setViewport(390)}
            >
              <DeviceMobile className="h-4 w-4" weight="bold" />
            </ViewportButton>
          </div>

          <div className="hidden items-center rounded-lg border border-border p-0.5 sm:flex">
            {LOCALES.map((loc) => (
              <button
                key={loc}
                type="button"
                title={loc}
                className={cn(
                  'rounded-md px-2 py-1 text-[10px] font-bold',
                  locale === loc
                    ? 'bg-green text-white'
                    : 'text-muted-foreground hover:text-foreground',
                )}
                onClick={() => onLocaleChange(loc)}
              >
                {loc.toUpperCase()}
              </button>
            ))}
          </div>

          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0"
            disabled={!history.hasPast}
            title="Kumoa"
            onClick={() => history.back()}
          >
            <ArrowCounterClockwise className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0"
            disabled={!history.hasFuture}
            title="Tee uudelleen"
            onClick={() => history.forward()}
          >
            <ArrowClockwise className="h-4 w-4" />
          </Button>

          {settingsHref ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="hidden h-8 px-2 text-xs sm:inline-flex"
              asChild
            >
              <Link href={settingsHref}>Asetukset</Link>
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="hidden h-8 gap-1.5 px-2 text-xs sm:inline-flex"
            disabled={pending}
            onClick={onPreview}
          >
            <Eye className="h-3.5 w-3.5" />
            Esikatselu
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-8 px-2 text-xs sm:hidden"
            asChild
          >
            <a href={previewHref} target="_blank" rel="noreferrer">
              <Eye className="h-4 w-4" />
            </a>
          </Button>

          {planStatus !== 'active' ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 border-amber-500/40 bg-amber-500/10 px-2 text-xs text-amber-800 dark:text-amber-200"
              disabled={pending}
              onClick={onActivatePlan}
            >
              Aktivoi paketti
            </Button>
          ) : null}

          <Button
            type="button"
            size="sm"
            className="h-8 bg-green px-3 text-xs font-bold hover:bg-green/90"
            disabled={pending}
            onClick={onPublish}
          >
            Julkaise
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="flex w-14 shrink-0 flex-col items-center gap-1 border-r border-border bg-muted/30 py-2">
          <RailIcon
            active={mode === 'visual' && rail === 'pages'}
            label="Sivut"
            testId="editor-rail-pages"
            onClick={() => {
              onModeChange('visual');
              setRail('pages');
            }}
          >
            <Database className="h-4 w-4" />
          </RailIcon>
          <RailIcon
            active={mode === 'visual' && rail === 'blocks'}
            label="Lohkot"
            testId="editor-rail-blocks"
            onClick={() => {
              onModeChange('visual');
              setRail('blocks');
            }}
          >
            <SquaresFour className="h-4 w-4" />
          </RailIcon>
          <RailIcon
            active={mode === 'visual' && rail === 'layers'}
            label="Rakenne"
            testId="editor-rail-layers"
            onClick={() => {
              onModeChange('visual');
              setRail('layers');
            }}
          >
            <ListBullets className="h-4 w-4" />
          </RailIcon>
          <RailIcon active={mode === 'data'} label="Data" onClick={() => onModeChange('data')}>
            <DeviceMobileSpeaker className="h-4 w-4" />
          </RailIcon>
        </aside>

        {mode === 'data' ? (
          <EditorDataPane content={content} onContentChange={onContentChange} />
        ) : (
          <>
            <div className="hidden w-56 shrink-0 flex-col border-r border-border bg-card/80 md:flex">
              <div className="border-b border-border px-3 py-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  {rail === 'pages' ? 'Sivut' : rail === 'blocks' ? 'Lisää lohko' : 'Rakenne'}
                </p>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto p-2">
                {rail === 'pages' ? (
                  <ul className="space-y-1">
                    {pageItems.map((p) => (
                      <li key={p.key}>
                        <button
                          type="button"
                          className={cn(
                            'w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition',
                            pageKey === p.key ? 'bg-green text-white' : 'hover:bg-muted',
                          )}
                          onClick={() => onPageKeyChange(p.key)}
                        >
                          {p.navLabel.fi || p.key}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {rail === 'blocks' ? (
                  <div className="hk-editor-blocks space-y-2 [&_[class*='Drawer']]:!block [&_[class*='Drawer']_[class*='Item']]:!m-0">
                    <Puck.Components />
                  </div>
                ) : null}
                {rail === 'layers' ? <EditorLayersOutline /> : null}
              </div>
            </div>

            <div className="relative min-w-0 flex-1 bg-[#e8ecf1] dark:bg-[#0c1018]">
              <EditorCanvas isMobileViewport={isMobileViewport} viewportWidth={viewportWidth} />
            </div>

            <aside className="hidden w-72 shrink-0 flex-col border-l border-border bg-card md:flex">
              <div className="border-b border-border px-3 py-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Ominaisuudet
                </p>
              </div>
              <div className="hk-editor-inspector min-h-0 flex-1 overflow-y-auto p-3 [&_input]:text-sm [&_label]:text-xs [&_textarea]:text-sm">
                <Puck.Fields wrapFields />
              </div>
            </aside>
          </>
        )}
      </div>
    </div>
  );
}

function SaveStatusDot({ status }: { status: SitesEditorLayoutProps['saveState'] }) {
  const color =
    status === 'error'
      ? 'bg-red-500'
      : status === 'saving'
        ? 'bg-amber-400 animate-pulse'
        : status === 'saved'
          ? 'bg-green'
          : 'bg-muted-foreground/40';
  return <span className={cn('h-2 w-2 shrink-0 rounded-full', color)} aria-hidden />;
}

function ViewportButton({
  active,
  children,
  title,
  testId,
  onClick,
}: {
  active: boolean;
  children: ReactNode;
  title: string;
  testId?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={title}
      data-testid={testId}
      className={cn(
        'rounded-md p-1.5 transition',
        active
          ? 'bg-background text-foreground shadow-sm'
          : 'text-muted-foreground hover:text-foreground',
      )}
      aria-pressed={active}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function RailIcon({
  active,
  children,
  label,
  testId,
  onClick,
}: {
  active: boolean;
  children: ReactNode;
  label: string;
  testId?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      data-testid={testId}
      className={cn(
        'flex h-10 w-10 items-center justify-center rounded-lg transition',
        active
          ? 'bg-green text-white'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
      )}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function EditorCanvas({
  isMobileViewport,
  viewportWidth,
}: {
  isMobileViewport: boolean;
  viewportWidth: number | string;
}) {
  const designWidth = isMobileViewport
    ? 390
    : typeof viewportWidth === 'number' && viewportWidth >= 768
      ? viewportWidth
      : 1280;
  const { shellRef, shellEl, scale } = useEditorPreviewScale(designWidth);
  const scaledWidth = designWidth * scale;

  useEffect(() => {
    if (!shellEl) return;
    const scrollRoot = shellEl.closest('[data-testid="editor-canvas-scroll"]');
    if (!(scrollRoot instanceof HTMLElement)) return;
    const bump = () => window.dispatchEvent(new Event('resize'));
    scrollRoot.addEventListener('scroll', bump, { passive: true });
    return () => scrollRoot.removeEventListener('scroll', bump);
  }, [shellEl]);

  return (
    <div
      className="hk-editor-canvas-scroll flex h-full min-h-0 justify-center overflow-y-auto overflow-x-hidden p-4 md:p-6"
      data-testid="editor-canvas-scroll"
    >
      <div ref={shellRef} className="w-full max-w-full">
        <div
          className="hk-puck-canvas-frame mx-auto"
          style={{ width: scaledWidth }}
          data-testid="editor-preview-scaler"
          data-design-width={designWidth}
          data-scale={scale.toFixed(3)}
        >
          <div
            className="rounded-xl bg-white shadow-2xl ring-1 ring-black/10 dark:bg-slate-950"
            style={{
              width: designWidth,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            <EditorPreviewZoomSync scale={scale} />
            <Puck.Preview />
          </div>
        </div>
      </div>
    </div>
  );
}

function EditorLayersOutline() {
  return (
    <div className="hk-editor-outline [&_button]:text-xs [&_li]:rounded-md">
      <Puck.Outline />
    </div>
  );
}

function EditorDataPane({
  content,
  onContentChange,
}: {
  content: SiteContent;
  onContentChange: (next: SiteContent) => void;
}) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      <ContentMetadataPanel content={content} onChange={onContentChange} />
    </div>
  );
}
