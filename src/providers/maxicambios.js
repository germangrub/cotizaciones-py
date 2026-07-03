'use strict';
const cheerio = require('cheerio');
const { parseNum, USER_AGENT } = require('../util');

const CODES = ['USD', 'ARS', 'BRL', 'EUR'];

/**
 * Parsea el HTML de Maxicambios. Cada moneda es un bloque con una bandera
 * (img .../flags/USD.png) y texto "... Compra <n> Venta <n>".
 * Tomamos la PRIMera aparición de cada moneda (pizarra principal).
 */
function parse(html) {
  const $ = cheerio.load(html);
  const rates = {};
  $('img[src*="/flags/"]').each((_, img) => {
    const m = ($(img).attr('src') || '').match(/flags\/([A-Za-z]+)\.(?:png|svg)/i);
    if (!m) return;
    const code = m[1].toUpperCase();
    if (!CODES.includes(code) || rates[code]) return;

    // Subir hasta el contenedor que tenga "Compra" y "Venta".
    let n = $(img).parent();
    let box = null;
    for (let k = 0; k < 6 && n.length; k++) {
      const t = n.text();
      if (/compra/i.test(t) && /venta/i.test(t)) { box = n; break; }
      n = n.parent();
    }
    if (!box) return;

    const txt = box.text().replace(/\s+/g, ' ');
    const mm = txt.match(/compra\s*([\d.,]+)\s*venta\s*([\d.,]+)/i);
    if (mm) rates[code] = { compra: parseNum(mm[1]), venta: parseNum(mm[2]) };
  });
  return { updatedAt: null, rates };
}

async function fetchRates() {
  const res = await fetch('https://www.maxicambios.com.py/', {
    headers: { 'User-Agent': USER_AGENT },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return parse(await res.text());
}

module.exports = {
  id: 'maxicambios',
  name: 'Maxicambios',
  url: 'https://www.maxicambios.com.py/',
  parse,
  fetchRates,
};
