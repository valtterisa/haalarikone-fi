'use client';

import { CircleNotch, ImageBroken, ImageSquare, UploadSimple, X } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { prepareImage, useImageUploader } from './image-upload-context';

export function ImageUrlField({
  value,
  onChange,
  label,
  compact = false,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  /** Smaller preview, for lists such as the gallery. */
  compact?: boolean;
}) {
  const trimmed = value.trim();
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const upload = useImageUploader();

  // Reset the error state whenever the URL changes.
  useEffect(() => setFailed(false), [trimmed]);

  async function handleFile(file: File | undefined) {
    if (!file || !upload) return;
    setError(null);
    setBusy(true);
    try {
      const blob = await prepareImage(file);
      const url = await upload(
        blob instanceof File ? blob : new File([blob], 'image.webp', { type: blob.type }),
      );
      onChange(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Lataus epäonnistui.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  const dropProps = upload
    ? {
        onDragOver: (e: React.DragEvent) => {
          e.preventDefault();
          setDragOver(true);
        },
        onDragLeave: () => setDragOver(false),
        onDrop: (e: React.DragEvent) => {
          e.preventDefault();
          setDragOver(false);
          void handleFile(e.dataTransfer.files?.[0]);
        },
      }
    : {};

  return (
    <div className="space-y-2" {...dropProps}>
      {label ? (
        <Label htmlFor={inputId} className="text-xs font-medium text-muted-foreground">
          {label}
        </Label>
      ) : null}
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
      {busy ? (
        <div
          className={cn(
            'flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-muted/30 text-xs text-muted-foreground',
            compact ? 'py-4' : 'aspect-[16/9]',
          )}
        >
          <CircleNotch className="h-4 w-4 animate-spin" /> Ladataan kuvaa…
        </div>
      ) : trimmed && !failed ? (
        <div
          className={cn(
            'group relative overflow-hidden rounded-lg border bg-muted/30',
            dragOver ? 'border-green' : 'border-border',
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={trimmed}
            alt=""
            className={cn('w-full object-cover', compact ? 'aspect-[3/2]' : 'aspect-[16/9]')}
            onError={() => setFailed(true)}
          />
          <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
            {upload ? (
              <button
                type="button"
                title="Vaihda kuva"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white"
                onClick={() => fileRef.current?.click()}
              >
                <UploadSimple className="h-3.5 w-3.5" weight="bold" />
              </button>
            ) : null}
            <button
              type="button"
              title="Poista kuva"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white"
              onClick={() => onChange('')}
            >
              <X className="h-3.5 w-3.5" weight="bold" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className={cn(
            'flex w-full flex-col items-center gap-1.5 rounded-lg border border-dashed px-3 text-center text-xs text-muted-foreground transition hover:border-green/40 hover:bg-muted/30',
            compact ? 'py-4' : 'py-6',
            dragOver ? 'border-green bg-green/5' : 'border-border',
          )}
          onClick={() =>
            upload ? fileRef.current?.click() : document.getElementById(inputId)?.focus()
          }
        >
          {failed ? (
            <>
              <ImageBroken className="h-5 w-5 text-amber-600" />
              <span className="font-medium text-foreground">Kuvaa ei voitu ladata</span>
              <span>Tarkista osoite tai lataa kuva uudelleen.</span>
            </>
          ) : (
            <>
              {upload ? <UploadSimple className="h-5 w-5" /> : <ImageSquare className="h-5 w-5" />}
              <span className="font-semibold text-foreground">
                {upload ? 'Lataa kuva' : 'Liitä kuvan osoite alle'}
              </span>
              {upload ? <span>tai raahaa tiedosto tähän · JPG, PNG, WebP</span> : null}
            </>
          )}
        </button>
      )}
      {error ? (
        <p className="text-[11px] font-medium text-red-600" role="alert">
          {error}
        </p>
      ) : null}
      <Input
        id={inputId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={upload ? 'tai liitä osoite: https://…/kuva.jpg' : 'https://…/kuva.jpg'}
        className="h-8 text-xs"
        inputMode="url"
      />
    </div>
  );
}
