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

test("guarda y recupera del historial", async ({ page }) => {
  await page.goto("/");
  await page.fill("#gen", "TP53");
  await page.click('button[type="submit"]');
  await expect(page.locator("#historial li").first()).toContainText("TP53");

  await page.reload();
  await expect(page.locator("#historial li").first()).toContainText("TP53");
});
