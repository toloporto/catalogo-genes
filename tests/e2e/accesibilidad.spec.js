import { test, expect } from "./fixtures.js";
import { AxeBuilder } from "@axe-core/playwright";

const IMPACTOS_GRAVES = ["critical", "serious"];

// Ejecuta axe con las reglas WCAG 2.1 A/AA, imprime las violaciones
// críticas o serias y devuelve un resumen comprobable con expect().
async function auditar(page, contexto) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  const graves = violations.filter((v) =>
    IMPACTOS_GRAVES.includes(v.impact)
  );

  if (graves.length > 0) {
    console.log(
      `\n[axe] ${contexto}: ${graves.length} violación(es) crítica(s)/seria(s)`
    );
    for (const violacion of graves) {
      console.log(
        `- ${violacion.id} (${violacion.impact}): ${violacion.help}`
      );
      console.log(`  Más información: ${violacion.helpUrl}`);
      for (const nodo of violacion.nodes) {
        console.log(`  · Nodo: ${nodo.target.join(" ")}`);
        console.log(`    ${nodo.failureSummary}`);
      }
    }
  }

  return graves.map((violacion) => ({
    id: violacion.id,
    impact: violacion.impact,
    help: violacion.help,
    nodos: violacion.nodes.map((nodo) => nodo.target.join(" "))
  }));
}

test("la página principal no tiene violaciones graves", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#tabla-genes")).toBeVisible();

  const graves = await auditar(page, "página principal");
  expect(graves).toEqual([]);
});

test("los resultados de búsqueda no tienen violaciones graves", async ({ page }) => {
  await page.goto("/");
  await page.fill("#gen", "BRCA1");
  await page.click('#form-busqueda button[type="submit"]');
  await expect(page.locator("#tabla-genes tbody tr").first()).toBeVisible({
    timeout: 15000
  });

  const graves = await auditar(page, "resultados de búsqueda");
  expect(graves).toEqual([]);
});

test("el asistente IA no tiene violaciones graves", async ({ page }) => {
  await page.goto("/");
  await page.fill("#pregunta-ia", "¿Cuál es el ortólogo de TP53 en ratón?");
  await page.click('#form-ia button[type="submit"]');
  await expect(page.locator("#respuesta-ia")).toContainText("Trp53", {
    timeout: 10000
  });
  await expect(page.locator("#btn-buscar-ia")).toBeVisible();

  const graves = await auditar(page, "asistente IA");
  expect(graves).toEqual([]);
});

test("la interfaz en inglés no tiene violaciones graves", async ({ page }) => {
  await page.goto("/");
  await page.selectOption("#idioma", "en");
  await expect(page.locator("h1")).toHaveText("Gene catalog");

  const graves = await auditar(page, "interfaz en inglés");
  expect(graves).toEqual([]);
});

test("la página principal en modo oscuro no tiene violaciones graves", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("#tabla-genes")).toBeVisible();

  const graves = await auditar(page, "página principal en modo oscuro");
  expect(graves).toEqual([]);
});

test("los resultados en modo oscuro no tienen violaciones graves", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await page.fill("#gen", "BRCA1");
  await page.click('#form-busqueda button[type="submit"]');
  await expect(page.locator("#tabla-genes tbody tr").first()).toBeVisible({
    timeout: 15000
  });

  const graves = await auditar(page, "resultados en modo oscuro");
  expect(graves).toEqual([]);
});

