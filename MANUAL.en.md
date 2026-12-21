# User manual — Catálogo de genes

[Español](MANUAL.md) · [English](MANUAL.en.md) · [Galego](MANUAL.gl.md)

Complete guide to **Catálogo de genes**, the web genomic analysis platform
built on open data. Demo: https://toloporto.github.io/catalogo-genes/

## 1. Getting started

Open the demo in any modern browser. No account or sign-up is needed: all data
comes from public APIs and your history is stored only on your device.

At the top you can switch the interface language between **Spanish, English
and Galician**, share the current search and jump to the GitHub repository.
Dark mode follows your system setting automatically.

## 2. Searching genes

In the **"Symbol, name or list"** field you can enter three kinds of query:

- **One gene**: `BRCA1` or part of its name, for example `DNA repair`.
- **A gene list**: `BRCA1, TP53, EGFR` (separated by commas, semicolons or line
  breaks). The search returns exactly those genes.
- **A chromosomal region**: `chr17:43000000-43200000` returns the genes in that
  window. Chromosomes X, Y and M are accepted, as are thousands separators
  (`chrX:1.000.000-2.000.000`).

Choose the **species** — human, mouse, rat, zebrafish, fly, yeast, chimpanzee, dog, chicken, frog,
worm or Arabidopsis — and how
many results per page, then press **Search**.

### Filters and sorting

Over the results (up to 1,000) you can filter by chromosome and position range,
and sort by clicking the table headers. Filters apply instantly, without
querying the API again.

### Export and share

- **Download CSV / JSON**: exports the filtered results.
- **Share**: the URL contains your search
  (`?gen=BRCA1&especie=human&pagina=2`); copy it and whoever opens it sees the
  same thing.
- **Recent searches**: your latest queries are kept in your browser so you can
  repeat them with one click.

## 3. The gene card

Click a gene's **symbol** in the table to open its full card. From top to
bottom you will find:

1. **Basic data**: aliases, gene type, position, strand, Entrez, Ensembl, OMIM
   and HGNC identifiers, Tax ID and full summary.
2. **Orthologs across the 6 species**: the equivalent gene in human, mouse,
   rat, zebrafish, fly and yeast according to HomoloGene, with symbol, name
   and position. "No known ortholog" means HomoloGene records no equivalent in
   that species.
3. **ClinVar variants** (human genes only): total, pathogenic or likely
   pathogenic, uncertain significance (VUS) and benign counts, with a link to
   ClinVar. These are indicative counts, not medical advice.
4. **Associated diseases (Open Targets)** (human genes only): the eight
   diseases with the highest association score, linked to Open Targets. Scores
   run from 0 to 1; higher means more accumulated evidence.
5. **Predicted structure (AlphaFold)**: the protein's mean pLDDT and
   per-residue confidence in percentages (very high, high, low, very low),
   with a link to the structure, a **"View 3D structure"** button that renders
   the protein in the browser coloured by pLDDT confidence (blue = very high,
   red = very low; drag to rotate, scroll to zoom) and PDB download. A low pLDDT usually
   indicates disordered regions, not necessarily a prediction error.
6. **Biological pathways (Reactome)**: the first ten curated pathways the gene
   takes part in, linked to the Reactome PathwayBrowser.
7. **Interactions (STRING)**: the ten proteins it interacts with most, with a
   confidence score from 0 to 1 and a link to the full network.
8. **Tissue expression (Human Protein Atlas)** (human genes only): RNA
   specificity and distribution, enriched cell types and expression cluster.
9. **Population constraint (gnomAD)** (human genes only): pLI and LOEUF,
   showing how well the gene tolerates losing one copy in the general
   population.
10. **Protein domains (InterPro)**: domains and families with their positions
    in the sequence, linked to InterPro.
11. **Drugs and targets (ChEMBL)**: molecules acting on the gene, their
    mechanism of action and maximum clinical phase.
