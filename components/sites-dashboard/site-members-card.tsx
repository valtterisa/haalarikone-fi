'use client';

import { useMutation, useQuery } from 'convex/react';
import { Crown, PaperPlaneTilt, UsersThree, X } from '@phosphor-icons/react';
import { useState } from 'react';
import { api } from '@/convex/_generated/api';
import type { Id } from '@/convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const ERRORS: Record<string, string> = {
  EMAIL_INVALID: 'Tarkista sähköpostiosoite.',
  TOO_MANY_MEMBERS: 'Sivustolla voi olla enintään 30 jäsentä.',
  NOT_A_MEMBER: 'Omistajuuden voi siirtää vain sivuston jäsenelle.',
};
const errorText = (e: unknown) => {
  const raw = String(e instanceof Error ? e.message : e);
  return Object.entries(ERRORS).find(([k]) => raw.includes(k))?.[1] ?? 'Toiminto epäonnistui.';
};

/**
 * Board members: invite by email, remove, leave, and hand the site over to the next
 * board (ownership transfer). Every board change is a few clicks, no support ticket.
 */
export function SiteMembersCard({ siteId }: { siteId: string }) {
  const id = siteId as Id<'sites'>;
  const data = useQuery(api.sites.members.listMembers, { siteId: id });
  const invite = useMutation(api.sites.members.inviteMember);
  const revoke = useMutation(api.sites.members.revokeInvite);
  const remove = useMutation(api.sites.members.removeMember);
  const transfer = useMutation(api.sites.members.transferOwnership);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const run = async (fn: () => Promise<unknown>, ok?: string) => {
    setBusy(true);
    setNote(null);
    try {
      await fn();
      if (ok) setNote({ ok: true, text: ok });
    } catch (e) {
      setNote({ ok: false, text: errorText(e) });
    } finally {
      setBusy(false);
    }
  };

  const isOwner = data?.yourRole === 'owner';

  return (
    <section className="rounded-2xl border border-border bg-card p-6" data-testid="site-members">
      <div className="flex items-center gap-2 text-green">
        <UsersThree className="h-5 w-5" weight="bold" />
        <h2 className="font-display text-lg font-bold text-foreground">Hallitus & muokkaajat</h2>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Kutsu hallituksen jäsenet muokkaamaan sivustoa. Kun hallitus vaihtuu, siirrä omistajuus
        uudelle puheenjohtajalle – sivusto ja sen historia säilyvät.
      </p>

      {data === undefined ? (
        <p className="mt-4 text-sm text-muted-foreground">Ladataan…</p>
      ) : (
        <ul className="mt-4 divide-y divide-border rounded-xl border border-border text-sm">
          <li className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="min-w-0 truncate">
              {data.owner.email}
              {data.owner.isYou ? <span className="text-muted-foreground"> (sinä)</span> : null}
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold text-green">
              <Crown className="h-3.5 w-3.5" weight="fill" /> Omistaja
            </span>
          </li>
          {data.members.map((m) => (
            <li
              key={m.userId}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
            >
              <span className="min-w-0 truncate">
                {m.email}
                {m.isYou ? <span className="text-muted-foreground"> (sinä)</span> : null}
              </span>
              <span className="flex items-center gap-1">
                <span className="mr-2 text-xs font-semibold text-muted-foreground">Muokkaaja</span>
                {isOwner ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs"
                    disabled={busy}
                    onClick={() => {
                      if (
                        window.confirm(
                          `Siirretäänkö omistajuus käyttäjälle ${m.email}? Sinusta tulee muokkaaja.`,
                        )
                      ) {
                        void run(
                          () => transfer({ siteId: id, toUserId: m.userId }),
                          `Omistajuus siirretty: ${m.email}`,
                        );
                      }
                    }}
                  >
                    Tee omistajaksi
                  </Button>
                ) : null}
                {isOwner || m.isYou ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs text-red-600 hover:bg-red-500/10 hover:text-red-700"
                    disabled={busy}
                    onClick={() => {
                      const q = m.isYou ? 'Poistutaanko sivustolta?' : `Poistetaanko ${m.email}?`;
                      if (window.confirm(q)) {
                        void run(async () => {
                          await remove({ siteId: id, userId: m.userId });
                          if (m.isYou) window.location.assign('/sites-dashboard');
                        });
                      }
                    }}
                  >
                    {m.isYou ? 'Poistu' : 'Poista'}
                  </Button>
                ) : null}
              </span>
            </li>
          ))}
          {data.invites.map((inv) => (
            <li
              key={inv.id}
              className="flex items-center justify-between gap-3 px-4 py-3 text-muted-foreground"
            >
              <span className="min-w-0 truncate">{inv.email}</span>
              <span className="flex items-center gap-2 text-xs">
                Kutsuttu
                <button
                  type="button"
                  title="Peru kutsu"
                  className="rounded p-1 hover:bg-muted hover:text-foreground"
                  onClick={() => void run(() => revoke({ inviteId: inv.id }))}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {isOwner ? (
        <form
          className="mt-4 flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void run(async () => {
              await invite({ siteId: id, email });
              setEmail('');
            }, `Kutsu lähetetty osoitteeseen ${email}.`);
          }}
        >
          <Input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="hallitus@yhdistys.fi"
            className="max-w-xs"
            aria-label="Kutsuttavan sähköposti"
          />
          <Button type="submit" variant="outline" className="gap-1.5" disabled={busy || !email}>
            <PaperPlaneTilt className="h-4 w-4" /> Lähetä kutsu
          </Button>
        </form>
      ) : null}
      {note ? (
        <p
          role={note.ok ? 'status' : 'alert'}
          className={`mt-3 text-sm ${note.ok ? 'text-green' : 'text-red-600'}`}
        >
          {note.text}
        </p>
      ) : null}
    </section>
  );
}
