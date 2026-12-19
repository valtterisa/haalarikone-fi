'use client';

import { useConvexAuth, useMutation, useQuery } from 'convex/react';
import { useState } from 'react';
import { api } from '@/convex/_generated/api';
import type { Id } from '@/convex/_generated/dataModel';
import { Button } from '@/components/ui/button';

const fmt = (ts: number) =>
  new Date(ts).toLocaleString('fi-FI', { dateStyle: 'short', timeStyle: 'short' });

type Decision = 'verified' | 'rejected' | 'suspended' | 'unverified';

/**
 * Platform admin: verification queue, abuse reports, suspended sites.
 * Access: Convex user ids in SITES_ADMIN_USER_IDS.
 */
export function AdminPanel() {
  const { isAuthenticated } = useConvexAuth();
  const isAdmin = useQuery(api.sites.admin.amIAdmin, isAuthenticated ? {} : 'skip');
  const data = useQuery(api.sites.admin.overview, isAdmin ? {} : 'skip');
  const decide = useMutation(api.sites.admin.setVerification);
  const close = useMutation(api.sites.admin.closeReport);
  const [busy, setBusy] = useState<string | null>(null);

  if (isAdmin === false) {
    return <p className="text-sm text-muted-foreground">Ei käyttöoikeutta.</p>;
  }
  if (!data) return <p className="text-sm text-muted-foreground">Ladataan…</p>;

  const act = async (siteId: Id<'sites'>, decision: Decision, ask?: string) => {
    const message = ask ? window.prompt(ask) : undefined;
    if (ask && message === null) return;
    setBusy(siteId);
    try {
      await decide({ siteId, decision, message: message || undefined });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8" data-testid="admin-panel">
      <h1 className="font-display text-2xl font-bold">Ylläpito</h1>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold">Vahvistuspyynnöt ({data.pending.length})</h2>
        {data.pending.length === 0 ? (
          <p className="text-sm text-muted-foreground">Ei avoimia pyyntöjä.</p>
        ) : (
          data.pending.map((s) => (
            <article
              key={s.siteId}
              className="rounded-2xl border border-border bg-card p-5 text-sm"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-display text-base font-bold">
                  {s.subdomain}{' '}
                  <span className="font-sans text-xs font-normal text-muted-foreground">
                    ({s.orgSlug})
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">{fmt(s.requestedAt)}</p>
              </div>
              <p className="mt-1 text-muted-foreground">Tili: {s.ownerEmail}</p>
              <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-muted/50 p-3 font-sans text-[13px]">
                {s.note}
              </pre>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  className="bg-green hover:bg-green/90"
                  disabled={busy === s.siteId}
                  onClick={() => void act(s.siteId, 'verified')}
                >
                  Hyväksy
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy === s.siteId}
                  onClick={() =>
                    void act(s.siteId, 'rejected', 'Syy käyttäjälle (näkyy sähköpostissa):')
                  }
                >
                  Hylkää
                </Button>
              </div>
            </article>
          ))
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold">
          Väärinkäytösilmoitukset ({data.reports.length})
        </h2>
        {data.reports.length === 0 ? (
          <p className="text-sm text-muted-foreground">Ei avoimia ilmoituksia.</p>
        ) : (
          data.reports.map((r) => (
            <article key={r.id} className="rounded-2xl border border-border bg-card p-5 text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <a
                  href={`https://${r.host}/`}
                  target="_blank"
                  rel="noreferrer nofollow"
                  className="font-mono font-semibold underline"
                >
                  {r.host}
                </a>
                <span className="text-xs text-muted-foreground">
                  {r.reason} · {fmt(r.createdAt)}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-wrap">{r.details}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Ilmoittaja: {r.reporterEmail ?? 'nimetön'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {r.siteId ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-red-500/40 text-red-600"
                    onClick={() =>
                      void act(
                        r.siteId!,
                        'suspended',
                        'Syy omistajalle (näkyy sähköpostissa):',
                      ).then(() => close({ reportId: r.id }))
                    }
                  >
                    Poista sivusto käytöstä
                  </Button>
                ) : (
                  <span className="text-xs text-muted-foreground">Ei vastaa mitään sivustoa.</span>
                )}
                <Button size="sm" variant="ghost" onClick={() => void close({ reportId: r.id })}>
                  Sulje
                </Button>
              </div>
            </article>
          ))
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold">
          Käytöstä poistetut ({data.suspended.length})
        </h2>
        {data.suspended.map((s) => (
          <article
            key={s.siteId}
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card p-4 text-sm"
          >
            <span>
              <span className="font-semibold">{s.subdomain}</span> · {s.ownerEmail}
            </span>
            <Button
              size="sm"
              variant="outline"
              disabled={busy === s.siteId}
              onClick={() => void act(s.siteId, 'verified')}
            >
              Palauta
            </Button>
          </article>
        ))}
      </section>
    </div>
  );
}
