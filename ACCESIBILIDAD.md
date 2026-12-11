# Accesibilidad

Este documento describe las prácticas de accesibilidad del **Catálogo de
genes**, las decisiones tomadas, los tests automatizados y los problemas
conocidos.

## Estándares

El proyecto se ha desarrollado siguiendo las **Pautas de Accesibilidad para
el Contenido Web (WCAG) 2.1, nivel AA**. La comprobación combina tests
automáticos (axe-core y Playwright), Lighthouse y revisión manual con teclado
y lector de pantalla. No se declara conformidad con el nivel AAA.

Referencias:

- [WCAG 2.1](https://www.w3.org/TR/WCAG21/)
- [Understanding WCAG 2.1](https://www.w3.org/WAI/WCAG21/Understanding/)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)

## Decisiones

### Estructura y semántica

- HTML5 semántico: `<header>`, `<main>`, `<section>`, `<nav>` y `<footer>`.
- Un único `<h1>` por página.
- Jerarquía de encabezados sin saltos (`h1` → `h2` → `h3`).
- Cada `<section>` tiene `aria-labelledby` apuntando a su encabezado.
- Landmarks principales bien definidos.

### Navegación por teclado

- Skip link al inicio del `<body>` para saltar a resultados.
- Destino del skip link con `tabindex="-1"` para recibir foco.
- Foco programático al encabezado de resultados al elegir una búsqueda del
  historial o al lanzar una búsqueda desde el asistente. Tras una búsqueda
  normal el foco permanece en el botón (ver problemas conocidos).
- Todos los elementos interactivos tienen foco visible con `:focus-visible`.
- Filas de tabla navegables con `tabindex="0"` y `role="row"`.
- Enter en una fila abre su primer enlace una sola vez.

### Formularios

- Todos los campos tienen `<label>` asociado con `for`.
- Los placeholders no sustituyen a las etiquetas.
- El campo de búsqueda usa `required`; el asistente valida que la pregunta no
  esté vacía en JavaScript.
- No hay backend propio de formularios: la API de MyGene.info se consulta
  desde el cliente.
- Los errores del formulario de búsqueda se muestran en la región de estado
  `#estado`, no asociados campo a campo con `aria-describedby` (ver problemas
  conocidos).

### Mensajes dinámicos

- `#estado` y `#respuesta-ia` tienen `role="status"` y `aria-live="polite"`.
- La región vacía del asistente no usa `display: none` para seguir en el árbol
  de accesibilidad.
- Los mensajes de error son `polite`: no son urgentes y se anuncian sin
  interrumpir. No se asocian a campos concretos (ver problemas conocidos).

### Tablas

- `<caption>` en la tabla de resultados y en la tabla resumen del gráfico.
- `scope="col"` en encabezados de columna.
- `aria-sort` en encabezados ordenables.
- Filas de la tabla de resultados con `aria-label` descriptivo.

### Enlaces

- Color temático con contraste suficiente en modo claro y oscuro.
- Subrayado para no depender solo del color (WCAG 1.4.1).
- `text-underline-offset` para mejorar la legibilidad.
- Enlaces externos con `rel="noopener noreferrer"` cuando abren pestaña nueva.

### Modo oscuro

- Variables CSS para todos los colores.
- `prefers-color-scheme: dark` para adaptación automática.
- Contraste verificado con axe en ambos modos.

### Idioma

- `<html lang="...">` cambia con el idioma activo.
- Cada opción del selector de idioma tiene `lang` propio para que el lector
  pronuncie correctamente.
- Los textos de interfaz usan `t()` o `data-i18n`. Los nombres propios y los
  enlaces externos se mantienen tal cual.

### Gráficos

- Contenedor con `role="img"` y `aria-label` descriptivo y dinámico.
- Alternativa textual en `<details>` con tabla resumen.
- Si Plotly no carga, se muestra un aviso y la tabla resumen sigue disponible.
- La tabla principal de resultados sigue siendo la fuente principal de
  información.

### PWA

- Manifest con nombre, iconos y colores.
- Service worker con cache-first para estáticos.
- Fallback offline a `index.html` en navegaciones y a
  `datos/genes-ejemplo.json` en peticiones JSON.

## Tests automatizados

### axe-core en Playwright

`tests/e2e/accesibilidad.spec.js` contiene 15 tests y ejecuta axe-core con las
etiquetas WCAG 2.1 A/AA en estos escenarios:

- Página principal en modo claro.
- Resultados de búsqueda en modo claro.
- Asistente IA en modo claro.
- Interfaz en inglés.
- Página principal en modo oscuro.
- Resultados en modo oscuro.
- Asistente en modo oscuro.
- Jerarquía de encabezados.
- Secciones y landmarks.
- Skip link y foco.
- Filas de tabla con nombre accesible y Enter.
- Foco visible en todos los elementos interactivos.
- Selector de idioma.
- Regiones `role="status"`.
- Alternativa textual de los gráficos.

Para ejecutar la suite completa:

```bash
PORT=8099 CI=1 npm run test:e2e
```

`CI=1` impide reutilizar un servidor ya arrancado y fuerza a Playwright a
iniciar uno propio en el puerto indicado. Los tests consultan la API real de
MyGene.info y necesitan conexión a Internet. Para ejecutar solo accesibilidad:

```bash
PORT=8099 CI=1 npx playwright test tests/e2e/accesibilidad.spec.js
```

### Lighthouse CI

`.lighthouserc.json` ejecuta Lighthouse tres veces y exige una mediana mínima
de **0.9** en la categoría Accessibility:

```bash
npm run lighthouse:ci
```

LHCI arranca su propio servidor en el puerto 8080, que debe estar libre.
Lighthouse necesita Chrome; si no lo encuentra, indica el binario con
`CHROME_PATH`.

### Resultados actuales

- Lighthouse 13.8.0: **1.0** en accesibilidad en la página inicial (emulación
  móvil) y en resultados de búsqueda (escritorio).
- axe-core: **0 violaciones critical/serious** en los escenarios cubiertos.

## Problemas conocidos

- **Plotly:** la accesibilidad de los gráficos generados por Plotly es
  limitada. Se ofrece una alternativa textual con la tabla resumen, pero no se
  puede garantizar que todos los lectores de pantalla interpreten bien el SVG
  generado ni que los datos se puedan explorar con teclado.
- **Respuestas del asistente ya mostradas:** no se regeneran al cambiar de
  idioma. Las nuevas preguntas y los mensajes de interfaz sí usan el idioma
  activo.
- **Foco tras una búsqueda normal:** el foco permanece en el botón Buscar. Solo
  el historial y el botón del asistente mueven el foco a resultados; en el
  resto de casos se puede usar el skip link.
- **Errores no asociados a campos:** los errores del buscador se anuncian en
  `#estado`, pero no se vinculan al campo con `aria-describedby` ni se marca
  el campo con `aria-invalid`. Es una mejora pendiente.
- **Service worker:** los cambios en archivos estáticos requieren subir
  `CACHE_NAME` en `sw.js` para invalidar la caché.
- **Dependencias de desarrollo:** `npm audit` reporta vulnerabilidades en el
  árbol de Vitest/Vite (esbuild, tinypool, vite, vite-node y vitest). No
  afectan al sitio publicado porque la aplicación es estática y no tiene
  dependencias de ejecución.

## Cómo contribuir a la accesibilidad

Si quieres contribuir:

1. Ejecuta los tests antes y después de tus cambios:

   ```bash
   npm test
   PORT=8099 CI=1 npm run test:e2e
   ```

2. Ejecuta Lighthouse con el puerto 8080 libre:

   ```bash
   npm run lighthouse:ci
   ```

3. Si añades nuevos componentes:
   - Usa HTML semántico.
   - Añade `aria-label` o `aria-labelledby` cuando sea necesario.
   - Asegúrate de que el foco es visible.
   - Comprueba el contraste en modo claro y oscuro.
   - Añade tests de accesibilidad.

4. Si añades nuevos textos:
   - Pásalos por `t()` en `i18n.js` o usa `data-i18n`.
   - Añade `lang` si el texto está en otro idioma.

5. Si modificas archivos estáticos:
   - Sube `CACHE_NAME` en `sw.js`.

6. No ocultes regiones vivas con `display: none` cuando estén vacías.

7. Prueba con teclado (Tab, Enter, Escape) y, si puedes, con un lector de
   pantalla.

## Referencias

- [WCAG 2.1](https://www.w3.org/TR/WCAG21/)
- [Understanding WCAG 2.1](https://www.w3.org/WAI/WCAG21/Understanding/)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [axe-core](https://github.com/dequelabs/axe-core)
- [Playwright](https://playwright.dev/)
- [@axe-core/playwright](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/playwright)
- [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview/)
- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci)
