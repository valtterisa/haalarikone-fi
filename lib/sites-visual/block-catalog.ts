import type { SiteBlock } from '@haalarikone/sites-shared';

export type BlockCatalogEntry = {
  type: SiteBlock['type'];
  label: string;
  description: string;
  thumbClass: string;
};

export const BLOCK_CATALOG: BlockCatalogEntry[] = [
  {
    type: 'hero',
    label: 'Hero',
    description: 'Iso otsikko ja kuva',
    thumbClass: 'from-slate-800 to-green/80',
  },
  {
    type: 'featuredEvent',
    label: 'Tapahtuma',
    description: 'Korostettu seuraava tapahtuma',
    thumbClass: 'from-sky-900 to-slate-700',
  },
  {
    type: 'eventList',
    label: 'Tapahtumalista',
    description: 'Ruudukko korteilla',
    thumbClass: 'from-slate-700 to-slate-900',
  },
  {
    type: 'newsList',
    label: 'Uutiset',
    description: 'Ajankohtaista',
    thumbClass: 'from-indigo-900 to-slate-800',
  },
  {
    type: 'membershipBand',
    label: 'Jäsenyys',
    description: 'CTA-kaista',
    thumbClass: 'from-green to-emerald-900',
  },
  {
    type: 'sponsorLogos',
    label: 'Kumppanit',
    description: 'Logo-/nimirivi',
    thumbClass: 'from-slate-600 to-slate-800',
  },
  {
    type: 'boardGrid',
    label: 'Hallitus',
    description: 'Henkilökortit',
    thumbClass: 'from-amber-900 to-slate-800',
  },
  {
    type: 'richText',
    label: 'Teksti',
    description: 'Kappale ja otsikko',
    thumbClass: 'from-slate-500 to-slate-700',
  },
  {
    type: 'cta',
    label: 'Toimintakehotus',
    description: 'Nappi ja ingressi',
    thumbClass: 'from-green/90 to-slate-800',
  },
  {
    type: 'contact',
    label: 'Yhteystiedot',
    description: 'Osoite ja lomake',
    thumbClass: 'from-slate-800 to-sky-900',
  },
  {
    type: 'faq',
    label: 'FAQ',
    description: 'Usein kysytyt',
    thumbClass: 'from-slate-600 to-slate-800',
  },
  {
    type: 'imageGallery',
    label: 'Gallery',
    description: 'Kuvagalleria',
    thumbClass: 'from-violet-900 to-slate-800',
  },
];
