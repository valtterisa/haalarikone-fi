'use client';

import type { SiteBlock, SiteContent, SitePageKey } from '@haalarikone/sites-shared';
import { emptyLocalized } from '@haalarikone/sites-shared';
import { LocalizedInput } from '@/components/sites-dashboard/localized-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function newBlockId(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

const BLOCK_TYPES: SiteBlock['type'][] = [
  'hero',
  'richText',
  'eventList',
  'newsList',
  'boardGrid',
  'sponsorLogos',
  'cta',
  'contact',
  'faq',
  'imageGallery',
];

export function BlockEditorPanel({
  content,
  pageKey,
  onChange,
}: {
  content: SiteContent;
  pageKey: SitePageKey;
  onChange: (next: SiteContent) => void;
}) {
  const pageIndex = content.pages.findIndex((p) => p.key === pageKey);
  const page = content.pages[pageIndex];
  if (!page) return null;

  function updatePageBlocks(blocks: SiteBlock[]) {
    const pages = [...content.pages];
    pages[pageIndex] = { ...page, blocks };
    onChange({ ...content, pages });
  }

  function updateBlock(index: number, block: SiteBlock) {
    const blocks = [...page.blocks];
    blocks[index] = block;
    updatePageBlocks(blocks);
  }

  function moveBlock(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= page.blocks.length) return;
    const blocks = [...page.blocks];
    const [item] = blocks.splice(index, 1);
    blocks.splice(target, 0, item);
    updatePageBlocks(blocks);
  }

  function removeBlock(index: number) {
    updatePageBlocks(page.blocks.filter((_, i) => i !== index));
  }

  function addBlock(type: SiteBlock['type']) {
    const id = newBlockId(type);
    let block: SiteBlock;
    switch (type) {
      case 'hero':
        block = {
          type: 'hero',
          id,
          title: emptyLocalized('Otsikko'),
          subtitle: emptyLocalized('Ingressi'),
          ctaLabel: emptyLocalized('Lue lisää'),
          ctaHref: '/membership',
        };
        break;
      case 'richText':
        block = {
          type: 'richText',
          id,
          title: emptyLocalized('Otsikko'),
          body: emptyLocalized('Teksti'),
        };
        break;
      case 'eventList':
        block = { type: 'eventList', id, title: emptyLocalized('Tapahtumat'), limit: 6 };
        break;
      case 'newsList':
        block = { type: 'newsList', id, title: emptyLocalized('Uutiset'), limit: 6 };
        break;
      case 'boardGrid':
      case 'sponsorLogos':
      case 'contact':
      case 'faq':
        block = { type, id, title: emptyLocalized('Otsikko') };
        break;
      case 'cta':
        block = {
          type: 'cta',
          id,
          title: emptyLocalized('Toimintakehotus'),
          body: emptyLocalized('Kuvaus'),
          buttonLabel: emptyLocalized('Jatka'),
          buttonHref: '/contact',
        };
        break;
      case 'imageGallery':
        block = { type: 'imageGallery', id, title: emptyLocalized('Kuvat'), imageUrls: [] };
        break;
      default:
        return;
    }
    updatePageBlocks([...page.blocks, block]);
  }

  return (
    <div className="space-y-4" data-testid="block-editor">
      <div className="flex flex-wrap items-center gap-2">
        <Label className="text-sm font-semibold">Lisää lohko</Label>
        <select
          className="rounded-md border border-border bg-background px-2 py-1.5 text-sm"
          defaultValue=""
          onChange={(e) => {
            if (!e.target.value) return;
            addBlock(e.target.value as SiteBlock['type']);
            e.target.value = '';
          }}
        >
          <option value="">Valitse…</option>
          {BLOCK_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {page.blocks.map((block, index) => (
        <div key={block.id} className="rounded-xl border border-border bg-card p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold capitalize">
              {block.type} <span className="text-muted-foreground">#{block.id}</span>
            </p>
            <div className="flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => moveBlock(index, -1)}
              >
                ↑
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => moveBlock(index, 1)}>
                ↓
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => removeBlock(index)}>
                Poista
              </Button>
            </div>
          </div>
          <BlockFields block={block} onChange={(next) => updateBlock(index, next)} />
        </div>
      ))}
    </div>
  );
}

