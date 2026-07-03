# cotizaciones-py

Mini "servidor" **sin hosting**: junta las cotizaciones de varias entidades financieras de
Paraguay y publica un único **`rates.json`** en GitHub Pages. La app **Calculadora de Precios**
lee ese archivo. Todo corre gratis con **GitHub Actions** (un cron cada 30 min) — si una web
cambia, se arregla acá **sin actualizar la app**.

## Entidades incluidas (v1)

| Entidad | Fuente | Monedas | Cómo |
|--------|--------|---------|------|
| Cambios Chaco (Super 6 - ENC) | API JSON oficial | USD, ARS, BRL, EUR | endpoint `branch_office/23/exchange` |
| Maxicambios | Scraping HTML | USD, ARS, BRL, EUR | pizarra principal |

> Se agregan más a medida que se verifican factibles (ver "Agregar una entidad"). Varios bancos
> cargan las cotizaciones con JavaScript o no las publican, así que pueden no ser posibles.

## Puesta en marcha (una sola vez)

1. **Creá un repo PÚBLICO** llamado exactamente **`cotizaciones-py`** (público para que GitHub
   Pages sea gratis; acá no hay secretos, solo cotizaciones públicas).
2. **Subí este proyecto** (con GitHub Desktop: File ▸ Add local repository ▸ elegí la carpeta ▸
   Publish; **destildá** "Keep this code private").
3. En el repo: **Settings ▸ Pages ▸ Build and deployment ▸ Source = GitHub Actions**.
4. **Settings ▸ Actions ▸ General**: dejá permitido correr workflows (por defecto lo está).
5. Andá a **Actions ▸ "Actualizar cotizaciones" ▸ Run workflow** (o esperá al cron / un push).
6. Cuando termine en verde, tu API queda en:

   ```
   https://germangrub.github.io/cotizaciones-py/rates.json
   ```

   (reemplazá `germangrub` por tu usuario de GitHub si es otro).

A partir de ahí se actualiza solo cada ~30 minutos.

## Formato de `rates.json`

```json
{
  "base": "PYG",
  "currencies": ["USD", "ARS", "BRL", "EUR"],
  "generatedAt": "2026-07-03T12:00:00.000Z",
  "providers": [
    {
      "id": "cambios_chaco",
      "name": "Cambios Chaco (Super 6 - ENC)",
      "url": "https://www.cambioschaco.com.py/",
      "ok": true,
      "updatedAt": "2026-07-03T09:00:00-0300",
      "rates": {
        "USD": { "compra": 6040, "venta": 6080 },
        "ARS": { "compra": 3.7,  "venta": 3.95 },
        "BRL": { "compra": 1125, "venta": 1170 },
        "EUR": { "compra": 7040, "venta": 7400 }
      }
    }
  ]
}
```

Todos los valores son **guaraníes por 1 unidad** de la divisa. `compra`/`venta` son las de la
casa de cambio (la app usa **venta** porque vos comprás la divisa).

## Correr local

```bash
npm install
npm run build   # genera public/rates.json (hace las peticiones reales)
npm test        # tests de parsers con fixtures (sin red)
```

## Agregar una entidad

1. Creá `src/providers/miEntidad.js` con `id`, `name`, `url`, `parse(raw)` y `fetchRates()`
   (mirá `maxicambios.js` como ejemplo de scraping o `cambiosChaco.js` para JSON).
2. Importalo en `src/aggregate.js` (array `providers`).
3. Agregá un test con un fixture en `test/`.

## Notas

- Cotizaciones **de referencia**; verificá en la entidad antes de operar.
- El cron de GitHub puede demorarse unos minutos y se pausa si el repo queda 60 días inactivo
  (un push lo reactiva).
