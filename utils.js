export function esCromosoma(chr) {
  return /^(?:\d+|[XYM]|MT)$/i.test(String(chr));
}

// MyGene.info a veces devuelve varias posiciones (scaffolds y el
// cromosoma real); se prefiere la de cromosoma normal.
export function posicionPrincipal(pos) {
  if (!pos) return null;
  const lista = Array.isArray(pos) ? pos : [pos];
  return lista.find((p) => p && esCromosoma(p.chr)) || lista[0] || null;
}

export function formatearPosicion(pos) {
  const p = posicionPrincipal(pos);
  if (!p || !p.chr) return "—";

  const chr = String(p.chr);
  const prefijo = esCromosoma(chr) ? "chr" : "";

  return `${prefijo}${chr}:${p.start}-${p.end}`;
}

// Normaliza un gen de MyGene.info (de la búsqueda o de /v3/gene/<id>)
// para la ficha detalle: alias siempre como lista, hebra como +1/-1/null
// y campos ausentes como cadena vacía.
export function detallesGen(gen) {
  const g = gen || {};
  const pos = posicionPrincipal(g.genomic_pos);
  return {
    simbolo: g.symbol || "—",
    nombre: g.name || "",
    alias: Array.isArray(g.alias) ? g.alias : g.alias ? [g.alias] : [],
    entrez: g.entrezgene ? String(g.entrezgene) : "",
    ensembl: g.ensembl && g.ensembl.gene ? g.ensembl.gene : "",
    posicion: formatearPosicion(g.genomic_pos),
    hebra: pos && (pos.strand === 1 || pos.strand === -1) ? pos.strand : null,
    taxid: g.taxid ? String(g.taxid) : "",
    tipo: g.type_of_gene || "",
    mim: g.MIM ? String(g.MIM) : "",
    hgnc: g.HGNC ? String(g.HGNC) : "",
    resumen: g.summary || ""
  };
}

export function valorOrdenable(gen, campo) {
  switch (campo) {
    case "symbol": return (gen.symbol || "").toLowerCase();
    case "name": return (gen.name || "").toLowerCase();
    case "alias": return Array.isArray(gen.alias) ? gen.alias.join(",").toLowerCase() : (gen.alias || "").toLowerCase();
    case "entrezgene": return Number(gen.entrezgene) || 0;
    case "ensembl": return gen.ensembl && gen.ensembl.gene ? gen.ensembl.gene : "";
    case "genomic_pos": {
      const p = posicionPrincipal(gen.genomic_pos);
      return p && p.start ? p.start : 0;
    }
    case "taxid": return Number(gen.taxid) || 0;
    default: return "";
  }
}

// ---------- Agregaciones para gráficos ----------

export function longitudGen(gen) {
  const pos = posicionPrincipal(gen?.genomic_pos);
  if (!pos || !Number.isFinite(pos.start) || !Number.isFinite(pos.end)) return null;
  const longitud = Math.abs(pos.end - pos.start) + 1;
  return longitud > 0 ? longitud : null;
}

export function contarPorTipo(genes) {
  const conteo = new Map();
  (genes || []).forEach((gen) => {
    const tipo = (gen.type_of_gene || "").trim() || "unknown";
    conteo.set(tipo, (conteo.get(tipo) || 0) + 1);
  });
  return [...conteo.entries()]
    .map(([tipo, total]) => ({ tipo, total }))
    .sort((a, b) => b.total - a.total || a.tipo.localeCompare(b.tipo));
}

export function contarPorHebra(genes) {
  const conteo = { positiva: 0, negativa: 0 };
  (genes || []).forEach((gen) => {
    const pos = posicionPrincipal(gen.genomic_pos);
    if (pos?.strand === 1) conteo.positiva += 1;
    if (pos?.strand === -1) conteo.negativa += 1;
  });
  return conteo;
}

export function genesMasLargos(genes, limite = 15) {
  return (genes || [])
    .map((gen) => ({ simbolo: gen.symbol || "—", longitud: longitudGen(gen) }))
    .filter((gen) => gen.longitud)
    .sort((a, b) => b.longitud - a.longitud)
    .slice(0, limite);
}

// ---------- Búsqueda por lista de genes ----------

