// graficos.js
// Gráficos con Plotly para el catálogo de genes.
// Plotly se carga desde CDN; si no está disponible (por ejemplo, offline),
// la sección de gráficos muestra un aviso y el resto de la app sigue igual.

import { t, idiomaActual, formatearNumero } from "./i18n.js";
import { esCromosoma, contarPorTipo, contarPorHebra, genesMasLargos, longitudGen } from "./utils.js";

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

function compararCromosomas(a, b) {
  const na = parseInt(a, 10);
  const nb = parseInt(b, 10);
  if (!isNaN(na) && !isNaN(nb)) return na - nb;
  if (!isNaN(na)) return -1;
  if (!isNaN(nb)) return 1;
  return a.localeCompare(b);
}

function contarPorCromosoma(genes) {
  const conteo = {};

  genes.forEach((gen) => {
    const pos = Array.isArray(gen.genomic_pos) ? gen.genomic_pos[0] : gen.genomic_pos;
    if (!pos || !pos.chr) return;
    const chr = String(pos.chr);
    if (!esCromosoma(chr)) return;
    conteo[chr] = (conteo[chr] || 0) + 1;
  });

  return Object.keys(conteo)
    .sort(compararCromosomas)
    .map((chr) => ({ chr, total: conteo[chr] }));
}

// ---------- Gráfico 1: distribución por cromosoma ----------

