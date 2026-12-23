# Handoff

## Demo-websites (december 2026)

### Batch 3 — 23 december 2026 (kwaliteitsupgrade)

Drie demo-websites volledig herschreven naar agency-niveau. Elk bestand is zelfstandig HTML met inline CSS en vanilla JS (geen externe dependencies behalve Google Fonts). Mobile-first, noindex/nofollow, WebStudio Groningen promobalk.

| Map | Bedrijf | Type | Stijl |
|-----|---------|------|-------|
| `demo/car-refresh/` | Car Refresh | Autopoetsbedrijf/detailing, Groningen | Donker luxe editorial — Playfair Display italic + Inter, full-bleed hero met gradient overlay, interactieve behandelingkiezer (4 tabs), asymmetrische fotogrid, genummerde werkwijze, sticky mobiele balk |
| `demo/trimsalon-knipwoef/` | Trimsalon KnipWoef | Hondentrimsalon, Groningen | Warm licht editorial — Instrument Serif + Instrument Sans, grote hondenfotografie, organische vormen, interactieve behandeling-tabs, Google-trustband (4,9/5), scroll-reveals |
| `demo/boodys-trimsalon/` | Boody's Trimsalon | Hondentrimsalon, Lewenborg | Boutique groen/crème — Fraunces + DM Sans, asymmetrisch bento-grid, FAQ-accordion, Lewenborg-focus, Google-reviews (4,4/5), Facebook-integratie, tactiele knoppen |

### Gemeenschappelijke kenmerken

- WhatsApp- en belknoppen, Google Maps routelinks
- Sticky mobiele Bel/WhatsApp-balk (alleen op mobiel)
- Scroll-reveal animaties via IntersectionObserver (respecteert prefers-reduced-motion)
- Geen prijzen, openingstijden, reviews, e-mailadressen of verzonnen gegevens
- Alle afbeeldingen: object-fit:cover, Nederlandse alt-teksten, loading=lazy (behalve hero), width/height-attributen
- 4.5:1 contrastverhouding, focus-states, cursor:pointer, keyboard-navigatie
- Drie volledig visueel verschillende designs met eigen fontcombinaties en kleurwerelden
