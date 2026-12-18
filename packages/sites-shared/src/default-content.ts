import { DEMO_MEDIA } from './demo-media';
import {
  emptyLocalized,
  PAGE_PATHS,
  type LocalizedString,
  type SiteContent,
  type SiteThemePreset,
} from './site-content';

type SeedInput = {
  orgSlug: string;
  subdomain: string;
  orgName: LocalizedString;
  primaryHex: string;
  accentHex?: string;
  logoUrl?: string;
  logoBackground?: string | null;
  about?: LocalizedString;
  preset?: SiteThemePreset;
  /** Reference time for demo event dates (defaults to now). */
  now?: Date;
};

function page(
  key: keyof typeof PAGE_PATHS,
  navLabel: LocalizedString,
  blocks: SiteContent['pages'][number]['blocks'],
) {
  return {
    key,
    path: PAGE_PATHS[key],
    navLabel,
    blocks,
  };
}

/** ISO datetime `days` from `now` at a given Helsinki-ish local hour (UTC+2/+3 is close enough for demo data). */
function demoDate(now: Date, days: number, hourUtc: number): string {
  const d = new Date(now.getTime());
  d.setUTCDate(d.getUTCDate() + days);
  d.setUTCHours(hourUtc, 0, 0, 0);
  return d.toISOString();
}