// Divide "BRCA1, TP53; EGFR" en símbolos únicos, sin espacios.
export function parsearListaGenes(texto) {
  const vistos = new Set();
  return String(texto || "")
    .split(/[,;\n]+/)
    .map((simbolo) => simbolo.trim())
    .filter((simbolo) => {
      if (!simbolo || vistos.has(simbolo.toLowerCase())) return false;
      vistos.add(simbolo.toLowerCase());
      return true;
    });
}

// Consulta MyGene.info para una lista: symbol:BRCA1 OR symbol:TP53.
// Devuelve null si no es una lista (0 o 1 símbolos).
export function consultaListaGenes(texto) {
  const simbolos = parsearListaGenes(texto);
  if (simbolos.length < 2) return null;
  return simbolos.map((simbolo) => `symbol:${simbolo}`).join(" OR ");
}

// ---------- Análisis de funciones GO ----------

// Resume los términos Gene Ontology de un conjunto de genes: por cada
// categoría (BP/MF/CC) devuelve los términos más frecuentes y qué
// símbolos participan. Cada gen cuenta una vez por término.
export function resumirFuncionesGO(genes, limite = 10) {
  const resumen = { BP: new Map(), MF: new Map(), CC: new Map() };
  (genes || []).forEach((gen) => {
    const simbolo = gen.symbol || "—";
    for (const categoria of ["BP", "MF", "CC"]) {
      const terminos = gen.go?.[categoria];
      if (!terminos) continue;
      const lista = Array.isArray(terminos) ? terminos : [terminos];
      const vistos = new Set();
      lista.forEach((item) => {
        if (!item?.id || !item?.term || vistos.has(item.id)) return;
        vistos.add(item.id);
        const entrada = resumen[categoria].get(item.id) ||
          { id: item.id, termino: item.term, genes: [] };
        entrada.genes.push(simbolo);
        resumen[categoria].set(item.id, entrada);
      });
    }
  });
  return Object.fromEntries(
    Object.entries(resumen).map(([categoria, mapa]) => [
      categoria,
      [...mapa.values()]
        .sort((a, b) => b.genes.length - a.genes.length || a.termino.localeCompare(b.termino))
        .slice(0, limite)
    ])
  );
}

// ---------- Matriz de ortólogos ----------

// Las 6 especies del catálogo con su Tax ID de NCBI.
export const ESPECIES_ORTOLOGOS = [
  { clave: "humano", taxid: 9606 },
  { clave: "raton", taxid: 10090 },
  { clave: "rata", taxid: 10116 },
  { clave: "zebrafish", taxid: 7955 },
  { clave: "mosca", taxid: 7227 },
  { clave: "levadura", taxid: 4932 }
];

// Del campo homologene de MyGene.info (pares [taxid, entrez]) extrae
// el Entrez del ortólogo en cada una de las 6 especies, o null si no
// consta ortólogo en esa especie.
export function ortologosPorEspecie(homologene) {
  const pares = homologene?.genes || [];
  const porTaxid = new Map(pares.map(([taxid, entrez]) => [Number(taxid), entrez]));
  return ESPECIES_ORTOLOGOS.map(({ clave, taxid }) => ({
    clave,
    taxid,
    entrez: porTaxid.has(taxid) ? String(porTaxid.get(taxid)) : null
  }));
}

// --- Variantes ClinVar (NCBI E-utilities, solo genes humanos) ---
export const FILTROS_CLINVAR = [
  { clave: "total", filtro: "" },
  { clave: "patogenicas", filtro: " AND clinsig_pathogenic[filter]" },
  { clave: "vus", filtro: " AND clinsig_vus[filter]" },
  { clave: "benignas", filtro: " AND (clinsig_benign[filter] OR clinsig_likely_benign[filter])" }
];

export function terminoClinVar(simbolo, filtro = "") {
  return `${simbolo}[gene]${filtro}`;
}

export function urlBusquedaClinVar(simbolo) {
  return `https://www.ncbi.nlm.nih.gov/clinvar/?term=${encodeURIComponent(simbolo + "[gene]")}`;
}

// --- Comparador de dos genes ---
export function terminosGO(gen) {
  const mapa = new Map();
  const go = gen?.go || {};
  for (const categoria of ["BP", "MF", "CC"]) {
    const lista = Array.isArray(go[categoria]) ? go[categoria] : go[categoria] ? [go[categoria]] : [];
    for (const termino of lista) {
      if (termino?.id) mapa.set(termino.id, termino.term || termino.id);
    }
  }
  return mapa;
}

