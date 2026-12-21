# Catálogo de genes

**Idiomas:** Español · [English](README.en.md) · [Galego](README.gl.md)

[![Tests](https://github.com/toloporto/catalogo-genes/actions/workflows/test.yml/badge.svg)](https://github.com/toloporto/catalogo-genes/actions/workflows/test.yml)
[![Demo en línea](https://img.shields.io/badge/demo-en%20l%C3%ADnea-00796b)](https://toloporto.github.io/catalogo-genes/)
[![Licencia CC BY 4.0](https://img.shields.io/badge/licencia-CC%20BY%204.0-blue)](LICENSE)

![Catálogo de genes: buscador de genes en seis especies](imagenes/social-preview.png)

Buscador web de genes en **seis especies** que consulta la API pública de
[MyGene.info](https://mygene.info/), permite filtrar, visualizar y exportar
resultados, y muestra enlaces a NCBI y Ensembl.

## Demo

**[Probar el Catálogo de genes](https://toloporto.github.io/catalogo-genes/)**

Ejemplo directo: [buscar BRCA1 en humano](https://toloporto.github.io/catalogo-genes/?gen=BRCA1&especie=human)

![Captura de pantalla del Catálogo de genes](imagenes/captura.png)

## Características

- Búsqueda por símbolo o nombre, o por lista de símbolos separados por comas (`BRCA1, TP53, EGFR`).
- Especies: humano, ratón, rata, zebrafish, mosca, levadura, chimpancé, perro, pollo, rana, gusano y Arabidopsis.
- Paginación, ordenación y filtros en cliente sobre hasta 1000 resultados.
- URL compartible con parámetros (`?gen=BRCA1&especie=human&pagina=2`).
- Historial de búsquedas con `localStorage`.
- Exportación a CSV y JSON de los resultados filtrados.
- Internacionalización español/inglés/gallego.
- Asistente IA en lenguaje natural: reglas locales sin coste y backend opcional en Cloudflare Workers AI.
- Análisis de funciones GO: términos de Gene Ontology compartidos por los genes de los resultados, por categoría.
- Ficha detalle por gen: clic en el símbolo para ver alias completos, tipo, hebra, OMIM/HGNC y resumen completo, con datos extra de MyGene.info bajo demanda.
- Matriz de ortólogos en la ficha: el gen equivalente en las 6 especies (humano, ratón, rata, zebrafish, mosca y levadura) según HomoloGene, con símbolo, nombre y posición.
- Variantes ClinVar en la ficha de genes humanos: recuentos total, patogénicas, de significado incierto (VUS) y benignas vía NCBI E-utilities, con enlace a ClinVar.
- Comparador de dos genes: tipo, posición, longitud, alias, términos GO y funciones GO compartidas.
- Búsqueda por región cromosómica: escribe `chr17:43000000-43200000` en el buscador.
- Exportación del análisis GO a CSV (categoría, término, nº de genes y símbolos).
- Enriquecimiento GO con g:Profiler: p-valores ajustados por FDR (Benjamini-Hochberg) para las 12 especies.
- Informe automático con IA a partir del enriquecimiento GO, con respaldo local si el backend no responde.
- Enfermedades asociadas en la ficha de genes humanos vía Open Targets, con puntuación de asociación.
- Estructura predicha AlphaFold en la ficha: pLDDT medio, confianza por residuo, visor 3D coloreado por pLDDT y descarga PDB.
- Rutas biológicas Reactome, descarga FASTA (proteína UniProt y genómica Ensembl) interacciones STRING, expresión por tejidos (Human Protein Atlas) restricción gnomAD, dominios InterPro y fármacos ChEMBL en la ficha.
- Interpretador de variantes: rsID o HGVS con ClinVar y AlphaMissense vía Ensembl VEP, con la variante marcada sobre la estructura 3D.
- Modo oscuro automático según `prefers-color-scheme`.
- PWA instalable con funcionamiento offline.
- Gráficos interactivos con Plotly: distribución por cromosoma, posición genómica, tipos de gen, genes más largos y distribución por hebra.
- Datos locales de respaldo si la API falla.
- Accesibilidad WCAG 2.1 AA: skip link, foco visible, regiones de estado,
  tabla accesible y alternativa textual de los gráficos.
- Tests unitarios (Vitest, 69) y E2E (Playwright, 52; 19 de accesibilidad).
- Integración continua con GitHub Actions.

## Tecnologías

- HTML5 semántico
- CSS con variables, Flexbox y `prefers-color-scheme`
- JavaScript (módulos ES) con `fetch`
- API REST de MyGene.info
- NCBI E-utilities (ClinVar), g:Profiler (enriquecimiento GO), Open Targets (enfermedades), AlphaFold (estructura), Reactome (rutas), UniProt y Ensembl (FASTA)
- Service Worker y Web App Manifest (PWA)
- Plotly.js (gráficos)
- Cloudflare Workers (asistente IA opcional)
- Vitest y Playwright
- GitHub Actions y GitHub Pages

## Diseño y difusión

La interfaz se presenta en tarjetas con una cabecera degradada, un ancho
máximo de 1180 px y un diseño adaptable:

- La cabecera incluye la etiqueta «Datos abiertos», las ventajas principales,
  el selector de idioma y accesos a GitHub y a compartir en X/Twitter.
- En pantallas estrechas, los formularios pasan a una columna y los controles
  mantienen una altura mínima de 44 px.
- La tabla de resultados se desplaza en horizontal dentro de su contenedor
  cuando no cabe, sin desbordar la página.
- El modo oscuro adapta fondos, bordes, sombras y cabecera. Con
  `prefers-reduced-motion` se desactivan el desplazamiento suave y las
  transiciones de los botones.

### SEO y metadatos

- `index.html` define descripción, autor, `canonical`, `robots` y datos
  estructurados JSON-LD de tipo `WebApplication`.
- Open Graph y Twitter Card usan `imagenes/social-preview.png` (1200 × 630 px)
  para generar la vista previa al compartir el enlace.
- [manifest.json](manifest.json) declara `imagenes/captura.png`
  (1440 × 1000 px) como captura de la PWA.
- [robots.txt](robots.txt) permite la indexación y enlaza al
  [sitemap.xml](sitemap.xml), que publica la URL de GitHub Pages con prioridad
  1.0.
- El botón «Compartir» abre el intent de X/Twitter con el texto y la URL del
  catálogo.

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
├── imagenes/
│   ├── captura.png
│   └── social-preview.png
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
├── .lighthouserc.json
├── package.json
├── playwright.config.js
├── vitest.config.js
├── robots.txt
├── sitemap.xml
├── favicon.svg
├── ACCESIBILIDAD.md
├── LICENSE
├── README.MD
├── README.en.md
└── README.gl.md
```

## Usos

Manual completo de usuario: [MANUAL.md](MANUAL.md).

- **Explorar un gen**: busca `BRCA1`, haz clic en su símbolo y recorre la ficha:
  ortólogos en las 6 especies, variantes ClinVar, enfermedades asociadas,
  estructura AlphaFold con su confianza, rutas Reactome y descarga FASTA.
- **Estudiar una lista de genes**: busca `BRCA1, TP53, EGFR`, analiza las
  funciones GO compartidas, ejecuta el enriquecimiento GO con p-valores FDR,
  genera el informe con IA y exporta el análisis a CSV.
- **Explorar una región**: busca `chr17:43000000-43200000` para ver los genes
  de esa ventana cromosómica.
- **Comparar dos genes**: usa el comparador para ver tipo, longitud, alias y
  funciones GO compartidas lado a lado.
- **Interpretar una variante**: pega un rsID como `rs55770810` o un HGVS de
  transcrito y cruza AlphaMissense, SIFT, PolyPhen y ClinVar en una tabla.
- **Trabajar sin conexión**: instala la PWA; con datos de respaldo locales
  sigue funcionando offline.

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

La suite actual suma 69 tests unitarios y 52 E2E, de los cuales 19 son de
accesibilidad.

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
los tests unitarios y E2E en cada push y pull request. El workflow no ejecuta
Lighthouse CI; ese análisis se lanza manualmente con `npm run lighthouse:ci`.

## API y fuentes de datos

- **MyGene.info**: búsqueda, ficha, ortólogos (HomoloGene) y términos GO.
- **NCBI E-utilities / ClinVar**: recuentos de variantes en genes humanos.
- **g:Profiler**: enriquecimiento GO con p-valores ajustados por FDR.
- **Open Targets**: enfermedades asociadas a genes humanos, con puntuación.
- **AlphaFold**: estructura predicha, pLDDT medio y confianza por residuo, con descarga PDB.
- **Reactome**: rutas biológicas curadas del gen, enlazadas al PathwayBrowser.
- **UniProt y Ensembl**: descarga FASTA de la proteína y de la secuencia genómica.
- **Ensembl VEP**: interpretador de variantes con AlphaMissense, SIFT, PolyPhen y ClinVar.
- **Cloudflare Workers AI**: asistente e informe automático, con respaldo local.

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

El proyecto incluye un Worker de Cloudflare en `worker/` preparado para usar
Workers AI con el modelo `@cf/google/gemma-4-26b-a4b-it`. No necesita clave
API externa: usa el binding `AI` de Cloudflare y su asignación gratuita
diaria. También acepta `GEMINI_API_KEY` u `OPENAI_API_KEY` como proveedores
alternativos si se configuran como secretos.

El Worker solo acepta peticiones desde el origen publicado y localhost,
limita cada pregunta a 500 caracteres y aplica
un máximo de 20 preguntas por minuto y dirección IP.

#### Desplegar el Worker

```bash
cd worker
npx wrangler login
npx wrangler deploy
```

Wrangler te dará una URL como:

```text
https://catalogo-genes-ia.antolin-porto.workers.dev
```

Cámbiala en `ia.js`:

```javascript
const ENDPOINT_IA = "https://catalogo-genes-ia.antolin-porto.workers.dev";
```

Y revisa el origen permitido en `worker/wrangler.toml`:

```toml
[vars]
ORIGEN_PERMITIDO = "https://toloporto.github.io"
```

### Comportamiento

- Si el Worker responde, se usa Workers AI.
- Si el Worker falla o no existe, se usan las reglas locales.
- Workers AI no requiere clave externa. Si se usa Gemini u OpenAI, la clave queda como secreto de Cloudflare y nunca se expone en el navegador.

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

`sw.js` versiona la caché con `CACHE_NAME`. Al modificar un archivo estático,
sube esa constante para invalidar la caché.

## Gráficos

La sección **Visualización** incluye cinco gráficos interactivos hechos con
[Plotly.js](https://plotly.com/javascript/):

- **Distribución por cromosoma**: barras con el número de genes de los
  resultados en cada cromosoma.
- **Posición genómica**: dispersión de los genes según su posición (en pb),
  agrupados por cromosoma.
- **Tipos de gen**: barras horizontales por `type_of_gene`.
- **Genes más largos**: los 15 genes de mayor longitud genómica, en kb.
- **Distribución por hebra**: genes en hebra positiva frente a negativa.

Los gráficos se actualizan con los resultados filtrados y ordenados, no solo
con la página visible, y se adaptan al modo oscuro y al tamaño de la pantalla.
Puedes cambiar de gráfico con el selector «Tipo de gráfico».

Plotly se carga desde su CDN (`cdn.plot.ly`). Si no hay conexión y el script no
está disponible, la sección muestra un aviso y el resto de la aplicación sigue
funcionando con normalidad.

## Internacionalización

La app está disponible en español, inglés y gallego:

- Selector de idioma en la cabecera, sin recargar la página.
- Todos los textos de la interfaz, fijos y dinámicos, se traducen: formulario,
  estados, errores, avisos, paginación, historial, asistente y gráficos. Los
  nombres propios y los enlaces externos se mantienen tal cual.
- Los mensajes con cantidades interpolan parámetros (`{desde}`, `{total}`…) y
  los números se formatean según el idioma (`1.234` en español, `1,234` en
  inglés).
- Las fechas del historial se formatean con el formato local del idioma en el
  texto emergente de cada búsqueda.
- Las respuestas del asistente que ya se han mostrado no se regeneran al
  cambiar de idioma; las nuevas preguntas y los mensajes de interfaz usan el
  idioma activo.
- La preferencia se guarda en `localStorage`.

Para añadir un idioma nuevo:

1. Añade un bloque en `traducciones` de `i18n.js`.
2. Añade una opción al selector `#idioma` de `index.html`.
3. Traduce todas las claves del bloque.

## Accesibilidad

El catálogo sigue las **Pautas de Accesibilidad para el Contenido Web
(WCAG) 2.1, nivel AA**. La accesibilidad se comprueba con tests automáticos
(axe-core y Playwright), con Lighthouse y con revisiones manuales de teclado y
lector de pantalla.

### Decisiones

- **Estructura semántica:** un único `h1`, encabezados en orden, secciones con
  `aria-labelledby`, landmarks `header`, `main` y `footer`, y `nav` para la
  paginación.
- **Skip link:** enlace «Saltar a resultados» visible al recibir el foco. El
  encabezado de resultados tiene `tabindex="-1"` y recibe el foco al elegir
  una búsqueda del historial o al lanzar una búsqueda desde el asistente.
- **Foco visible:** `:focus-visible` global; las filas de la tabla tienen un
  indicador propio y el contorno se dibuja dentro de la fila.
- **Mensajes dinámicos:** `#estado` y `#respuesta-ia` usan `role="status"` y
  `aria-live="polite"`. La región de respuesta permanece en el árbol de
  accesibilidad aunque esté vacía.
- **Tabla de resultados:** `caption`, cabeceras con `scope="col"`, `aria-sort`
  en las columnas ordenables y nombre accesible en cada fila. Enter sobre una
  fila activa su primer enlace una sola vez.
- **Gráficos:** el contenedor de Plotly tiene `role="img"` y una etiqueta
  dinámica. Los mismos datos están disponibles en una tabla resumen dentro de
  «Ver datos del gráfico», también si Plotly no carga.
- **Color y contraste:** los estados no dependen solo del color; los enlaces
  llevan subrayado permanente y el modo oscuro usa variables con contraste
  suficiente.
- **Idioma:** `lang` en el documento y en cada opción del selector de idioma.

### Tests de accesibilidad

El archivo `tests/e2e/accesibilidad.spec.js` contiene 19 tests. Puedes ejecutar
la suite completa o solo la de accesibilidad:

```bash
npm run test:e2e
npx playwright test tests/e2e/accesibilidad.spec.js
```

Los tests usan `@axe-core/playwright` con las reglas WCAG 2.1 A y AA y cubren
la página inicial, los resultados, el asistente, la interfaz en inglés y el
modo oscuro. También comprueban la jerarquía de encabezados, los landmarks, el
skip link, las filas de la tabla, el foco visible, el selector de idioma y las
regiones de estado.

### Lighthouse

Con la app servida en el puerto 8080:

```bash
npm run serve      # terminal 1
npm run lighthouse # terminal 2
```

El informe HTML se guarda en `lighthouse-accesibilidad.html` y no se versiona.
Si el puerto 8080 está ocupado, sirve la app en otro puerto y pasa esa URL al
comando `npx lighthouse`. Para `npm run lighthouse:ci`, el puerto 8080 debe
estar libre porque LHCI arranca su propio servidor.

Para auditar otra ruta, cambia la URL y usa el mismo archivo de salida:

```bash
npx lighthouse "http://localhost:8080/?gen=BRCA1&especie=human&limite=5" \
  --only-categories=accessibility \
  --chrome-flags="--headless=new --no-sandbox" \
  --output=html --output-path=./lighthouse-accesibilidad.html
```

Para integración continua, `npm run lighthouse:ci` arranca el servidor, ejecuta
Lighthouse tres veces y falla si la mediana de accesibilidad baja de 0.9
(configuración en [`.lighthouserc.json`](.lighthouserc.json)). Lighthouse
necesita Chrome; si no lo encuentra, indica el binario con `CHROME_PATH`.

Una puntuación de 1.0 no demuestra por sí sola el cumplimiento de WCAG: solo
indica que pasan las comprobaciones automáticas.

### Problemas conocidos

- **Plotly:** los gráficos no se pueden explorar con teclado ni con lector de
  pantalla. La tabla resumen es la alternativa textual y no incluye la
  interacción de los tooltips.
- **Cobertura automática:** axe y Lighthouse no detectan todos los problemas
  (por ejemplo, anuncios de regiones vivas, orden de foco o utilidad de un
  texto alternativo). Es necesaria una revisión manual.
- **Contenido del asistente:** la respuesta es texto libre; su calidad y
  estructura dependen del backend o de las reglas locales.
- **Objetivos táctiles:** algunos controles pequeños, como las búsquedas del
  historial, pueden quedar por debajo del tamaño recomendado de 44 × 44 px en
  móvil. No es un criterio de WCAG 2.1 AA, pero conviene mejorarlo.

### Cómo contribuir

Antes de enviar un pull request que añada o cambie interfaz:

1. Ejecuta `npm test` y `npm run test:e2e`.
2. Ejecuta los tests de accesibilidad y Lighthouse.
3. Prueba la interfaz solo con teclado (Tab, Enter, Escape) y comprueba que el
   foco siempre es visible.
4. Prueba español, inglés y gallego, modo claro y oscuro.
5. Si añades un control, dale nombre accesible y añade un test en
   `tests/e2e/accesibilidad.spec.js`.
6. No ocultes regiones vivas con `display: none` cuando estén vacías.

Las decisiones y los criterios completos están en
[ACCESIBILIDAD.md](ACCESIBILIDAD.md).

## Licencia

[CC BY 4.0](LICENSE).

## Autor

[toloporto](https://github.com/toloporto)
