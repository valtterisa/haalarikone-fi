import { SiteSettingsPage } from '@/components/sites-dashboard/site-settings-page';

export default async function SiteSettingsRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SiteSettingsPage siteId={id} />;
}