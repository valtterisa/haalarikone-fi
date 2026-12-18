'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Globe, Gear, Plus, Sparkle } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { DashboardThemeToggle } from '@/components/sites-dashboard/dashboard-theme-toggle';

const NAV = [
  { href: '/sites-dashboard/overview-fixture', label: 'Sivustot', icon: Globe },
  { href: '/sites-dashboard/sites/new', label: 'Uusi sivusto', icon: Plus },
  { href: '/fi/sites', label: 'Esittely', icon: Sparkle },
] as const;

export function DashboardAppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '';

  return (
    <div
      className="flex min-h-screen bg-background text-foreground"
      data-testid="dashboard-app-shell"
    >
      <aside className="hidden w-56 shrink-0 flex-col border-r border-border bg-card/80 md:flex">
        <div className="border-b border-border px-4 py-4">
          <Link href="/sites-dashboard/overview-fixture" className="font-display text-lg font-extrabold">
            Haalarikone <span className="text-green">Sites</span>
          </Link>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Työtila
          </p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition',
                  active ? 'bg-green/15 text-green' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Icon className="h-4 w-4" weight={active ? 'fill' : 'regular'} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-border p-3">
          <Link
            href="/sites-dashboard/settings-fixture"
            className={cn(
              'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground',
              pathname.includes('settings') && 'bg-muted text-foreground',
            )}
          >
            <Gear className="h-4 w-4" />
            Asetukset
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur-md">
          <p className="truncate font-display text-sm font-bold md:hidden">
            Haalarikone <span className="text-green">Sites</span>
          </p>
          <div className="ml-auto flex items-center gap-2">
            <DashboardThemeToggle />
            <div
              className="flex items-center gap-2 rounded-full border border-border bg-muted/40 py-1 pl-1 pr-3"
              data-testid="dashboard-user-menu"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green text-xs font-bold text-white">
                DA
              </span>
              <span className="hidden text-xs font-semibold sm:inline">Demo Admin</span>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      </div>
    </div>
  );
}