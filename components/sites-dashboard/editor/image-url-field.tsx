'use client';

import { ImageBroken, ImageSquare, X } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState } from 'react';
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
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [failed, setFailed] = useState(false);

  // Reset the error state whenever the URL changes.
  useEffect(() => setFailed(false), [trimmed]);

  return (
    <div className="space-y-2">
      {label ? (
        <Label htmlFor={inputId} className="text-xs font-medium text-muted-foreground">
          {label}
        </Label>
      ) : null}
      {trimmed && !failed ? (
        <div className="group relative overflow-hidden rounded-lg border border-border bg-muted/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={trimmed}
            alt=""
            className="aspect-[16/9] w-full object-cover"
            onError={() => setFailed(true)}
          />
          <button
            type="button"
            title="Poista kuva"
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100 focus:opacity-100"
            onClick={() => onChange('')}
          >
            <X className="h-3.5 w-3.5" weight="bold" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="flex w-full flex-col items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground hover:border-green/40 hover:bg-muted/30"
          onClick={() => inputRef.current?.focus()}
        >
          {failed ? (
            <>
              <ImageBroken className="h-5 w-5 text-amber-600" />
              <span className="font-medium text-foreground">Kuvaa ei voitu ladata</span>
              <span>
                Tarkista osoite. Sivulla näytetään sillä välin järjestön väreissä oleva tausta.
              </span>
            </>
          ) : (
            <>
              <ImageSquare className="h-5 w-5" />
              <span>Ei kuvaa — sivulla näytetään järjestön väreissä oleva tausta.</span>
              <span className="font-semibold text-foreground">Liitä kuvan osoite alle</span>
            </>
          )}
        </button>
      )}
      <Input
        id={inputId}
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://…/kuva.jpg"
        className="h-8 text-xs"
        inputMode="url"
      />
    </div>
  );
}
