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

### Batch 4 — 23 december 2026 (publieke showcases upgrade)

Drie publieke voorbeeldpagina's opgewaardeerd naar agency-niveau (€2.500-klasse). Elk bestand is zelfstandig HTML met inline CSS en vanilla JS (geen externe dependencies behalve Google Fonts). Mobile-first, noindex/nofollow, WebStudio Groningen promobalk. Ontwerp gestuurd door ui-ux-pro-max design system search + unslop-regels.

| Map | Naam | Type | Stijl |
|-----|------|------|-------|
| `voorbeelden/salon/` | Voorbeeld Salon Groningen | Schoonheidssalon | Warm editorial luxe — Playfair Display + Inter, full-bleed hero met gradient overlay, editorial asymmetrische split, interactieve behandeling-tabs (3 categorieën, role=tablist/tab/tabpanel, pijltjestoetsen), asymmetrische fotogrid, scroll-reveals |
| `voorbeelden/garage/` | Voorbeeld Garage Groningen | Autogarage | Licht staalgrijs modern — Space Grotesk + Inter, asymmetrische hero (tekst + foto split), interactieve dienstenkiezer APK/Onderhoud/Reparatie/Banden (role=tablist, 7fr+5fr grid), verticale genummerde werkwijze met verbindingslijn, editorial fotomoment |
| `voorbeelden/barbershop/` | Voorbeeld Barbershop Groningen | Barbershop | Klassiek-modern ambachtelijk — DM Serif Display + DM Sans, sterk typografisch contrast, full-bleed hero, asymmetrische editorial showcase, genummerde diensten, uitklapbare FAQ-accordion (4 vragen, aria-expanded/aria-controls), editorial detailband |

#### Gemeenschappelijke kenmerken (voorbeelden)

- Alle 4 lokale foto's per pagina ingezet met object-fit:cover, width/height, Nederlandse alt-teksten, loading=lazy (behalve hero)
- Scroll-reveal als progressive enhancement (content standaard zichtbaar, JS voegt `js-reveal` klasse toe, IntersectionObserver met threshold 0, fallback na 2,5s; respecteert prefers-reduced-motion)
- Skip-link naar hoofdinhoud, `<main id="main">` landmark
- Sticky promobalk: "Voorbeeldwebsite door WebStudio Groningen" met teruglink naar /
- Fictieve data: Voorbeeldstraat 12, 050 000 0000; "Openingstijden en afspraken: neem contact op"
- Geen prijzen, e-mailadressen, reviews, KvK/btw, €-tekens of verzonnen claims
- 4.5:1 contrastverhouding, :focus-visible, keyboard-navigatie, ARIA op alle interactieve elementen
- Drie volledig visueel verschillende designs (geen generieke kaarten-met-icooncirkels)

### Pre-launch compliance (23 december 2026)