function BlockFields({ block, onChange }: { block: SiteBlock; onChange: (b: SiteBlock) => void }) {
  if (block.type === 'hero') {
    return (
      <div className="space-y-3">
        <LocalizedInput
          label="Otsikko"
          value={block.title}
          onChange={(title) => onChange({ ...block, title })}
        />
        <LocalizedInput
          label="Ingressi"
          value={block.subtitle ?? emptyLocalized()}
          onChange={(subtitle) => onChange({ ...block, subtitle })}
          multiline
        />
        <LocalizedInput
          label="Painike"
          value={block.ctaLabel ?? emptyLocalized()}
          onChange={(ctaLabel) => onChange({ ...block, ctaLabel })}
        />
        <div>
          <Label className="text-xs text-muted-foreground">Painikkeen linkki</Label>
          <Input
            value={block.ctaHref ?? ''}
            onChange={(e) => onChange({ ...block, ctaHref: e.target.value })}
          />
        </div>
      </div>
    );
  }

  if (block.type === 'richText') {
    return (
      <div className="space-y-3">
        <LocalizedInput
          label="Otsikko"
          value={block.title ?? emptyLocalized()}
          onChange={(title) => onChange({ ...block, title })}
        />
        <LocalizedInput
          label="Sisältö"
          value={block.body}
          onChange={(body) => onChange({ ...block, body })}
          multiline
        />
      </div>
    );
  }

  if (block.type === 'eventList' || block.type === 'newsList') {
    return (
      <div className="space-y-3">
        <LocalizedInput
          label="Otsikko"
          value={block.title}
          onChange={(title) => onChange({ ...block, title })}
        />
        <div>
          <Label className="text-xs text-muted-foreground">Näytettävien määrä</Label>
          <Input
            type="number"
            min={1}
            max={24}
            value={block.limit}
            onChange={(e) => onChange({ ...block, limit: Number(e.target.value) || 6 })}
          />
        </div>
      </div>
    );
  }

  if (block.type === 'cta') {
    return (
      <div className="space-y-3">
        <LocalizedInput
          label="Otsikko"
          value={block.title}
          onChange={(title) => onChange({ ...block, title })}
        />
        <LocalizedInput
          label="Teksti"
          value={block.body}
          onChange={(body) => onChange({ ...block, body })}
          multiline
        />
        <LocalizedInput
          label="Painike"
          value={block.buttonLabel}
          onChange={(buttonLabel) => onChange({ ...block, buttonLabel })}
        />
        <div>
          <Label className="text-xs text-muted-foreground">Linkki</Label>
          <Input
            value={block.buttonHref}
            onChange={(e) => onChange({ ...block, buttonHref: e.target.value })}
          />
        </div>
      </div>
    );
  }

  if (block.type === 'imageGallery') {
    return (
      <div className="space-y-3">
        <LocalizedInput
          label="Otsikko"
          value={block.title}
          onChange={(title) => onChange({ ...block, title })}
        />
        <Label className="text-xs text-muted-foreground">Kuvien URL:t (yksi per rivi)</Label>
        <textarea
          className="min-h-[80px] w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
          value={block.imageUrls.join('\n')}
          onChange={(e) =>
            onChange({
              ...block,
              imageUrls: e.target.value
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean),
            })
          }
        />
      </div>
    );
  }

  const title = 'title' in block && block.title ? block.title : emptyLocalized();
  return (
    <LocalizedInput
      label="Otsikko"
      value={title}
      onChange={(nextTitle) => onChange({ ...block, title: nextTitle } as SiteBlock)}
    />
  );
}
