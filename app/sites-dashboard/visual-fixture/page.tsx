import { notFound } from 'next/navigation';
import { VisualSiteEditorFixture } from '@/components/sites-dashboard/visual-site-editor-fixture';
import { buildSiteContentForOrg } from '@/lib/sites-product/org-seed';

export const dynamic = 'force-dynamic';

export default function VisualFixturePage() {
  if (process.env.PLAYWRIGHT_TEST !== '1') {
    notFound();
  }

  const initialContent = buildSiteContentForOrg('serveri', 'serveri-fixture');

  return <VisualSiteEditorFixture initialContent={initialContent} />;
}
