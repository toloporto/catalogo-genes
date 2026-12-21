# Gene Catalogue

**Languages:** [Español](README.MD) · English · [Galego](README.gl.md)

[![Tests](https://github.com/toloporto/catalogo-genes/actions/workflows/test.yml/badge.svg)](https://github.com/toloporto/catalogo-genes/actions/workflows/test.yml)
[![Live demo](https://img.shields.io/badge/demo-live-00796b)](https://toloporto.github.io/catalogo-genes/)
[![Licence CC BY 4.0](https://img.shields.io/badge/licence-CC%20BY%204.0-blue)](LICENSE)

![Gene Catalogue: gene search across six species](imagenes/social-preview.png)

A web gene search tool across **six species** that queries the public
[MyGene.info](https://mygene.info/) API, lets you filter, visualise and export
results, and links out to NCBI and Ensembl.

## Demo

**[Try the Gene Catalogue](https://toloporto.github.io/catalogo-genes/)**

Direct example: [search BRCA1 in human](https://toloporto.github.io/catalogo-genes/?gen=BRCA1&especie=human)

![Gene Catalogue screenshot](imagenes/captura.png)

## Features

- Search by symbol or name, by a comma-separated list of symbols (`BRCA1, TP53, EGFR`), or by chromosomal region (`chr17:43000000-43200000`).
- Species: human, mouse, rat, zebrafish, fruit fly and yeast.
- Client-side pagination, sorting and filters over up to 1000 results.
- Shareable URL parameters (`?gen=BRCA1&especie=human&pagina=2`).
- Search history in `localStorage`.
- CSV and JSON export of filtered results.
- Interface in Spanish, English and Galician.
- Natural-language AI assistant: free local rules plus an optional Cloudflare Workers AI backend (Gemma 4 26B), with local fallback.
- Gene detail card: click a symbol for full aliases, type, strand, OMIM/HGNC and full summary, with extra MyGene.info data on demand.
- Ortholog matrix in the card: the equivalent gene in all 6 species according to HomoloGene, with symbol, name and position.
- ClinVar variants in human gene cards: total, pathogenic, uncertain significance (VUS) and benign counts via NCBI E-utilities, with a link to ClinVar.
- Associated diseases in human gene cards via Open Targets, with association scores.
- AlphaFold predicted structure in the card: mean pLDDT, per-residue confidence, 3D viewer coloured by pLDDT and PDB download.
- Reactome biological pathways, FASTA download (UniProt protein and Ensembl genomic) STRING interactions, tissue expression (Human Protein Atlas) gnomAD constraint, InterPro domains and ChEMBL drugs in the card.
- Variant interpreter: rsID or HGVS with ClinVar and AlphaMissense via Ensembl VEP, with the variant marked on the 3D structure.
- Two-gene comparator: type, position, length, aliases, GO terms and shared GO functions.
- GO function analysis: Gene Ontology terms shared by the result genes, by category, exportable to CSV.
- GO enrichment with g:Profiler: FDR-adjusted p-values (Benjamini-Hochberg) for all 6 species.
- Automatic AI report from the GO enrichment, with a local fallback if the backend does not respond.
- Automatic dark mode via `prefers-color-scheme`.
- Installable PWA with offline support and local backup data if the API fails.
- Interactive Plotly charts: chromosome distribution, genomic position, gene types, longest genes and strand distribution, with a text-table alternative.
- WCAG 2.1 AA accessibility: skip link, visible focus, live regions and accessible tables.
- Unit tests (Vitest, 69) and E2E tests (Playwright, 52; 19 accessibility).
- Continuous integration with GitHub Actions.

## Technologies

- Semantic HTML5
- CSS with variables, Flexbox and `prefers-color-scheme`
- JavaScript (ES modules) with `fetch`
- MyGene.info REST API
- NCBI E-utilities (ClinVar), g:Profiler (GO enrichment), Open Targets (diseases), AlphaFold (structure), Reactome (pathways), UniProt and Ensembl (FASTA)
- Service Worker and Web App Manifest (PWA)
- Plotly.js (charts)
- Cloudflare Workers (optional AI assistant)
- Vitest and Playwright
- GitHub Actions and GitHub Pages

## Uses

Full user manual: [MANUAL.en.md](MANUAL.en.md).

- **Explore a gene**: search `BRCA1`, click its symbol and walk through the
  card: orthologs across the 6 species, ClinVar variants, associated
  diseases, AlphaFold structure with its confidence, Reactome pathways and
  FASTA download.
- **Study a gene list**: search `BRCA1, TP53, EGFR`, analyse shared GO
  functions, run GO enrichment with FDR p-values, generate the AI report and
  export the analysis to CSV.
- **Explore a region**: search `chr17:43000000-43200000` to see the genes in
  that chromosomal window.
- **Compare two genes**: use the comparator to see type, length, aliases and
  shared GO functions side by side.
- **Interpret a variant**: paste an rsID such as `rs55770810` or a transcript
  HGVS and cross AlphaMissense, SIFT, PolyPhen and ClinVar in one table.
- **Work offline**: install the PWA; with local fallback data it keeps
  working offline.

## Local use

```bash
npm install
npx http-server . -p 8080
```

Open http://localhost:8080. Serving over HTTP matters: ES modules do not work
with `file://`. If port 8080 is busy, use another one, for example
`PORT=8095 npm run test:e2e` for the E2E tests.

## Tests

```bash
npm test          # unit tests (Vitest)
npm run test:e2e  # end-to-end (Playwright)
```

The current suite has 69 unit tests and 52 E2E tests, 19 of them for
accessibility. The first time, install the Playwright browser with
`npx playwright install chromium`.

## API and data sources

- **MyGene.info**: search, gene card, orthologs (HomoloGene) and GO terms.
- **NCBI E-utilities / ClinVar**: variant counts for human genes.
- **g:Profiler**: GO enrichment with FDR-adjusted p-values.
- **Open Targets**: diseases associated with human genes, with scores.
- **AlphaFold**: predicted structure, mean pLDDT and per-residue confidence, with PDB download.
- **Reactome**: curated biological pathways for the gene, linked to the PathwayBrowser.
- **UniProt and Ensembl**: FASTA download of the protein and the genomic sequence.
- **Ensembl VEP**: variant interpreter with AlphaMissense, SIFT, PolyPhen and ClinVar.
- **Cloudflare Workers AI**: assistant and automatic report, with local fallback.

```text
https://mygene.info/v3/query?q=BRCA1&species=human&fields=symbol,name,alias,entrezgene,ensembl.gene,genomic_pos,taxid,summary&size=1000
```

## AI assistant

The catalogue includes a natural-language assistant that can interpret
questions about genes and species, suggest a concrete search and run it with
one click. By default it works **without a backend or API key**, using rules
in `ia.js`. The project also ships a Cloudflare Worker in `worker/` that uses
Workers AI with the `@cf/google/gemma-4-26b-a4b-it` model through the `AI`
binding and its free daily allowance; no external API key is needed. If the
Worker fails, the local rules take over.

The AI can make mistakes. Always verify data in NCBI or Ensembl.

## PWA

The catalogue is a Progressive Web App: installable on desktop and mobile,
works offline with local backup data, caches static assets with a service
worker and ships icons in several sizes, including a maskable one for Android.
`sw.js` versions the cache with `CACHE_NAME`; bump that constant when changing
a static file to invalidate the cache.

## Accessibility

The catalogue follows **WCAG 2.1 AA**. Accessibility is checked with automated
tests (axe-core and Playwright), Lighthouse and manual keyboard and
screen-reader reviews. See [ACCESIBILIDAD.md](ACCESIBILIDAD.md) for the full
decisions and criteria (in Spanish).

## Licence

[CC BY 4.0](LICENSE).

## Author

[toloporto](https://github.com/toloporto)
