import { test, expect } from "./fixtures.js";

test("busca BRCA1 y muestra resultados", async ({ page }) => {
  await page.goto("/");
  await page.fill("#gen", "BRCA1");
  await page.click('button[type="submit"]');

  await expect(page.locator("#estado")).toContainText("Mostrando", { timeout: 15000 });
  await expect(page.locator("#tabla-genes tbody tr").first()).toBeVisible();
});

test("cambia de página con Siguiente", async ({ page }) => {
  await page.goto("/?gen=TP53&especie=human&limite=5&pagina=0");
  await expect(page.locator("#paginacion")).toBeVisible({ timeout: 15000 });
  await expect(page.locator("#info-pagina")).toContainText("Página 1");

  await page.click("#btn-siguiente");
  await expect(page.locator("#info-pagina")).toContainText("Página 2", { timeout: 15000 });
});

test("ordena por columna y actualiza aria-sort", async ({ page }) => {
  await page.goto("/?gen=TP53&especie=human&limite=5");
  await expect(page.locator("#paginacion")).toBeVisible({ timeout: 15000 });

  const th = page.locator('th:has(.ordenar[data-campo="symbol"])');
  await expect(th).toHaveAttribute("aria-sort", "none");

  await page.click('.ordenar[data-campo="symbol"]');
  await expect(th).toHaveAttribute("aria-sort", "ascending");
  await expect(page).toHaveURL(/orden=symbol/);

  await page.click('.ordenar[data-campo="symbol"]');
  await expect(th).toHaveAttribute("aria-sort", "descending");
  await expect(page).toHaveURL(/direccion=desc/);
});

test("filtra por cromosoma y rango de posición", async ({ page }) => {
  await page.goto("/?gen=TP53&especie=human&limite=5");
  await expect(page.locator("#paginacion")).toBeVisible({ timeout: 15000 });

  await page.fill("#filtro-chr", "17");
  await page.fill("#filtro-desde", "7000000");
  await page.fill("#filtro-hasta", "8000000");
  await page.click('button[type="submit"]');

  await expect(page.locator("#estado")).toContainText("filtros aplicados", { timeout: 15000 });

  const posiciones = await page.locator("#tabla-genes tbody tr td:nth-child(6)").allTextContents();
  expect(posiciones.length).toBeGreaterThan(0);
  for (const posicion of posiciones) {
    expect(posicion).toMatch(/^chr17:/);
  }
});

test("Atrás recorre las páginas sin quedar atascado", async ({ page }) => {
  await page.goto("/?gen=TP53&especie=human&limite=5");
  await expect(page.locator("#paginacion")).toBeVisible({ timeout: 15000 });

  await page.click("#btn-siguiente");
  await expect(page.locator("#info-pagina")).toContainText("Página 2");
  await page.click("#btn-siguiente");
  await expect(page.locator("#info-pagina")).toContainText("Página 3");

  await page.goBack();
  await expect(page.locator("#info-pagina")).toContainText("Página 2", { timeout: 15000 });
  await page.goBack();
  await expect(page.locator("#info-pagina")).toContainText("Página 1", { timeout: 15000 });
});

test("guarda y recupera del historial", async ({ page }) => {
  await page.goto("/");
  await page.fill("#gen", "TP53");
  await page.click('button[type="submit"]');
  await expect(page.locator("#historial li").first()).toContainText("TP53");

  await page.reload();
  await expect(page.locator("#historial li").first()).toContainText("TP53");

  await page.click("#historial li button");
  await expect(page.locator("#resultados-titulo")).toBeFocused();
});

test("aplica modo oscuro con prefers-color-scheme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const bg = await page.evaluate(() =>
    getComputedStyle(document.body).backgroundColor
  );
  expect(bg).toBe("rgb(15, 17, 21)");
});

// ---------- Asistente IA ----------

test("ortólogo de TP53 en ratón propone Trp53 en mouse", async ({ page }) => {
  await page.goto("/");
  await page.fill("#pregunta-ia", "ortólogo de TP53 en ratón");
  await page.click('#form-ia button[type="submit"]');

  await expect(page.locator("#respuesta-ia")).toContainText("Trp53", { timeout: 10000 });
  await expect(page.locator("#btn-buscar-ia")).toContainText("Trp53");
  await expect(page.locator("#btn-buscar-ia")).toContainText("Ratón");
});

