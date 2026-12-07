'use client';

import { ConvexAuthProvider } from '@convex-dev/auth/react';
import { ConvexReactClient } from 'convex/react';
import type { ReactNode } from 'react';

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
const convex = convexUrl ? new ConvexReactClient(convexUrl) : null;

export function SitesConvexProvider({ children }: { children: ReactNode }) {
  if (!convex) {
    return (
      <div className="space-y-4">
        <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
          Set <code className="text-foreground">NEXT_PUBLIC_CONVEX_URL</code> (run{' '}
          <code className="text-foreground">npx convex dev</code> with a local deployment) to use
          the dashboard.
        </p>
        {children}
      </div>
    );
  }

  return <ConvexAuthProvider client={convex}>{children}</ConvexAuthProvider>;
}
