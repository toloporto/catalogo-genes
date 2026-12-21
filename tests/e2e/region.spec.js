import { test, expect } from "./fixtures.js";

test("busca por región cromosómica chr17:43000000-43200000", async ({ page }) => {
  let consulta = "";
  await page.route("**/mygene.info/v3/query**", (route) => {
    consulta = new URL(route.request().url()).searchParams.get("q") || "";
    return route.fulfill({ json: { total: 1, hits: [{
      _id: "672", symbol: "BRCA1", name: "BRCA1 DNA repair associated",
      entrezgene: 672, taxid: 9606,
      genomic_pos: { chr: "17", start: 43044292, end: 43170245, strand: -1 }
    }] } });
  });

  await page.goto("/?gen=chr17%3A43000000-43200000&especie=human");
  await expect(page.locator("#tabla-genes")).toContainText("BRCA1");
  expect(consulta).toBe("chr17:43000000-43200000");
});
