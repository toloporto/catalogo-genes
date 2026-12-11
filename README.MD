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
- Modo oscuro automático según `prefers-color-scheme`.
- Datos locales de respaldo si la API falla.
- Accesibilidad: skip link, `aria-sort`, filas navegables y foco visible.
- Tests unitarios (Vitest) y E2E (Playwright).
- Integración continua con GitHub Actions.

## Tecnologías

- HTML5 semántico
- CSS con variables, Flexbox y `prefers-color-scheme`
- JavaScript (módulos ES) con `fetch`
- API REST de MyGene.info
- Vitest y Playwright
- GitHub Actions y GitHub Pages

## Estructura

```text
catalogo-genes/
├── index.html
├── estilos.css
├── app.js
├── i18n.js
├── utils.js
├── datos/
│   └── genes-ejemplo.json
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

## Licencia

[CC BY 4.0](LICENSE).

## Autor

[toloporto](https://github.com/toloporto)
