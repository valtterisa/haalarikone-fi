'use client';

import { useEffect, useState } from 'react';

export function useEditorPreviewScale(designWidth: number) {
  const [shellEl, setShellEl] = useState<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!shellEl) return;
    const update = () => {
      const available = shellEl.clientWidth;
      if (!available) return;
      setScale(Math.min(1, available / designWidth));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(shellEl);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [shellEl, designWidth]);

  return { shellRef: setShellEl, shellEl, scale, designWidth };
}