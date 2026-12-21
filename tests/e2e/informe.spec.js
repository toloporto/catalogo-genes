import { test, expect } from "./fixtures.js";

test("genera informe automático tras el enriquecimiento", async ({ page }) => {
  await page.route("**/mygene.info/v3/query**", (route) =>
    route.fulfill({ json: { total: 1, hits: [{
      _id: "672", symbol: "BRCA1", name: "BRCA1 DNA repair associated",
      entrezgene: 672, taxid: 9606,
      genomic_pos: { chr: "17", start: 43044292, end: 43170245, strand: -1 }
    }] } }));
  await page.route("**/biit.cs.ut.ee/gprofiler/**", (route) =>
    route.fulfill({ json: { result: [{
      native: "GO:0031625", name: "ubiquitin protein ligase binding", source: "GO:MF",
      p_value: 0.000321, intersection_size: 3, query_size: 3, term_size: 298
    }] } }));

  await page.goto("/?gen=BRCA1&especie=human");
  await expect(page.locator("#tabla-genes")).toContainText("BRCA1");
  await page.click("#btn-enriquecimiento");
  await expect(page.locator("#enriquecimiento-resultado")).toContainText("GO:0031625");
  await page.click("#btn-informe-ia");
  const informe = page.locator("#informe-ia");
  await expect(informe).toContainText("Informe automático (IA)");
  await expect(informe).toContainText("BRCA1");
});
