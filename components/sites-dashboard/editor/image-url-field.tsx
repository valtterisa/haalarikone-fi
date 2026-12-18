'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function ImageUrlField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}) {
  const trimmed = value.trim();
  return (
    <div className="space-y-2">
      {label ? (
        <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      ) : null}
      {trimmed ? (
        <button
          type="button"
          className="group relative block w-full overflow-hidden rounded-lg border border-border bg-muted/30 text-left"
          onClick={() => {
            const next = window.prompt('Kuva-URL', trimmed);
            if (next !== null) onChange(next);
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={trimmed} alt="" className="aspect-[16/9] w-full object-cover" />
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 py-2 text-[10px] font-medium text-white opacity-0 transition group-hover:opacity-100">
            Vaihda kuva-URL
          </span>
        </button>
      ) : (
        <button
          type="button"
          className="w-full rounded-lg border border-dashed border-border px-3 py-8 text-center text-xs text-muted-foreground hover:border-green/40 hover:bg-muted/30"
          onClick={() => {
            const next = window.prompt('Kuva-URL');
            if (next) onChange(next);
          }}
        >
          Lisää kuva-URL
        </button>
      )}
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://..."
        className="h-8 text-xs"
      />
    </div>
  );
}