test("En ratón, ¿cuál es el ortólogo de TP53? propone Trp53 en mouse", async ({ page }) => {
  await page.goto("/");
  await page.fill("#pregunta-ia", "En ratón, ¿cuál es el ortólogo de TP53?");
  await page.click('#form-ia button[type="submit"]');

  await expect(page.locator("#respuesta-ia")).toContainText("Trp53", { timeout: 10000 });
  await expect(page.locator("#btn-buscar-ia")).toContainText("Trp53");
  await expect(page.locator("#btn-buscar-ia")).toContainText("Ratón");
});

test("reparación del ADN propone DNA repair en human", async ({ page }) => {
  await page.goto("/");
  await page.fill("#pregunta-ia", "genes de reparación del ADN");
  await page.click('#form-ia button[type="submit"]');

  await expect(page.locator("#respuesta-ia")).toContainText("BRCA1", { timeout: 10000 });
  await expect(page.locator("#btn-buscar-ia")).toContainText("DNA repair");
  await expect(page.locator("#btn-buscar-ia")).toContainText("Humano");
});

test("Háblame del ratón propone Trp53 en mouse", async ({ page }) => {
  await page.goto("/");
  await page.fill("#pregunta-ia", "Háblame del ratón");
  await page.click('#form-ia button[type="submit"]');

  await expect(page.locator("#respuesta-ia")).toContainText("Trp53", { timeout: 10000 });
  await expect(page.locator("#btn-buscar-ia")).toContainText("Trp53");
});

test("Pulsar Buscar estos genes ejecuta la búsqueda", async ({ page }) => {
  await page.goto("/");
  await page.fill("#pregunta-ia", "ortólogo de TP53 en ratón");
  await page.click('#form-ia button[type="submit"]');

  await expect(page.locator("#btn-buscar-ia")).toBeVisible({ timeout: 10000 });
  await page.click("#btn-buscar-ia");

  await expect(page.locator("#gen")).toHaveValue("Trp53");
  await expect(page.locator("#especie")).toHaveValue("mouse");
  await expect(page.locator("#estado")).toContainText("Mostrando", { timeout: 15000 });
  await expect(page.locator("#tabla-genes tbody tr").first()).toBeVisible();
});

test("busca una lista de genes separada por comas", async ({ page }) => {
  let consulta = "";
  await page.route("**/mygene.info/v3/query**", (route) => {
    consulta = new URL(route.request().url()).searchParams.get("q") || "";
    route.fulfill({ json: { total: 2, hits: [
      { _id: "672", symbol: "BRCA1", name: "BRCA1 DNA repair associated", taxid: 9606 },
      { _id: "7157", symbol: "TP53", name: "tumor protein p53", taxid: 9606 }
    ] } });
  });

  await page.goto("/");
  await page.fill("#gen", "BRCA1, TP53");
  await page.click('#form-busqueda button[type="submit"]');

  await expect(page.locator("#tabla-genes tbody tr")).toHaveCount(2);
  expect(consulta).toBe("symbol:BRCA1 OR symbol:TP53");
});

test("analiza las funciones GO de los resultados", async ({ page }) => {
  await page.route("**/mygene.info/v3/query**", (route) =>
    route.fulfill({ json: { total: 2, hits: [
      { _id: "672", symbol: "BRCA1", name: "BRCA1 DNA repair associated", taxid: 9606 },
      { _id: "7157", symbol: "TP53", name: "tumor protein p53", taxid: 9606 }
    ] } }));
  await page.route("**/mygene.info/v3/gene", (route) =>
    route.fulfill({ json: [
      { _id: "672", symbol: "BRCA1", go: { BP: [{ id: "GO:0006281", term: "DNA repair" }] } },
      { _id: "7157", symbol: "TP53", go: { BP: [{ id: "GO:0006281", term: "DNA repair" }] } }
    ] }));

  await page.goto("/");
  await page.fill("#gen", "BRCA1, TP53");
  await page.click('#form-busqueda button[type="submit"]');
  await expect(page.locator("#btn-funciones")).toBeEnabled();
  await page.click("#btn-funciones");

  await expect(page.locator("#funciones-resultado")).toContainText("DNA repair");
  await expect(page.locator("#funciones-resultado")).toContainText("BRCA1, TP53");
  await expect(page.locator("#funciones-estado")).toContainText("Análisis de 2 genes");
});
