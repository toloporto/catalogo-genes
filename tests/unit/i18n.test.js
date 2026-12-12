import { describe, it, expect } from "vitest";
import { t, formatearNumero, traducciones } from "../../i18n.js";

describe("t", () => {
  it("devuelve la traducción en español", () => {
    expect(t("titulo", "es")).toBe("Catálogo de genes");
  });

  it("devuelve la traducción en inglés", () => {
    expect(t("titulo", "en")).toBe("Gene catalog");
  });

  it("interpola parámetros", () => {
    expect(t("pagina", "es", { actual: 2, total: 5 })).toBe("Página 2 de 5");
    expect(t("pagina", "en", { actual: 2, total: 5 })).toBe("Page 2 of 5");
  });

  it("deja intactos los parámetros no proporcionados", () => {
    expect(t("pagina", "es", { actual: 2 })).toBe("Página 2 de {total}");
  });

  it("devuelve la clave si no existe", () => {
    expect(t("claveInexistente", "es")).toBe("claveInexistente");
  });
});

describe("formatearNumero", () => {
  it("formatea en español", () => {
    expect(formatearNumero(1234, "es")).toBe("1.234");
  });

  it("formatea en inglés", () => {
    expect(formatearNumero(1234, "en")).toBe("1,234");
  });
});

describe("paridad de idiomas", () => {
  it("todos los idiomas tienen las mismas claves que el español", () => {
    const clavesEs = Object.keys(traducciones.es).sort();
    for (const idioma of ["en", "gl"]) {
      expect(Object.keys(traducciones[idioma]).sort()).toEqual(clavesEs);
    }
  });

  it("traduce al gallego y formatea números en gl-ES", () => {
    expect(t("titulo", "gl")).toBe("Catálogo de xenes");
    expect(t("pagina", "gl", { actual: 2, total: 5 })).toBe("Páxina 2 de 5");
    expect(formatearNumero(1234, "gl")).toBe("1.234");
  });
});
