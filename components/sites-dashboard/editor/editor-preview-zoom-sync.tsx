'use client';

import { useGetPuck, usePuck } from '@puckeditor/core';
import { useLayoutEffect } from 'react';

type PuckNodeSync = {
  nodes?: {
    syncNode: (id: string) => void;
  };
};

/** Re-sync Puck selection overlays after canvas scale / scroll changes. */
export function EditorPreviewZoomSync({ scale }: { scale: number }) {
  const getPuck = useGetPuck();
  const { selectedItem } = usePuck();

  useLayoutEffect(() => {
    const selectedId =
      selectedItem && typeof selectedItem.props === 'object' && selectedItem.props !== null
        ? (selectedItem.props as { id?: string }).id
        : undefined;

    document.querySelectorAll('[data-puck-block]').forEach((el) => {
      el.removeAttribute('data-hk-puck-selected');
    });
    if (typeof selectedId === 'string') {
      document
        .querySelector(`[data-puck-block="${selectedId}"]`)
        ?.setAttribute('data-hk-puck-selected', 'true');
      (getPuck() as PuckNodeSync).nodes?.syncNode?.(selectedId);
    }
  }, [getPuck, scale, selectedItem]);

  return null;
}