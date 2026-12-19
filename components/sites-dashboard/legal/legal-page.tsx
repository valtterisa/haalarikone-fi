import type { ReactNode } from 'react';
import { SITES_LEGAL } from '@/lib/sites-legal';

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-2xl py-6 text-[15px] leading-relaxed [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-bold [&_li]:mt-1 [&_ol]:ml-5 [&_ol]:list-decimal [&_p]:mt-3 [&_ul]:ml-5 [&_ul]:mt-2 [&_ul]:list-disc">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-green">Haalarikone Sites</p>
      <h1 className="mt-1 font-display text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Versio {SITES_LEGAL.version} · päivitetty {SITES_LEGAL.updated}
      </p>
      {children}
    </article>
  );
}

export function ProviderLine() {
  const { provider, businessId, contactEmail } = SITES_LEGAL;
  return (
    <>
      {provider}
      {businessId ? ` (Y-tunnus ${businessId})` : ''}, {contactEmail}
    </>
  );
}
