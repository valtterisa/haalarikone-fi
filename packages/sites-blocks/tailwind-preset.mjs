/**
 * Tailwind tokens for Haalarikone Sites. Every value is a CSS variable set by
 * the site's theme (see `SITE_THEME_PRESETS` in @haalarikone/sites-shared),
 * so `bg-site-card rounded-site shadow-site` follows whichever theme is chosen.
 * Used by both the Astro template and the Next.js editor.
 */
/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        site: {
          paper: 'var(--paper)',
          card: 'var(--card)',
          ink: 'var(--ink)',
          muted: 'var(--muted-ink)',
          rule: 'var(--rule)',
          line: 'var(--hk-line)',
          brand: 'var(--brand-solid)',
          overall: 'var(--overall)',
          'on-overall': 'var(--on-overall)',
        },
      },
      borderRadius: {
        site: 'var(--hk-radius)',
        'site-btn': 'var(--hk-btn-radius)',
      },
      borderWidth: {
        site: 'var(--hk-border)',
      },
      boxShadow: {
        site: 'var(--hk-shadow)',
        'site-hover': 'var(--hk-shadow-hover)',
      },
      fontFamily: {
        'site-display': 'var(--hk-font-display)',
        'site-body': 'var(--hk-font-body)',
      },
    },
  },
};
