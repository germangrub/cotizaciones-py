'use strict';
const fs = require('fs');
const path = require('path');

// Agregá acá nuevos proveedores a medida que se verifiquen factibles.
const providers = [
  require('./providers/cambiosChaco'),
  require('./providers/maxicambios'),
];

async function run() {
  const results = [];
  for (const p of providers) {
    try {
      const { updatedAt, rates } = await p.fetchRates();
      const ok = rates && Object.keys(rates).length > 0;
      results.push({ id: p.id, name: p.name, url: p.url, ok, updatedAt, rates });
      console.log(`[ok]   ${p.id}:`, JSON.stringify(rates));
    } catch (e) {
      results.push({ id: p.id, name: p.name, url: p.url, ok: false, error: String(e && e.message || e), rates: {} });
      console.log(`[fail] ${p.id}: ${e && e.message || e}`);
    }
  }

  const out = {
    base: 'PYG',
    currencies: ['USD', 'ARS', 'BRL', 'EUR'],
    generatedAt: new Date().toISOString(),
    providers: results,
  };

  const dir = path.join(__dirname, '..', 'public');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'rates.json'), JSON.stringify(out, null, 2));
  const pretty = JSON.stringify(out, null, 2).replace(/</g, '&lt;');
  fs.writeFileSync(
    path.join(dir, 'index.html'),
    `<!doctype html><meta charset="utf-8"><title>cotizaciones-py</title>` +
      `<h1>cotizaciones-py</h1><p>API: <a href="rates.json">rates.json</a></p><pre>${pretty}</pre>`
  );
  console.log(`\nOK: public/rates.json con ${results.length} proveedores (${results.filter(r => r.ok).length} con datos).`);
}

run().catch((e) => { console.error(e); process.exit(1); });