export function funcionesCompartidas(a, b) {
  const deA = terminosGO(a);
  const deB = terminosGO(b);
  return [...deA.entries()]
    .filter(([id]) => deB.has(id))
    .map(([id, termino]) => ({ id, termino }))
    .sort((x, y) => x.termino.localeCompare(y.termino));
}

// --- Búsqueda por región cromosómica: chr17:43000000-43200000 ---
export function parsearRegion(texto) {
  const limpio = String(texto || "").trim().replace(/[.,\s](?=\d{3}\b)/g, "");
  const m = limpio.match(/^chr([0-9]+|x|y|m|mt):(\d+)-(\d+)$/i);
  if (!m) return null;
  const inicio = Number(m[2]);
  const fin = Number(m[3]);
  if (!inicio || !fin || fin < inicio) return null;
  return { cromosoma: m[1].toUpperCase(), inicio, fin };
}

export function consultaRegion(texto) {
  const region = parsearRegion(texto);
  if (!region) return null;
  return `chr${region.cromosoma}:${region.inicio}-${region.fin}`;
}

// --- Exportación CSV del análisis GO ---
export function generarCsvGO(resumen) {
  const escapar = (valor) => `"${String(valor ?? "").replace(/"/g, '""')}"`;
  const lineas = ["categoria;id_go;termino;n_genes;genes"];
  for (const categoria of ["BP", "MF", "CC"]) {
    for (const { id, termino, genes } of resumen?.[categoria] || []) {
      lineas.push([categoria, id, escapar(termino), genes.length, escapar(genes.join(", "))].join(";"));
    }
  }
  return lineas.join("\n") + "\n";
}

// --- Enriquecimiento GO con g:Profiler (p-valor ajustado por FDR) ---
export const ORGANISMOS_GPROFILER = {
  human: "hsapiens",
  mouse: "mmusculus",
  rat: "rnorvegicus",
  zebrafish: "drerio",
  fruitfly: "dmelanogaster",
  yeast: "scerevisiae",
  "9598": "ptroglodytes",
  "9615": "cfamiliaris",
  "9031": "ggallus",
  frog: "xtropicalis",
  nematode: "celegans",
  "thale-cress": "athaliana"
};

export function formatearPValor(p) {
  if (p === null || p === undefined || Number.isNaN(Number(p))) return "—";
  const valor = Number(p);
  if (valor === 0) return "<1e-300";
  if (valor < 0.001) return valor.toExponential(2);
  return valor.toFixed(4);
}

export function resumirEnriquecimiento(resultados, limite = 15) {
  return (Array.isArray(resultados) ? resultados : [])
    .filter((r) => r && r.native && typeof r.p_value === "number")
    .slice()
    .sort((a, b) => a.p_value - b.p_value)
    .slice(0, limite)
    .map((r) => ({
      id: r.native,
      termino: r.name || r.native,
      fuente: r.source || "",
      interseccion: r.intersection_size ?? 0,
      consulta: r.query_size ?? 0,
      tamanoTermino: r.term_size ?? 0,
      pValor: r.p_value,
      menosLog10: r.p_value > 0 ? -Math.log10(r.p_value) : 300
    }));
}

// --- Informe automático a partir del enriquecimiento GO ---
export function construirPromptInforme(simbolos, filas, idioma = "es") {
  const terminos = (filas || []).slice(0, 5)
    .map((f) => `${f.termino} (${f.id}, p=${formatearPValor(f.pValor)})`)
    .join("; ");
  const genes = (simbolos || []).slice(0, 20).join(", ");
  const textos = {
    es: `Redacta un informe breve (máx. 180 palabras) sobre los genes ${genes}. Términos GO enriquecidos (FDR): ${terminos}. Explica qué comparten, qué sugiere biológicamente y una cautela. No inventes datos fuera de estos términos.`,
    en: `Write a short report (max. 180 words) on the genes ${genes}. Enriched GO terms (FDR): ${terminos}. Explain what they share, what it suggests biologically and one caveat. Do not invent data beyond these terms.`,
    gl: `Redacta un informe breve (máx. 180 palabras) sobre os xenes ${genes}. Termos GO enriquecidos (FDR): ${terminos}. Explica que comparten, que suxire bioloxicamente e unha cautela. Non inventes datos fóra destes termos.`
  };
  return (textos[idioma] || textos.es).slice(0, 500);
}

