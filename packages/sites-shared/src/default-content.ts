import { emptyLocalized, PAGE_PATHS, type LocalizedString, type SiteContent } from './site-content';

type SeedInput = {
  orgSlug: string;
  subdomain: string;
  orgName: LocalizedString;
  primaryHex: string;
  accentHex?: string;
  logoUrl?: string;
  logoBackground?: string | null;
  about?: LocalizedString;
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

export function createDefaultSiteContent(input: SeedInput): SiteContent {
  const org = input.orgName;
  const aboutBody =
    input.about ??
    emptyLocalized(
      'Placeholder text — replace with your organization story in the dashboard editor.',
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
    },
    contact: {
      email: 'hallitus@example.org',
      address: emptyLocalized('Microkatu 1, 70210 Kuopio'),
    },
    pages: [
      page('home', emptyLocalized('Etusivu'), [
        {
          type: 'hero',
          id: 'home-hero',
          title: org,
          subtitle: aboutBody,
          ctaLabel: emptyLocalized('Liity jäseneksi'),
          ctaHref: '/membership',
        },
        {
          type: 'eventList',
          id: 'home-events',
          title: emptyLocalized('Tulevat tapahtumat'),
          limit: 3,
        },
        { type: 'newsList', id: 'home-news', title: emptyLocalized('Ajankohtaista'), limit: 3 },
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
        slug: 'opening-season',
        title: emptyLocalized('Kauden avaus'),
        summary: emptyLocalized('Tervetuloa tutustumaan yhdistykseen.'),
        body: emptyLocalized('Tapahtuman kuvaus. Muokkaa hallintapaneelissa.'),
        startsAt: new Date().toISOString(),
        location: emptyLocalized('Yliopisto'),
      },
    ],
    news: [
      {
        id: 'news-1',
        slug: 'welcome',
        title: emptyLocalized('Uusi verkkosivu'),
        summary: emptyLocalized('Julkaisimme päivitetyn sivuston.'),
        body: emptyLocalized('Uutisen sisältö. Muokkaa hallintapaneelissa.'),
        publishedAt: new Date().toISOString().slice(0, 10),
      },
    ],
    board: [
      {
        id: 'b-1',
        name: 'Chair Name',
        role: emptyLocalized('Puheenjohtaja'),
        email: 'puheenjohtaja@example.org',
      },
      {
        id: 'b-2',
        name: 'Treasurer Name',
        role: emptyLocalized('Rahastonhoitaja'),
      },
    ],
    sponsors: [{ id: 's-1', name: 'Partner Oy', href: 'https://example.com' }],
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
