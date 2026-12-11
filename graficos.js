// graficos.js
// Gráficos con Plotly para el catálogo de genes.
// Plotly se carga desde CDN; si no está disponible (por ejemplo, offline),
// la sección de gráficos muestra un aviso y el resto de la app sigue igual.

import { t, idiomaActual, formatearNumero } from "./i18n.js";
import { esCromosoma } from "./utils.js";

const COLORES = {
  barra: "#005a9c",
  barraOscuro: "#4da3ff",
  punto: "#005a9c",
  puntoOscuro: "#4da3ff",
  texto: "#222222",
  textoOscuro: "#e6e6e6",
  grid: "#d0d7de",
  gridOscuro: "#2d333b"
};

function esModoOscuro() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function color(clave) {
  return esModoOscuro() ? COLORES[`${clave}Oscuro`] : COLORES[clave];
}

function plotlyDisponible() {
  return typeof window.Plotly !== "undefined";
}

function layoutBase(titulo) {
  const oscuro = esModoOscuro();
  const colorTexto = oscuro ? COLORES.textoOscuro : COLORES.texto;
  const colorGrid = oscuro ? COLORES.gridOscuro : COLORES.grid;

  return {
    title: {
      text: titulo,
      font: { color: colorTexto }
    },
    paper_bgcolor: "transparent",
    plot_bgcolor: "transparent",
    font: { color: colorTexto },
    xaxis: {
      gridcolor: colorGrid,
      zerolinecolor: colorGrid,
      automargin: true
    },
    yaxis: {
      gridcolor: colorGrid,
      zerolinecolor: colorGrid,
      automargin: true
    },
    margin: { t: 50, l: 70, r: 20, b: 60 },
    autosize: true
  };
}

function configPlotly() {
  return {
    responsive: true,
    displayModeBar: false
  };
}

// ---------- Gráfico 1: distribución por cromosoma ----------

export function graficoCromosomas(genes) {
  const conteo = {};

  genes.forEach((gen) => {
    const pos = Array.isArray(gen.genomic_pos) ? gen.genomic_pos[0] : gen.genomic_pos;
    if (!pos || !pos.chr) return;
    const chr = String(pos.chr);
    if (!esCromosoma(chr)) return;
    conteo[chr] = (conteo[chr] || 0) + 1;
  });

  const cromosomas = Object.keys(conteo).sort((a, b) => {
    const na = parseInt(a, 10);
    const nb = parseInt(b, 10);
    if (!isNaN(na) && !isNaN(nb)) return na - nb;
    if (!isNaN(na)) return -1;
    if (!isNaN(nb)) return 1;
    return a.localeCompare(b);
  });

  const valores = cromosomas.map((c) => conteo[c]);

  const datos = [
    {
      x: cromosomas.map((c) => `chr${c}`),
      y: valores,
      type: "bar",
      marker: { color: color("barra") },
      hovertemplate:
        "%{x}<br>%{y} " +
        t("hoverCromosoma", idiomaActual()) +
        "<extra></extra>"
    }
  ];

  Plotly.react(
    "grafico",
    datos,
    layoutBase(t("tituloGraficoCromosomas", idiomaActual())),
    configPlotly()
  );
}

// ---------- Gráfico 2: posición genómica ----------

export function graficoPosiciones(genes) {
  const puntos = [];

  genes.forEach((gen) => {
    const pos = Array.isArray(gen.genomic_pos) ? gen.genomic_pos[0] : gen.genomic_pos;
    if (!pos || !pos.chr || !pos.start) return;
    const chr = String(pos.chr);
    if (!esCromosoma(chr)) return;
    puntos.push({
      chr,
      start: pos.start,
      simbolo: gen.symbol || "—",
      nombre: gen.name || "—"
    });
  });

  if (puntos.length === 0) {
    Plotly.purge("grafico");
    return;
  }

  const cromosomas = [...new Set(puntos.map((p) => p.chr))].sort((a, b) => {
    const na = parseInt(a, 10);
    const nb = parseInt(b, 10);
    if (!isNaN(na) && !isNaN(nb)) return na - nb;
    if (!isNaN(na)) return -1;
    if (!isNaN(nb)) return 1;
    return a.localeCompare(b);
  });

  const indiceCromosoma = Object.fromEntries(cromosomas.map((c, i) => [c, i]));
  const idioma = idiomaActual();

  const x = puntos.map((p) => indiceCromosoma[p.chr]);
  const y = puntos.map((p) => p.start);
  const texto = puntos.map((p) =>
    t("hoverGen", idioma, {
      simbolo: p.simbolo,
      nombre: p.nombre,
      chr: p.chr,
      posicion: formatearNumero(p.start, idioma)
    })
  );

  const datos = [
    {
      x,
      y,
      text: texto,
      mode: "markers",
      type: "scatter",
      marker: {
        color: color("punto"),
        size: 10,
        opacity: 0.8
      },
      hovertemplate: "%{text}<extra></extra>"
    }
  ];

  const layout = layoutBase(t("tituloGraficoPosiciones", idioma));
  layout.xaxis = {
    ...layout.xaxis,
    tickmode: "array",
    tickvals: cromosomas.map((_, i) => i),
    ticktext: cromosomas.map((c) => `chr${c}`),
    title: t("ejeCromosoma", idioma)
  };
  layout.yaxis = {
    ...layout.yaxis,
    title: t("ejePosicion", idioma),
    tickformat: ","
  };

  Plotly.react("grafico", datos, layout, configPlotly());
}

// ---------- Función principal ----------

export function actualizarGrafico(genes, tipo) {
  const contenedor = document.getElementById("grafico");
  const vacio = document.getElementById("grafico-vacio");
  if (!contenedor || !vacio) return;

  const genesGraficables = (genes || []).filter((gen) => {
    const pos = Array.isArray(gen.genomic_pos) ? gen.genomic_pos[0] : gen.genomic_pos;
    if (!pos || !pos.chr || !esCromosoma(pos.chr)) return false;
    // El gráfico de posiciones necesita además la coordenada de inicio.
    return tipo !== "posiciones" || Boolean(pos.start);
  });

  if (genesGraficables.length === 0) {
    contenedor.hidden = true;
    vacio.hidden = false;
    vacio.textContent = t("graficoVacio", idiomaActual());
    if (plotlyDisponible()) Plotly.purge("grafico");
    return;
  }

  if (!plotlyDisponible()) {
    contenedor.hidden = true;
    vacio.hidden = false;
    vacio.textContent = t("graficoNoDisponible", idiomaActual());
    return;
  }

  contenedor.hidden = false;
  vacio.hidden = true;

  if (tipo === "posiciones") {
    graficoPosiciones(genesGraficables);
  } else {
    graficoCromosomas(genesGraficables);
  }
}

// ---------- Redibujar al cambiar el tema ----------

const mediaOscuro = window.matchMedia("(prefers-color-scheme: dark)");

if (typeof mediaOscuro.addEventListener === "function") {
  mediaOscuro.addEventListener("change", () => {
    if (window.__ultimosGenesGrafico) {
      const select = document.getElementById("tipo-grafico");
      actualizarGrafico(
        window.__ultimosGenesGrafico,
        select ? select.value : "cromosomas"
      );
    }
  });
}
