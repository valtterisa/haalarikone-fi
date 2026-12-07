'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function ImageUrlField({
  value,
  onChange,
  label = 'Kuva-URL',
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}) {
  const trimmed = value.trim();
  return (
    <div className="space-y-2">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://..."
        className="h-9 text-sm"
      />
      {trimmed ? (
        <div className="overflow-hidden rounded-lg border border-border bg-muted/40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={trimmed} alt="" className="max-h-36 w-full object-cover" />
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
          Liitä kuvan URL tai lataa myöhemmin mediakirjastosta.
        </p>
      )}
    </div>
  );
}
