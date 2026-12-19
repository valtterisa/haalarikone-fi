'use client';

import { ActionBar, Puck } from '@puckeditor/core';
import '@puckeditor/core/puck.css';
import '@haalarikone/sites-blocks/styles.css';
import './editor/puck-editor-theme.css';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  siteLocales,
  type SiteContent,
  type SiteLocale,
  type SitePageKey,
} from '@haalarikone/sites-shared';
import { createSitesPuckConfig } from '@/lib/sites-visual/puck-config';
import { applyPuckData, pageToPuckData } from '@/lib/sites-visual/puck-adapters';
import { catalogEntryFor } from '@/lib/sites-visual/block-catalog';
import { BlockThumb } from '@/components/sites-dashboard/editor/block-thumb';
import {
  SitesEditorLayout,
  type RailTab,
} from '@/components/sites-dashboard/editor/sites-editor-layout';
import {
  ImageUploadProvider,
  type ImageUploader,
} from '@/components/sites-dashboard/editor/image-upload-context';

type VisualSiteEditorProps = {
  initialContent: SiteContent;
  planStatus: string;
  onSave: (content: SiteContent) => Promise<void>;
  onPreview: () => Promise<void>;
  onPublish: () => Promise<void>;
  onActivatePlan: () => Promise<void>;
  settingsHref?: string;
  siteOrigin?: string;
  /** Upload an image and resolve to its public URL (enables upload buttons in fields). */
  uploadImage?: ImageUploader;
};

