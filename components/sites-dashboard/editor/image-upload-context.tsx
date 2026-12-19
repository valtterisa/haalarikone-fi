'use client';

import { createContext, useContext } from 'react';

/** Uploads a file and resolves to its public URL. Absent in fixtures / static demos. */
export type ImageUploader = (file: File) => Promise<string>;

const ImageUploadContext = createContext<ImageUploader | null>(null);

export const ImageUploadProvider = ImageUploadContext.Provider;

export function useImageUploader(): ImageUploader | null {
  return useContext(ImageUploadContext);
}

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_EDGE = 2400;
const RESIZABLE = new Set(['image/jpeg', 'image/png', 'image/webp']);

/**
 * Shrink big photos before upload (phones produce 4000px+ / 10 MB images).
 * Keeps GIF/SVG/AVIF as they are. Throws a Finnish message for unusable files.
 */
export async function prepareImage(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('Valitse kuvatiedosto (JPG, PNG, WebP).');
  if (!RESIZABLE.has(file.type)) {
    if (file.size > MAX_BYTES) throw new Error('Kuva on liian suuri (yli 8 Mt).');
    return file;
  }
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error('Kuvaa ei voitu lukea.');
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= 1.5 * 1024 * 1024) {
    bitmap.close();
    return file;
  }
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/webp', 0.85),
  );
  if (!blob) throw new Error('Kuvan pienentäminen epäonnistui.');
  if (blob.size > MAX_BYTES) throw new Error('Kuva on liian suuri (yli 8 Mt).');
  return blob;
}