export function graficoCromosomas(genes) {
  const conteo = contarPorCromosoma(genes);
  const cromosomas = conteo.map((item) => item.chr);
  const valores = conteo.map((item) => item.total);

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

  const cromosomas = [...new Set(puntos.map((p) => p.chr))].sort(
    compararCromosomas
  );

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


// ---------- Gráfico 3: tipos de gen ----------

export function graficoTipos(genes) {
  const idioma = idiomaActual();
  const conteo = contarPorTipo(genes);
  const datos = [{
    x: conteo.map((item) => item.total),
    y: conteo.map((item) => item.tipo === "unknown" ? t("tipoDesconocido", idioma) : item.tipo),
    type: "bar",
    orientation: "h",
    marker: { color: color("barra") },
    hovertemplate: "%{y}<br>%{x} " + t("hoverCromosoma", idioma) + "<extra></extra>"
  }];
  const layout = layoutBase(t("tituloGraficoTipos", idioma));
  layout.xaxis = { ...layout.xaxis, title: t("colNumeroGenes", idioma), dtick: 1 };
  layout.yaxis = { ...layout.yaxis, autorange: "reversed" };
  Plotly.react("grafico", datos, layout, configPlotly());
}

// ---------- Gráfico 4: genes más largos ----------

export function graficoLongitudes(genes) {
  const idioma = idiomaActual();
  const largos = genesMasLargos(genes, 15);
  const datos = [{
    x: largos.map((gen) => gen.longitud / 1000),
    y: largos.map((gen) => gen.simbolo),
    type: "bar",
    orientation: "h",
    marker: { color: color("barra") },
    hovertemplate: "%{y}<br>%{x:,.1f} kb<extra></extra>"
  }];
  const layout = layoutBase(t("tituloGraficoLongitudes", idioma));
  layout.xaxis = { ...layout.xaxis, title: t("ejeLongitud", idioma) };
  layout.yaxis = { ...layout.yaxis, autorange: "reversed" };
  Plotly.react("grafico", datos, layout, configPlotly());
}

// ---------- Gráfico 5: distribución por hebra ----------

export function graficoHebras(genes) {
  const idioma = idiomaActual();
  const conteo = contarPorHebra(genes);
  const datos = [{
    x: [t("fichaHebraPositiva", idioma), t("fichaHebraNegativa", idioma)],
    y: [conteo.positiva, conteo.negativa],
    type: "bar",
    marker: { color: color("barra") },
    hovertemplate: "%{x}<br>%{y} " + t("hoverCromosoma", idioma) + "<extra></extra>"
  }];
  const layout = layoutBase(t("tituloGraficoHebras", idioma));
  layout.yaxis = { ...layout.yaxis, title: t("colNumeroGenes", idioma), dtick: 1 };
  Plotly.react("grafico", datos, layout, configPlotly());
}

// ---------- Alternativa textual del gráfico ----------

function limpiarTablaGrafico() {
  const detalles = document.getElementById("datos-grafico");
  const tabla = document.getElementById("tabla-grafico");
  if (detalles) detalles.hidden = true;
  if (tabla) {
    const thead = tabla.querySelector("thead");
    const tbody = tabla.querySelector("tbody");
    if (thead) thead.innerHTML = "";
    if (tbody) tbody.innerHTML = "";
  }
}

function actualizarTablaGrafico(genes, tipo) {
  const detalles = document.getElementById("datos-grafico");
  const tabla = document.getElementById("tabla-grafico");
  if (!detalles || !tabla) return;

  const caption = tabla.querySelector("caption");
  const thead = tabla.querySelector("thead");
  const tbody = tabla.querySelector("tbody");
  if (!caption || !thead || !tbody) return;

  const idioma = idiomaActual();
  const esPosiciones = tipo === "posiciones";

  thead.innerHTML = "";
  tbody.innerHTML = "";

  const cabecera = document.createElement("tr");
  const columnas = {
    posiciones: ["colGenGrafico", "ejeCromosoma", "ejePosicion"],
    tipos: ["colTipoGen", "colNumeroGenes"],
    longitudes: ["colGenGrafico", "colLongitud"],
    hebras: ["colHebra", "colNumeroGenes"]
  }[tipo] || ["ejeCromosoma", "colNumeroGenes"];

  columnas.forEach((clave) => {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = t(clave, idioma);
    cabecera.appendChild(th);
  });
  thead.appendChild(cabecera);

  caption.textContent = t(
    {
      posiciones: "tituloGraficoPosiciones",
      tipos: "tituloGraficoTipos",
      longitudes: "tituloGraficoLongitudes",
      hebras: "tituloGraficoHebras"
    }[tipo] || "tituloGraficoCromosomas",
    idioma
  );

  const añadirCelda = (fila, valor) => {
    const td = document.createElement("td");
    td.textContent = valor;
    fila.appendChild(td);
  };

  if (esPosiciones) {
    genes.forEach((gen) => {
      const pos = Array.isArray(gen.genomic_pos)
        ? gen.genomic_pos[0]
        : gen.genomic_pos;
      const fila = document.createElement("tr");
      añadirCelda(fila, gen.symbol || "—");
      añadirCelda(fila, `chr${pos.chr}`);
      añadirCelda(fila, formatearNumero(pos.start, idioma));
      tbody.appendChild(fila);
    });
  } else if (tipo === "tipos") {
    contarPorTipo(genes).forEach(({ tipo: tipoGen, total }) => {
      const fila = document.createElement("tr");
      añadirCelda(fila, tipoGen === "unknown" ? t("tipoDesconocido", idioma) : tipoGen);
      añadirCelda(fila, formatearNumero(total, idioma));
      tbody.appendChild(fila);
    });
  } else if (tipo === "longitudes") {
    genesMasLargos(genes, 15).forEach(({ simbolo, longitud }) => {
      const fila = document.createElement("tr");
      añadirCelda(fila, simbolo);
      añadirCelda(fila, formatearNumero(longitud, idioma));
      tbody.appendChild(fila);
    });
  } else if (tipo === "hebras") {
    const conteo = contarPorHebra(genes);
    [[t("fichaHebraPositiva", idioma), conteo.positiva],
     [t("fichaHebraNegativa", idioma), conteo.negativa]].forEach(([hebra, total]) => {
      const fila = document.createElement("tr");
      añadirCelda(fila, hebra);
      añadirCelda(fila, formatearNumero(total, idioma));
      tbody.appendChild(fila);
    });
  } else {
    contarPorCromosoma(genes).forEach(({ chr, total }) => {
      const fila = document.createElement("tr");
      añadirCelda(fila, `chr${chr}`);
      añadirCelda(fila, formatearNumero(total, idioma));
      tbody.appendChild(fila);
    });
  }

  detalles.hidden = false;
}

// ---------- Función principal ----------

export function actualizarGrafico(genes, tipo) {
  const contenedor = document.getElementById("grafico");
  const vacio = document.getElementById("grafico-vacio");
  if (!contenedor || !vacio) return;

  const genesGraficables = (genes || []).filter((gen) => {
    if (tipo === "tipos") return true;
    if (tipo === "longitudes") return Boolean(longitudGen(gen));
    const pos = Array.isArray(gen.genomic_pos) ? gen.genomic_pos[0] : gen.genomic_pos;
    if (tipo === "hebras") return pos?.strand === 1 || pos?.strand === -1;
    if (!pos || !pos.chr || !esCromosoma(pos.chr)) return false;
    // El gráfico de posiciones necesita además la coordenada de inicio.
    return tipo !== "posiciones" || Boolean(pos.start);
  });

  if (genesGraficables.length === 0) {
    limpiarTablaGrafico();
    contenedor.hidden = true;
    vacio.hidden = false;
    vacio.textContent = t("graficoVacio", idiomaActual());
    if (plotlyDisponible()) Plotly.purge("grafico");
    return;
  }

  // La tabla es la alternativa textual, también si Plotly no está disponible.
  actualizarTablaGrafico(genesGraficables, tipo);

  if (!plotlyDisponible()) {
    contenedor.hidden = true;
    vacio.hidden = false;
    vacio.textContent = t("graficoNoDisponible", idiomaActual());
    return;
  }

  contenedor.hidden = false;
  vacio.hidden = true;

  const idioma = idiomaActual();
  contenedor.setAttribute(
    "aria-label",
    t(
      {
        posiciones: "graficoAriaPosiciones",
        tipos: "graficoAriaTipos",
        longitudes: "graficoAriaLongitudes",
        hebras: "graficoAriaHebras"
      }[tipo] || "graficoAriaCromosomas",
      idioma,
      { n: formatearNumero(genesGraficables.length, idioma) }
    )
  );

  const dibujar = {
    posiciones: graficoPosiciones,
    tipos: graficoTipos,
    longitudes: graficoLongitudes,
    hebras: graficoHebras
  }[tipo] || graficoCromosomas;
  dibujar(genesGraficables);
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
