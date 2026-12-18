'use client';

import type { LocalizedString } from '@haalarikone/sites-shared';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function LocalizedInput({
  label,
  value,
  onChange,
  multiline,
}: {
  label: string;
  value: LocalizedString;
  onChange: (next: LocalizedString) => void;
  multiline?: boolean;
}) {
  const locales = [
    { key: 'fi' as const, name: 'FI' },
    { key: 'en' as const, name: 'EN' },
    { key: 'sv' as const, name: 'SV' },
  ];

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {locales.map((loc) => (
          <div key={loc.key} className="space-y-1">
            <Label className="text-xs text-muted-foreground">{loc.name}</Label>
            {multiline ? (
              <textarea
                className="min-h-[72px] w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                value={value[loc.key]}
                onChange={(e) => onChange({ ...value, [loc.key]: e.target.value })}
              />
            ) : (
              <Input
                value={value[loc.key]}
                onChange={(e) => onChange({ ...value, [loc.key]: e.target.value })}
              />
            )}
          </div>
        ))}
      </div>
    </fieldset>
  );
}
