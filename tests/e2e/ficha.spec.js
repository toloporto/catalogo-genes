import { test, expect } from "./fixtures.js";

const GEN = {
  _id: "672", symbol: "BRCA1", name: "BRCA1 DNA repair associated",
  alias: ["FANCS", "RNF53"], entrezgene: 672,
  ensembl: { gene: "ENSG00000012048" },
  genomic_pos: { chr: "17", start: 43044292, end: 43170245, strand: -1 },
  taxid: 9606, summary: "Resumen de prueba."
};

test("la ficha detalle muestra datos extra y se cierra", async ({ page }) => {
  await page.route("**/mygene.info/v3/query**", (route) =>
    route.fulfill({ json: { hits: [GEN], total: 1 } }));
  await page.route("**/mygene.info/v3/gene/**", (route) => {
    if (route.request().method() === "POST") {
      return route.fulfill({ json: [
        { _id: "672", symbol: "BRCA1", name: "BRCA1 DNA repair associated", taxid: 9606,
          genomic_pos: { chr: "17", start: 43044292, end: 43170245, strand: -1 } },
        { _id: "12189", symbol: "Brca1", name: "breast cancer 1, early onset", taxid: 10090,
          genomic_pos: { chr: "11", start: 101379577, end: 101442781, strand: -1 } }
      ] });
    }
    return route.fulfill({ json: { ...GEN, type_of_gene: "protein-coding", MIM: "113705", HGNC: "1100",
      homologene: { id: 5276, genes: [[9606, 672], [10090, 12189]] }, uniprot: { "Swiss-Prot": "P38398" } } });
  });

  await page.route("**/eutils.ncbi.nlm.nih.gov/**", (route) => {
    const term = new URL(route.request().url()).searchParams.get("term") || "";
    const count = term.includes("clinsig_pathogenic") ? "4400"
      : term.includes("clinsig_vus") ? "2656"
      : term.includes("clinsig_benign") ? "3865" : "16170";
    return route.fulfill({ json: { esearchresult: { count } } });
  });

  await page.route("**/api.platform.opentargets.org/**", (route) =>
    route.fulfill({ json: { data: { target: { associatedDiseases: { count: 1324, rows: [
      { score: 0.8436, disease: { id: "MONDO_0007254", name: "breast cancer" } }
    ] } } } } }));

  await page.route("**/alphafold.ebi.ac.uk/api/prediction/**", (route) =>
    route.fulfill({ json: [{ globalMetricValue: 41.59, fractionPlddtVeryHigh: 0.111,
      fractionPlddtConfident: 0.063, fractionPlddtLow: 0.022, fractionPlddtVeryLow: 0.804,
      pdbUrl: "https://alphafold.ebi.ac.uk/files/AF-P38398-F1-model_v6.pdb" }] }));

  await page.route("**/reactome.org/ContentService/**", (route) =>
    route.fulfill({ json: [{ stId: "R-HSA-1221632", displayName: "Meiotic synapsis" }] }));

  await page.route("**/string-db.org/api/**", (route) =>
    route.fulfill({ json: [{ preferredName_A: "BRCA1", preferredName_B: "MLH1", score: 0.999 }] }));

  await page.route("**/proteinatlas.org/**", (route) =>
    route.fulfill({ json: { "RNA tissue specificity": "Low tissue specificity",
      "RNA tissue distribution": "Detected in all",
      "RNA tissue cell type enrichment": ["Skin - Mitotic cells (Skin)"] } }));

  await page.route("**/gnomad.broadinstitute.org/api", (route) =>
    route.fulfill({ json: { data: { gene: { gnomad_constraint:
      { pLI: 0, oe_lof: 0.81, oe_lof_upper: 0.93, exp_lof: 173.7, obs_lof: 140 } } } } }));

  await page.route("**/ebi.ac.uk/interpro/api/**", (route) =>
    route.fulfill({ json: { results: [{ metadata: { accession: "IPR001357", name: "BRCT domain", type: "domain" },
      proteins: [{ entry_protein_locations: [{ fragments: [{ start: 1642, end: 1736 }] }] }] }] } }));

  await page.route("**/chembl/api/data/target/search.json**", (route) =>
    route.fulfill({ json: { targets: [{ target_chembl_id: "CHEMBL5990", organism: "Homo sapiens",
      target_components: [{ accession: "P38398" }] }] } }));
  await page.route("**/chembl/api/data/mechanism.json**", (route) =>
    route.fulfill({ json: { mechanisms: [{ molecule_chembl_id: "CHEMBL939",
      mechanism_of_action: "BRCA1 inhibitor", max_phase: 4 }] } }));

  await page.goto("/?gen=BRCA1&especie=human");
  await page.click(".btn-ficha");

  const ficha = page.locator("#ficha-gen");
  await expect(ficha).toBeVisible();
  await expect(ficha).toContainText("protein-coding");
  await expect(ficha).toContainText("113705");
  await expect(ficha).toContainText("Negativa");
  await expect(ficha).toContainText("Resumen de prueba.");
  await expect(ficha).toContainText("Ortólogos en las 6 especies");
  await expect(ficha).toContainText("Brca1");
  await expect(ficha).toContainText("Ratón (Mus musculus)");
  await expect(ficha).toContainText("Sin ortólogo conocido");
  await expect(ficha).toContainText("Variantes en ClinVar");
  await expect(ficha).toContainText("16.170");
  await expect(ficha).toContainText("4400");
  await expect(ficha).toContainText("Enfermedades asociadas (Open Targets)");
  await expect(ficha).toContainText("breast cancer");
  await expect(ficha).toContainText("0.84");
  await expect(ficha).toContainText("Estructura predicha (AlphaFold)");
  await expect(ficha).toContainText("41.6");
  await expect(ficha).toContainText("Ver estructura 3D");
  await expect(ficha).toContainText("Rutas biológicas (Reactome)");
  await expect(ficha).toContainText("Meiotic synapsis (R-HSA-1221632)");
  await expect(ficha).toContainText("Descargar proteína (UniProt)");
  await expect(ficha).toContainText("Interacciones (STRING)");
  await expect(ficha).toContainText("MLH1");
  await expect(ficha).toContainText("Expresión por tejidos (Human Protein Atlas)");
  await expect(ficha).toContainText("Low tissue specificity");
  await expect(ficha).toContainText("Restricción poblacional (gnomAD)");
  await expect(ficha).toContainText("LOEUF 0.93");
  await expect(ficha).toContainText("Dominios de la proteína (InterPro)");
  await expect(ficha).toContainText("BRCT domain (IPR001357)");
  await expect(ficha).toContainText("Fármacos y dianas (ChEMBL)");
  await expect(ficha).toContainText("CHEMBL939");

  await page.click("#btn-cerrar-ficha");
  await expect(ficha).toBeHidden();
});
