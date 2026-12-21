import { describe, it, expect } from "vitest";
import { esCromosoma, formatearPosicion, posicionPrincipal, terminoClinVar, urlBusquedaClinVar, FILTROS_CLINVAR, funcionesCompartidas, terminosGO, parsearRegion, consultaRegion, generarCsvGO, formatearPValor, resumirEnriquecimiento, ORGANISMOS_GPROFILER, construirPromptInforme, informeLocal, extraerTextoInforme, resumirAsociaciones, urlOpenTargets, accesoUniProt, resumirAlphaFold, resumirRutasReactome, urlFastaProteina, urlFastaGenomica, urlVepVariante, resumirVariante, resumirInteracciones, resumirExpresion, resumirRestriccion, resumirFrecuenciaGnomad, resumirDominios, resumirMecanismos, valorOrdenable, detallesGen, longitudGen, contarPorTipo, contarPorHebra, genesMasLargos, parsearListaGenes, consultaListaGenes, resumirFuncionesGO, ortologosPorEspecie } from "../../utils.js";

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

describe("detallesGen", () => {
  it("normaliza un gen completo de MyGene.info", () => {
    const d = detallesGen({
      symbol: "BRCA1", name: "BRCA1 DNA repair associated",
      alias: ["FANCS", "RNF53"], entrezgene: 672,
      ensembl: { gene: "ENSG00000012048" },
      genomic_pos: { chr: "17", start: 43044292, end: 43170245, strand: -1 },
      taxid: 9606, type_of_gene: "protein-coding", MIM: "113705",
      HGNC: "1100", summary: "Resumen."
    });
    expect(d.alias).toEqual(["FANCS", "RNF53"]);
    expect(d.entrez).toBe("672");
    expect(d.posicion).toBe("chr17:43044292-43170245");
    expect(d.hebra).toBe(-1);
    expect(d.tipo).toBe("protein-coding");
    expect(d.mim).toBe("113705");
  });

  it("tolera campos ausentes y alias como cadena", () => {
    const d = detallesGen({ symbol: "TP53", alias: "P53" });
    expect(d.alias).toEqual(["P53"]);
    expect(d.hebra).toBeNull();
    expect(d.tipo).toBe("");
    expect(detallesGen(null).simbolo).toBe("—");
  });
});

describe("agregaciones para gráficos", () => {
  const genes = [
    { symbol: "A", type_of_gene: "protein-coding", genomic_pos: { chr: "1", start: 100, end: 199, strand: 1 } },
    { symbol: "B", type_of_gene: "protein-coding", genomic_pos: { chr: "2", start: 100, end: 1099, strand: -1 } },
    { symbol: "C", genomic_pos: { chr: "3", start: 500, end: 599, strand: -1 } },
    { symbol: "D", type_of_gene: "ncRNA" }
  ];

  it("calcula la longitud genómica", () => {
    expect(longitudGen(genes[0])).toBe(100);
    expect(longitudGen(genes[3])).toBeNull();
    expect(longitudGen(null)).toBeNull();
  });

  it("cuenta por tipo y por hebra", () => {
    expect(contarPorTipo(genes)).toEqual([
      { tipo: "protein-coding", total: 2 },
      { tipo: "ncRNA", total: 1 },
      { tipo: "unknown", total: 1 }
    ]);
    expect(contarPorHebra(genes)).toEqual({ positiva: 1, negativa: 2 });
  });

  it("ordena los genes más largos", () => {
    expect(genesMasLargos(genes, 2)).toEqual([
      { simbolo: "B", longitud: 1000 },
      { simbolo: "A", longitud: 100 }
    ]);
  });
});

