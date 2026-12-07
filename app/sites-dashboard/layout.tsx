import type { Metadata } from 'next';
import Link from 'next/link';
import { SitesConvexProvider } from '@/components/sites-dashboard/convex-provider';
import { DashboardHeaderAuth } from '@/components/sites-dashboard/dashboard-header-auth';
import { ThemeProvider } from '@/components/theme-provider';

export const metadata: Metadata = {
  title: 'Haalarikone Sites',
  robots: { index: false, follow: false },
};

export default function SitesDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <SitesConvexProvider>
        <div className="min-h-screen bg-background text-foreground">
          {/* Org site preview typography (matches published Astro output) */}
          <link
            href="https://fonts.googleapis.com/css2?family=Arvo:wght@400;700&family=Inter:wght@400;500;600;700&display=swap"
            rel="stylesheet"
          />
          <header className="border-b border-border bg-card/80 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-4">
              <Link
                href="/sites-dashboard"
                className="font-display text-lg font-bold tracking-tight"
              >
                Haalarikone Sites
              </Link>
              <Link
                href="/sites"
                className="text-sm text-muted-foreground transition hover:text-green"
              >
                Esittely
              </Link>
              <DashboardHeaderAuth />
            </div>
          </header>
          <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        </div>
      </SitesConvexProvider>
    </ThemeProvider>
  );
}
