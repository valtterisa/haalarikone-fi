'use client';

import Link from 'next/link';
import { useConvexAuth } from '@convex-dev/auth/react';

export function DashboardHeaderAuth() {
  const { isAuthenticated, isLoading } = useConvexAuth();

  if (isLoading) {
    return <span className="ml-auto text-sm text-muted-foreground">…</span>;
  }

  return (
    <div className="ml-auto flex items-center gap-3 text-sm">
      {isAuthenticated ? (
        <Link href="/sites-dashboard" className="font-semibold text-green">
          Dashboard
        </Link>
      ) : (
        <>
          <Link href="/sites-dashboard/login" className="hover:text-green">
            Log in
          </Link>
          <Link href="/sites-dashboard/signup" className="font-semibold text-green">
            Sign up
          </Link>
        </>
      )}
    </div>
  );
}
