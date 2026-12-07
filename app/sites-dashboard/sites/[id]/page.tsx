import { SiteEditorPage } from '@/components/sites-dashboard/site-editor-page';

export default async function EditSitePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <SiteEditorPage siteId={id} />
    </div>
  );
}
