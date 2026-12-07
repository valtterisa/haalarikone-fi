'use client';

import type { SiteContent } from '@haalarikone/sites-shared';
import { VisualSiteEditor } from '@/components/sites-dashboard/visual-site-editor';

export function VisualSiteEditorFixture({ initialContent }: { initialContent: SiteContent }) {
  return (
    <VisualSiteEditor
      initialContent={initialContent}
      planStatus="trial"
      onSave={async () => {}}
      onPreview={async () => {}}
      onPublish={async () => {}}
      onActivatePlan={async () => {}}
      settingsHref="/sites-dashboard/settings-fixture"
    />
  );
}
