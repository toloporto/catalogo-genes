import { test, expect } from "@playwright/test";

test("expone el manifest y registra el service worker", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "manifest.json"
  );

  const manifest = await page.evaluate(() =>
    fetch("manifest.json").then((respuesta) => respuesta.json())
  );

  expect(manifest.name).toBe("Catálogo de genes");
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons).toHaveLength(3);

  for (const icono of manifest.icons) {
    const respuesta = await page.request.get(
      new URL(icono.src, page.url()).toString()
    );
    expect(respuesta.status()).toBe(200);
  }

  const activo = await page.evaluate(() =>
    Promise.race([
      navigator.serviceWorker.ready.then((registro) =>
        Boolean(registro.active)
      ),
      new Promise((resolve) => setTimeout(() => resolve(false), 10000))
    ])
  );

  expect(activo).toBe(true);
});
