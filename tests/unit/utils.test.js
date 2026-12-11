import { describe, it, expect } from "vitest";
import { esCromosoma, formatearPosicion, valorOrdenable } from "../../utils.js";

describe("formatearPosicion", () => {
  it("devuelve — si no hay posición", () => {
    expect(formatearPosicion(null)).toBe("—");
    expect(formatearPosicion(undefined)).toBe("—");
    expect(formatearPosicion({})).toBe("—");
  });

  it("formatea una posición simple", () => {
    expect(formatearPosicion({ chr: "17", start: 100, end: 200 })).toBe("chr17:100-200");
  });

  it("usa el primer elemento si es un array", () => {
    expect(formatearPosicion([{ chr: "1", start: 1, end: 2 }])).toBe("chr1:1-2");
  });

  it("añade chr solo a cromosomas", () => {
    expect(formatearPosicion({ chr: "17", start: 1, end: 2 })).toBe("chr17:1-2");
    expect(formatearPosicion({ chr: "X", start: 1, end: 2 })).toBe("chrX:1-2");
    expect(formatearPosicion({ chr: "MT", start: 1, end: 2 })).toBe("chrMT:1-2");
  });

  it("no añade chr a contigs o scaffolds", () => {
    expect(formatearPosicion({ chr: "QGOO01036689.1", start: 1, end: 2 })).toBe("QGOO01036689.1:1-2");
    expect(formatearPosicion({ chr: "FNWR01000068.1", start: 1, end: 2 })).toBe("FNWR01000068.1:1-2");
  });
});

describe("esCromosoma", () => {
  it("acepta cromosomas numerados y sexuales", () => {
    expect(esCromosoma("1")).toBe(true);
    expect(esCromosoma("22")).toBe(true);
    expect(esCromosoma("X")).toBe(true);
    expect(esCromosoma("y")).toBe(true);
    expect(esCromosoma("MT")).toBe(true);
  });

  it("rechaza contigs, scaffolds y valores vacíos", () => {
    expect(esCromosoma("QGOO01036689.1")).toBe(false);
    expect(esCromosoma("FNWR01000068.1")).toBe(false);
    expect(esCromosoma("")).toBe(false);
  });
});

describe("valorOrdenable", () => {
  it("convierte símbolo a minúsculas", () => {
    expect(valorOrdenable({ symbol: "BRCA1" }, "symbol")).toBe("brca1");
  });

  it("devuelve número para entrezgene", () => {
    expect(valorOrdenable({ entrezgene: 672 }, "entrezgene")).toBe(672);
    expect(valorOrdenable({}, "entrezgene")).toBe(0);
  });

  it("extrae ensembl.gene", () => {
    expect(valorOrdenable({ ensembl: { gene: "ENSG00000012048" } }, "ensembl")).toBe("ENSG00000012048");
    expect(valorOrdenable({}, "ensembl")).toBe("");
  });
});
