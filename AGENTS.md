# Pulso Esportivo: design rules

- Use the Pulso Esportivo name and its original pulse mark across the interface; do not reproduce another sports site's branding or screen copy.
- Use Inter Variable, dark glass surfaces, restrained yellow emphasis, readable contrast, and consistent 8 to 12 px corner radii.
- Keep navigation visibly selected and accessible with `aria-current`; use at least 42 px controls, `aria-pressed` for selected filters, and a clear keyboard focus ring.
- Long filter groups scroll inside their own container; never let them create horizontal page scrolling on mobile.
- Keep team/player logos and photos sourced from the available ESPN fields or documented ESPN CDN fallbacks. Preserve image sizing and fallback initials.
- Do not invent statistics or odds. Do not add betting actions or betting markets.
- Check all routes at desktop and 375 px mobile width after UI changes. Run `npm run typecheck` and `npm run build` before publishing.
