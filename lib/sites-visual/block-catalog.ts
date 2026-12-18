import type { SiteBlock } from '@haalarikone/sites-shared';

export type BlockCategory = 'spotlight' | 'content' | 'lists' | 'other';

export type BlockCatalogEntry = {
  type: SiteBlock['type'];
  /** Finnish label shown in the block library and on the canvas action bar. */
  label: string;
  description: string;
  category: BlockCategory;
};

export const BLOCK_CATEGORY_LABELS: Record<BlockCategory, string> = {
  spotlight: 'Nostot',
  content: 'Teksti',
  lists: 'Listat',
  other: 'Muut',
};

export const BLOCK_CATALOG: BlockCatalogEntry[] = [
  {
    type: 'hero',
    label: 'Pääkuva',
    description: 'Iso otsikko, ingressi ja painike',
    category: 'spotlight',
  },
  {
    type: 'featuredEvent',
    label: 'Seuraava tapahtuma',
    description: 'Nostaa lähimmän tapahtuman',
    category: 'spotlight',
  },
  {
    type: 'membershipBand',
    label: 'Jäsenyyskaista',
    description: 'Värikäs liity-kehotus',
    category: 'spotlight',
  },
  {
    type: 'richText',
    label: 'Tekstiosio',
    description: 'Otsikko ja leipäteksti',
    category: 'content',
  },
  {
    type: 'cta',
    label: 'Toimintakehotus',
    description: 'Laatikko ja painike',
    category: 'content',
  },
  {
    type: 'eventList',
    label: 'Tapahtumalista',
    description: 'Tulevat tapahtumat korteilla',
    category: 'lists',
  },
  {
    type: 'newsList',
    label: 'Uutiset',
    description: 'Uusimmat ajankohtaiset',
    category: 'lists',
  },
  {
    type: 'boardGrid',
    label: 'Hallitus',
    description: 'Hallituksen jäsenet',
    category: 'lists',
  },
  {
    type: 'sponsorLogos',
    label: 'Kumppanit',
    description: 'Yhteistyökumppanien logot',
    category: 'lists',
  },
  {
    type: 'contact',
    label: 'Yhteystiedot',
    description: 'Sähköposti, osoite ja kartta',
    category: 'other',
  },
  {
    type: 'faq',
    label: 'UKK',
    description: 'Usein kysytyt kysymykset',
    category: 'other',
  },
  {
    type: 'imageGallery',
    label: 'Kuvagalleria',
    description: 'Kuvaruudukko',
    category: 'other',
  },
];

export const BLOCK_CATALOG_BY_TYPE = Object.fromEntries(
  BLOCK_CATALOG.map((entry) => [entry.type, entry]),
) as Record<SiteBlock['type'], BlockCatalogEntry>;

/** Resolve a catalog entry from a Puck drawer/component name (component key or label). */
export function catalogEntryFor(name: string): BlockCatalogEntry | undefined {
  if (name in BLOCK_CATALOG_BY_TYPE) return BLOCK_CATALOG_BY_TYPE[name as SiteBlock['type']];
  return BLOCK_CATALOG.find((entry) => entry.label === name);
}
