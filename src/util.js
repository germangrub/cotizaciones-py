'use strict';

/**
 * Parseo de números con formatos mixtos de sitios paraguayos.
 *  - Coma = decimal (ej "4,2" -> 4.2)
 *  - Punto: si hay 3 dígitos detrás se trata como miles ("6.100" -> 6100),
 *    si no, como decimal ("3.80" -> 3.8).
 * Devuelve null si no hay dígitos.
 */
function parseNum(input) {
  if (input == null) return null;
  const cleaned = String(input).replace(/[^\d.,]/g, '');
  if (!/\d/.test(cleaned)) return null;

  let norm;
  if (cleaned.includes(',')) {
    norm = cleaned.replace(/\./g, '').replace(',', '.');
  } else {
    const dots = (cleaned.match(/\./g) || []).length;
    if (dots === 0) {
      norm = cleaned;
    } else if (dots === 1) {
      const after = cleaned.split('.').pop();
      norm = after.length === 3 ? cleaned.replace(/\./g, '') : cleaned;
    } else {
      norm = cleaned.replace(/\./g, '');
    }
  }
  const n = parseFloat(norm);
  return Number.isNaN(n) ? null : n;
}

const USER_AGENT =
  'Mozilla/5.0 (compatible; cotizaciones-py/1.0; +https://github.com/)';

module.exports = { parseNum, USER_AGENT };
