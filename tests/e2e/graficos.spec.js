import { test, expect } from "./fixtures.js";

test("muestra el aviso inicial sin búsqueda", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("#grafico-vacio")).toBeVisible();
  await expect(page.locator("#grafico-vacio")).toHaveText(
    "Haz una búsqueda para ver los gráficos."
  );
  await expect(page.locator("#grafico")).toBeHidden();
});

test("dibuja los gráficos y cambia de tipo", async ({ page }) => {
  await page.goto("/?gen=TP53&especie=human&limite=10");
  await expect(page.locator("#paginacion")).toBeVisible({ timeout: 15000 });

  await expect(page.locator("#grafico")).toBeVisible({ timeout: 15000 });
  await expect(page.locator("#grafico .main-svg").first()).toBeVisible({
    timeout: 15000
  });
  await expect(page.locator("#grafico-vacio")).toBeHidden();

  await page.selectOption("#tipo-grafico", "posiciones");
  await expect(page.locator("#grafico .main-svg").first()).toBeVisible();

  const ejes = await page.locator("#grafico").textContent();
  expect(ejes).toContain("Cromosoma");
});

test("actualiza los gráficos con los resultados filtrados", async ({ page }) => {
  await page.goto("/?gen=TP53&especie=human&limite=5");
  await expect(page.locator("#paginacion")).toBeVisible({ timeout: 15000 });
  await expect(page.locator("#grafico .main-svg").first()).toBeVisible({
    timeout: 15000
  });

  await page.fill("#filtro-chr", "17");
  await page.fill("#filtro-desde", "7000000");
  await page.fill("#filtro-hasta", "8000000");
  await page.click('button[type="submit"]');
  await expect(page.locator("#estado")).toContainText("filtros aplicados", {
    timeout: 15000
  });

  await expect(page.locator("#grafico .main-svg").first()).toBeVisible();
  const texto = await page.locator("#grafico").textContent();
  expect(texto).toContain("chr17");
});

test("muestra gráficos por tipo, longitud y hebra con su tabla", async ({ page }) => {
  const genes = [
    { _id: "1", symbol: "AAA", name: "Gen A", type_of_gene: "protein-coding",
      genomic_pos: { chr: "1", start: 100, end: 1099, strand: 1 }, taxid: 9606 },
    { _id: "2", symbol: "BBB", name: "Gen B", type_of_gene: "ncRNA",
      genomic_pos: { chr: "2", start: 100, end: 199, strand: -1 }, taxid: 9606 }
  ];
  await page.route("**/mygene.info/v3/query**", (route) =>
    route.fulfill({ json: { hits: genes, total: 2 } }));

  await page.goto("/?gen=AAA&especie=human");
  await expect(page.locator("#tabla-genes tbody tr")).toHaveCount(2);

  await page.selectOption("#tipo-grafico", "tipos");
  await expect(page.locator("#tabla-grafico")).toContainText("protein-coding");
  await expect(page.locator("#tabla-grafico")).toContainText("ncRNA");

  await page.selectOption("#tipo-grafico", "longitudes");
  await expect(page.locator("#tabla-grafico")).toContainText("AAA");
  await expect(page.locator("#tabla-grafico")).toContainText("1.000");

  await page.selectOption("#tipo-grafico", "hebras");
  await expect(page.locator("#tabla-grafico")).toContainText("Positiva");
  await expect(page.locator("#tabla-grafico")).toContainText("Negativa");
});
