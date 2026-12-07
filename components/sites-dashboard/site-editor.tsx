'use client';

import { useMemo, useState } from 'react';
import type { SiteContent, SitePageKey } from '@haalarikone/sites-shared';

type SiteEditorProps = {
  projectId: string;
  initialContent: SiteContent;
  planStatus: string;
  onSave: (contentJson: string) => Promise<void>;
  onPreview: () => Promise<void>;
  onPublish: () => Promise<void>;
  onActivatePlan: () => Promise<void>;
};

export function SiteEditor({
  projectId,
  initialContent,
  planStatus,
  onSave,
  onPreview,
  onPublish,
  onActivatePlan,
}: SiteEditorProps) {
  const [content, setContent] = useState(() => JSON.stringify(initialContent, null, 2));
  const [selectedPage, setSelectedPage] = useState<SitePageKey>('home');
  const [pending, setPending] = useState(false);

  const parsed = useMemo(() => {
    try {
      return JSON.parse(content) as SiteContent;
    } catch {
      return null;
    }
  }, [content]);

  const page = parsed?.pages.find((p) => p.key === selectedPage);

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
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-2xl font-bold">{initialContent.subdomain}</h1>
          <span className="rounded-full border border-border px-2 py-0.5 text-xs font-semibold uppercase">
            {planStatus}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Org: {initialContent.orgSlug} · Convex stores normalized pages/blocks + JSON snapshot.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => run(onPreview)}
          className="rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:border-green/40 disabled:opacity-60"
        >
          Build preview (Convex action)
        </button>
        {planStatus !== 'active' ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(onActivatePlan)}
            className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            Activate plan (stub)
          </button>
        ) : (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(onPublish)}
            className="rounded-xl bg-green px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            Publish (Astro + Pages)
          </button>
        )}
        <a
          href={`/sites-preview/${initialContent.subdomain}/`}
          className="rounded-xl border border-green/40 px-4 py-2 text-sm font-semibold text-green"
          target="_blank"
          rel="noreferrer"
        >
          Open preview
        </a>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4">
        <p className="text-sm font-semibold">Pages (Serveri-style IA)</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {initialContent.pages.map((entry) => (
            <button
              key={entry.key}
              type="button"
              onClick={() => setSelectedPage(entry.key)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                selectedPage === entry.key ? 'bg-green/15 text-green' : 'bg-muted text-foreground'
              }`}
            >
              {entry.key}
            </button>
          ))}
        </div>
        {page ? (
          <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
            {page.blocks.map((block) => (
              <li key={block.id}>
                {block.type} · {block.id}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="space-y-3">
        <input type="hidden" name="projectId" value={projectId} readOnly />
        <label className="block text-sm font-semibold">
          Site content JSON
          <textarea
            name="contentJson"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={24}
            className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2 font-mono text-xs"
            spellCheck={false}
          />
        </label>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => onSave(content))}
          className="rounded-xl bg-green px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          Save to Convex
        </button>
      </div>
    </div>
  );
}