describe("lista de genes", () => {
  it("divide por comas, punto y coma y saltos de línea, sin duplicados", () => {
    expect(parsearListaGenes("BRCA1, TP53; EGFR\nbrca1")).toEqual(["BRCA1", "TP53", "EGFR"]);
    expect(parsearListaGenes("BRCA1")).toEqual(["BRCA1"]);
    expect(parsearListaGenes("")).toEqual([]);
  });

  it("construye la consulta symbol: solo para listas", () => {
    expect(consultaListaGenes("BRCA1, TP53")).toBe("symbol:BRCA1 OR symbol:TP53");
    expect(consultaListaGenes("BRCA1")).toBeNull();
    expect(consultaListaGenes("DNA repair")).toBeNull();
  });
});

describe("resumirFuncionesGO", () => {
  it("cuenta términos por categoría sin duplicar por gen", () => {
    const resumen = resumirFuncionesGO([
      { symbol: "BRCA1", go: { BP: [
        { id: "GO:0006281", term: "DNA repair" },
        { id: "GO:0006281", term: "DNA repair" }
      ], CC: { id: "GO:0005634", term: "nucleus" } } },
      { symbol: "TP53", go: { BP: [{ id: "GO:0006281", term: "DNA repair" }] } },
      { symbol: "EGFR" }
    ]);
    expect(resumen.BP).toEqual([
      { id: "GO:0006281", termino: "DNA repair", genes: ["BRCA1", "TP53"] }
    ]);
    expect(resumen.CC[0].genes).toEqual(["BRCA1"]);
    expect(resumen.MF).toEqual([]);
  });
});

describe("ortologosPorEspecie", () => {
  it("mapea homologene a las 6 especies y marca las ausentes", () => {
    const matriz = ortologosPorEspecie({ genes: [[9606, 672], [10090, 12189], [10116, 497672], [9615, 403437]] });
    expect(matriz).toHaveLength(6);
    expect(matriz[0]).toEqual({ clave: "humano", taxid: 9606, entrez: "672" });
    expect(matriz[1].entrez).toBe("12189");
    expect(matriz[3].entrez).toBeNull();
  });

  it("sin homologene devuelve las 6 especies sin ortólogo", () => {
    expect(ortologosPorEspecie(null).every((o) => o.entrez === null)).toBe(true);
  });
});

describe("posicionPrincipal", () => {
  it("prefiere el cromosoma real frente a scaffolds", () => {
    const pos = [
      { chr: "FNWR01000355.1", start: 1384325, end: 1453864, strand: -1 },
      { chr: "11", start: 101379577, end: 101442781, strand: -1 }
    ];
    expect(posicionPrincipal(pos).chr).toBe("11");
    expect(formatearPosicion(pos)).toBe("chr11:101379577-101442781");
  });
});

describe("ClinVar", () => {
  it("construye términos y URL de búsqueda", () => {
    expect(terminoClinVar("BRCA1")).toBe("BRCA1[gene]");
    expect(terminoClinVar("BRCA1", FILTROS_CLINVAR[1].filtro)).toContain("clinsig_pathogenic");
    expect(urlBusquedaClinVar("BRCA1")).toContain("clinvar");
  });
  it("define cuatro recuentos", () => {
    expect(FILTROS_CLINVAR.map((f) => f.clave)).toEqual(["total", "patogenicas", "vus", "benignas"]);
  });
});

describe("comparador de genes", () => {
  const a = { go: { BP: [{ id: "GO:1", term: "reparación" }, { id: "GO:2", term: "ciclo" }], MF: { id: "GO:3", term: "unión" } } };
  const b = { go: { BP: [{ id: "GO:2", term: "ciclo" }], CC: [{ id: "GO:4", term: "núcleo" }] } };
  it("cuenta términos GO únicos", () => {
    expect(terminosGO(a).size).toBe(3);
  });
  it("encuentra funciones compartidas", () => {
    expect(funcionesCompartidas(a, b)).toEqual([{ id: "GO:2", termino: "ciclo" }]);
  });
});

