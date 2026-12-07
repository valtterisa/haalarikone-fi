import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export type OrgOption = {
  slug: string;
  name: string;
  school: string;
};

export function listOrgOptions(): OrgOption[] {
  const raw = readFileSync(join(process.cwd(), 'data/overall_data.json'), 'utf8');
  const rows = JSON.parse(raw) as Array<{
    content: { ainejarjesto?: string; ainejarjestoSlug?: string; oppilaitos?: string };
  }>;

  const map = new Map<string, OrgOption>();
  for (const row of rows) {
    const slug = row.content.ainejarjestoSlug;
    const name = row.content.ainejarjesto;
    if (!slug || !name) continue;
    if (!map.has(slug)) {
      map.set(slug, {
        slug,
        name,
        school: row.content.oppilaitos ?? '',
      });
    }
  }

  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'fi'));
}
