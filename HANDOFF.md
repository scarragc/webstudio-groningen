# Handoff

## Demo-websites (december 2026)

### Batch 3 — 23 december 2026 (kwaliteitsupgrade + compliance)

Drie demo-websites volledig herschreven naar agency-niveau. Elk bestand is zelfstandig HTML met inline CSS en vanilla JS (geen externe dependencies behalve Google Fonts). Mobile-first, noindex/nofollow, WebStudio Groningen promobalk.

| Map | Bedrijf | Type | Stijl |
|-----|---------|------|-------|
| `demo/car-refresh/` | Car Refresh | Autopoetsbedrijf/detailing, Groningen | Donker luxe editorial — Playfair Display italic + Inter, full-bleed hero met gradient overlay, interactieve behandelingkiezer (4 tabs, asymmetrisch 8/4 grid), editorial fotogrid, genummerde werkwijze, sticky mobiele balk |
| `demo/trimsalon-knipwoef/` | Trimsalon KnipWoef | Hondentrimsalon, Groningen | Warm licht editorial — Instrument Serif + Instrument Sans, grote hondenfotografie, editorial asymmetrisch blok (foto + genummerde punten), interactieve behandeling-tabs, Google-trustband (4,9/5), scroll-reveals |
| `demo/boodys-trimsalon/` | Boody's Trimsalon | Hondentrimsalon, Lewenborg | Boutique groen/crème — Fraunces + DM Sans, asymmetrisch bento-grid, FAQ-accordion met aria-controls, Lewenborg-focus, Google-reviews (4,4/5), Facebook-integratie, tactiele knoppen |

### Gemeenschappelijke kenmerken

- WhatsApp- en belknoppen, Google Maps routelinks
- Sticky mobiele Bel/WhatsApp-balk (alleen op mobiel)
- Scroll-reveal als progressive enhancement (content standaard zichtbaar, JS voegt `js-reveal` klasse toe, IntersectionObserver met threshold 0, fallback na 2,5s; respecteert prefers-reduced-motion)
- Skip-link naar hoofdinhoud, `<main>` landmark
- Geen prijzen, openingstijden, reviews, e-mailadressen of verzonnen gegevens
- Alle afbeeldingen: object-fit:cover, Nederlandse alt-teksten, loading=lazy (behalve hero), width/height-attributen
- 4.5:1 contrastverhouding, focus-visible states, cursor:pointer, keyboard-navigatie
- ARIA: tablist/tab/tabpanel op behandeling-tabs, aria-expanded/aria-controls op FAQ en navigatie
- Drie volledig visueel verschillende designs met eigen fontcombinaties en kleurwerelden

### Pre-launch compliance (23 december 2026)

1. **Privacy**: `/privacy/index.html` aangemaakt met privacyverklaring (geen tracking-cookies, Google Fonts melding, contactgegevens-gebruik, rechten). Link in footer van `index.html`.
2. **Formulieren**: Geen formulieren aanwezig op index.html of demo's; geen actie nodig.
3. **Toegankelijkheid**: Skip-link, `<main>` landmark, alt op alle afbeeldingen, focus-visible, aria-expanded/aria-controls op alle interactieve elementen (tabs, accordions, mobiele navigatie) op alle 5 pagina's + privacy.
4. **Rechten**: Alleen lokale afbeeldingen (logo.jpg, favicon.svg, demo/*/img/*.jpg) en Google Fonts. Geen externe afbeeldingen.
5. **Claims**: index.html: €350 eenmalig + €35/mnd optioneel (echt). Demo's: geen prijzen, geen verzonnen gegevens.
6. **Contact**: index.html toont 06 4469 1038, wa.me/31644691038, webstudiogroningen@outlook.com, "Groningen & omgeving", en hoe het werkt (gratis demo → akkoord → €350 eenmalig, €35/mnd optioneel).
