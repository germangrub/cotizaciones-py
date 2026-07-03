'use strict';
const { USER_AGENT } = require('../util');

// Sucursal "Super 6 - ENC" (Encarnación) = id 23.
const BRANCH_ID = 23;
const CODES = ['USD', 'ARS', 'BRL', 'EUR'];

/** Extrae USD/ARS/BRL/EUR de la respuesta JSON. Separado para poder testearlo. */
function parse(json) {
  const rates = {};
  for (const it of json.items || []) {
    if (CODES.includes(it.isoCode)) {
      rates[it.isoCode] = { compra: it.purchasePrice, venta: it.salePrice };
    }
  }
  return { updatedAt: json.updateTs || null, rates };
}

async function fetchRates() {
  // OJO: el endpoint devuelve 406 con Accept: application/json -> usar */*.
  const url = `https://www.cambioschaco.com.py/api/branch_office/${BRANCH_ID}/exchange`;
  const res = await fetch(url, { headers: { Accept: '*/*', 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return parse(await res.json());
}

module.exports = {
  id: 'cambios_chaco',
  name: 'Cambios Chaco (Super 6 - ENC)',
  url: 'https://www.cambioschaco.com.py/',
  parse,
  fetchRates,
};
