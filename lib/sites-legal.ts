/**
 * Facts the Sites legal documents refer to. TODO(Valtteri): fill in before launch and
 * have the terms + DPA reviewed by a lawyer; the texts are drafts written for a small
 * Finnish SaaS serving registered associations (ry).
 */
export const SITES_LEGAL = {
  /** Keep in sync with TERMS_VERSION in convex/sites/mutations.ts. */
  version: '2026-12',
  updated: '19.12.2026',
  provider: 'Haalarikone', // TODO: legal name of the operator (toiminimi / Oy)
  businessId: '', // TODO: Y-tunnus
  contactEmail: 'sites@haalarikone.fi', // TODO: confirm address
  /** Sub-processors named in the DPA. */
  subProcessors: [
    {
      name: 'Convex, Inc.',
      purpose: 'Tietokanta, kirjautuminen ja tiedostojen tallennus',
      location: 'Yhdysvallat / EU (valitun alueen mukaan)',
    },
    {
      name: 'Cloudflare, Inc.',
      purpose: 'Sivustojen jakelu, välimuisti, omat domainit ja sähköpostin lähetys',
      location: 'Maailmanlaajuinen verkko (EU–US Data Privacy Framework)',
    },
  ],
} as const;
