'use client';

import { SealCheck, ShieldWarning } from '@phosphor-icons/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export type VerificationState = 'unverified' | 'pending' | 'verified' | 'rejected' | 'suspended';

/**
 * Sites live on our domain, so before the first publish someone confirms the user
 * really represents the organisation. Shown until the site is verified.
 */
export function SiteVerificationCard({
  status,
  onRequest,
}: {
  status: VerificationState;
  onRequest?: (input: { role: string; contactEmail: string; note: string }) => Promise<unknown>;
}) {
  const [role, setRole] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status === 'verified') return null;

  if (status === 'suspended') {
    return (
      <section role="alert" className="rounded-2xl border border-red-500/40 bg-red-500/5 p-6">
        <div className="flex items-center gap-2 text-red-600">
          <ShieldWarning className="h-5 w-5" weight="bold" />
          <h2 className="font-display text-lg font-bold">Sivusto on poistettu käytöstä</h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Sivusto ja esikatselulinkit eivät näy julkisesti. Saat lisätietoja sähköpostitse; voit
          vastata viestiin, jos kyse on virheestä.
        </p>
      </section>
    );
  }

  if (status === 'pending') {
    return (
      <section
        className="rounded-2xl border border-amber-500/40 bg-amber-500/5 p-6"
        data-testid="verification-pending"
      >
        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
          <SealCheck className="h-5 w-5" weight="bold" />
          <h2 className="font-display text-lg font-bold text-foreground">Vahvistus käsittelyssä</h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Tarkistamme, että edustat yhdistystä – yleensä arkipäivän sisällä. Saat sähköpostin, kun
          sivusto on valmis julkaistavaksi. Voit muokata ja esikatsella sivustoa sillä välin.
        </p>
      </section>
    );
  }

  return (
    <section
      className="rounded-2xl border border-green/40 bg-green/5 p-6"
      data-testid="verification-form"
    >
      <div className="flex items-center gap-2 text-green">
        <SealCheck className="h-5 w-5" weight="bold" />
        <h2 className="font-display text-lg font-bold text-foreground">Vahvista yhdistys</h2>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {status === 'rejected'
          ? 'Edellistä pyyntöä ei voitu hyväksyä. Lisää tietoja, joiden avulla voimme varmistaa, että edustat yhdistystä.'
          : 'Ennen ensimmäistä julkaisua varmistamme, että edustat yhdistystä. Näin kukaan ei voi julkaista sivustoa toisen yhdistyksen nimissä.'}
      </p>
      <form
        className="mt-4 grid gap-3 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!onRequest) return;
          setBusy(true);
          setError(null);
          try {
            await onRequest({ role, contactEmail, note });
          } catch (err) {
            const raw = String(err instanceof Error ? err.message : err);
            setError(
              raw.includes('EMAIL_INVALID')
                ? 'Tarkista sähköpostiosoite.'
                : 'Pyynnön lähetys epäonnistui.',
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="verify-role">Roolisi yhdistyksessä</Label>
          <Input
            id="verify-role"
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="esim. puheenjohtaja, tiedottaja"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="verify-email">Yhdistyksen virallinen sähköposti</Label>
          <Input
            id="verify-email"
            type="email"
            required
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="hallitus@kilta.fi"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="verify-note">Lisätiedot (valinnainen)</Label>
          <textarea
            id="verify-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            placeholder="esim. linkki yhdistyksen nykyiseen sivuun tai someen, jossa nimesi mainitaan"
          />
        </div>
        <div className="flex items-center gap-3 sm:col-span-2">
          <Button
            type="submit"
            className="bg-green hover:bg-green/90"
            disabled={busy || !onRequest}
          >
            {busy ? 'Lähetetään…' : 'Lähetä vahvistuspyyntö'}
          </Button>
          {error ? (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          ) : null}
        </div>
      </form>
    </section>
  );
}
