'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useConvexAuth, useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Button } from '@/components/ui/button';

/** `/sites-dashboard/invite?token=…` — accept a board member invite. */
export function InviteAccept() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => setToken(new URLSearchParams(window.location.search).get('token') ?? ''), []);
  const invite = useQuery(api.sites.members.peekInvite, token ? { token } : 'skip');
  const accept = useMutation(api.sites.members.acceptInvite);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const here = token ? `/sites-dashboard/invite?token=${encodeURIComponent(token)}` : '';

  let body: React.ReactNode;
  if (token === null || invite === undefined || isLoading) {
    body = <p className="text-sm text-muted-foreground">Ladataan…</p>;
  } else if (!token || invite === null) {
    body = (
      <>
        <h1 className="font-display text-2xl font-bold">Kutsu ei ole voimassa</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Kutsu on jo käytetty, peruttu tai vanhentunut (14 päivää). Pyydä sivuston omistajaa
          lähettämään uusi kutsu.
        </p>
      </>
    );
  } else {
    body = (
      <>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-green">Kutsu</p>
        <h1 className="mt-1 font-display text-2xl font-bold">
          Muokkaa sivustoa {invite.subdomain}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sinut on kutsuttu muokkaajaksi ({invite.email}). Muokkaajat voivat päivittää sisältöä,
          esikatsella ja julkaista.
        </p>
        {isAuthenticated ? (
          <Button
            type="button"
            className="mt-6 w-full bg-green hover:bg-green/90"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError(null);
              try {
                const { siteId } = await accept({ token });
                router.push(`/sites-dashboard/sites/${siteId}`);
              } catch {
                setError('Kutsun hyväksyminen epäonnistui. Kutsu voi olla vanhentunut.');
                setBusy(false);
              }
            }}
          >
            {busy ? 'Hyväksytään…' : 'Hyväksy kutsu'}
          </Button>
        ) : (
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <Button asChild className="bg-green hover:bg-green/90">
              <Link href={`/sites-dashboard/signup?next=${encodeURIComponent(here)}`}>
                Luo tunnus
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`/sites-dashboard/login?next=${encodeURIComponent(here)}`}>Kirjaudu</Link>
            </Button>
          </div>
        )}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {error}
          </p>
        ) : null}
      </>
    );
  }

  return (
    <div
      className="mx-auto mt-10 max-w-md rounded-2xl border border-border bg-card p-8"
      data-testid="invite-accept"
    >
      {body}
    </div>
  );
}