export function VisualSiteEditor({
  initialContent,
  planStatus,
  onSave,
  onPreview,
  onPublish,
  onActivatePlan,
  settingsHref,
  siteOrigin,
  uploadImage,
}: VisualSiteEditorProps) {
  const [content, setContent] = useState(() => structuredClone(initialContent));
  const [pageKey, setPageKey] = useState<SitePageKey>('home');
  const [locale, setLocale] = useState<SiteLocale>('fi');
  const [pending, setPending] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [rail, setRail] = useState<RailTab>('blocks');
  const [mode, setMode] = useState<'visual' | 'data'>('visual');
  const [toast, setToast] = useState<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fall back to Finnish if the language being edited gets switched off.
  useEffect(() => {
    if (!siteLocales(content).includes(locale)) setLocale('fi');
  }, [content, locale]);
  // …and to the home page if the open page gets deleted.
  useEffect(() => {
    if (!content.pages.some((p) => p.key === pageKey)) setPageKey('home');
  }, [content, pageKey]);

  const puckData = useMemo(
    () => pageToPuckData(content, pageKey, locale),
    [content, pageKey, locale],
  );
  const contentRef = useRef(content);
  contentRef.current = content;
  const pagePath = content.pages.find((p) => p.key === pageKey)?.path ?? '/';
  const puckConfig = useMemo(
    () =>
      createSitesPuckConfig(
        () => contentRef.current,
        locale,
        `/sites-preview/${content.subdomain}/`,
        pagePath,
      ),
    [locale, content.subdomain, pagePath],
  );

  // Broken image URLs in the canvas show the brand backdrop instead of a browser icon
  // (same behaviour as the published site's inline script).
  useEffect(() => {
    const onError = (event: Event) => {
      const el = event.target;
      if (el instanceof HTMLImageElement && el.closest('.hk-sites-brand-vars')) {
        el.classList.add('hk-img-failed');
      }
    };
    const onLoad = (event: Event) => {
      const el = event.target;
      if (el instanceof HTMLImageElement) el.classList.remove('hk-img-failed');
    };
    document.addEventListener('error', onError, true);
    document.addEventListener('load', onLoad, true);
    return () => {
      document.removeEventListener('error', onError, true);
      document.removeEventListener('load', onLoad, true);
    };
  }, []);

  // Saves run one at a time (each carries the revision the previous one returned).
  const saveChain = useRef<Promise<void>>(Promise.resolve());
  const queueSave = useCallback(
    (next: SiteContent) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      setSaveState('saving');
      saveTimer.current = setTimeout(() => {
        saveChain.current = saveChain.current.then(async () => {
          try {
            await onSave(next);
            setSaveState('saved');
            setToast('Muutokset tallennettu');
          } catch {
            setSaveState('error');
            setToast('Tallennus epäonnistui');
          }
        });
      }, 900);
    },
    [onSave],
  );

  useEffect(
    () => () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  async function run(action: () => Promise<void>) {
    setPending(true);
    try {
      await action();
    } finally {
      setPending(false);
    }
  }

  const previewHref = `/sites-preview/${content.subdomain}/`;

  return (
    <ImageUploadProvider value={uploadImage ?? null}>
      <div className="hk-puck-host flex min-h-0 flex-1 flex-col">
        {toast ? <EditorToast message={toast} onClose={() => setToast(null)} /> : null}
        <Puck
          key={`${pageKey}-${locale}`}
          config={puckConfig}
          data={puckData}
          height="100%"
          iframe={{ enabled: false }}
          viewports={[
            { width: 1280, height: 'auto', label: 'Desktop', icon: 'Monitor' },
            { width: 390, height: 'auto', label: 'Mobile', icon: 'Smartphone' },
          ]}
          ui={{
            leftSideBarVisible: false,
            rightSideBarVisible: false,
          }}
          overrides={{
            header: () => <></>,
            headerActions: () => <></>,
            drawerItem: ({ name, children }) => {
              const meta = catalogEntryFor(name);
              return (
                <div className="hk-editor-drawer-item group" title={meta?.description}>
                  {meta ? (
                    <div className="flex items-center gap-3 p-2">
                      <BlockThumb
                        type={meta.type}
                        className="transition group-hover:border-green/50"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-foreground">
                          {meta.label}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {meta.description}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="p-2 text-sm font-semibold">{name}</p>
                  )}
                  <div className="hk-editor-drawer-hit">{children}</div>
                </div>
              );
            },
            fieldLabel: ({ label, children }) => (
              <div className="mb-3 space-y-1.5">
                <p className="text-xs font-semibold text-foreground">{label}</p>
                {children}
              </div>
            ),
            actionBar: ({ children, label, parentAction, dragHandle }) => (
              <div className="hk-puck-action-bar notranslate">
                <ActionBar>
                  <ActionBar.Group>
                    {parentAction}
                    {label ? <ActionBar.Label label={label} /> : null}
                  </ActionBar.Group>
                  <ActionBar.Group>{children}</ActionBar.Group>
                  {dragHandle ? <ActionBar.Group>{dragHandle}</ActionBar.Group> : null}
                </ActionBar>
              </div>
            ),
          }}
          onChange={(data) => {
            const next = applyPuckData(content, pageKey, locale, data);
            setContent(next);
            queueSave(next);
          }}
        >
          <SitesEditorLayout
            content={content}
            pageKey={pageKey}
            onPageKeyChange={setPageKey}
            locale={locale}
            onLocaleChange={setLocale}
            planStatus={planStatus}
            saveState={saveState}
            pending={pending}
            mode={mode}
            onModeChange={setMode}
            onPreview={() => run(onPreview)}
            onPublish={() =>
              run(async () => {
                await onPublish();
                setToast('Julkaistu');
              })
            }
            onActivatePlan={() =>
              run(async () => {
                await onActivatePlan();
                setToast('Paketti aktivoitu');
              })
            }
            onContentChange={(next) => {
              setContent(next);
              queueSave(next);
            }}
            previewHref={previewHref}
            settingsHref={settingsHref}
            siteOrigin={siteOrigin}
            rail={rail}
            onRailChange={setRail}
          />
        </Puck>
      </div>
    </ImageUploadProvider>
  );
}

function EditorToast({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div
      role="status"
      className="pointer-events-auto fixed bottom-6 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-3 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium shadow-lg"
    >
      {message}
      <button
        type="button"
        className="text-xs text-muted-foreground hover:text-foreground"
        onClick={onClose}
      >
        Sulje
      </button>
    </div>
  );
}
