import type { Metadata } from 'next';
import Link from 'next/link';
import { Arvo, Inter } from 'next/font/google';
import { SitesConvexProvider } from '@/components/sites-dashboard/convex-provider';
import { DashboardHeaderAuth } from '@/components/sites-dashboard/dashboard-header-auth';
import { ThemeProvider } from '@/components/theme-provider';

const arvo = Arvo({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Haalarikone Sites',
  robots: { index: false, follow: false },
};

export default function SitesDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <SitesConvexProvider>
        <div
          className={`${arvo.variable} ${inter.variable} min-h-screen bg-[radial-gradient(circle_at_top,#f8fafc,#eef2f7)] font-sans text-foreground dark:bg-[radial-gradient(circle_at_top,#0f172a,#020617)]`}
        >
          <header className="sticky top-0 z-40 border-b border-border/60 bg-white/80 backdrop-blur-xl dark:bg-slate-950/80">
            <div className="mx-auto flex max-w-[90rem] items-center gap-4 px-4 py-3 sm:px-6">
              <Link
                href="/sites-dashboard"
                className="font-display text-lg font-extrabold tracking-tight"
              >
                Haalarikone <span className="text-green">Sites</span>
              </Link>
              <Link
                href="/sites"
                className="text-sm font-medium text-muted-foreground transition hover:text-green"
              >
                Esittely
              </Link>
              <DashboardHeaderAuth />
            </div>
          </header>
          <main className="mx-auto w-full max-w-[90rem] px-4 py-6 sm:px-6">{children}</main>
        </div>
      </SitesConvexProvider>
    </ThemeProvider>
  );
}
