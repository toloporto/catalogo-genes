import { test, expect } from "@playwright/test";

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
});

test("aplica modo oscuro con prefers-color-scheme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const bg = await page.evaluate(() =>
    getComputedStyle(document.body).backgroundColor
  );
  expect(bg).toBe("rgb(15, 17, 21)");
});
