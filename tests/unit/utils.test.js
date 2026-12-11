import { describe, it, expect } from "vitest";
import { formatearPosicion, valorOrdenable } from "../../utils.js";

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