describe("búsqueda por región", () => {
  it("parsea chr17:43000000-43200000", () => {
    expect(parsearRegion("chr17:43000000-43200000")).toEqual({ cromosoma: "17", inicio: 43000000, fin: 43200000 });
    expect(consultaRegion("chrX:1.000.000-2.000.000")).toBe("chrX:1000000-2000000");
  });
  it("rechaza textos que no son región", () => {
    expect(parsearRegion("BRCA1")).toBeNull();
    expect(parsearRegion("chr17:500-100")).toBeNull();
  });
});

describe("generarCsvGO", () => {
  it("genera CSV con cabecera y filas por categoría", () => {
    const csv = generarCsvGO({ BP: [{ id: "GO:1", termino: "reparación; ADN", genes: ["BRCA1", "TP53"] }], MF: [], CC: [] });
    expect(csv).toContain("categoria;id_go;termino;n_genes;genes");
    expect(csv).toContain('BP;GO:1;"reparación; ADN";2;"BRCA1, TP53"');
  });
});

describe("enriquecimiento GO", () => {
  it("formatea p-valores", () => {
    expect(formatearPValor(0.001065)).toBe("0.0011");
    expect(formatearPValor(0.0000012)).toBe("1.20e-6");
    expect(formatearPValor(null)).toBe("—");
  });
  it("ordena por p-valor y mapea organismos", () => {
    const filas = resumirEnriquecimiento([
      { native: "GO:2", name: "b", source: "GO:BP", p_value: 0.01, intersection_size: 2, query_size: 3, term_size: 100 },
      { native: "GO:1", name: "a", source: "GO:MF", p_value: 0.001, intersection_size: 3, query_size: 3, term_size: 50 }
    ]);
    expect(filas[0].id).toBe("GO:1");
    expect(ORGANISMOS_GPROFILER.human).toBe("hsapiens");
    expect(ORGANISMOS_GPROFILER.yeast).toBe("scerevisiae");
  });
});

describe("informe automático", () => {
  const filas = [{ id: "GO:0031625", termino: "ubiquitin protein ligase binding", pValor: 0.000321 }];
  it("construye un prompt dentro del límite del Worker", () => {
    const prompt = construirPromptInforme(["BRCA1", "TP53", "EGFR"], filas, "es");
    expect(prompt).toContain("BRCA1");
    expect(prompt).toContain("GO:0031625");
    expect(prompt.length).toBeLessThanOrEqual(500);
  });
  it("genera informe local de respaldo", () => {
    expect(informeLocal(["BRCA1"], filas, "gl")).toContain("Informe local");
  });
});

describe("extraerTextoInforme", () => {
  it("extrae respuesta de JSON aunque venga truncado", () => {
    expect(extraerTextoInforme('{"respuesta":"Hola genes","accion":null}')).toBe("Hola genes");
    expect(extraerTextoInforme('{ "respuesta": "Texto parcial')).toBe("Texto parcial");
    expect(extraerTextoInforme("Texto plano")).toBe("Texto plano");
  });
});

describe("Open Targets", () => {
  it("resume asociaciones y construye URL", () => {
    const datos = { data: { target: { associatedDiseases: { rows: [
      { score: 0.84, disease: { id: "MONDO_0007254", name: "breast cancer" } }
    ] } } } };
    expect(resumirAsociaciones(datos)).toEqual([{ id: "MONDO_0007254", enfermedad: "breast cancer", puntuacion: 0.84 }]);
    expect(urlOpenTargets("ENSG00000012048")).toContain("ENSG00000012048");
  });
});

describe("AlphaFold", () => {
  it("extrae acceso UniProt y resume pLDDT", () => {
    expect(accesoUniProt({ uniprot: { "Swiss-Prot": "P38398" } })).toBe("P38398");
    const resumen = resumirAlphaFold([{ globalMetricValue: 41.59, fractionPlddtVeryHigh: 0.111,
      fractionPlddtConfident: 0.063, fractionPlddtLow: 0.022, fractionPlddtVeryLow: 0.804,
      pdbUrl: "https://example.org/AF-P38398-F1.pdb" }]);
    expect(resumen.plddtMedio).toBe(41.59);
    expect(resumen.muyBaja).toBe(80);
  });
});

