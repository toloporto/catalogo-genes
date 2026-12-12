export function esCromosoma(chr) {
  return /^(?:\d+|[XYM]|MT)$/i.test(String(chr));
}

export function formatearPosicion(pos) {
  if (!pos) return "—";
  const p = Array.isArray(pos) ? pos[0] : pos;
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
  const pos = Array.isArray(g.genomic_pos) ? g.genomic_pos[0] : g.genomic_pos;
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
      const p = Array.isArray(gen.genomic_pos) ? gen.genomic_pos[0] : gen.genomic_pos;
      return p && p.start ? p.start : 0;
    }
    case "taxid": return Number(gen.taxid) || 0;
    default: return "";
  }
}
