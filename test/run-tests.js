'use strict';
const fs = require('fs');
const path = require('path');
const chaco = require('../src/providers/cambiosChaco');
const maxi = require('../src/providers/maxicambios');
const { parseNum } = require('../src/util');

let pass = 0;
function check(name, cond) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { console.error('FAIL ' + name); process.exitCode = 1; }
}
const near = (a, b) => a != null && Math.abs(a - b) < 1e-6;
const fx = (f) => fs.readFileSync(path.join(__dirname, 'fixtures', f), 'utf8');

// --- parseNum ---
check('parseNum 6.100 -> 6100', near(parseNum('6.100'), 6100));
check('parseNum 3,95 -> 3.95', near(parseNum('3,95'), 3.95));
check('parseNum 3.80 -> 3.8', near(parseNum('3.80'), 3.8));
check('parseNum 1130 -> 1130', near(parseNum('1130'), 1130));

// --- Cambios Chaco (JSON real como fixture) ---
const c = chaco.parse(JSON.parse(fx('chaco.json')));
check('chaco USD venta 6080', near(c.rates.USD && c.rates.USD.venta, 6080));
check('chaco ARS venta 3.95', near(c.rates.ARS && c.rates.ARS.venta, 3.95));
check('chaco BRL venta 1170', near(c.rates.BRL && c.rates.BRL.venta, 1170));
check('chaco EUR venta 7400', near(c.rates.EUR && c.rates.EUR.venta, 7400));

// --- Maxicambios (HTML de muestra con la misma estructura) ---
const m = maxi.parse(fx('maxicambios.sample.html'));
check('maxi USD venta 6100', near(m.rates.USD && m.rates.USD.venta, 6100));
check('maxi ARS venta 4.2', near(m.rates.ARS && m.rates.ARS.venta, 4.2));
check('maxi BRL venta 1190', near(m.rates.BRL && m.rates.BRL.venta, 1190));
check('maxi EUR venta 7350', near(m.rates.EUR && m.rates.EUR.venta, 7350));

console.log('\n' + pass + ' checks OK');
