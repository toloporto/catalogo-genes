import { test, expect } from "./fixtures.js";

test("exporta el análisis GO a CSV", async ({ page }) => {
  await page.route("**/mygene.info/v3/query**", (route) =>
    route.fulfill({ json: { total: 1, hits: [{
      _id: "672", symbol: "BRCA1", name: "BRCA1 DNA repair associated",
      entrezgene: 672, taxid: 9606,
      genomic_pos: { chr: "17", start: 43044292, end: 43170245, strand: -1 }
    }] } }));
  await page.route("**/mygene.info/v3/gene", (route) =>
    route.fulfill({ json: [{ _id: "672", symbol: "BRCA1",
      go: { BP: [{ id: "GO:0006281", term: "DNA repair" }] } }] }));

  await page.goto("/?gen=BRCA1&especie=human");
  await expect(page.locator("#tabla-genes")).toContainText("BRCA1");
  await page.click("#btn-funciones");
  await expect(page.locator("#funciones-resultado")).toContainText("DNA repair");

  const botonCsv = page.locator("#btn-funciones-csv");
  await expect(botonCsv).toBeEnabled();
  const [descarga] = await Promise.all([
    page.waitForEvent("download"),
    botonCsv.click()
  ]);
  expect(descarga.suggestedFilename()).toMatch(/^analisis-go_\d+\.csv$/);
});
