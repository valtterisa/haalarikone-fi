'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  applyTheme,
  getStoredTheme,
  resolveTheme,
  type ThemePreference,
} from '@/lib/theme';
import {
  CaretDown,
  Check,
  DesktopIcon,
  MoonIcon,
  SunIcon,
} from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';

const OPTIONS: {
  value: ThemePreference;
  Icon: typeof SunIcon;
}[] = [
  { value: 'light', Icon: SunIcon },
  { value: 'dark', Icon: MoonIcon },
  { value: 'system', Icon: DesktopIcon },
];

type ThemeSwitcherProps = {
  instanceId: string;
};

export function ThemeSwitcher({ instanceId }: ThemeSwitcherProps) {
  const t = useTranslations('theme');
  const [preference, setPreference] = useState<ThemePreference>('system');
  const [resolvedDark, setResolvedDark] = useState(false);

  const sync = useCallback(() => {
    const stored = getStoredTheme();
    setPreference(stored);
    setResolvedDark(resolveTheme(stored) === 'dark');
  }, []);

  useEffect(() => {
    sync();
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onMediaChange = () => sync();
    media.addEventListener('change', onMediaChange);
    return () => media.removeEventListener('change', onMediaChange);
  }, [sync]);

  const selectTheme = (next: ThemePreference) => {
    applyTheme(next);
    setPreference(next);
    setResolvedDark(resolveTheme(next) === 'dark');
  };

  const activeOption = OPTIONS.find((o) => o.value === preference) ?? OPTIONS[2];
  const TriggerIcon = activeOption.Icon;
  const triggerId = `theme-switcher-trigger-${instanceId}`;
  const contentId = `theme-switcher-content-${instanceId}`;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          id={triggerId}
          type="button"
          variant="ghost"
          size="sm"
          data-testid={`theme-switcher-trigger-${instanceId}`}
          className="h-11 min-h-11 gap-1.5 px-2 text-muted-foreground hover:bg-transparent hover:text-foreground group data-[state=open]:bg-transparent data-[state=open]:text-foreground sm:gap-2 sm:px-2.5"
          aria-label={t('label')}
          aria-haspopup="menu"
          aria-controls={contentId}
          title={t('label')}
        >
          <TriggerIcon
            size={16}
            weight="regular"
            className="shrink-0"
            aria-hidden
          />
          <span className="sr-only">
            {t(activeOption.value)}
            {preference === 'system'
              ? ` (${resolvedDark ? t('dark') : t('light')})`
              : ''}
          </span>
          <CaretDown
            className="h-3.5 w-3.5 opacity-50 transition-transform duration-200 group-data-[state=open]:rotate-180"
            weight="regular"
            aria-hidden
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        id={contentId}
        align="end"
        sideOffset={8}
        onCloseAutoFocus={(e) => e.preventDefault()}
        className="w-48 rounded-xl border-border/60 p-1.5 shadow-overlay"
        aria-label={t('label')}
      >
        {OPTIONS.map(({ value, Icon }) => {
          const isActive = preference === value;
          return (
            <DropdownMenuItem
              key={value}
              data-testid={`theme-option-${value}-${instanceId}`}
              role="menuitemradio"
              aria-checked={isActive}
              onClick={() => selectTheme(value)}
              className={`cursor-pointer rounded-lg px-2.5 py-2.5 transition-colors focus:bg-green/10 ${
                isActive
                  ? 'bg-green/10 text-foreground'
                  : 'text-muted-foreground hover:bg-green/10 hover:text-foreground'
              }`}
            >
              <Icon className="mr-2.5 h-4 w-4 shrink-0" weight="regular" aria-hidden />
              <span className="flex-1 text-sm font-semibold">{t(value)}</span>
              {isActive && (
                <Check className="h-4 w-4 shrink-0 text-green" weight="regular" aria-hidden />
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}