test("la jerarquía de encabezados es correcta", async ({ page }) => {
  await page.goto("/");

  const niveles = await page.evaluate(() =>
    [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((h) =>
      Number(h.tagName.slice(1))
    )
  );

  // Un único h1 como título de la página.
  expect(niveles.filter((nivel) => nivel === 1)).toHaveLength(1);
  expect(niveles[0]).toBe(1);

  // Nunca se salta un nivel (por ejemplo, de h2 a h4).
  for (let i = 1; i < niveles.length; i++) {
    expect(niveles[i]).toBeLessThanOrEqual(niveles[i - 1] + 1);
  }

  // axe comprueba además el orden de los encabezados.
  const { violations } = await new AxeBuilder({ page })
    .withRules(["heading-order", "page-has-heading-one"])
    .analyze();
  expect(
    violations.map((violacion) => ({
      id: violacion.id,
      nodos: violacion.nodes.map((nodo) => nodo.target.join(" "))
    }))
  ).toEqual([]);
});

test("las secciones y los landmarks tienen nombre accesible", async ({ page }) => {
  await page.goto("/");

  const secciones = await page.evaluate(() =>
    [...document.querySelectorAll("section")].map((seccion) => {
      const etiquetaId = seccion.getAttribute("aria-labelledby");
      const destino = etiquetaId
        ? document.getElementById(etiquetaId)
        : null;
      return {
        etiquetaId,
        existe: Boolean(destino),
        esEncabezado: destino
          ? /^H[1-6]$/.test(destino.tagName)
          : false,
        referencias: etiquetaId
          ? document.querySelectorAll(
              `[aria-labelledby="${etiquetaId}"]`
            ).length
          : 0
      };
    })
  );

  expect(secciones.length).toBeGreaterThan(0);
  for (const seccion of secciones) {
    // Todas las secciones tienen aria-labelledby...
    expect(seccion.etiquetaId).toBeTruthy();
    // ...el id existe...
    expect(seccion.existe).toBe(true);
    // ...apunta a un encabezado...
    expect(seccion.esEncabezado).toBe(true);
    // ...y no está duplicado.
    expect(seccion.referencias).toBe(1);
  }

  // Landmarks principales únicos.
  await expect(page.locator("header")).toHaveCount(1);
  await expect(page.locator("main")).toHaveCount(1);
  await expect(page.locator("footer")).toHaveCount(1);
  await expect(page.locator("nav[aria-label]")).toHaveCount(1);

  // El nombre del landmark de paginación se traduce.
  await page.selectOption("#idioma", "en");
  await expect(page.locator("#paginacion")).toHaveAttribute(
    "aria-label",
    "Results pagination"
  );

  const { violations } = await new AxeBuilder({ page })
    .withRules(["region", "landmark-one-main", "landmark-unique"])
    .analyze();
  expect(
    violations.map((violacion) => ({
      id: violacion.id,
      nodos: violacion.nodes.map((nodo) => nodo.target.join(" "))
    }))
  ).toEqual([]);
});

test("el skip link mueve el foco al encabezado de resultados", async ({ page }) => {
  await page.goto("/");

  const skip = page.locator(".skip-link");
  await expect(skip).toHaveCount(1);
  await expect(skip).toHaveAttribute("href", "#resultados-titulo");

  const destino = page.locator("#resultados-titulo");
  await expect(destino).toHaveAttribute("tabindex", "-1");

  await skip.focus();
  await expect(skip).toBeFocused();

  await page.keyboard.press("Enter");

  // El foco se mueve al destino, no solo el scroll.
  await expect(destino).toBeFocused();
});

test("las filas de la tabla tienen nombre accesible y Enter no duplica la acción", async ({ page }) => {
  await page.goto("/");
  await page.fill("#gen", "BRCA1");
  await page.click('#form-busqueda button[type="submit"]');
  await expect(page.locator("#tabla-genes tbody tr").first()).toBeVisible({
    timeout: 15000
  });

  const filas = page.locator("#tabla-genes tbody tr");
  const primeraFila = filas.first();

  await expect(primeraFila).toHaveAttribute("role", "row");
  await expect(primeraFila).toHaveAttribute("tabindex", "0");

  // Todas las filas visibles tienen un nombre accesible.
  const etiquetas = await filas.evaluateAll((nodos) =>
    nodos.map((fila) => fila.getAttribute("aria-label"))
  );
  expect(etiquetas.length).toBeGreaterThan(0);
  expect(etiquetas.every((etiqueta) => etiqueta && etiqueta.trim())).toBe(true);

  const simbolo = (
    await primeraFila.locator("td").first().textContent()
  ).trim();
  const etiqueta = await primeraFila.getAttribute("aria-label");
  expect(etiqueta.startsWith(simbolo)).toBe(true);

  await primeraFila.focus();
  await expect(primeraFila).toBeFocused();

  // Enter sobre una fila abre su ficha detalle, sin activar enlaces.
  const filaConEnlace = page.locator("#tabla-genes tbody tr:has(a)").first();
  const enlace = filaConEnlace.locator("a").first();
  await enlace.evaluate((nodo) => {
    window.__clicsEnlace = 0;
    nodo.addEventListener("click", (evento) => {
      evento.preventDefault();
      window.__clicsEnlace += 1;
    });
  });

  await filaConEnlace.press("Enter");
  await expect(page.locator("#ficha-gen")).toBeVisible();
  expect(await page.evaluate(() => window.__clicsEnlace)).toBe(0);
  await page.click("#btn-cerrar-ficha");
  await expect(page.locator("#ficha-gen")).toBeHidden();

  // Enter sobre el enlace lo activa una vez y no abre además la ficha.
  await enlace.press("Enter");
  expect(await page.evaluate(() => window.__clicsEnlace)).toBe(1);
  await expect(page.locator("#ficha-gen")).toBeHidden();
});

test("todos los elementos interactivos tienen un foco visible", async ({ page }) => {
  await page.goto("/?gen=BRCA1&especie=human&limite=5");
  await expect(page.locator("#estado")).toContainText("Mostrando", {
    timeout: 15000
  });

  let visitados = 0;

  // Recorre los tab stops hasta volver al primero.
  for (let i = 0; i < 70; i++) {
    await page.keyboard.press("Tab");

    const foco = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return { fin: true };
      if (el.dataset.focoVisitado) return { fin: true };
      el.dataset.focoVisitado = "1";

      const estilo = getComputedStyle(el);
      return {
        etiqueta: `${el.tagName}${el.id ? `#${el.id}` : ""}`,
        outlineStyle: estilo.outlineStyle,
        outlineWidth: parseFloat(estilo.outlineWidth)
      };
    });

    if (foco.fin) break;
    visitados += 1;

    expect(
      foco.outlineStyle !== "none" && foco.outlineWidth > 0,
      `Sin indicador de foco visible en ${foco.etiqueta}`
    ).toBe(true);
  }

  expect(visitados).toBeGreaterThan(20);
});

