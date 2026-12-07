'use client';

import Link from 'next/link';
import { useAuthActions } from '@convex-dev/auth/react';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-[70vh] overflow-hidden rounded-3xl border border-border bg-card shadow-sm lg:grid-cols-2">
      <div className="relative hidden bg-gradient-to-br from-slate-900 via-slate-800 to-green/50 p-10 lg:flex lg:flex-col lg:justify-end">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-green">Haalarikone Sites</p>
        <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight text-white">
          Verkkosivut, jotka näyttävät yhdistykseltäsi.
        </h2>
        <p className="mt-3 max-w-sm text-sm text-white/80">
          Editori, esikatselu ja julkaisu yhdessä — ilman vendor-lukkoa.
        </p>
      </div>
      <div className="flex flex-col justify-center p-8 sm:p-10">
        <h1 className="font-display text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}

export function LoginForm() {
  const { signIn } = useAuthActions();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <AuthShell title="Kirjaudu" subtitle="Hallitse sivustoja ja julkaisuja.">
      <form
        className="mt-6 space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setPending(true);
          setError(null);
          const form = new FormData(event.currentTarget);
          try {
            await signIn('password', {
              flow: 'signIn',
              email: String(form.get('email')),
              password: String(form.get('password')),
            });
            router.push('/sites-dashboard');
            router.refresh();
          } catch {
            setError('Virheellinen sähköposti tai salasana.');
          } finally {
            setPending(false);
          }
        }}
      >
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <div className="space-y-2">
          <Label htmlFor="login-email">Sähköposti</Label>
          <Input id="login-email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="login-password">Salasana</Label>
          <Input
            id="login-password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="current-password"
          />
        </div>
        <Button type="submit" disabled={pending} className="w-full bg-green hover:bg-green/90">
          Kirjaudu
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Ei tiliä?{' '}
          <Link href="/sites-dashboard/signup" className="font-semibold text-green">
            Luo tili
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

export function SignupForm() {
  const { signIn } = useAuthActions();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <AuthShell title="Luo tili" subtitle="Beta — yhdistyksen sivuston hallintaan.">
      <form
        className="mt-6 space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setPending(true);
          setError(null);
          const form = new FormData(event.currentTarget);
          try {
            await signIn('password', {
              flow: 'signUp',
              email: String(form.get('email')),
              password: String(form.get('password')),
            });
            router.push('/sites-dashboard');
            router.refresh();
          } catch {
            setError('Tilin luonti epäonnistui. Sähköposti voi olla jo käytössä.');
          } finally {
            setPending(false);
          }
        }}
      >
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <div className="space-y-2">
          <Label htmlFor="signup-email">Sähköposti</Label>
          <Input id="signup-email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="signup-password">Salasana (min. 8)</Label>
          <Input
            id="signup-password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
          />
        </div>
        <Button type="submit" disabled={pending} className="w-full bg-green hover:bg-green/90">
          Luo tili
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Onko tili jo olemassa?{' '}
          <Link href="/sites-dashboard/login" className="font-semibold text-green">
            Kirjaudu
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