export function informeLocal(simbolos, filas, idioma = "es") {
  const genes = (simbolos || []).join(", ");
  const top = (filas || []).slice(0, 3)
    .map((f) => `${f.termino} (${f.id}, p=${formatearPValor(f.pValor)})`)
    .join("; ");
  const textos = {
    es: `Informe local: los genes ${genes} comparten términos GO significativamente enriquecidos: ${top}. Esto sugiere funciones comunes relacionadas con esos procesos. Cautela: el enriquecimiento depende de la lista de genes y de las anotaciones GO; verifica en NCBI o Ensembl.`,
    en: `Local report: the genes ${genes} share significantly enriched GO terms: ${top}. This suggests common functions related to those processes. Caveat: enrichment depends on the gene list and GO annotations; verify in NCBI or Ensembl.`,
    gl: `Informe local: os xenes ${genes} comparten termos GO significativamente enriquecidos: ${top}. Isto suxire funcións comúns relacionadas con eses procesos. Cautela: o enriquecemento depende da lista de xenes e das anotacións GO; verifica en NCBI ou Ensembl.`
  };
  return textos[idioma] || textos.es;
}

export function extraerTextoInforme(texto) {
  const limpio = String(texto || "").trim();
  if (!limpio.startsWith("{")) return limpio;
  try {
    const datos = JSON.parse(limpio);
    return String(datos.respuesta || "").trim();
  } catch {
    const m = limpio.match(/"respuesta"\s*:\s*"((?:[^"\\]|\\.)*?)(?:"|$)/);
    if (!m) return limpio;
    try { return JSON.parse(`"${m[1]}"`).trim(); } catch { return m[1].trim(); }
  }
}

// --- Asociaciones con enfermedades (Open Targets, solo humano) ---
export function resumirAsociaciones(datos, limite = 8) {
  const filas = datos?.data?.target?.associatedDiseases?.rows || [];
  return filas.slice(0, limite).map((fila) => ({
    id: fila.disease?.id || "",
    enfermedad: fila.disease?.name || "",
    puntuacion: typeof fila.score === "number" ? fila.score : 0
  })).filter((fila) => fila.enfermedad);
}

export function urlOpenTargets(ensemblId) {
  return `https://platform.opentargets.org/target/${encodeURIComponent(ensemblId)}/associations`;
}

// --- Estructura predicha AlphaFold ---
export function accesoUniProt(gen) {
  const swiss = gen?.uniprot?.["Swiss-Prot"];
  if (Array.isArray(swiss)) return swiss[0] || null;
  return swiss || null;
}

export function resumirAlphaFold(datos) {
  const modelo = Array.isArray(datos) ? datos[0] : datos;
  if (!modelo) return null;
  const porcentaje = (fraccion) => Math.round((Number(fraccion) || 0) * 100);
  return {
    acceso: modelo.uniprotAccession || modelo.modelEntityId || "",
    plddtMedio: typeof modelo.globalMetricValue === "number" ? modelo.globalMetricValue : null,
    muyAlta: porcentaje(modelo.fractionPlddtVeryHigh),
    alta: porcentaje(modelo.fractionPlddtConfident),
    baja: porcentaje(modelo.fractionPlddtLow),
    muyBaja: porcentaje(modelo.fractionPlddtVeryLow),
    pdbUrl: modelo.pdbUrl || "",
    version: modelo.latestVersion || ""
  };
}

// --- Rutas Reactome y descarga FASTA ---
export function resumirRutasReactome(datos, limite = 10) {
  return (Array.isArray(datos) ? datos : [])
    .filter((ruta) => ruta && ruta.stId && ruta.displayName)
    .slice(0, limite)
    .map((ruta) => ({ id: ruta.stId, nombre: ruta.displayName }));
}

export function urlFastaProteina(acceso) {
  return `https://rest.uniprot.org/uniprotkb/${encodeURIComponent(acceso)}.fasta`;
}

export function urlFastaGenomica(ensemblId) {
  return `https://rest.ensembl.org/sequence/id/${encodeURIComponent(ensemblId)}?type=genomic;content-type=text/x-fasta`;
}

