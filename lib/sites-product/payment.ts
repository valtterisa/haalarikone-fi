/**
 * Payment provider interface for Haalarikone Sites.
 * TODO(Valtteri): Replace StubSitesPaymentProvider with Stripe or invoice workflow.
 */
export type PlanStatus = 'trial' | 'active' | 'past_due';

export type PaymentCheckoutResult = {
  provider: 'stub';
  message: string;
};

export interface SitesPaymentProvider {
  startCheckout(siteId: string): Promise<PaymentCheckoutResult>;
  activatePlan(siteId: string): Promise<PlanStatus>;
}

export class StubSitesPaymentProvider implements SitesPaymentProvider {
  async startCheckout(siteId: string): Promise<PaymentCheckoutResult> {
    return {
      provider: 'stub',
      message: `Stub checkout for site ${siteId}. No charge was made.`,
    };
  }

  async activatePlan(_siteId: string): Promise<PlanStatus> {
    return 'active';
  }
}

export function getSitesPaymentProvider(): SitesPaymentProvider {
  return new StubSitesPaymentProvider();
}
