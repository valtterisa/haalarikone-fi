'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DashboardHeaderAuth } from '@/components/sites-dashboard/dashboard-header-auth';
import { DashboardAppShell } from '@/components/sites-dashboard/dashboard-app-shell';
import { DashboardThemeToggle } from '@/components/sites-dashboard/dashboard-theme-toggle';

const EDITOR_ROUTE = /^\/sites-dashboard\/sites\/[^/]+$/;
const EDITOR_FIXTURE = /^\/sites-dashboard\/visual-fixture\/?$/;
const APP_FIXTURE = /^\/sites-dashboard\/(overview-fixture|settings-fixture)\/?$/;

export function DashboardChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '';
  const isEditor = EDITOR_ROUTE.test(pathname) || EDITOR_FIXTURE.test(pathname);
  const isAppFixture = APP_FIXTURE.test(pathname);

  if (isEditor) {
    return <EditorChromeFrame>{children}</EditorChromeFrame>;
  }

  if (isAppFixture) {
    return <DashboardAppShell>{children}</DashboardAppShell>;
  }

  return (
    <DashboardShell>
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/sites-dashboard"
            className="font-display text-lg font-extrabold tracking-tight"
          >
            Haalarikone <span className="text-green">Sites</span>
          </Link>
          <nav className="hidden items-center gap-4 text-sm font-medium sm:flex">
            <Link
              href="/sites-dashboard"
              className="text-muted-foreground transition hover:text-foreground"
            >
              Sivustot
            </Link>
            <Link href="/sites" className="text-muted-foreground transition hover:text-green">
              Esittely
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <DashboardThemeToggle />
            <DashboardHeaderAuth />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </DashboardShell>
  );
}

function DashboardShell({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-background text-foreground">{children}</div>;
}

function EditorChromeFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-background text-foreground">
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