// --- Interpretador de variantes (Ensembl VEP + AlphaMissense) ---
export function urlVepVariante(entrada) {
  const texto = String(entrada || "").trim();
  if (/^rs\d+$/i.test(texto)) {
    return `https://rest.ensembl.org/vep/human/id/${encodeURIComponent(texto.toLowerCase())}?AlphaMissense=1`;
  }
  if (texto.includes(":c.") || texto.includes(":g.")) {
    return `https://rest.ensembl.org/vep/human/hgvs/${encodeURIComponent(texto)}?AlphaMissense=1`;
  }
  return null;
}

export function resumirVariante(datos) {
  const registro = Array.isArray(datos) ? datos[0] : datos;
  if (!registro) return null;
  const consecuencias = (registro.transcript_consequences || [])
    .filter((c) => c.gene_symbol)
    .map((c) => ({
      gen: c.gene_symbol,
      consecuencia: (c.consequence_terms || []).join(", "),
      aminoacidos: c.amino_acids || "",
      posicionProteina: c.protein_start || null,
      alphamissense: c.alphamissense ? c.alphamissense.am_pathogenicity : null,
      claseAlphaMissense: c.alphamissense ? c.alphamissense.am_class : "",
      sift: c.sift_prediction || "",
      polyphen: c.polyphen_prediction || ""
    }))
    .sort((a, b) => (b.alphamissense ?? -1) - (a.alphamissense ?? -1))
    .slice(0, 8);
  const clinvar = [...new Set((registro.colocated_variants || [])
    .flatMap((v) => v.clin_sig || []))];
  return {
    posicion: registro.seq_region_name && registro.start
      ? `chr${registro.seq_region_name}:${registro.start}` : "",
    consecuencias,
    clinvar
  };
}

// --- Interacciones STRING ---
export function resumirInteracciones(datos, limite = 10) {
  return (Array.isArray(datos) ? datos : [])
    .filter((i) => i && i.preferredName_B)
    .slice(0, limite)
    .map((i) => ({ socio: i.preferredName_B, puntuacion: i.score }));
}

// --- Expresión por tejidos (Human Protein Atlas) ---
export function resumirExpresion(datos) {
  if (!datos) return null;
  return {
    especificidad: datos["RNA tissue specificity"] || "",
    distribucion: datos["RNA tissue distribution"] || "",
    enriquecimiento: [].concat(datos["RNA tissue cell type enrichment"] || []).slice(0, 8),
    cluster: datos["Tissue expression cluster"] || ""
  };
}

// --- gnomAD: restricción génica y frecuencia poblacional ---
export function resumirRestriccion(datos) {
  const restriccion = datos?.data?.gene?.gnomad_constraint;
  if (!restriccion) return null;
  return {
    pLI: restriccion.pLI,
    oeLof: restriccion.oe_lof,
    oeLofUpper: restriccion.oe_lof_upper,
    observadasLof: restriccion.obs_lof,
    esperadasLof: restriccion.exp_lof
  };
}

export function resumirFrecuenciaGnomad(datos) {
  const variante = datos?.data?.variant;
  if (!variante) return null;
  const af = variante.exome?.af ?? variante.genome?.af ?? null;
  return { id: variante.variant_id, af };
}

// --- Dominios InterPro ---
export function resumirDominios(datos, limite = 12) {
  return (datos?.results || [])
    .filter((r) => r?.metadata?.accession)
    .slice(0, limite)
    .map((r) => {
      const fragmentos = (r.proteins?.[0]?.entry_protein_locations || [])
        .flatMap((loc) => loc.fragments || [])
        .map((f) => `${f.start}–${f.end}`);
      return {
        acceso: r.metadata.accession,
        nombre: r.metadata.name || "",
        tipo: r.metadata.type || "",
        posiciones: fragmentos.join(", ")
      };
    });
}

// --- Fármacos ChEMBL ---
export function resumirMecanismos(datos, limite = 8) {
  const vistos = new Set();
  const salida = [];
  for (const m of datos?.mechanisms || []) {
    if (!m?.molecule_chembl_id || vistos.has(m.molecule_chembl_id)) continue;
    vistos.add(m.molecule_chembl_id);
    salida.push({
      molecula: m.molecule_chembl_id,
      accion: m.mechanism_of_action || "",
      fase: m.max_phase
    });
    if (salida.length >= limite) break;
  }
  return salida;
}
