import { test, expect } from "./fixtures.js";

test("enriquecimiento GO muestra p-valores FDR de g:Profiler", async ({ page }) => {
  await page.route("**/mygene.info/v3/query**", (route) =>
    route.fulfill({ json: { total: 1, hits: [{
      _id: "672", symbol: "BRCA1", name: "BRCA1 DNA repair associated",
      entrezgene: 672, taxid: 9606,
      genomic_pos: { chr: "17", start: 43044292, end: 43170245, strand: -1 }
    }] } }));
  await page.route("**/biit.cs.ut.ee/gprofiler/**", (route) =>
    route.fulfill({ json: { result: [{
      native: "GO:0031625", name: "ubiquitin protein ligase binding", source: "GO:MF",
      p_value: 0.001065, intersection_size: 3, query_size: 3, term_size: 298
    }] } }));

  await page.goto("/?gen=BRCA1&especie=human");
  await expect(page.locator("#tabla-genes")).toContainText("BRCA1");
  await page.click("#btn-enriquecimiento");
  const resultado = page.locator("#enriquecimiento-resultado");
  await expect(resultado).toContainText("ubiquitin protein ligase binding (GO:0031625)");
  await expect(resultado).toContainText("0.0011");
});