test("el selector de idioma tiene nombre accesible y opciones con su idioma", async ({ page }) => {
  await page.goto("/");

  const selector = page.locator("#idioma");
  await expect(selector).toHaveAccessibleName("Idioma");
  await expect(selector.locator('option[value="es"]')).toHaveAttribute(
    "lang",
    "es"
  );
  await expect(selector.locator('option[value="en"]')).toHaveAttribute(
    "lang",
    "en"
  );

  // El nombre accesible y el idioma del documento cambian juntos.
  await selector.selectOption("en");
  await expect(selector).toHaveAccessibleName("Language");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("los mensajes dinámicos usan regiones de estado siempre presentes", async ({ page }) => {
  await page.goto("/");

  const estado = page.locator("#estado");
  const respuesta = page.locator("#respuesta-ia");

  // Las regiones existen desde el inicio. La respuesta vacía no debe
  // ocultarse con display:none para no salir del árbol de accesibilidad.
  await expect(estado).toHaveAttribute("role", "status");
  await expect(estado).toHaveAttribute("aria-live", "polite");
  await expect(respuesta).toHaveAttribute("role", "status");
  await expect(respuesta).toHaveAttribute("aria-live", "polite");
  await expect(respuesta).not.toHaveCSS("display", "none");

  // El estado de la búsqueda se anuncia en #estado.
  await page.fill("#gen", "BRCA1");
  await page.click('#form-busqueda button[type="submit"]');
  await expect(estado).toContainText("Mostrando", { timeout: 15000 });

  // La respuesta del asistente se anuncia en #respuesta-ia.
  await page.fill("#pregunta-ia", "¿Cuál es el ortólogo de TP53 en ratón?");
  await page.click('#form-ia button[type="submit"]');
  await expect(respuesta).toContainText("Trp53", { timeout: 10000 });
});

test("los gráficos tienen alternativa textual y se actualiza al cambiar de tipo", async ({ page }) => {
  await page.goto("/");
  await page.fill("#gen", "BRCA1");
  await page.click('#form-busqueda button[type="submit"]');
  await expect(page.locator("#grafico .main-svg").first()).toBeVisible({
    timeout: 15000
  });

  const grafico = page.locator("#grafico");
  await expect(grafico).toHaveAttribute("role", "img");
  await expect(grafico).toHaveAttribute("aria-label", /cromosoma/i);

  // La tabla resumen existe y tiene filas.
  const detalles = page.locator("#datos-grafico");
  await expect(detalles).toBeVisible();
  const cabeceras = page.locator("#tabla-grafico thead th");
  await expect(cabeceras).toHaveText(["Cromosoma", "N.º de genes"]);
  const filasCromosomas = await page.locator("#tabla-grafico tbody tr").count();
  expect(filasCromosomas).toBeGreaterThan(0);

  await page.click("#datos-grafico summary");
  await expect(page.locator("#tabla-grafico")).toBeVisible();

  // Al cambiar de gráfico, cambian la tabla y la etiqueta.
  await page.selectOption("#tipo-grafico", "posiciones");
  await expect(cabeceras).toHaveText(["Gen", "Cromosoma", "Posición (pb)"]);
  const filasPosiciones = await page.locator("#tabla-grafico tbody tr").count();
  expect(filasPosiciones).toBeGreaterThan(0);
  await expect(page.locator("#tabla-grafico tbody tr").first()).toContainText(
    "chr"
  );
  await expect(grafico).toHaveAttribute("aria-label", /posición genómica/i);

  // La etiqueta y la tabla se traducen.
  await page.selectOption("#idioma", "en");
  await expect(grafico).toHaveAttribute("aria-label", /genomic position/i);
  await expect(cabeceras).toHaveText(["Gene", "Chromosome", "Position (bp)"]);
});

test("el asistente IA en modo oscuro no tiene violaciones graves", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await page.fill("#pregunta-ia", "¿Cuál es el ortólogo de TP53 en ratón?");
  await page.click('#form-ia button[type="submit"]');
  await expect(page.locator("#respuesta-ia")).toContainText("Trp53", {
    timeout: 10000
  });

  const graves = await auditar(page, "asistente IA en modo oscuro");
  expect(graves).toEqual([]);
});

test("el error de gen vacío se vincula al campo y recibe el foco", async ({ page }) => {
  await page.goto("/");
  await page.click('#form-busqueda button[type="submit"]');

  await expect(page.locator("#estado")).toContainText("Escribe un símbolo");
  await expect(page.locator("#gen")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#gen")).toHaveAttribute("aria-describedby", "estado");
  await expect(page.locator("#gen")).toBeFocused();

  await page.fill("#gen", "BRCA1");
  await expect(page.locator("#gen")).not.toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#gen")).not.toHaveAttribute("aria-describedby", "estado");
});

test("el rango de posición inválido se vincula a ambos campos", async ({ page }) => {
  await page.goto("/");
  await page.fill("#gen", "BRCA1");
  await page.fill("#filtro-desde", "200");
  await page.fill("#filtro-hasta", "100");
  await page.click('#form-busqueda button[type="submit"]');

  await expect(page.locator("#estado")).toContainText("no puede ser mayor");
  await expect(page.locator("#filtro-desde")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#filtro-desde")).toHaveAttribute("aria-describedby", "estado");
  await expect(page.locator("#filtro-hasta")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#filtro-desde")).toBeFocused();
});

test("tras una búsqueda normal el foco va al encabezado de resultados", async ({ page }) => {
  await page.route("https://mygene.info/v3/query*", async (route) => {
    await route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        total: 1,
        hits: [{
          symbol: "BRCA1",
          name: "BRCA1 DNA repair associated",
          alias: [],
          entrezgene: 672,
          ensembl: { gene: "ENSG00000012048" },
          genomic_pos: { chr: "17", start: 43044295, end: 43170245 },
          taxid: 9606,
          summary: "Gen de prueba"
        }]
      })
    });
  });

  await page.goto("/");
  await page.fill("#gen", "BRCA1");
  await page.click('#form-busqueda button[type="submit"]');

  await expect(page.locator("#tabla-genes tbody tr").first()).toBeVisible();
  await expect(page.locator("#resultados-titulo")).toBeFocused();
});

test("la pregunta vacía del asistente se vincula a su campo", async ({ page }) => {
  await page.goto("/");
  await page.click('#form-ia button[type="submit"]');

  await expect(page.locator("#respuesta-ia")).toContainText("Escribe una pregunta");
  await expect(page.locator("#pregunta-ia")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#pregunta-ia")).toHaveAttribute("aria-describedby", "respuesta-ia");
  await expect(page.locator("#pregunta-ia")).toBeFocused();
});
