# Catálogo de genes

[![Tests](https://github.com/toloporto/catalogo-genes/actions/workflows/test.yml/badge.svg)](https://github.com/toloporto/catalogo-genes/actions/workflows/test.yml)

Buscador web de genes que consulta la API pública de
[MyGene.info](https://mygene.info/) y muestra enlaces a NCBI y Ensembl.

## Demo

https://toloporto.github.io/catalogo-genes/

## Características

- Búsqueda por símbolo o nombre.
- Especies: humano, ratón, rata, zebrafish, mosca y levadura.
- Paginación, ordenación y filtros en cliente sobre hasta 1000 resultados.
- URL compartible con parámetros (`?gen=BRCA1&especie=human&pagina=2`).
- Historial de búsquedas con `localStorage`.
- Exportación a CSV y JSON de los resultados filtrados.
- Internacionalización español/inglés.
- Asistente IA en lenguaje natural: reglas locales sin coste y backend opcional en Cloudflare Workers (OpenAI o Gemini).
- Modo oscuro automático según `prefers-color-scheme`.
- PWA instalable con funcionamiento offline.
- Gráficos interactivos con Plotly: distribución por cromosoma y posición genómica.
- Datos locales de respaldo si la API falla.
- Accesibilidad: skip link, `aria-sort`, filas navegables y foco visible.
- Tests unitarios (Vitest) y E2E (Playwright).
- Integración continua con GitHub Actions.

## Tecnologías

- HTML5 semántico
- CSS con variables, Flexbox y `prefers-color-scheme`
- JavaScript (módulos ES) con `fetch`
- API REST de MyGene.info
- Service Worker y Web App Manifest (PWA)
- Plotly.js (gráficos)
- Cloudflare Workers (asistente IA opcional)
- Vitest y Playwright
- GitHub Actions y GitHub Pages

## Estructura

```text
catalogo-genes/
├── index.html
├── manifest.json
├── sw.js
├── iconos/
│   ├── icon-192.png
│   ├── icon-512.png
│   └── icon-maskable-512.png
├── estilos.css
├── app.js
├── graficos.js
├── ia.js
├── i18n.js
├── utils.js
├── datos/
│   └── genes-ejemplo.json
├── worker/
│   ├── wrangler.toml
│   └── src/
│       └── index.js
├── tests/
│   ├── unit/
│   └── e2e/
├── .github/
│   └── workflows/
│       └── test.yml
├── package.json
├── playwright.config.js
├── vitest.config.js
├── favicon.svg
├── LICENSE
└── README.MD
```

## Uso local

```bash
npm install
npx http-server . -p 8080
```

Abre http://localhost:8080. Es importante servir por HTTP: los módulos ES no
funcionan con `file://`. Si el puerto 8080 está ocupado, usa otro:

```bash
npx http-server . -p 8081
```

También puedes usar el script del proyecto:

```bash
npm run serve
```

## Tests

```bash
npm test          # unitarios (Vitest)
npm run test:e2e  # end-to-end (Playwright)
```

La primera vez, instala el navegador de Playwright:

```bash
npx playwright install chromium
```

Si el puerto 8080 está ocupado, indica otro para los E2E:

```bash
PORT=8081 npm run test:e2e
```

Los tests E2E consultan la API real de MyGene.info, por lo que necesitan
conexión a Internet.

## CI

El workflow [`.github/workflows/test.yml`](.github/workflows/test.yml) ejecuta
los tests unitarios y E2E en cada push y pull request.

## API

```text
https://mygene.info/v3/query?q=BRCA1&species=human&fields=symbol,name,alias,entrezgene,ensembl.gene,genomic_pos,taxid,summary&size=1000
```

## Asistente IA

El catálogo incluye un asistente en lenguaje natural que puede:

- Interpretar preguntas sobre genes y especies.
- Proponer una búsqueda concreta (término y especie).
- Ejecutar la búsqueda con un clic.

### Modo demo local

Por defecto, el asistente funciona **sin backend ni clave**, usando reglas en `ia.js`:

- Detecta ortólogos (`TP53` → `Trp53` en ratón, `tp53` en zebrafish).
- Detecta genes humanos (`BRCA1`, `BRCA2`, `EGFR`, `TP53`).
- Detecta temas generales (reparación del ADN, cáncer de mama).
- Detecta especies genéricas (ratón, zebrafish) como respaldo.

Ejemplos de preguntas:

- «¿Cuál es el ortólogo de TP53 en ratón?»
- «En ratón, ¿cuál es el ortólogo de TP53?»
- «Háblame de BRCA2»
- «genes de reparación del ADN»
- «Háblame del ratón»

### Backend serverless opcional

El proyecto incluye un Worker de Cloudflare en `worker/` preparado para conectar con OpenAI o Gemini.

#### Desplegar el Worker

```bash
npm install -g wrangler
wrangler login
cd worker
wrangler secret put OPENAI_API_KEY   # o GEMINI_API_KEY
wrangler deploy
```

Wrangler te dará una URL como:

```text
https://catalogo-genes-ia.tuusuario.workers.dev
```

Cámbiala en `ia.js`:

```javascript
const ENDPOINT_IA = "https://catalogo-genes-ia.tuusuario.workers.dev";
```

Y revisa el origen permitido en `worker/wrangler.toml`:

```toml
[vars]
ORIGEN_PERMITIDO = "https://toloporto.github.io"
```

### Comportamiento

- Si el Worker responde, se usa el LLM.
- Si el Worker falla o no existe, se usan las reglas locales.
- La clave nunca se expone en el navegador.

### Aviso

La IA puede equivocarse. Verifica siempre los datos en NCBI o Ensembl.

## PWA

El catálogo es una Progressive Web App:

- Instalable en escritorio y móvil.
- Funciona offline con los datos locales de respaldo.
- Cachea los archivos estáticos con un service worker.
- Incluye iconos en varios tamaños, incluido uno maskable para Android.

### Probar la instalación

1. Abre `https://toloporto.github.io/catalogo-genes/` en Chrome o Edge.
2. En la barra de direcciones, pulsa el icono de instalación (o menú → «Instalar Catálogo de genes»).
3. La app se abrirá en modo standalone, sin barra de navegador.
4. En móvil, puedes añadirla a la pantalla de inicio.

### Probar offline

1. Abre la app en Chrome/Edge.
2. Abre DevTools → **Application** → **Service Workers**.
3. Marca **Offline** en la pestaña **Network**.
4. Recarga la página.
5. Debería cargar desde caché.
6. Busca un gen: si la API falla, debería usar los datos locales.

### Estructura

- `manifest.json`: metadatos de la PWA.
- `sw.js`: service worker.
- `iconos/`: iconos en varios tamaños.

### Nota

El service worker solo funciona en `https://` o `http://localhost`. No funciona con `file://`.

## Gráficos

La sección **Visualización** incluye dos gráficos interactivos hechos con
[Plotly.js](https://plotly.com/javascript/):

- **Distribución por cromosoma**: barras con el número de genes de los
  resultados en cada cromosoma.
- **Posición genómica**: dispersión de los genes según su posición (en pb),
  agrupados por cromosoma.

Los gráficos se actualizan con los resultados filtrados y ordenados, no solo
con la página visible, y se adaptan al modo oscuro y al tamaño de la pantalla.
Puedes cambiar de gráfico con el selector «Tipo de gráfico».

Plotly se carga desde su CDN (`cdn.plot.ly`). Si no hay conexión y el script no
está disponible, la sección muestra un aviso y el resto de la aplicación sigue
funcionando con normalidad.

## Internacionalización

La app está disponible en español e inglés:

- Selector de idioma en la cabecera, sin recargar la página.
- Todos los textos, fijos y dinámicos, se traducen: formulario, estados,
  errores, avisos, paginación, historial, asistente y gráficos.
- Los mensajes con cantidades interpolan parámetros (`{desde}`, `{total}`…) y
  los números se formatean según el idioma (`1.234` en español, `1,234` en
  inglés).
- Las fechas del historial se formatean con el formato local del idioma en el
  texto emergente de cada búsqueda.
- La preferencia se guarda en `localStorage`.

Para añadir un idioma nuevo:

1. Añade un bloque en `traducciones` de `i18n.js`.
2. Añade una opción al selector `#idioma` de `index.html`.
3. Traduce todas las claves del bloque.

## Licencia

[CC BY 4.0](LICENSE).

## Autor

[toloporto](https://github.com/toloporto)
