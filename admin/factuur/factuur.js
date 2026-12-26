(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var euro = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' });
  var date = function (v) { return v ? v.split('-').reverse().join('-') : ''; };
  var id = new URLSearchParams(location.search).get('id') || '';

  fetch('/api/admin/invoices/' + encodeURIComponent(id), { credentials: 'same-origin' }).then(function (res) {
    if (res.status === 401) throw new Error('Niet ingelogd. Log eerst in via /admin/.');
    if (!res.ok) throw new Error('Factuur niet gevonden.');
    return res.json();
  }).then(function (i) {
    $('number').textContent = i.invoice_number;
    $('to').textContent = [i.company_name, i.contact_name, i.address, i.email].filter(Boolean).join('\n');
    $('issue').textContent = date(i.issue_date);
    $('due').textContent = date(i.due_date);
    if (i.status === 'paid' && i.paid_date) {
      $('paid').textContent = date(i.paid_date);
      $('paid').hidden = $('paidLabel').hidden = false;
    }
    $('draft').hidden = i.status !== 'draft';
    $('description').textContent = i.description;
    $('type').textContent = i.invoice_type === 'monthly' ? 'Maandelijks' : 'Eenmalig';
    $('amount').textContent = $('total').textContent = euro.format(i.amount_eur);
    document.title = i.invoice_number + ' — WebStudio Groningen'; // bestandsnaam van de PDF
    $('invoice').hidden = $('print').hidden = false;
    $('message').textContent = '';
    $('print').addEventListener('click', function () { window.print(); });
  }).catch(function (e) { $('message').textContent = e.message; });
})();
