import { test, expect } from "./fixtures.js";

test("interpretador de variantes muestra AlphaMissense y ClinVar", async ({ page }) => {
  await page.route("**/rest.ensembl.org/vep/**", (route) =>
    route.fulfill({ json: [{ seq_region_name: "17", start: 43063931,
      colocated_variants: [{ clin_sig: ["pathogenic", "likely_pathogenic"] }],
      transcript_consequences: [{ gene_symbol: "BRCA1", consequence_terms: ["missense_variant"],
        amino_acids: "R/W", protein_start: 1699, sift_prediction: "deleterious",
        polyphen_prediction: "possibly_damaging",
        alphamissense: { am_pathogenicity: 0.8237, am_class: "likely_pathogenic" } }] }] }));

  await page.goto("/");
  await page.fill("#variante-entrada", "rs55770810");
  await page.click("#btn-variante");
  await expect(page.locator("#variante-resultado")).toContainText("0.824 likely_pathogenic");
  await expect(page.locator("#variante-resultado")).toContainText("ClinVar: pathogenic");
  await expect(page.locator("#variante-resultado")).toContainText("Ver la variante en la estructura 3D");
});