describe("Reactome y FASTA", () => {
  it("resume rutas y construye URLs FASTA", () => {
    expect(resumirRutasReactome([{ stId: "R-HSA-1221632", displayName: "Meiotic synapsis" }]))
      .toEqual([{ id: "R-HSA-1221632", nombre: "Meiotic synapsis" }]);
    expect(urlFastaProteina("P38398")).toContain("P38398.fasta");
    expect(urlFastaGenomica("ENSG00000012048")).toContain("ENSG00000012048");
  });
});

describe("Interpretador de variantes", () => {
  it("construye URL VEP y resume AlphaMissense", () => {
    expect(urlVepVariante("rs55770810")).toContain("/vep/human/id/rs55770810");
    expect(urlVepVariante("BRCA1")).toBeNull();
    const resumen = resumirVariante([{ seq_region_name: "17", start: 43063931,
      colocated_variants: [{ clin_sig: ["pathogenic"] }],
      transcript_consequences: [{ gene_symbol: "BRCA1", consequence_terms: ["missense_variant"],
        amino_acids: "R/W", protein_start: 1699,
        alphamissense: { am_pathogenicity: 0.8237, am_class: "likely_pathogenic" } }] }]);
    expect(resumen.consecuencias[0].alphamissense).toBe(0.8237);
    expect(resumen.clinvar).toEqual(["pathogenic"]);
  });
});

describe("STRING", () => {
  it("resume interacciones", () => {
    expect(resumirInteracciones([{ preferredName_B: "MLH1", score: 0.999 }]))
      .toEqual([{ socio: "MLH1", puntuacion: 0.999 }]);
  });
});

describe("Expresión HPA", () => {
  it("resume especificidad y enriquecimiento", () => {
    const resumen = resumirExpresion({ "RNA tissue specificity": "Low tissue specificity",
      "RNA tissue distribution": "Detected in all",
      "RNA tissue cell type enrichment": ["Skin - Mitotic cells (Skin)"] });
    expect(resumen.especificidad).toBe("Low tissue specificity");
    expect(resumen.enriquecimiento).toHaveLength(1);
  });
});

describe("gnomAD", () => {
  it("resume restricción y frecuencia", () => {
    const restriccion = resumirRestriccion({ data: { gene: { gnomad_constraint:
      { pLI: 0, oe_lof: 0.81, oe_lof_upper: 0.93, exp_lof: 173.7, obs_lof: 140 } } } });
    expect(restriccion.oeLofUpper).toBe(0.93);
    const frecuencia = resumirFrecuenciaGnomad({ data: { variant:
      { variant_id: "17-43063931-G-A", exome: { af: 0.0000082 } } } });
    expect(frecuencia.af).toBe(0.0000082);
  });
});

describe("InterPro", () => {
  it("resume dominios con posiciones", () => {
    const dominios = resumirDominios({ results: [{ metadata: { accession: "IPR001357", name: "BRCT domain", type: "domain" },
      proteins: [{ entry_protein_locations: [{ fragments: [{ start: 1642, end: 1736 }] }] }] }] });
    expect(dominios[0].posiciones).toBe("1642–1736");
  });
});

describe("ChEMBL", () => {
  it("resume mecanismos sin duplicar moléculas", () => {
    const filas = resumirMecanismos({ mechanisms: [
      { molecule_chembl_id: "CHEMBL939", mechanism_of_action: "EGFR inhibitor", max_phase: 4 },
      { molecule_chembl_id: "CHEMBL939", mechanism_of_action: "EGFR inhibitor", max_phase: 4 }] });
    expect(filas).toHaveLength(1);
    expect(filas[0].fase).toBe(4);
  });
});
