'use client';

import { ConvexAuthProvider } from '@convex-dev/auth/react';
import { ConvexReactClient } from 'convex/react';
import { usePathname } from 'next/navigation';
import { createContext, useContext, type ReactNode } from 'react';

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
const convex = convexUrl ? new ConvexReactClient(convexUrl) : null;

const ConvexAvailableContext = createContext(true);

/** False when the dashboard runs without a Convex backend (no NEXT_PUBLIC_CONVEX_URL). */
export function useConvexAvailable() {
  return useContext(ConvexAvailableContext);
}

/** Pages that render without a backend: static legal texts and the UI fixtures used by e2e. */
const OFFLINE_PAGES = ['/ehdot', '/kasittelysopimus', '-fixture'];

function MissingBackendNotice() {
  return (
    <p className="mx-auto my-10 max-w-xl rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
      Hallintapaneeli tarvitsee Convex-taustapalvelun. Aseta{' '}
      <code className="text-foreground">NEXT_PUBLIC_CONVEX_URL</code> (esim.{' '}
      <code className="text-foreground">npx convex dev</code>) ja käynnistä sovellus uudelleen.
    </p>
  );
}

export function SitesConvexProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '';

  if (!convex) {
    const offlineOk = OFFLINE_PAGES.some((part) => pathname.includes(part));
    return (
      <ConvexAvailableContext.Provider value={false}>
        {offlineOk ? children : <MissingBackendNotice />}
      </ConvexAvailableContext.Provider>
    );
  }

  return <ConvexAuthProvider client={convex}>{children}</ConvexAuthProvider>;
}
