import type { Metadata } from 'next';
import { Arvo, Inter } from 'next/font/google';
import { SitesConvexProvider } from '@/components/sites-dashboard/convex-provider';
import { DashboardChrome } from '@/components/sites-dashboard/dashboard-chrome';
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
        <div className={`${arvo.variable} ${inter.variable} font-sans antialiased`}>
          <DashboardChrome>{children}</DashboardChrome>
        </div>
      </SitesConvexProvider>
    </ThemeProvider>
  );
}
