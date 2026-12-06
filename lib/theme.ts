/** localStorage key (matches former next-themes default for existing visitors). */
export const THEME_STORAGE_KEY = 'theme';

export type ThemePreference = 'light' | 'dark' | 'system';

/**
 * Blocking script for root layout <head>: applies `.light` / `.dark` override classes
 * before first paint. When there is no stored preference, CSS `@media (prefers-color-scheme)`
 * drives the theme with no class on `<html>`.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var k='${THEME_STORAGE_KEY}',v=localStorage.getItem(k),r=document.documentElement;if(v==='light')r.classList.add('light');else if(v==='dark')r.classList.add('dark');}catch(e){}})();`;

export function getStoredTheme(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    if (value === 'light' || value === 'dark') return value;
  } catch {
    /* private mode */
  }
  return 'system';
}

export function resolveTheme(preference: ThemePreference): 'light' | 'dark' {
  if (preference === 'light') return 'light';
  if (preference === 'dark') return 'dark';
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(preference: ThemePreference): void {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  try {
    if (preference === 'light') {
      root.classList.add('light');
      localStorage.setItem(THEME_STORAGE_KEY, 'light');
    } else if (preference === 'dark') {
      root.classList.add('dark');
      localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    } else {
      localStorage.removeItem(THEME_STORAGE_KEY);
    }
  } catch {
    /* private mode */
  }
}