# Org site visual base — third-party licenses

Haalarikone Sites org templates adapt patterns and section structure from these **permissively licensed** Astro/Tailwind projects. We do **not** copy their logos, demo copy, or brand assets.

## Primary base: [AstroWind](https://github.com/arthelokyo/astrowind) (MIT)

- **Why:** Production-grade marketing sections (hero, bento-style feature grids, card lists, CTA bands, dark mode tokens), used by thousands of forks; closest open match to Drophost/Quickshops marketing density while staying club-friendly when recolored with org haalari tokens.
- **What we ported:** Section rhythm, card elevation, container widths, CTA pill patterns, and footer density — implemented in `@haalarikone/sites-blocks` (React + shared CSS), not a full AstroWind fork.
- **License:** MIT — Copyright (c) onWidget / AstroWind contributors. Full text: https://github.com/arthelokyo/astrowind/blob/main/LICENSE.md

## Secondary reference: [Accessible Astro Starter](https://github.com/incluud/accessible-astro-starter) (MIT)

- **Why:** Strong accessibility defaults and editorial typography; informs the `editorial` preset (Fraunces + calm contrast).
- **What we ported:** Heading/body pairing and contrast-first card surfaces.

## Presets mapping

| Preset      | Base influence                              |
| ----------- | ------------------------------------------- |
| `bold`      | AstroWind hero + card grid density          |
| `editorial` | Accessible Astro typography rhythm          |
| `playful`   | AstroWind widgets + haalari patch fallbacks |

When shipping a customer site, replace Unsplash demo media and verify org-owned photos and logos.
