import { test, expect } from "./fixtures.js";

test("cambia todos los textos fijos al inglés", async ({ page }) => {
  await page.goto("/");
  await page.selectOption("#idioma", "en");

  await expect(page.locator("h1")).toHaveText("Gene catalog");
  await expect(
    page.locator('#form-busqueda button[type="submit"]')
  ).toHaveText("Search");
  await expect(page.locator("#btn-csv")).toHaveText("Download CSV");
  await expect(page.locator("#btn-json")).toHaveText("Download JSON");
  await expect(page.locator("#historial-titulo")).toHaveText("Recent searches");
  await expect(page.locator("#visualizacion-titulo")).toHaveText("Visualization");
  await expect(page.locator("#gen")).toHaveAttribute("placeholder", "Example: BRCA1 or BRCA1, TP53, EGFR");
  await expect(page.locator("#especie option[value='mouse']")).toHaveText(
    "Mouse (Mus musculus)"
  );
});

test("traduce los mensajes de estado y la paginación", async ({ page }) => {
  await page.goto("/");
  await page.selectOption("#idioma", "en");
  await page.fill("#gen", "BRCA1");
  await page.click('button[type="submit"]');

  await expect(page.locator("#estado")).toContainText("Showing", {
    timeout: 15000
  });
  await expect(page.locator("#info-pagina")).toContainText("Page 1 of", {
    timeout: 15000
  });
});

test("traduce los gráficos y el asistente", async ({ page }) => {
  await page.goto("/?gen=TP53&especie=human&limite=5");
  await page.selectOption("#idioma", "en");

  await expect(page.locator("#grafico")).toContainText(
    "Distribution by chromosome",
    { timeout: 15000 }
  );

  await page.fill("#pregunta-ia", "Search genes for DNA repair");
  await page.click('#form-ia button[type="submit"]');
  await expect(page.locator("#respuesta-ia")).toContainText("DNA repair", {
    timeout: 10000
  });
  await expect(page.locator("#btn-buscar-ia")).toContainText("DNA repair");
  await expect(page.locator("#btn-buscar-ia")).toContainText("Human");
});

test("cambia todos los textos fijos al gallego", async ({ page }) => {
  await page.goto("/");
  await page.selectOption("#idioma", "gl");

  await expect(page.locator("h1")).toHaveText("Catálogo de xenes");
  await expect(page.locator("#btn-csv")).toHaveText("Descargar CSV");
  await expect(page.locator("#historial-titulo")).toHaveText("Buscas recentes");
  await expect(page.locator("#visualizacion-titulo")).toHaveText("Visualización");
  await expect(page.locator("#gen")).toHaveAttribute("placeholder", "Exemplo: BRCA1 ou BRCA1, TP53, EGFR");
  await expect(page.locator("#especie option[value='mouse']")).toHaveText(
    "Rato (Mus musculus)"
  );
  await expect(page.locator("html")).toHaveAttribute("lang", "gl");
});
