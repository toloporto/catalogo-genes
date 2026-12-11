import { test as base, expect } from "@playwright/test";

// En E2E no se llama al backend IA real: al abortar la petición,
// el asistente usa sus reglas locales y las respuestas son deterministas.
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route("**catalogo-genes-ia.antolin-porto.workers.dev**", (route) =>
      route.abort()
    );
    await use(page);
  }
});

export { expect };
