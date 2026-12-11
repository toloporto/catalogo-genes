import { test, expect } from "@playwright/test";

test("el asistente responde y lanza una búsqueda", async ({ page }) => {
  await page.goto("/");

  await page.click("#btn-ejemplo-ia");
  await expect(page.locator("#pregunta-ia")).toHaveValue(/reparación del ADN/);

  await page.click('#form-ia button[type="submit"]');
  await expect(page.locator("#respuesta-ia")).toContainText("BRCA1", {
    timeout: 10000
  });
  await expect(page.locator("#btn-buscar-ia")).toBeVisible();

  await page.click("#btn-buscar-ia");
  await expect(page).toHaveURL(/gen=DNA\+repair/);
  await expect(page.locator("#estado")).toContainText("Mostrando", {
    timeout: 15000
  });
  await expect(page.locator("#tabla-genes tbody tr").first()).toBeVisible();
  await expect(page.locator("#resultados-titulo")).toBeFocused();
});

test("el asistente pide una pregunta si el campo está vacío", async ({ page }) => {
  await page.goto("/");
  await page.click('#form-ia button[type="submit"]');

  await expect(page.locator("#respuesta-ia")).toContainText(
    "Escribe una pregunta"
  );
  await expect(page.locator("#acciones-ia")).toBeHidden();
});

test("muestra el aviso de verificación", async ({ page }) => {
  await page.goto("/");

  const aviso = page.locator(".aviso-ia");
  await expect(aviso).toBeVisible();
  await expect(aviso).toContainText("puede equivocarse");
  await expect(aviso.locator('a[href*="ncbi"]')).toBeVisible();
  await expect(aviso.locator('a[href*="ensembl"]')).toBeVisible();
});