1. **Privacy**: `/privacy/index.html` aangemaakt met privacyverklaring (geen tracking-cookies, Google Fonts melding, contactgegevens-gebruik, rechten). Link in footer van `index.html`.
2. **Formulieren**: Geen formulieren aanwezig op index.html of demo's; geen actie nodig.
3. **Toegankelijkheid**: Skip-link, `<main>` landmark, alt op alle afbeeldingen, focus-visible, aria-expanded/aria-controls op alle interactieve elementen (tabs, accordions, mobiele navigatie) op alle 5 pagina's + privacy.
4. **Rechten**: Alleen lokale afbeeldingen (logo.jpg, favicon.svg, demo/*/img/*.jpg) en Google Fonts. Geen externe afbeeldingen.
5. **Claims**: index.html: €350 eenmalig + €35/mnd optioneel (echt). Demo's: geen prijzen, geen verzonnen gegevens.
6. **Contact**: index.html toont 06 4469 1038, wa.me/31644691038, webstudiogroningen@outlook.com, "Groningen & omgeving", en hoe het werkt (gratis demo → akkoord → €350 eenmalig, €35/mnd optioneel).

## Aanvraagformulier `/aanvraag/` (24 december 2026)

Intakeformulier voor klanten: `aanvraag/index.html`, `aanvraag.css`, `aanvraag.js`. Staat op noindex. Sinds de homepage-upgrade linken de knoppen ‘Gratis demo aanvragen’ op de homepage ernaartoe.

- Geen cookies of tracking. Sinds 26 december 2026 wordt de aanvraag bij ‘versturen’ ook opgeslagen via `POST /api/intake` (zie Beheerpaneel). De ingevulde tekst gaat naar de WhatsApp- of mail-app van de klant (`wa.me/31644691038`, `mailto:webstudiogroningen@outlook.com`), of naar het klembord.
- Verplicht: bedrijfsnaam en naam (ook bij "Kopieer overzicht").
- Lange berichten (WhatsApp-URL > 4000, mailto > 1800 tekens) worden gekopieerd; de app opent met een korte tekst.
- Prijzen staan vast in de HTML: €350 eenmalig en €35/mnd, gelijk aan de homepage. Bij een prijswijziging beide aanpassen.

## Homepage-upgrade (25 december 2026)

- Bestanden: `index.html`, `style.css`, `script.js`, `assets/homepage-previews/`.
- Navy hero met browser/telefoon-preview (tabs), tijdlijn in 4 stappen, nieuwe voorbeeldkaarten, prijskaarten en FAQ. Werkt zonder JS en met reduced motion.
- Prijs staat nu als "€350 eenmalig" (was "vanaf €350").
- De previews zijn eigen screenshots van `/voorbeelden/*` (zonder de promobalk). Na wijzigingen daar opnieuw maken.
- FAQ-antwoorden en prijzen staan vast in `index.html`.

### Deploy

- GitHub Pages deployt automatisch na een push naar `main`.
- **Cloudflare Pages (webstudiogroningen.pages.dev) deployt niet automatisch.** Gebruik `/root/hop168-deploy.sh` op de server (zie Beheerpaneel). Niet meer via het dashboard uploaden en niet `wrangler pages deploy .`: dan ontbreken de Functions of komen interne bestanden online.

## Upgrade voorbeeldpagina's (25 december 2026)

- `voorbeelden/{salon,garage,barbershop}/index.html` opnieuw vormgegeven op het niveau van de homepage. Vervangt de stijlbeschrijving uit Batch 4; teksten, foto's en fictieve gegevens zijn gelijk gebleven op kleine taalcorrecties en korte toevoegingen na (dienstenstrook, adresregel, contactlink onder behandelingen en diensten).
- Salon: lichte hero met boogvormige foto. Garage: technisch raster, afgeschuinde foto's, dienstenstrook en vier werkstappen. Barbershop: donkere hero, contactregel en sticky foto bij de diensten.
- Elke pagina blijft een zelfstandig HTML-bestand. Header, promobalk, menu, tabs/FAQ en reveals zijn in de drie bestanden gelijk opgezet: een wijziging daarin op alle drie doorvoeren.
- Knop rechtsboven opgelost (`.head-inner a.nav-cta`, buiten `.nav-links`). Contrast: salon 6,7:1, garage 5,9:1, barbershop 9,2:1; ook op mobiel zichtbaar.
- Promobalk linkt naar `../../` en `../../aanvraag/` en scrolt nu mee weg; alleen de header blijft staan. De links staan ook in de footer.
- Zonder JavaScript zijn menu, alle tabpanelen en alle FAQ-antwoorden zichtbaar.
- Homepage-previews opnieuw gemaakt: desktop 1200x750 (viewport 1280x800), card 720x450, mobiel 420x840 (viewport 390x780), zonder `.ws-bar`. Voor salon en garage is de herohoogte bij de desktopopname opgerekt tot de viewport.
- Cloudflare Pages moet nog handmatig geüpload worden (zie Deploy hierboven).

## Animaties voorbeeldpagina's (25 december 2026)

- Alleen `voorbeelden/{salon,garage,barbershop}/index.html`, pure CSS en vanilla JS. Het gedeelde blok staat onder `/* ---- beweging` en is in de drie bestanden gelijk, net als het script: wijzigingen op alle drie doorvoeren.
- Overal: gestaffelde hero-entree, voortgangsbalk (`.progress`, kleur via `--progress`), scroll-reveals (`.reveal` met `--i` voor stagger), shine en tik-schaal op CTA-knoppen.
- Salon: zwevend detailbeeld, blush-gloed, schuivende tabwissel. Garage: accentlijn en shimmer op de dienstenstrook, pulserende stip, schuivende tab-indicator, lift op de werkstappen. Barbershop: gouden gloed, Ken Burns, onderstreping op de diensten, FAQ met hoogte- en opacity-overgang.
- Zonder JS is alles zichtbaar. Met `prefers-reduced-motion` staat alles stil en is de voortgangsbalk verborgen. Zonder IntersectionObserver of bij een scriptfout (2,5s) blijven de reveals zichtbaar.
- Tabverschuiving bewust 20px: meer dan de containermarge van 24px geeft horizontale overflow op mobiel.
- Homepage-previews niet opnieuw gemaakt (de stilstaande weergave is gelijk).
- Cloudflare Pages moet nog handmatig geüpload worden (zie Deploy hierboven).

## Scrolltide-upgrade: scroll-momenten (25 december 2026)

Gebouwd op de patronen van de Scrolltide AI Studio-skill, in plain HTML/CSS/JS (geen libraries, geen build-stap).

| Pagina | Sectie | Moment |
|--------|--------|--------|
| `/` | `#hoe-het-werkt` | Een website bouwt zichzelf in vier stappen: schets, demo, finetunen, live |
| `voorbeelden/salon/` | `#sfeer` | Boogvenster gaat open, tweede foto schuift erin |
| `voorbeelden/garage/` | `#controle` (nieuw) | Diagnosescan over de werkplaatsfoto, vier diensten lichten op |
| `voorbeelden/barbershop/` | `#bezoek` (nieuw, vervangt de fotoband) | Zijwaartse reel met vier foto's |

- De functie `scene()` is op alle vier de pagina's gelijk (`script.js` en inline op de voorbeelden): wijzigingen overal doorvoeren. Elke sectie heeft een eigen `render(p)`; `render(null)` is de stilstaande weergave.
- De vastgezette weergave geldt alleen met de klasse `sc` op `<html>` en een schermhoogte vanaf 560px. Zonder JS, met `prefers-reduced-motion`, op lage schermen of na een scriptfout staat alles stil en zichtbaar.
- Verder aangepast: privacylink en "fictief voorbeeld"-regel in de footers van de voorbeelden, dekkender header op de garage, kleinere merknaam onder 390px.
- Homepage-previews opnieuw gemaakt (zelfde formaten).
- Nog open (niet in de repo vastgelegd): herkomst en gebruiksrechten van de foto's, en voorwaarden voor opzeggen/terugbetalen van de optionele €35 per maand.
- Cloudflare Pages moet nog apart gedeployed worden (zie Deploy hierboven).

## Drie voor-en-na-demo's (25 december 2026)

| Map | Bedrijf | Stijl |
|-----|---------|-------|
| `demo/dakdekkersbedrijf-metus/` | Dakdekkersbedrijf Metus | Leisteen en koper, dakopbouw in lagen (SVG), Barlow |
| `demo/schildersbedrijf-groningen/` | Schildersbedrijf Groningen v.o.f. | Licht, kobalt/koraal/oker, huis dat geschilderd wordt met kleurkiezer, Bricolage Grotesque + Figtree |
| `demo/korving-houtbewerking/` | Korving Houtbewerking | Crème en hout, tekening die zich opbouwt, CNC-freesroute, Newsreader + Manrope |

- Elke pagina is een `index.html` met inline CSS/JS. Geen externe bestanden, cookies of trackers; noindex.
- Fonts staan lokaal in `fonts/` (SIL OFL 1.1, via de `@fontsource`-npm-pakketten, licentie per font erbij). Illustraties zijn eigen SVG/CSS.
- Formulieren versturen niets: ze openen een mailto- of (alleen bij het schildersbedrijf) WhatsApp-bericht.
- Header, demobalk, reveals, FAQ en formulierscript zijn in de drie bestanden gelijk opgezet: wijzigingen overal doorvoeren.
- Bedrijfsgegevens en diensten komen uit de opdracht. Vóór publiek gebruik door het bedrijf zelf laten bevestigen.
- Cloudflare Pages moet apart gedeployed worden (zie Deploy hierboven).

## Beheerpaneel `/admin/` (26 december 2026)

Privé paneel: overzicht, klanten en projecten, live-status, facturen en aanvragen. Noindex en nergens op de site gelinkt. Cloudflare Pages Functions + D1 (gratis laag).

**Status: gebouwd en lokaal getest, nog niet live** (wrangler was niet ingelogd). D1-database, secrets en seed bestaan pas na het deployscript.

### Bestanden

- `admin/` — UI (`index.html`, `admin.js`, `admin.css`, `phone.js`) en printbare factuur (`factuur/`).
- `functions/api/[[path]].js` — router; `functions/_lib/` — `auth.js`, `data.js`, `statuscheck.js`, `util.js`.
- `migrations/0001_admin_schema.sql` — alleen schema. `wrangler.toml` — D1-binding `DB`. `_headers` — noindex, CSP en no-store voor `/admin/*`.

### Endpoints

- Publiek: `POST /api/intake` (honeypot `hp_veld`, lengtelimieten, 5 per uur per IP en 50 per uur totaal).
- Zonder sessie: `POST /api/admin/login`, `POST /api/admin/logout`.
- Met sessie: `GET me`, `GET stats`, `POST change-password`, `POST status-check`, `clients` (GET/POST, `:id` GET/PUT/DELETE), `invoices` (idem, plus `:id/pay`), `intake` (GET, `:id` PUT/DELETE, `:id/convert`), alle onder `/api/admin/`.

### Beveiliging en gedrag

- Secrets (Pages): `ADMIN_PASSWORD_HASH` (PBKDF2-SHA256, 100000 iteraties) en `ADMIN_SESSION_SECRET`.
- Beginwachtwoord staat op de server in `/root/.webstudio-admin-pass`. Een in het paneel gewijzigd wachtwoord staat als hash in `admin_settings` en gaat voor. Vergeten: verwijder daar de rij `password_hash`.
- Sessiecookie 8 uur; wachtwoordwijziging maakt andere sessies ongeldig. Uitloggen wist alleen de cookie in die browser.
- Login: 5 mislukte pogingen per IP per 15 minuten. Muterende verzoeken vereisen de eigen Origin.
- Factuurnummers (`WSG-jaar-nnn`) worden niet hergebruikt. Een klant met facturen kan niet worden verwijderd.
- Statuscheck: alleen publieke http(s)-adressen op standaardpoorten; namen die naar een privé-IP wijzen worden niet apart opgezocht. Eigen `pages.dev`-pagina’s via de asset-binding.
- Geeft inloggen live fout 1102 (CPU-limiet gratis laag), dan moet het aantal iteraties omlaag (in de hash en in `auth.js`).

### Deploy

1. `wrangler login`, of zet `CLOUDFLARE_API_TOKEN` (Pages Edit + D1 Edit).
2. `/root/hop168-deploy.sh` (andere productiebranch dan `main`: `PRODUCTION_BRANCH=…`). Deployt alleen gecommitte bestanden.
3. Commit daarna `wrangler.toml` met het echte database-ID (geen secret).

### Lokaal testen

`wrangler pages dev` nam de D1-binding niet uit `wrangler.toml` over; geef `--d1 DB=<id>` mee. Zet `.dev.vars` in een kopie buiten de repo.

### Open punten

- Factuur heeft geen KvK-, btw-nummer, adres of betaalgegevens; aanvullen voordat hij als officiële factuur wordt gebruikt.
- Privacyverklaring noemt nog niet de gegevens van zelf benaderde bedrijven.
- Voorwaarden voor opzeggen en terugbetalen van de €35 per maand ontbreken nog.
- GitHub Pages serveert deze repo ook; daar toont `/admin/` alleen een inlogscherm zonder werkende API en wordt een aanvraag niet opgeslagen.
