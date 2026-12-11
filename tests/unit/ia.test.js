import { beforeAll, describe, it, expect, vi } from "vitest";
import { AVISO_IA, preguntarIA } from "../../ia.js";

describe("preguntarIA en modo local", () => {
  beforeAll(() => {
    // El endpoint real está configurado en ia.js; en tests se simula
    // que el backend no responde para ejercitar las reglas locales.
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("sin red"); }));
  });

  it("propone reparación del ADN como búsqueda", async () => {
    const datos = await preguntarIA(
      "Busca genes relacionados con reparación del ADN en humanos"
    );

    expect(datos.fuente).toBe("local");
    expect(datos.accion).toBe("buscar");
    expect(datos.termino).toBe("DNA repair");
    expect(datos.especie).toBe("human");
    expect(datos.respuesta).toContain("BRCA1");
  });

  it("prioriza el tema general sobre la especie genérica", async () => {
    const datos = await preguntarIA(
      "Busca genes de reparación del ADN en ratón"
    );

    expect(datos.termino).toBe("DNA repair");
    expect(datos.especie).toBe("human");
  });

  it("usa la regla de especie como respaldo", async () => {
    const datos = await preguntarIA("Háblame del ratón");

    expect(datos.termino).toBe("Trp53");
    expect(datos.especie).toBe("mouse");
  });

  it("detecta BRCA1 y responde sobre cáncer de mama", async () => {
    const datos = await preguntarIA(
      "¿Qué relación tiene BRCA1 con el cáncer de mama?"
    );

    expect(datos.accion).toBe("buscar");
    expect(datos.termino).toBe("BRCA1");
    expect(datos.respuesta).toContain("cáncer de mama");
  });

  it("detecta BRCA2 antes que el tema general de cáncer", async () => {
    const datos = await preguntarIA("Háblame de BRCA2 y el cáncer de mama");

    expect(datos.termino).toBe("BRCA2");
    expect(datos.especie).toBe("human");
  });

  it("resuelve el ortólogo de TP53 en ratón", async () => {
    const datos = await preguntarIA(
      "¿Cuál es el ortólogo de TP53 en ratón?"
    );

    expect(datos.termino).toBe("Trp53");
    expect(datos.especie).toBe("mouse");
    expect(datos.respuesta).toContain("Trp53");
  });

  it("resuelve el ortólogo aunque la especie vaya primero", async () => {
    const datos = await preguntarIA(
      "En ratón, ¿cuál es el ortólogo de TP53?"
    );

    expect(datos.termino).toBe("Trp53");
    expect(datos.especie).toBe("mouse");
  });

  it("resuelve el ortólogo de BRCA1 en ratón", async () => {
    const datos = await preguntarIA(
      "¿Cuál es el ortólogo de BRCA1 en ratón?"
    );

    expect(datos.termino).toBe("Brca1");
    expect(datos.especie).toBe("mouse");
  });

  it("resuelve el ortólogo de TP53 en zebrafish", async () => {
    const datos = await preguntarIA(
      "¿Cuál es el ortólogo de TP53 en zebrafish?"
    );

    expect(datos.termino).toBe("tp53");
    expect(datos.especie).toBe("zebrafish");
  });

  it("responde en inglés si se pide", async () => {
    const datos = await preguntarIA("Search genes for DNA repair", "en");

    expect(datos.respuesta).toContain("DNA repair");
    expect(datos.respuesta).toContain("BRCA1");
    expect(datos.accion).toBe("buscar");
  });

  it("pide una pregunta si la entrada está vacía", async () => {
    const datos = await preguntarIA("   ");

    expect(datos.accion).toBeNull();
    expect(datos.respuesta).toContain("Escribe una pregunta");
  });

  it("ofrece ayuda cuando no hay regla local", async () => {
    const datos = await preguntarIA("¿Qué es la fotosíntesis?");

    expect(datos.accion).toBeNull();
    expect(datos.fuente).toBe("local");
    expect(datos.respuesta).toContain("No tengo una respuesta local");
  });

  it("expone el aviso de verificación", () => {
    expect(AVISO_IA).toContain("NCBI");
    expect(AVISO_IA).toContain("Ensembl");
  });
});
