import { describe, expect, it } from 'vitest';
import { THEME_INIT_SCRIPT, THEME_STORAGE_KEY } from './theme';

describe('theme init script', () => {
  it('references the storage key and only adds override classes', () => {
    expect(THEME_INIT_SCRIPT).toContain(THEME_STORAGE_KEY);
    expect(THEME_INIT_SCRIPT).toContain("classList.add('light')");
    expect(THEME_INIT_SCRIPT).toContain("classList.add('dark')");
    expect(THEME_INIT_SCRIPT).not.toContain('matchMedia');
  });
});