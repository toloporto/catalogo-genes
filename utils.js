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
