'use client';

import { useMutation } from 'convex/react';
import { useEffect, useState } from 'react';
import { api } from '@/convex/_generated/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const REASONS = [
  ['impersonation', 'Esiintyy toisena yhdistyksenä tai henkilönä'],
  ['phishing', 'Huijaus tai tietojenkalastelu'],
  ['illegal', 'Laiton tai loukkaava sisältö'],
  ['privacy', 'Henkilötietoja ilman lupaa'],
  ['copyright', 'Tekijänoikeusloukkaus'],
  ['other', 'Muu syy'],
] as const;

/** Public form linked from every org site's footer. No login needed. */
export function ReportAbuseForm() {
  const submit = useMutation(api.sites.admin.submitReport);
  const [host, setHost] = useState('');
  const [reason, setReason] = useState<string>('impersonation');
  const [details, setDetails] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setHost(new URLSearchParams(window.location.search).get('host') ?? '');
  }, []);

  if (state === 'done') {
    return (
      <div
        className="mx-auto mt-10 max-w-lg rounded-2xl border border-border bg-card p-8"
        role="status"
      >
        <h1 className="font-display text-2xl font-bold">Kiitos ilmoituksesta</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Käsittelemme ilmoituksen mahdollisimman pian. Vakavissa tapauksissa (huijaus,
          tietojenkalastelu) sivusto poistetaan käytöstä heti tarkistuksen jälkeen.
        </p>
      </div>
    );
  }

  return (
    <form
      className="mx-auto mt-10 max-w-lg space-y-4 rounded-2xl border border-border bg-card p-8"
      data-testid="report-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setState('busy');
        setError(null);
        try {
          await submit({ host, reason, details, reporterEmail: email || undefined });
          setState('done');
        } catch (err) {
          const raw = String(err);
          setError(
            raw.includes('DETAILS_TOO_SHORT')
              ? 'Kerro hieman tarkemmin, mitä sivulla on.'
              : raw.includes('RATE_LIMITED')
                ? 'Tästä sivustosta on juuri tullut useita ilmoituksia. Yritä myöhemmin uudelleen.'
                : raw.includes('EMAIL_INVALID')
                  ? 'Tarkista sähköpostiosoite.'
                  : 'Ilmoituksen lähetys epäonnistui.',
          );
          setState('idle');
        }
      }}
    >
      <div>
        <h1 className="font-display text-2xl font-bold">Ilmoita väärinkäytöstä</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Haalarikone Sites ylläpitää opiskelijajärjestöjen sivustoja. Jos sivusto rikkoo
          käyttöehtoja tai lakia, kerro siitä meille.
        </p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="report-host">Sivuston osoite</Label>
        <Input
          id="report-host"
          required
          value={host}
          onChange={(e) => setHost(e.target.value)}
          placeholder="kilta.haalarikone.fi"
        />
      </div>
      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium">Syy</legend>
        {REASONS.map(([value, label]) => (
          <label key={value} className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="reason"
              value={value}
              checked={reason === value}
              onChange={() => setReason(value)}
              className="accent-green"
            />
            {label}
          </label>
        ))}
      </fieldset>
      <div className="space-y-1.5">
        <Label htmlFor="report-details">Mitä sivulla on?</Label>
        <textarea
          id="report-details"
          required
          minLength={10}
          rows={4}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          placeholder="Kerro, mikä sivulla on vialla ja millä sivulla (osoite)."
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="report-email">Sähköpostisi (valinnainen, jos haluat vastauksen)</Label>
        <Input
          id="report-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      {error ? (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      ) : null}
      <Button
        type="submit"
        className="w-full bg-green hover:bg-green/90"
        disabled={state === 'busy'}
      >
        {state === 'busy' ? 'Lähetetään…' : 'Lähetä ilmoitus'}
      </Button>
    </form>
  );
}
