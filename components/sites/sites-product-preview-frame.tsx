import Link from 'next/link';

/** Framed browser mockup for marketing (Quickshops / Drophost style). */
export function SitesProductPreviewFrame() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div
        className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-green/25 via-transparent to-green/10 blur-2xl"
        aria-hidden
      />
      <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-background shadow-[0_32px_80px_-24px_rgba(0,0,0,0.35)]">
        <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-green/80" />
          <p className="ml-2 truncate text-xs text-muted-foreground">yhdistys.sites-preview</p>
        </div>
        <div className="relative aspect-[4/3] bg-slate-950">
          <div
            className="absolute inset-0 opacity-90"
            style={{
              background:
                'linear-gradient(125deg, #0f4c81 0%, #1e293b 45%, #020617 100%), url(https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80) center/cover',
              backgroundBlendMode: 'overlay',
            }}
          />
          <div className="relative flex h-full flex-col justify-end p-6 text-white">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">
              Esimerkki
            </p>
            <p className="font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
              Opiskelijaelämää, <span className="text-green">yhteenkuuluvuutta</span> ja rohkeita
              projekteja
            </p>
            <Link
              href="/sites-dashboard/sites/new"
              className="mt-4 inline-flex w-fit rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-900"
            >
              Kokeile editoria
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
