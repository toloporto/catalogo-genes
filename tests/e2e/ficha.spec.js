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
  await page.route("**/mygene.info/v3/gene/**", (route) =>
    route.fulfill({ json: { ...GEN, type_of_gene: "protein-coding", MIM: "113705", HGNC: "1100" } }));

  await page.goto("/?gen=BRCA1&especie=human");
  await page.click(".btn-ficha");

  const ficha = page.locator("#ficha-gen");
  await expect(ficha).toBeVisible();
  await expect(ficha).toContainText("protein-coding");
  await expect(ficha).toContainText("113705");
  await expect(ficha).toContainText("Negativa");
  await expect(ficha).toContainText("Resumen de prueba.");

  await page.click("#btn-cerrar-ficha");
  await expect(ficha).toBeHidden();
});
