import { Link } from '@/i18n/routing';
import { GlobeHemisphereWest } from '@phosphor-icons/react/ssr';

type SitesOrgPromoProps = {
  title: string;
  description: string;
  linkLabel: string;
};

export function SitesOrgPromo({ title, description, linkLabel }: SitesOrgPromoProps) {
  return (
    <aside
      className="mt-8 rounded-xl border border-green/25 bg-green/5 p-5 sm:flex sm:items-center sm:gap-5 sm:p-6"
      data-testid="sites-org-promo"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-green/30 bg-background text-green">
        <GlobeHemisphereWest className="h-5 w-5" weight="regular" aria-hidden="true" />
      </div>
      <div className="mt-3 min-w-0 sm:mt-0">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        <Link
          href="/sites"
          className="mt-2 inline-flex text-sm font-semibold text-green underline-offset-4 transition hover:underline"
        >
          {linkLabel}
        </Link>
      </div>
    </aside>
  );
}
