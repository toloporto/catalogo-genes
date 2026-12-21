import { test, expect } from "./fixtures.js";

const GENES = {
  BRCA1: { _id: "672", symbol: "BRCA1", name: "BRCA1 DNA repair associated", alias: ["FANCS"],
    type_of_gene: "protein-coding", entrezgene: 672,
    genomic_pos: { chr: "17", start: 43044292, end: 43170245, strand: -1 },
    go: { BP: [{ id: "GO:0006281", term: "DNA repair" }, { id: "GO:0007049", term: "cell cycle" }] } },
  TP53: { _id: "7157", symbol: "TP53", name: "tumor protein p53", alias: ["P53"],
    type_of_gene: "protein-coding", entrezgene: 7157,
    genomic_pos: { chr: "17", start: 7676594, end: 7687550, strand: -1 },
    go: { BP: [{ id: "GO:0006281", term: "DNA repair" }] } }
};

test("el comparador contrasta dos genes y sus funciones compartidas", async ({ page }) => {
  await page.route("**/mygene.info/v3/query**", (route) => {
    const q = new URL(route.request().url()).searchParams.get("q") || "";
    const simbolo = q.replace("symbol:", "");
    const gen = GENES[simbolo];
    return route.fulfill({ json: { hits: gen ? [gen] : [], total: gen ? 1 : 0 } });
  });

  await page.goto("/");
  await page.fill("#comparador-a", "BRCA1");
  await page.fill("#comparador-b", "TP53");
  await page.click("#btn-comparar");

  const resultado = page.locator("#comparador-resultado");
  await expect(resultado).toContainText("BRCA1 DNA repair associated");
  await expect(resultado).toContainText("tumor protein p53");
  await expect(resultado).toContainText("Funciones GO compartidas (1)");
  await expect(resultado).toContainText("DNA repair (GO:0006281)");
});
