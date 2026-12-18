import { SITES_CONTACT_EMAIL } from '@/lib/sites-config';

export function buildSitesInterestMailto(options: { subject: string; body?: string }): string {
  const params = new URLSearchParams();
  params.set('subject', options.subject);
  if (options.body) {
    params.set('body', options.body);
  }
  const query = params.toString();
  return query ? `mailto:${SITES_CONTACT_EMAIL}?${query}` : `mailto:${SITES_CONTACT_EMAIL}`;
}

export function formatSitesPremiumPrice(
  premiumYearlyEur: number | null,
  askForPriceLabel: string,
): string {
  if (premiumYearlyEur === null) {
    return askForPriceLabel;
  }
  return `${premiumYearlyEur} €`;
}
