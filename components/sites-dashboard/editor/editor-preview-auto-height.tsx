'use client';

import { useEffect } from 'react';
import { usePuck } from '@puckeditor/core';

/** Puck custom layouts omit the stock Canvas wrapper; keep #preview-frame tall enough to scroll. */
export function EditorPreviewAutoHeight() {
  const { appState } = usePuck();
  const data = appState.data;

  useEffect(() => {
    function sync() {
      const frame = document.getElementById('preview-frame');
      if (!frame) return;
      let innerHeight = 0;
      if (frame instanceof HTMLIFrameElement) {
        innerHeight = frame.contentDocument?.documentElement?.scrollHeight ?? 0;
      } else {
        innerHeight = frame.scrollHeight;
      }
      const height = Math.max(innerHeight, 720);
      frame.style.minHeight = `${height}px`;
      const scaler = document.querySelector('[data-testid="editor-preview-scaler"]');
      const inner = scaler?.firstElementChild;
      if (scaler instanceof HTMLElement && inner instanceof HTMLElement) {
        const scale = Number(scaler.dataset.scale ?? '1');
        if (scale > 0 && scale <= 1) {
          const scaled = Math.max((inner.scrollHeight || height) * scale, 240);
          scaler.style.height = `${scaled}px`;
        }
      }
    }

    sync();
    const t0 = window.setTimeout(sync, 120);
    const t1 = window.setTimeout(sync, 600);
    const frame = document.getElementById('preview-frame');
    const ro = new ResizeObserver(() => sync());
    if (frame) ro.observe(frame);

    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      ro.disconnect();
    };
  }, [data]);

  return null;
}