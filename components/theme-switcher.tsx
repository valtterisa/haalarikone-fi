'use client';

import { Button } from '@/components/ui/button';
import { applyTheme, getStoredTheme, resolveTheme } from '@/lib/theme';
import { MoonIcon, SunIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';

export function ThemeSwitcher() {
  const t = useTranslations('theme');
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const sync = () => setIsDark(resolveTheme(getStoredTheme()) === 'dark');
    sync();
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  const onClick = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      if (event.shiftKey) {
        applyTheme('system');
        setIsDark(resolveTheme('system') === 'dark');
        return;
      }
      const next = isDark ? 'light' : 'dark';
      applyTheme(next);
      setIsDark(next === 'dark');
    },
    [isDark],
  );

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="h-11 min-h-11 w-11 px-0 text-muted-foreground hover:bg-transparent hover:text-foreground"
      aria-label={isDark ? t('light') : t('dark')}
      aria-pressed={isDark}
      title={t('label')}
      onClick={onClick}
    >
      <SunIcon
        size={16}
        weight="regular"
        className="hidden dark:inline-block"
        aria-hidden
      />
      <MoonIcon
        size={16}
        weight="regular"
        className="inline-block dark:hidden"
        aria-hidden
      />
    </Button>
  );
}