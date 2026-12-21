# Catálogo de xenes

**Idiomas:** [Español](README.MD) · [English](README.en.md) · Galego

[![Tests](https://github.com/toloporto/catalogo-genes/actions/workflows/test.yml/badge.svg)](https://github.com/toloporto/catalogo-genes/actions/workflows/test.yml)
[![Demo en liña](https://img.shields.io/badge/demo-en%20li%C3%B1a-00796b)](https://toloporto.github.io/catalogo-genes/)
[![Licenza CC BY 4.0](https://img.shields.io/badge/licenza-CC%20BY%204.0-blue)](LICENSE)

![Catálogo de xenes: buscador de xenes en seis especies](imagenes/social-preview.png)

Buscador web de xenes en **seis especies** que consulta a API pública de
[MyGene.info](https://mygene.info/), permite filtrar, visualizar e exportar
resultados, e mostra ligazóns a NCBI e Ensembl.

## Demo

**[Probar o Catálogo de xenes](https://toloporto.github.io/catalogo-genes/)**

Exemplo directo: [buscar BRCA1 en humano](https://toloporto.github.io/catalogo-genes/?gen=BRCA1&especie=human)

![Captura de pantalla do Catálogo de xenes](imagenes/captura.png)

## Características

- Busca por símbolo ou nome, por lista de símbolos separados por comas (`BRCA1, TP53, EGFR`) ou por rexión cromosómica (`chr17:43000000-43200000`).
- Especies: humano, rato, rata, peixe cebra, mosca e lévedo.
- Paxinación, ordenación e filtros en cliente sobre ata 1000 resultados.
- URL compartible con parámetros (`?gen=BRCA1&especie=human&pagina=2`).
- Historial de buscas con `localStorage`.
- Exportación a CSV e JSON dos resultados filtrados.
- Interface en español, inglés e galego.
- Asistente IA en linguaxe natural: regras locais sen custo e backend opcional en Cloudflare Workers AI (Gemma 4 26B), con respaldo local.
- Ficha detalle por xene: clic no símbolo para ver alias completos, tipo, febra, OMIM/HGNC e resumo completo, con datos extra de MyGene.info baixo demanda.
- Matriz de ortólogos na ficha: o xene equivalente nas 6 especies segundo HomoloGene, con símbolo, nome e posición.
- Variantes ClinVar na ficha de xenes humanos: recontos total, patoxénicas, de significado incerto (VUS) e benignas vía NCBI E-utilities, con ligazón a ClinVar.
- Enfermidades asociadas na ficha de xenes humanos vía Open Targets, con puntuación de asociación.
- Estrutura predita AlphaFold na ficha: pLDDT medio, confianza por residuo, visor 3D coloreado por pLDDT e descarga PDB.
- Rutas biolóxicas Reactome, descarga FASTA (proteína UniProt e xenómica Ensembl) interaccións STRING, expresión por tecidos (Human Protein Atlas) restrición gnomAD, dominios InterPro e fármacos ChEMBL na ficha.
- Interpretador de variantes: rsID ou HGVS con ClinVar e AlphaMissense vía Ensembl VEP, coa variante marcada sobre a estrutura 3D.
- Comparador de dous xenes: tipo, posición, lonxitude, alias, termos GO e funcións GO compartidas.
- Análise de funcións GO: termos de Gene Ontology compartidos polos xenes dos resultados, por categoría, exportable a CSV.
- Enriquecemento GO con g:Profiler: p-valores axustados por FDR (Benjamini-Hochberg) para as 6 especies.
- Informe automático con IA a partir do enriquecemento GO, con respaldo local se o backend non responde.
- Modo escuro automático segundo `prefers-color-scheme`.
- PWA instalable con funcionamento offline e datos locais de respaldo se a API falla.
- Gráficos interactivos con Plotly: distribución por cromosoma, posición xenómica, tipos de xene, xenes máis longos e distribución por febra, con alternativa textual en táboa.
- Accesibilidade WCAG 2.1 AA: skip link, foco visible, rexións de estado e táboas accesibles.
- Tests unitarios (Vitest, 69) e E2E (Playwright, 52; 19 de accesibilidade).
- Integración continua con GitHub Actions.

## Tecnoloxías

- HTML5 semántico
- CSS con variables, Flexbox e `prefers-color-scheme`
- JavaScript (módulos ES) con `fetch`
- API REST de MyGene.info
- NCBI E-utilities (ClinVar), g:Profiler (enriquecemento GO) e Open Targets (enfermidades), AlphaFold (estrutura), Reactome (rutas), UniProt e Ensembl (FASTA)
- Service Worker e Web App Manifest (PWA)
- Plotly.js (gráficos)
- Cloudflare Workers (asistente IA opcional)
- Vitest e Playwright
- GitHub Actions e GitHub Pages

## Usos

Manual completo de usuario: [MANUAL.gl.md](MANUAL.gl.md).

- **Explorar un xene**: busca `BRCA1`, fai clic no seu símbolo e percorre a
  ficha: ortólogos nas 6 especies, variantes ClinVar, enfermidades asociadas,
  estrutura AlphaFold coa súa confianza, rutas Reactome e descarga FASTA.
- **Estudar unha lista de xenes**: busca `BRCA1, TP53, EGFR`, analiza as
  funcións GO compartidas, executa o enriquecemento GO con p-valores FDR,
  xera o informe coa IA e exporta a análise a CSV.
- **Explorar unha rexión**: busca `chr17:43000000-43200000` para ver os xenes
  desa xanela cromosómica.
- **Comparar dous xenes**: usa o comparador para ver tipo, lonxitude, alias e
  funcións GO compartidas lado a lado.
- **Interpretar unha variante**: pega un rsID como `rs55770810` ou un HGVS de
  transcrito e cruza AlphaMissense, SIFT, PolyPhen e ClinVar nunha táboa.
- **Traballar sen conexión**: instala a PWA; con datos de respaldo locais
  segue funcionando offline.

## Uso local

```bash
npm install
npx http-server . -p 8080
```

Abre http://localhost:8080. É importante servir por HTTP: os módulos ES non
funcionan con `file://`. Se o porto 8080 está ocupado, usa outro, por exemplo
`PORT=8095 npm run test:e2e` para os tests E2E.

## Tests

```bash
npm test          # unitarios (Vitest)
npm run test:e2e  # end-to-end (Playwright)
```

A suite actual suma 69 tests unitarios e 52 E2E, dos cales 19 son de
accesibilidade. A primeira vez, instala o navegador de Playwright con
`npx playwright install chromium`.

## API e fontes de datos

- **MyGene.info**: busca, ficha, ortólogos (HomoloGene) e termos GO.
- **NCBI E-utilities / ClinVar**: recontos de variantes en xenes humanos.
- **g:Profiler**: enriquecemento GO con p-valores axustados por FDR.
- **Open Targets**: enfermidades asociadas a xenes humanos, con puntuación.
- **AlphaFold**: estrutura predita, pLDDT medio e confianza por residuo, con descarga PDB.
- **Reactome**: rutas biolóxicas curadas do xene, enlazadas ao PathwayBrowser.
- **UniProt e Ensembl**: descarga FASTA da proteína e da secuencia xenómica.
- **Ensembl VEP**: interpretador de variantes con AlphaMissense, SIFT, PolyPhen e ClinVar.
- **Cloudflare Workers AI**: asistente e informe automático, con respaldo local.

```text
https://mygene.info/v3/query?q=BRCA1&species=human&fields=symbol,name,alias,entrezgene,ensembl.gene,genomic_pos,taxid,summary&size=1000
```

## Asistente IA

O catálogo inclúe un asistente en linguaxe natural que pode interpretar
preguntas sobre xenes e especies, propoñer unha busca concreta e executala
cunha clic. Por defecto funciona **sen backend nin clave**, usando regras en
`ia.js`. O proxecto tamén inclúe un Worker de Cloudflare en `worker/` que usa
Workers AI co modelo `@cf/google/gemma-4-26b-a4b-it` mediante o binding `AI`
e a súa asignación gratuíta diaria; non precisa clave API externa. Se o
Worker falla, úsanse as regras locais.

A IA pode equivocarse. Verifica sempre os datos en NCBI ou Ensembl.

## PWA

O catálogo é unha Progressive Web App: instalable en escritorio e móbil,
funciona offline cos datos locais de respaldo, cachea os arquivos estáticos
cun service worker e inclúe iconas en varios tamaños, incluída unha maskable
para Android. `sw.js` versiona a caché con `CACHE_NAME`; ao modificar un
arquivo estático, sobe esa constante para invalidar a caché.

## Accesibilidade

O catálogo segue as **WCAG 2.1 AA**. A accesibilidade compróbase con tests
automáticos (axe-core e Playwright), con Lighthouse e con revisións manuais de
teclado e lector de pantalla. As decisións e criterios completos están en
[ACCESIBILIDAD.md](ACCESIBILIDAD.md) (en español).

## Licenza

[CC BY 4.0](LICENSE).

## Autor

[toloporto](https://github.com/toloporto)
