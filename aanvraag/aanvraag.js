(function () {
  'use strict';

  var NUMMER = '31644691038';
  var MAIL = 'webstudiogroningen@outlook.com';
  var MAX_WHATSAPP = 4000;
  var MAX_MAILTO = 1800;

  // [label, veld-id of radiogroep]
  var VELDEN = [
    ['Bedrijfsnaam', 'bedrijfsnaam'],
    ['Naam', 'naam'],
    ['Telefoon / WhatsApp', 'telefoon'],
    ['E-mailadres', 'email'],
    ['Gewenste domeinnaam', 'domein'],
    ['Domeinnaam regelen', 'domeinkeuze', true],
    ['Adres en openingstijden', 'adres'],
    ['Diensten en prijzen', 'diensten'],
    ['Aanpassingen en wensen', 'wensen'],
    ['Social media / Google', 'social'],
    ['Eigen logo of foto’s', 'beeld', true],
    ['Pakket', 'pakket', true]
  ];

  // Losse surrogaten laten encodeURIComponent crashen.
  function schoon(tekst) {
    return String(tekst || '')
      .replace(/([\uD800-\uDBFF][\uDC00-\uDFFF])|[\uD800-\uDFFF]/g, function (m, paar) { return paar || ''; })
      .replace(/\r\n?/g, '\n')
      .trim();
  }

  function samenvatting(waarden) {
    var regels = ['Aanvraag website — WebStudio Groningen', ''];
    VELDEN.forEach(function (veld) {
      var waarde = schoon(waarden[veld[1]]) || '—';
      regels.push(veld[0] + ':' + (waarde.indexOf('\n') > -1 ? '\n' : ' ') + waarde);
    });
    return regels.join('\n');
  }

  function kort(naam) {
    return Array.from(schoon(naam).replace(/\s+/g, ' ')).slice(0, 60).join('');
  }

  function whatsappLink(tekst, naam) {
    var basis = 'https://wa.me/' + NUMMER + '?text=';
    var url = basis + encodeURIComponent(tekst);
    if (url.length <= MAX_WHATSAPP) return { url: url, lang: false };
    var intro = 'Aanvraag website – ' + kort(naam) + '\nIk plak mijn overzicht hieronder.';
    return { url: basis + encodeURIComponent(intro), lang: true };
  }

  function mailLink(tekst, naam) {
    var basis = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Aanvraag website – ' + kort(naam)) + '&body=';
    var url = basis + encodeURIComponent(tekst.replace(/\n/g, '\r\n'));
    if (url.length <= MAX_MAILTO) return { url: url, lang: false };
    return { url: basis + encodeURIComponent('Plak hier je overzicht:\r\n\r\n'), lang: true };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { samenvatting: samenvatting, whatsappLink: whatsappLink, mailLink: mailLink };
    return;
  }

  var form = document.getElementById('aanvraagForm');
  var status = document.getElementById('status');
  var handmatig = document.getElementById('manual');
  var handmatigTekst = document.getElementById('manualText');
  var verplicht = ['bedrijfsnaam', 'naam'].map(function (id) { return document.getElementById(id); });

  function waarden() {
    var uit = {};
    VELDEN.forEach(function (veld) {
      if (veld[2]) {
        var gekozen = form.querySelector('input[name="' + veld[1] + '"]:checked');
        uit[veld[1]] = gekozen ? gekozen.value : '';
      } else {
        uit[veld[1]] = document.getElementById(veld[1]).value;
      }
    });
    return uit;
  }

  function zetFout(input, fout) {
    var melding = document.getElementById(input.id + '-fout');
    melding.hidden = !fout;
    if (fout) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', melding.id);
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
  }

  function geldig() {
    var eerste = null;
    verplicht.forEach(function (input) {
      var leeg = !schoon(input.value);
      zetFout(input, leeg);
      if (leeg && !eerste) eerste = input;
    });
    if (eerste) {
      meld('');
      eerste.focus();
    }
    return !eerste;
  }

  verplicht.forEach(function (input) {
    input.addEventListener('input', function () {
      if (schoon(input.value)) zetFout(input, false);
    });
  });

  function meld(tekst) {
    status.textContent = tekst;
  }

  function kopieerOud(tekst) {
    var actief = document.activeElement;
    var vak = document.createElement('textarea');
    vak.value = tekst;
    vak.setAttribute('readonly', '');
    vak.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    document.body.appendChild(vak);
    vak.select();
    vak.setSelectionRange(0, tekst.length);
    var gelukt = false;
    try { gelukt = document.execCommand('copy'); } catch (e) { gelukt = false; }
    document.body.removeChild(vak);
    if (actief && actief.focus) actief.focus({ preventScroll: true });
    return gelukt;
  }

  function kopieerModern(tekst) {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return Promise.reject(new Error('geen klembord'));
    return navigator.clipboard.writeText(tekst);
  }

  function toonHandmatig(tekst) {
    handmatigTekst.value = tekst;
    handmatig.hidden = false;
    meld('Kopiëren lukte niet automatisch. Selecteer en kopieer het overzicht hieronder.');
  }

  function open(url) {
    if (url.indexOf('mailto:') === 0) {
      window.location.href = url;
      return;
    }
    var venster = window.open(url, '_blank');
    if (venster) venster.opener = null;
    else window.location.href = url;
  }

  // Bewaart de aanvraag op de achtergrond. Mag de WhatsApp-/e-mailflow nooit hinderen.
  var bewaard = '';
  function bewaar(w) {
    try {
      var data = {};
      Object.keys(w).forEach(function (k) { data[k] = schoon(w[k]); });
      data.hp_veld = document.getElementById('hp_veld').value;
      var body = JSON.stringify(data);
      if (body === bewaard) return;
      bewaard = body;
      var opnieuw = function () { bewaard = ''; };
      var baken = function () {
        try { navigator.sendBeacon('/api/intake', new Blob([body], { type: 'application/json' })); } catch (e) { opnieuw(); }
      };
      if (window.fetch) {
        window.fetch('/api/intake', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true })
          .then(function (res) { if (!res.ok) opnieuw(); }, opnieuw)
          .catch(function () {});
      } else {
        baken();
      }
    } catch (e) { /* bewust stil */ }
  }

  function verstuur(maakLink, app) {
    if (!geldig()) return;
    handmatig.hidden = true;
    var w = waarden();
    var tekst = samenvatting(w);
    bewaar(w);
    var link = maakLink(tekst, w.bedrijfsnaam);
    if (!link.lang) {
      meld(app + ' wordt geopend. Kijk je bericht na en druk daar op verzenden.');
      open(link.url);
      return;
    }
    // Kopiëren moet vóór het openen gebeuren, zolang de pagina de focus heeft.
    var klaar = 'Je bericht is lang, daarom is het overzicht gekopieerd. Plak het zelf in ' + app + '.';
    if (kopieerOud(tekst)) {
      meld(klaar);
    } else {
      kopieerModern(tekst).then(function () { meld(klaar); }, function () { toonHandmatig(tekst); });
    }
    open(link.url);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    verstuur(whatsappLink, 'WhatsApp');
  });
  document.getElementById('btnMail').addEventListener('click', function () {
    verstuur(mailLink, 'je mail-app');
  });
  document.getElementById('btnCopy').addEventListener('click', function () {
    if (!geldig()) return;
    handmatig.hidden = true;
    meld('');
    var tekst = samenvatting(waarden());
    var gelukt = function () { meld('Overzicht gekopieerd!'); };
    kopieerModern(tekst).then(gelukt, function () {
      if (kopieerOud(tekst)) gelukt();
      else toonHandmatig(tekst);
    });
  });
})();
