import { SiteEditorPage } from '@/components/sites-dashboard/site-editor-page';

export default async function EditSitePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SiteEditorPage siteId={id} />;
}
