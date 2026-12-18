import type { SiteBlock } from '@haalarikone/sites-shared';
import { cn } from '@/lib/utils';

/** Tiny grey wireframe of each block, so the library reads at a glance. */
export function BlockThumb({ type, className }: { type: SiteBlock['type']; className?: string }) {
  const bar = 'rounded-[2px] bg-current';
  return (
    <div
      className={cn(
        'flex h-11 w-16 shrink-0 flex-col justify-center gap-[3px] overflow-hidden rounded-md border border-border bg-muted/60 p-1.5 text-muted-foreground/45',
        className,
      )}
      aria-hidden
    >
      {type === 'hero' ? (
        <div className="flex h-full flex-col justify-center gap-[3px] rounded-[3px] bg-green/25 p-1 text-green">
          <div className={cn(bar, 'h-1.5 w-9')} />
          <div className={cn(bar, 'h-1 w-7 opacity-60')} />
          <div className={cn(bar, 'mt-0.5 h-1.5 w-4 rounded-full')} />
        </div>
      ) : null}
      {type === 'featuredEvent' ? (
        <div className="flex h-full gap-1">
          <div className="w-1/2 rounded-[3px] bg-current" />
          <div className="flex flex-1 flex-col justify-center gap-[3px]">
            <div className="h-2 w-2 rounded-[2px] bg-green" />
            <div className={cn(bar, 'h-1 w-full')} />
            <div className={cn(bar, 'h-1 w-2/3')} />
          </div>
        </div>
      ) : null}
      {type === 'membershipBand' ? (
        <div className="flex h-full items-center justify-between rounded-[3px] bg-green/70 px-1 text-white">
          <div className="flex flex-col gap-[3px]">
            <div className={cn(bar, 'h-1.5 w-6')} />
            <div className={cn(bar, 'h-1 w-4 opacity-70')} />
          </div>
          <div className="h-2 w-3 rounded-full bg-white" />
        </div>
      ) : null}
      {type === 'richText' ? (
        <>
          <div className={cn(bar, 'h-1.5 w-7')} />
          <div className={cn(bar, 'h-1 w-full')} />
          <div className={cn(bar, 'h-1 w-full')} />
          <div className={cn(bar, 'h-1 w-2/3')} />
        </>
      ) : null}
      {type === 'cta' ? (
        <div className="flex h-full flex-col justify-center gap-[3px] rounded-[3px] border border-green/50 p-1">
          <div className={cn(bar, 'h-1 w-8')} />
          <div className="h-1.5 w-4 rounded-full bg-green" />
        </div>
      ) : null}
      {type === 'eventList' || type === 'newsList' ? (
        <div className="grid h-full grid-cols-3 gap-[3px]">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col gap-[2px]">
              <div className="flex-1 rounded-[2px] bg-current" />
              <div className={cn(bar, 'h-1 w-full')} />
            </div>
          ))}
        </div>
      ) : null}
      {type === 'boardGrid' ? (
        <div className="grid h-full grid-cols-3 items-center gap-[3px]">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col items-center gap-[2px]">
              <div className="h-3 w-3 rounded-full bg-green/60" />
              <div className={cn(bar, 'h-1 w-full')} />
            </div>
          ))}
        </div>
      ) : null}
      {type === 'sponsorLogos' ? (
        <div className="flex h-full items-center justify-center gap-[3px]">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-3 w-3.5 rounded-[2px] border border-current" />
          ))}
        </div>
      ) : null}
      {type === 'contact' ? (
        <div className="flex h-full gap-1">
          <div className="flex flex-1 flex-col justify-center gap-[3px]">
            <div className={cn(bar, 'h-1 w-full')} />
            <div className="h-1.5 w-5 rounded-full bg-green" />
          </div>
          <div className="w-1/2 rounded-[3px] bg-current" />
        </div>
      ) : null}
      {type === 'faq' ? (
        <>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-[2px] border border-current px-0.5"
            >
              <div className={cn(bar, 'h-1 w-6')} />
              <div className="text-[6px] leading-none text-green">+</div>
            </div>
          ))}
        </>
      ) : null}
      {type === 'imageGallery' ? (
        <div className="grid h-full grid-cols-3 grid-rows-2 gap-[2px]">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="rounded-[2px] bg-current" />
          ))}
        </div>
      ) : null}
    </div>
  );
}