export function createDefaultSiteContent(input: SeedInput): SiteContent {
  // Demo events are always upcoming relative to when the site is created.
  const now = input.now ?? new Date();
  const org = input.orgName;
  const aboutBody =
    input.about ??
    emptyLocalized(
      'Esimerkkiteksti: olemme opiskelijavetoinen yhdistys, joka järjestää tapahtumia, tekee edunvalvontaa ja rakentaa yhteisöä. Korvaa tämä omalla esittelylläsi.',
    );

  return {
    version: 1,
    orgSlug: input.orgSlug,
    subdomain: input.subdomain,
    theme: {
      primaryHex: input.primaryHex,
      accentHex: input.accentHex ?? input.primaryHex,
      logoUrl: input.logoUrl,
      logoBackground: input.logoBackground ?? null,
      orgName: org,
      preset: input.preset ?? 'bold',
      heroImageUrl: DEMO_MEDIA.hero,
      social: {
        instagram: 'https://instagram.com/',
        tiktok: 'https://tiktok.com/',
        telegram: 'https://t.me/',
        discord: 'https://discord.com/',
      },
    },
    contact: {
      email: 'hallitus@example.org',
      address: emptyLocalized('Yliopistonranta 1 D, 70210 Kuopio'),
      mapEmbedUrl:
        'https://maps.google.com/maps?q=University%20of%20Eastern%20Finland%20Kuopio&output=embed',
    },
    pages: [
      page('home', emptyLocalized('Etusivu'), [
        {
          type: 'hero',
          id: 'home-hero',
          title: emptyLocalized('Opiskelijaelämää, yhteenkuuluvuutta ja rohkeita projekteja'),
          subtitle: aboutBody,
          ctaLabel: emptyLocalized('Liity jäseneksi'),
          ctaHref: '/membership',
          imageUrl: DEMO_MEDIA.hero,
        },
        { type: 'featuredEvent', id: 'home-featured-event' },
        {
          type: 'eventList',
          id: 'home-events',
          title: emptyLocalized('Tapahtumat'),
          limit: 3,
        },
        { type: 'newsList', id: 'home-news', title: emptyLocalized('Ajankohtaista'), limit: 2 },
        { type: 'sponsorLogos', id: 'home-sponsors', title: emptyLocalized('Kumppanit') },
        {
          type: 'membershipBand',
          id: 'home-membership',
          title: emptyLocalized('Tule mukaan tekemään vuodesta ikimuistoisen'),
          body: emptyLocalized(
            'Jäsenenä pääset bileisiin, edunvalvontaan ja porukkaan, joka kantaa läpi opintojen.',
          ),
          buttonLabel: emptyLocalized('Hae jäseneksi'),
          buttonHref: '/membership',
        },
      ]),
      page('organization', emptyLocalized('Yhdistys'), [
        {
          type: 'richText',
          id: 'org-about',
          title: emptyLocalized('Mitä teemme?'),
          body: aboutBody,
        },
        {
          type: 'cta',
          id: 'org-cta',
          title: emptyLocalized('Tule mukaan'),
          body: emptyLocalized('Jäsenyys avaa oven tapahtumiin ja yhteisöön.'),
          buttonLabel: emptyLocalized('Jäseneksi'),
          buttonHref: '/membership',
        },
      ]),
      page('board', emptyLocalized('Hallitus'), [
        { type: 'boardGrid', id: 'board', title: emptyLocalized('Hallitus') },
      ]),
      page('documents', emptyLocalized('Dokumentit'), [
        {
          type: 'richText',
          id: 'docs',
          title: emptyLocalized('Dokumentit'),
          body: emptyLocalized('Säännöt, kokouspöytäkirjat ja muut asiakirjat tähän.'),
        },
      ]),
      page('events', emptyLocalized('Tapahtumat'), [
        { type: 'eventList', id: 'events-all', title: emptyLocalized('Tapahtumat'), limit: 24 },
      ]),
      page('news', emptyLocalized('Uutiset'), [
        { type: 'newsList', id: 'news-all', title: emptyLocalized('Uutiset'), limit: 24 },
      ]),
      page('membership', emptyLocalized('Jäseneksi'), [
        {
          type: 'richText',
          id: 'membership',
          title: emptyLocalized('Jäseneksi'),
          body: emptyLocalized('Jäsenyyden edut ja ohjeet liittyä.'),
        },
        {
          type: 'faq',
          id: 'membership-faq',
          title: emptyLocalized('Usein kysyttyä'),
        },
      ]),
      page('studies', emptyLocalized('Opiskelu'), [
        {
          type: 'richText',
          id: 'studies',
          title: emptyLocalized('Edunvalvonta'),
          body: emptyLocalized('Opiskelijaedunvalvonta ja opiskeluun liittyvät resurssit.'),
        },
      ]),
      page('studiesFeedback', emptyLocalized('Palaute'), [
        {
          type: 'richText',
          id: 'feedback',
          title: emptyLocalized('Kurssipalaute'),
          body: emptyLocalized('Kurssi- ja opetuspalkkien kerääminen.'),
        },
      ]),
      page('partners', emptyLocalized('Yrityksille'), [
        { type: 'sponsorLogos', id: 'sponsors', title: emptyLocalized('Kumppanit') },
        {
          type: 'cta',
          id: 'partner-cta',
          title: emptyLocalized('Yhteistyö'),
          body: emptyLocalized('Kiinnostuitko yhteistyöstä opiskelijoiden kanssa?'),
          buttonLabel: emptyLocalized('Ota yhteyttä'),
          buttonHref: '/contact',
        },
      ]),
      page('contact', emptyLocalized('Yhteystiedot'), [
        { type: 'contact', id: 'contact', title: emptyLocalized('Yhteystiedot') },
      ]),
      page('links', emptyLocalized('Linkit'), [
        {
          type: 'richText',
          id: 'links-intro',
          title: emptyLocalized('Hyödyllisiä linkkejä'),
          body: emptyLocalized('Kokoelma linkkejä opiskeluun ja yhdistystoimintaan.'),
        },
      ]),
      page('privacy', emptyLocalized('Tietosuoja'), [
        {
          type: 'richText',
          id: 'privacy',
          title: emptyLocalized('Tietosuoja'),
          body: emptyLocalized('Tietosuojaseloste (GDPR).'),
        },
      ]),
      page('aboutSite', emptyLocalized('Tietoa sivusta'), [
        {
          type: 'richText',
          id: 'about-site',
          title: emptyLocalized('Tietoa sivusta'),
          body: emptyLocalized('Tämä sivusto on rakennettu Haalarikone Sitesillä.'),
        },
      ]),
    ],
    events: [
      {
        id: 'evt-1',
        slug: 'kauden-avaus',
        title: { fi: 'Kauden avajaiset', en: 'Season kick-off', sv: 'Säsongsstart' },
        summary: emptyLocalized('Tutustu hallitukseen ja vuoden ohjelmaan rentoon tunnelmaan.'),
        body: emptyLocalized(
          'Esimerkkikuvaus: buffa, esittäytymiskierros ja ilmoittautuminen jäsentoimintaan.',
        ),
        startsAt: demoDate(now, 21, 14),
        location: emptyLocalized('Yliopiston ruokala, Kuopio'),
        coverImageUrl: DEMO_MEDIA.eventCover,
      },
      {
        id: 'evt-2',
        slug: 'sitsit',
        title: { fi: 'Perinteiset sitsit', en: 'Traditional sitsit', sv: 'Traditionell sittning' },
        summary: emptyLocalized('Lauluja, ruokaa ja yökylä yhdessä perinteisissä sitseissä.'),
        body: emptyLocalized('Esimerkkikuvaus: ikoniset laulut ja pöytälauluohjelma.'),
        startsAt: demoDate(now, 45, 16),
        location: emptyLocalized('Järjestön klubi'),
        coverImageUrl: DEMO_MEDIA.eventCoverAlt,
      },
    ],
    news: [
      {
        id: 'news-1',
        slug: 'uusi-verkkosivu',
        title: emptyLocalized('Uudet verkkosivut julkaistu'),
        summary: emptyLocalized('Sivut on päivitetty Haalarikone Sitesillä — tervetuloa lukemaan!'),
        body: emptyLocalized(
          'Esimerkkiuutinen: voit muokata tämän ja muut artikkelit suoraan hallintapaneelissa.',
        ),
        publishedAt: demoDate(now, -3, 9).slice(0, 10),
        coverImageUrl: DEMO_MEDIA.newsCover,
      },
    ],
    board: [
      {
        id: 'b-1',
        name: 'Emilia Virtanen',
        role: { fi: 'Puheenjohtaja', en: 'Chair', sv: 'Ordförande' },
        email: 'puheenjohtaja@example.org',
      },
      {
        id: 'b-2',
        name: 'Joonas Mäkelä',
        role: { fi: 'Rahastonhoitaja', en: 'Treasurer', sv: 'Kassör' },
        email: 'rahasto@example.org',
      },
      {
        id: 'b-3',
        name: 'Sofia Korhonen',
        role: { fi: 'Viestintävastaava', en: 'Communications', sv: 'Kommunikationsansvarig' },
      },
    ],
    sponsors: [
      { id: 's-1', name: 'Kumppani A' },
      { id: 's-2', name: 'Kumppani B' },
      { id: 's-3', name: 'Kumppani C' },
    ],
    faq: [
      {
        id: 'faq-1',
        question: emptyLocalized('Miten liityn jäseneksi?'),
        answer: emptyLocalized('Täytä jäsenlomake ja maksu hallitukselle.'),
      },
    ],
    linkItems: [
      {
        id: 'link-1',
        label: emptyLocalized('Yliopisto'),
        href: 'https://uef.fi',
      },
    ],
  };
}
