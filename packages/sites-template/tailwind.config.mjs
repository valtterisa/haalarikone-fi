import sitesPreset from '../sites-blocks/tailwind-preset.mjs';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}',
    '../sites-blocks/src/**/*.{tsx,ts}',
  ],
  presets: [sitesPreset],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans Variable"', '"DM Sans"', 'system-ui', 'Segoe UI', 'sans-serif'],
        display: ['"DM Sans Variable"', '"DM Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};