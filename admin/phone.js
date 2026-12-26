// Nederlands telefoonnummer naar het wa.me-formaat (31…). Geeft '' als het geen bruikbaar nummer is.
function waNumber(input) {
  var raw = String(input || '').replace(/\(0\)/g, '').trim();
  var digits = raw.replace(/\D/g, '');
  if (raw.charAt(0) !== '+') {
    if (digits.indexOf('00') === 0) digits = digits.slice(2);
    else if (digits.charAt(0) === '0') digits = '31' + digits.slice(1);
  }
  if (digits.indexOf('310') === 0 && digits.length === 12) digits = '31' + digits.slice(3);
  if (digits.indexOf('31') === 0 && digits.length !== 11) return '';
  return digits.length >= 10 && digits.length <= 15 ? digits : '';
}
if (typeof module !== 'undefined') module.exports = { waNumber: waNumber };
