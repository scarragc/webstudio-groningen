/* global waNumber */
(function () {
  'use strict';

  var STATUS = { lead: 'Lead', demo_sent: 'Demo verstuurd', in_progress: 'In uitvoering', live: 'Live', maintenance: 'Onderhoud', paused: 'Gepauzeerd' };
  var HOSTING = { none: 'Geen', cloudflare_managed: 'Cloudflare, door ons beheerd', client_cloudflare: 'Cloudflare van de klant', files_only: 'Alleen bestanden' };
  var INVOICE_STATUS = { draft: 'Concept', sent: 'Verzonden', paid: 'Betaald', overdue: 'Te laat' };
  var INVOICE_TYPE = { one_time: 'Eenmalig', monthly: 'Maandelijks' };
  var INTAKE_STATUS = { new: 'Nieuw', converted: 'Omgezet', archived: 'Gearchiveerd' };

  var $ = function (id) { return document.getElementById(id); };
  var panel = $('panel');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var current = 'overzicht';
  var filter = { q: '', status: '' };
  var renderId = 0;
  var checks = null;

  var euro = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' });
  function money(v) { return euro.format(Number(v) || 0); }
  function nlDate(v) { return v ? v.slice(0, 10).split('-').reverse().join('-') : '—'; }
  function todayIso() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam' }).format(new Date()); }

  // Bouwt elementen met textContent, zodat ingevoerde tekst nooit als HTML wordt gelezen.
  function h(tag, attrs) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === undefined || v === null || v === false) return;
      if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), v);
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    Array.prototype.slice.call(arguments, 2).forEach(function add(child) {
      if (Array.isArray(child)) return child.forEach(add);
      if (child === null || child === undefined || child === false) return;
      el.appendChild(typeof child === 'object' ? child : document.createTextNode(child));
    });
    return el;
  }

  function api(path, method, body) {
    var options = { method: method || 'GET', credentials: 'same-origin', headers: {} };
    if (method && method !== 'GET') {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body || {});
    }
    return fetch('/api/admin/' + path, options).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (res.ok) return data;
        if (res.status === 401 && path !== 'login') showLogin();
        throw new Error(data.error || 'Verzoek mislukt (' + res.status + ').');
      });
    });
  }

  var noticeTimer;
  function notice(message, isError) {
    var el = $('notice');
    el.textContent = message;
    el.className = 'notice' + (isError ? ' bad' : '') + (message ? ' show' : '');
    clearTimeout(noticeTimer);
    if (message) noticeTimer = setTimeout(function () { notice(''); }, 6000);
  }
  function fail(e) { notice(e.message, true); }

  /* ---- sessie ---- */

  function showLogin() {
    $('app').hidden = true;
    $('login').hidden = false;
    if ($('dialog').open) $('dialog').close();
    panel.textContent = '';
    checks = null;
    $('password').focus();
  }

  function showApp() {
    $('login').hidden = true;
    $('app').hidden = false;
    select(current);
  }

  $('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    $('loginError').textContent = '';
    api('login', 'POST', { password: $('password').value }).then(function () {
      $('password').value = '';
      showApp();
    }).catch(function (err) { $('loginError').textContent = err.message; });
  });

  $('btnLogout').addEventListener('click', function () {
    api('logout', 'POST').then(showLogin, fail);
  });

  $('btnPassword').addEventListener('click', function () {
    openForm('Wachtwoord wijzigen', [
      { name: 'current_password', label: 'Huidig wachtwoord', type: 'password', autocomplete: 'current-password', wide: true },
      { name: 'new_password', label: 'Nieuw wachtwoord (minimaal 10 tekens)', type: 'password', autocomplete: 'new-password', wide: true },
      { name: 'repeat', label: 'Herhaal nieuw wachtwoord', type: 'password', autocomplete: 'new-password', wide: true }
    ], {}, function (v) {
      if (v.new_password !== v.repeat) return Promise.reject(new Error('De nieuwe wachtwoorden zijn niet gelijk.'));
      return api('change-password', 'POST', v).then(function () { notice('Wachtwoord gewijzigd.'); });
    });
  });

  /* ---- tabbladen ---- */

  function select(tab) {
    current = tab;
    tabs.forEach(function (b) {
      var active = b.dataset.tab === tab;
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      b.tabIndex = active ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', 'tab-' + tab);
    render();
  }

  tabs.forEach(function (button, i) {
    button.addEventListener('click', function () { select(button.dataset.tab); });
    button.addEventListener('keydown', function (e) {
      var step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      var next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      select(next.dataset.tab);
    });
  });

  function render() {
    var id = ++renderId;
    var view = VIEWS[current];
    panel.textContent = 'Laden…';
    Promise.all(view.load.map(function (p) { return api(p); })).then(function (data) {
      if (id !== renderId) return;
      panel.textContent = '';
      view.draw.apply(null, data);
    }).catch(function (e) {
      if (id === renderId) panel.textContent = e.message;
    });
  }

  /* ---- formulier in dialoog ---- */

  var onSave = null;

  function openForm(title, fields, values, save) {
    $('dialogTitle').textContent = title;
    $('dialogError').textContent = '';
    var box = $('dialogFields');
    box.textContent = '';
    fields.forEach(function (f) {
      var id = 'f-' + f.name;
      var value = values[f.name] === undefined || values[f.name] === null ? (f.value || '') : values[f.name];
      var input;
      if (f.options) {
        input = h('select', { id: id, name: f.name }, f.options.map(function (o) {
          return h('option', { value: o[0], text: o[1] });
        }));
      } else if (f.type === 'textarea') {
        input = h('textarea', { id: id, name: f.name, rows: 4, maxlength: f.max });
      } else {
        input = h('input', { id: id, name: f.name, type: f.type || 'text', maxlength: f.max, step: f.step, min: f.min, autocomplete: f.autocomplete || 'off' });
      }
      input.value = value;
      box.appendChild(h('div', { class: 'field' + (f.wide ? ' wide' : '') }, h('label', { for: id, text: f.label }), input));
    });
    onSave = save;
    $('dialog').showModal();
  }

  $('dialogCancel').addEventListener('click', function () { $('dialog').close(); });
  $('dialogForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var values = {};
    new FormData(e.target).forEach(function (v, k) { values[k] = v; });
    $('dialogSave').disabled = true;
    $('dialogError').textContent = '';
    onSave(values).then(function () {
      $('dialog').close();
      render();
    }).catch(function (err) {
      $('dialogError').textContent = err.message;
    }).then(function () { $('dialogSave').disabled = false; });
  });

  function pairs(map) { return Object.keys(map).map(function (k) { return [k, map[k]]; }); }

  function remove(path, question) {
    if (!window.confirm(question)) return;
    api(path, 'DELETE').then(function () { notice('Verwijderd.'); render(); }, fail);
  }

  function badge(key, label) { return h('span', { class: 'badge s-' + key, text: label }); }
  function link(href, label) { return h('a', { href: href, target: '_blank', rel: 'noopener noreferrer', text: label }); }
  function button(label, fn, cls) { return h('button', { type: 'button', class: 'btn small ' + (cls || ''), onclick: fn, text: label }); }
  function detail(label, value) { return value ? [h('dt', { text: label }), h('dd', null, value)] : null; }
  function empty(message) { return h('p', { class: 'box muted', text: message }); }

  /* ---- overzicht ---- */

  function drawOverview(s) {
    var cards = [
      ['Live projecten', s.live_projects],
      ["Lopende demo's", s.open_demos],
      ['Onderhoudsomzet per maand', money(s.monthly_revenue)],
      ['Openstaande facturen', money(s.outstanding)],
      ['Betaalde omzet', money(s.paid)],
      ['Nieuwe aanvragen', s.new_requests]
    ];
    panel.append(h('h1', { text: 'Overzicht' }), h('div', { class: 'kpis' }, cards.map(function (c) {
      return h('div', { class: 'box kpi' }, h('p', { class: 'muted', text: c[0] }), h('strong', { text: String(c[1]) }));
    })));
  }

  /* ---- klanten ---- */

  function clientForm(client) {
    var c = client || {};
    openForm(c.id ? 'Klant bewerken' : 'Nieuwe klant', [
      { name: 'company_name', label: 'Bedrijfsnaam (verplicht)', max: 160 },
      { name: 'industry', label: 'Branche', max: 100 },
      { name: 'contact_name', label: 'Contactpersoon', max: 160 },
      { name: 'phone', label: 'Telefoon', type: 'tel', max: 40 },
      { name: 'email', label: 'E-mail', type: 'email', max: 160 },
      { name: 'domain', label: 'Domeinnaam', max: 160 },
      { name: 'demo_url', label: 'Demo-URL', type: 'url', max: 500 },
      { name: 'live_url', label: 'Live-URL', type: 'url', max: 500 },
      { name: 'status', label: 'Status', options: pairs(STATUS), value: 'lead' },
      { name: 'hosting_type', label: 'Hosting-opzet', options: pairs(HOSTING), value: 'none' },
      { name: 'monthly_fee_eur', label: 'Maandbedrag', options: [['0', money(0)], ['35', money(35)]], value: '0' },
      { name: 'address', label: 'Adres', type: 'textarea', max: 1500, wide: true },
      { name: 'notes', label: 'Notities', type: 'textarea', max: 10000, wide: true }
    ], c, function (v) {
      return api('clients' + (c.id ? '/' + c.id : ''), c.id ? 'PUT' : 'POST', v).then(function () { notice('Klant opgeslagen.'); });
    });
  }

  function clientCard(c) {
    var wa = waNumber(c.phone);
    return h('article', { class: 'box card' },
      h('div', { class: 'card-head' }, h('h2', { text: c.company_name }), badge(c.status, STATUS[c.status])),
      h('p', { class: 'muted', text: [c.industry, c.contact_name].filter(Boolean).join(' · ') }),
      h('dl', null,
        detail('Telefoon', c.phone && h('span', null, c.phone, ' ', wa && h('a', { class: 'btn small wa', href: 'https://wa.me/' + wa, target: '_blank', rel: 'noopener noreferrer', 'aria-label': 'WhatsApp ' + c.company_name, text: 'WhatsApp' }))),
        detail('E-mail', c.email && h('a', { href: 'mailto:' + c.email, text: c.email })),
        detail('Adres', c.address),
        detail('Domein', c.domain),
        detail('Demo', c.demo_url && link(c.demo_url, 'Demo openen')),
        detail('Live', c.live_url && link(c.live_url, 'Site openen')),
        detail('Hosting', HOSTING[c.hosting_type]),
        detail('Per maand', money(c.monthly_fee_eur)),
        detail('Notities', c.notes)),
      h('div', { class: 'actions' },
        button('Bewerken', function () { clientForm(c); }),
        button('Verwijderen', function () { remove('clients/' + c.id, 'Klant "' + c.company_name + '" definitief verwijderen?'); }, 'danger')));
  }

  function drawClients(list) {
    var cards = h('div', { class: 'cards' });
    var count = h('p', { class: 'muted', role: 'status' });
    function update() {
      var q = filter.q.toLowerCase();
      var shown = list.filter(function (c) {
        if (filter.status && c.status !== filter.status) return false;
        return !q || [c.company_name, c.industry, c.contact_name, c.phone, c.email, c.address, c.domain, c.notes].join(' ').toLowerCase().indexOf(q) > -1;
      });
      count.textContent = shown.length + ' van ' + list.length + ' klanten';
      cards.textContent = '';
      cards.append.apply(cards, shown.length ? shown.map(clientCard) : [empty('Geen klanten gevonden.')]);
    }
    var search = h('input', { type: 'search', 'aria-label': 'Zoeken', placeholder: 'Zoeken…', oninput: function (e) { filter.q = e.target.value; update(); } });
    var statusSelect = h('select', { 'aria-label': 'Filter op status', onchange: function (e) { filter.status = e.target.value; update(); } },
      [['', 'Alle statussen']].concat(pairs(STATUS)).map(function (o) { return h('option', { value: o[0], text: o[1] }); }));
    search.value = filter.q;
    statusSelect.value = filter.status;
    panel.append(
      h('div', { class: 'head' }, h('h1', { text: 'Klanten & Projecten' }), button('Nieuwe klant', function () { clientForm(); }, 'primary')),
      h('div', { class: 'filters' }, search, statusSelect), count, cards);
    update();
  }

  /* ---- live-status ---- */

  function checkLine(label, r) {
    if (!r) return null;
    return h('p', { class: 'check' },
      badge(r.ok ? 'ok' : 'down', r.ok ? 'Online' : 'Probleem'), ' ', h('strong', { text: label }), ' ',
      h('span', { text: [r.status ? 'HTTP ' + r.status : r.error, r.ms === undefined ? '' : r.ms + ' ms'].filter(Boolean).join(' · ') }),
      h('span', { class: 'muted url', text: r.url }));
  }

  function drawStatus() {
    var list = h('div', { class: 'cards' });
    var info = h('p', { class: 'muted', role: 'status' });
    var refresh = button('Vernieuwen', run, 'primary');
    function show() {
      list.textContent = '';
      list.append.apply(list, checks.results.map(function (r) {
        return h('article', { class: 'box card' }, h('h2', { text: r.company_name }), checkLine('Live', r.live), checkLine('Demo', r.demo));
      }));
      info.textContent = checks.time ? 'Gecontroleerd om ' + checks.time + ' · ' + checks.results.length + (checks.results.length === 1 ? ' project' : ' projecten') : 'Controleren… ' + checks.results.length + ' gereed';
    }
    function run() {
      var mine = checks = { results: [], time: '' };
      var view = renderId;
      refresh.disabled = true;
      show();
      (function next(offset) {
        api('status-check', 'POST', { offset: offset }).then(function (data) {
          if (checks !== mine) return;
          mine.results = mine.results.concat(data.results);
          if (data.next_offset === null) mine.time = new Date().toLocaleTimeString('nl-NL');
          if (view === renderId) show();
          if (data.next_offset !== null) next(data.next_offset);
          else {
            refresh.disabled = false;
            if (!mine.results.length && view === renderId) list.append(empty('Nog geen projecten met een demo- of live-URL.'));
          }
        }).catch(function (e) { refresh.disabled = false; checks = null; fail(e); });
      })(0);
    }
    panel.append(h('div', { class: 'head' }, h('h1', { text: 'Live-status' }), refresh), info, list);
    if (checks && checks.time) show(); else run();
  }

  /* ---- facturen ---- */

  function invoiceForm(invoice, clientList) {
    var i = invoice || {};
    if (!clientList.length) return notice('Maak eerst een klant aan.', true);
    var due = new Date(Date.parse(todayIso()) + 14 * 86400000).toISOString().slice(0, 10);
    openForm(i.id ? 'Factuur ' + i.invoice_number : 'Nieuwe factuur', [
      { name: 'client_id', label: 'Klant', options: clientList.map(function (c) { return [String(c.id), c.company_name]; }), value: String(clientList[0].id), wide: true },
      { name: 'description', label: 'Omschrijving', type: 'textarea', max: 1000, wide: true },
      { name: 'invoice_type', label: 'Type', options: pairs(INVOICE_TYPE), value: 'one_time' },
      { name: 'amount_eur', label: 'Bedrag (€)', type: 'number', step: '0.01', min: '0', value: '350' },
      { name: 'status', label: 'Status', options: pairs(INVOICE_STATUS), value: 'draft' },
      { name: 'issue_date', label: 'Factuurdatum', type: 'date', value: todayIso() },
      { name: 'due_date', label: 'Vervaldatum', type: 'date', value: due },
      { name: 'paid_date', label: 'Betaaldatum (bij status Betaald)', type: 'date' },
      { name: 'notes', label: 'Interne notities (niet op de factuur)', type: 'textarea', max: 5000, wide: true }
    ], i, function (v) {
      return api('invoices' + (i.id ? '/' + i.id : ''), i.id ? 'PUT' : 'POST', v).then(function () { notice('Factuur opgeslagen.'); });
    });
    if (!i.id) {
      // Standaardbedrag volgt het type, tot het zelf is aangepast.
      $('f-invoice_type').onchange = function (e) {
        var amount = $('f-amount_eur');
        if (amount.value === '350' || amount.value === '35') amount.value = e.target.value === 'monthly' ? '35' : '350';
      };
    }
  }

  function drawInvoices(list, clientList) {
    panel.append(h('div', { class: 'head' }, h('h1', { text: 'Facturen' }), button('Nieuwe factuur', function () { invoiceForm(null, clientList); }, 'primary')));
    var cards = h('div', { class: 'cards' }, list.map(function (i) {
      var late = i.status === 'sent' && i.due_date < todayIso();
      return h('article', { class: 'box card' },
        h('div', { class: 'card-head' }, h('h2', { text: i.invoice_number }), badge(i.status, INVOICE_STATUS[i.status])),
        h('p', { text: i.company_name }),
        h('p', { class: 'muted', text: i.description }),
        h('p', { class: 'amount', text: money(i.amount_eur) + ' · ' + INVOICE_TYPE[i.invoice_type] }),
        late && h('p', { class: 'error', text: 'Vervaldatum verstreken' }),
        h('dl', null, detail('Factuurdatum', nlDate(i.issue_date)), detail('Vervaldatum', nlDate(i.due_date)),
          detail('Betaald op', i.paid_date && nlDate(i.paid_date)), detail('Notities', i.notes)),
        h('div', { class: 'actions' },
          i.status !== 'paid' && button('Markeer als betaald', function () {
            api('invoices/' + i.id + '/pay', 'POST').then(function () { notice(i.invoice_number + ' is als betaald gemarkeerd.'); render(); }, fail);
          }, 'primary'),
          h('a', { class: 'btn small', href: '/admin/factuur/?id=' + i.id, target: '_blank', rel: 'noopener', text: 'Printen / PDF' }),
          button('Bewerken', function () { invoiceForm(i, clientList); }),
          button('Verwijderen', function () {
            remove('invoices/' + i.id, 'Factuur ' + i.invoice_number + ' definitief verwijderen? Het nummer wordt niet opnieuw gebruikt; bewaar verzonden facturen voor je administratie.');
          }, 'danger')));
    }));
    panel.append(list.length ? cards : empty('Nog geen facturen.'));
  }

  /* ---- aanvragen ---- */

  function drawRequests(list) {
    panel.append(h('h1', { text: 'Aanvragen' }));
    var cards = h('div', { class: 'cards' }, list.map(function (r) {
      var wa = waNumber(r.phone);
      return h('article', { class: 'box card' },
        h('div', { class: 'card-head' }, h('h2', { text: r.company_name }), badge(r.status, INTAKE_STATUS[r.status])),
        h('p', { class: 'muted', text: r.contact_name + ' · ' + nlDate(r.created_at) }),
        h('dl', null,
          detail('Telefoon', r.phone && h('span', null, r.phone, ' ', wa && h('a', { class: 'btn small wa', href: 'https://wa.me/' + wa, target: '_blank', rel: 'noopener noreferrer', text: 'WhatsApp' }))),
          detail('E-mail', r.email && h('a', { href: 'mailto:' + r.email, text: r.email })),
          detail('Domein', r.website),
          detail('Bericht', r.message)),
        h('div', { class: 'actions' },
          r.status !== 'converted' && button('Omzetten naar klant', function (e) {
            e.target.disabled = true;
            api('intake/' + r.id + '/convert', 'POST').then(function () { notice('Klant aangemaakt met status Lead.'); render(); }, fail);
          }, 'primary'),
          r.status !== 'converted' && button(r.status === 'new' ? 'Archiveren' : 'Terugzetten', function () {
            api('intake/' + r.id, 'PUT', { status: r.status === 'new' ? 'archived' : 'new' }).then(render, fail);
          }),
          button('Verwijderen', function () { remove('intake/' + r.id, 'Deze aanvraag definitief verwijderen?'); }, 'danger')));
    }));
    panel.append(list.length ? cards : empty('Nog geen aanvragen.'));
  }

  var VIEWS = {
    overzicht: { load: ['stats'], draw: drawOverview },
    klanten: { load: ['clients'], draw: drawClients },
    status: { load: [], draw: drawStatus },
    facturen: { load: ['invoices', 'clients'], draw: drawInvoices },
    aanvragen: { load: ['intake'], draw: drawRequests }
  };

  api('me').then(showApp, function (e) {
    showLogin();
    if (e.message !== 'Niet ingelogd.') $('loginError').textContent = e.message;
  });
})();
