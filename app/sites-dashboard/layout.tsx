import type { Metadata } from 'next';
import Link from 'next/link';
import { SitesConvexProvider } from '@/components/sites-dashboard/convex-provider';
import { DashboardHeaderAuth } from '@/components/sites-dashboard/dashboard-header-auth';

export const metadata: Metadata = {
  title: 'Haalarikone Sites Dashboard',
  robots: { index: false, follow: false },
};

export default function SitesDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SitesConvexProvider>
      <div className="min-h-screen bg-background text-foreground">
        <header className="border-b border-border bg-card">
          <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-4">
            <Link href="/sites-dashboard" className="font-display text-lg font-bold">
              Haalarikone Sites
            </Link>
            <Link href="/sites" className="text-sm text-muted-foreground hover:text-green">
              Marketing
            </Link>
            <DashboardHeaderAuth />
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      </div>
    </SitesConvexProvider>
  );
}
