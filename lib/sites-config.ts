/**
 * Haalarikone Sites product configuration.
 * TODO(Valtteri): Set the production interest / signup contact email.
 */
export const SITES_CONTACT_EMAIL = 'sites-interest@haalarikone.fi';

export const SITES_PRICING = {
  subscriptionYearlyEur: 99,
  doneForYouSetupEur: 500,
  customDevelopmentHourlyEur: 70,
  /**
   * When set, the premium exclusive theme card shows this yearly price (EUR).
   * While null, localized "ask for price" copy is shown instead.
   */
  premiumExclusiveThemeYearlyEur: null as number | null,
} as const;