12. **FASTA sequence**: download the **protein** sequence (UniProt) or the full
   **genomic sequence** of the gene (Ensembl), ready for other tools.

At the bottom of the card there are direct links to NCBI, Ensembl and OMIM.

## 4. Charts

With results on screen, the visualisation section offers five interactive
Plotly charts: distribution by chromosome, genomic position, gene types,
longest genes and distribution by strand. Each chart has a text alternative
in a table for accessibility.

## 5. GO function analysis

With a gene list in the results (for example `BRCA1, TP53, EGFR`):

1. **Analyse functions**: shows the Gene Ontology terms your genes share,
   grouped into biological process, molecular function and cellular component,
   with gene counts and symbols.
2. **Download GO analysis CSV**: exports the full table (category, GO ID, term,
   gene count and symbols) for a spreadsheet.
3. **GO enrichment (FDR p-values)**: statistical analysis with g:Profiler. It
   shows the terms over-represented in your list against the background genome,
   with FDR-adjusted p-values (Benjamini-Hochberg). An adjusted p-value below
   0.05 is considered significant.
4. **Generate AI report**: writes a short report interpreting the enrichment,
   with scientific caution. If the AI backend does not respond, an equivalent
   local report is generated.

## 6. Variant interpreter

Paste a variant and press **Interpret**. Accepted formats:

- **rsID**: `rs55770810`
- **Transcript HGVS**: `ENST00000357654:c.5095C>T`

The results table, via Ensembl VEP, shows per transcript the gene, the
consequence, the amino-acid change and its position, the **AlphaMissense**
score (0 = likely benign, 1 = likely pathogenic) with its class, and the SIFT
and PolyPhen predictions. Below it, the significance recorded in **ClinVar**.

Note that one rsID can carry several alleles with different ClinVar
classifications, and that AlphaMissense is a computational prediction: the
interpreter is indicative and **not medical advice**. The
**"View the variant on the 3D structure"** button highlights the changed
position in red on the gene's AlphaFold structure.

## 7. Two-gene comparator

Enter two symbols (for example `BRCA1` and `TP53`) and press **Compare**. You
will see name, type, position, length, alias count, GO terms and Entrez side
by side, and below them the **GO functions shared** by both genes.

## 8. AI assistant

Ask in natural language, for example "Find genes related to DNA repair in
humans" or "What is the mouse ortholog of TP53?". The assistant uses Gemma 4
on Cloudflare Workers AI with a free local-rules fallback, and answers in the
interface language. AI can make mistakes: always verify data in NCBI or
Ensembl.

## 9. Offline use and installation (PWA)

The app is an installable PWA: from the browser you can add it to your home
screen or desktop. Offline it keeps working with local fallback data,
including list and region searches. If after an update you do not see a new
feature, reload with **Ctrl + Shift + R** to bypass the cache.

## 10. Accessibility

Interface targeting WCAG 2.1 AA: skip link, visible focus, keyboard navigation
in the table, status regions for screen readers and text alternatives for the
charts.

## 11. Data sources

| Source | What it provides |
| --- | --- |
| MyGene.info | Search, card, orthologs (HomoloGene) and GO terms |
| NCBI E-utilities / ClinVar | Variant counts and significance |
| Open Targets | Diseases associated with human genes |
| AlphaFold | Predicted structure and pLDDT confidence |
| Reactome | Curated biological pathways |
| UniProt and Ensembl | Protein and genomic FASTA download |
| Ensembl VEP | Variant consequences with AlphaMissense |
| g:Profiler | GO enrichment with FDR p-values |
| Cloudflare Workers AI | Assistant and automatic report, with local fallback |

## 12. Local use and development

```bash
git clone https://github.com/toloporto/catalogo-genes.git
cd catalogo-genes
npm install
npm run serve        # serve the app locally
npm test             # unit tests (Vitest)
npm run test:e2e     # end-to-end tests (Playwright)
```

## Licence and author

Licence CC BY 4.0. Author: toloporto.
Repository: https://github.com/toloporto/catalogo-genes
