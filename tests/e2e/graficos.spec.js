import { test, expect } from "@playwright/test";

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
