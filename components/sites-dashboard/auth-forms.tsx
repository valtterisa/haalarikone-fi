'use client';

import Link from 'next/link';
import { useAuthActions } from '@convex-dev/auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function LoginForm() {
  const { signIn } = useAuthActions();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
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
          setError('Invalid email or password.');
        } finally {
          setPending(false);
        }
      }}
    >
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <label className="block text-sm">
        Email
        <input
          name="email"
          type="email"
          required
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
        />
      </label>
      <label className="block text-sm">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={8}
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-green py-2.5 font-semibold text-white disabled:opacity-60"
      >
        Log in
      </button>
      <p className="text-center text-sm text-muted-foreground">
        No account?{' '}
        <Link href="/sites-dashboard/signup" className="font-semibold text-green">
          Sign up
        </Link>
      </p>
    </form>
  );
}

export function SignupForm() {
  const { signIn } = useAuthActions();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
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
          setError('Could not create account. Email may already be in use.');
        } finally {
          setPending(false);
        }
      }}
    >
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <label className="block text-sm">
        Email
        <input
          name="email"
          type="email"
          required
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
        />
      </label>
      <label className="block text-sm">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={8}
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-green py-2.5 font-semibold text-white disabled:opacity-60"
      >
        Create account
      </button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/sites-dashboard/login" className="font-semibold text-green">
          Log in
        </Link>
      </p>
    </form>
  );
}
