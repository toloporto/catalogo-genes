import { t } from "./i18n.js";
import { preguntarIA } from "./ia.js";
import { actualizarGrafico } from "./graficos.js";
import { formatearPosicion, valorOrdenable } from "./utils.js";

const form = document.getElementById("form-busqueda");
const inputGen = document.getElementById("gen");
const selectEspecie = document.getElementById("especie");
const selectLimite = document.getElementById("limite");
const btnCsv = document.getElementById("btn-csv");
const btnJson = document.getElementById("btn-json");
const estado = document.getElementById("estado");
const tbody = document.querySelector("#tabla-genes tbody");

const paginacion = document.getElementById("paginacion");
const btnAnterior = document.getElementById("btn-anterior");
const btnSiguiente = document.getElementById("btn-siguiente");
const infoPagina = document.getElementById("info-pagina");

const historialLista = document.getElementById("historial");
const historialVacio = document.getElementById("historial-vacio");
const btnLimpiarHistorial = document.getElementById("btn-limpiar-historial");

const API_URL = "https://mygene.info/v3/query";
const HISTORIAL_KEY = "catalogo-genes-historial";
const HISTORIAL_MAX = 10;
const MAX_RESULTADOS = 1000;

let todosLosResultados = [];
let resultadosFiltrados = [];
let resultadosActuales = [];
let totalResultados = 0;
let totalSinFiltrar = 0;
let paginaActual = 0;
let ultimaBusqueda = null;
let ordenActual = { campo: "", direccion: "asc" };
let idiomaActual = "es";

const filtroChr = document.getElementById("filtro-chr");
const filtroDesde = document.getElementById("filtro-desde");
const filtroHasta = document.getElementById("filtro-hasta");
const selectTipoGrafico = document.getElementById("tipo-grafico");

// ---------- URL compartible ----------

function leerParametrosURL() {
  const params = new URLSearchParams(window.location.search);
  return {
    gen: params.get("gen") || "",
    especie: params.get("especie") || "human",
    limite: parseInt(params.get("limite") || "10", 10),
    pagina: parseInt(params.get("pagina") || "0", 10),
    orden: params.get("orden") || "",
    direccion: params.get("direccion") || "asc",
    chr: params.get("chr") || "",
    desde: params.get("desde") || "",
    hasta: params.get("hasta") || ""
  };
}

function actualizarURL(estado, reemplazar = false) {
  const params = new URLSearchParams();
  if (estado.gen) params.set("gen", estado.gen);
  if (estado.especie) params.set("especie", estado.especie);
  if (estado.limite) params.set("limite", estado.limite);
  if (estado.pagina) params.set("pagina", estado.pagina);
  if (estado.orden) {
    params.set("orden", estado.orden);
    params.set("direccion", estado.direccion);
  }
  if (estado.chr) params.set("chr", estado.chr);
  if (estado.desde) params.set("desde", estado.desde);
  if (estado.hasta) params.set("hasta", estado.hasta);

  const nuevaURL = `${window.location.pathname}?${params.toString()}`;

  if (reemplazar) {
    history.replaceState(estado, "", nuevaURL);
  } else {
    history.pushState(estado, "", nuevaURL);
  }
}

function estadoActual() {
  return {
    gen: ultimaBusqueda ? ultimaBusqueda.termino : "",
    especie: selectEspecie.value,
    limite: parseInt(selectLimite.value, 10),
    pagina: paginaActual,
    orden: ordenActual.campo,
    direccion: ordenActual.direccion,
    chr: filtroChr ? filtroChr.value.trim() : "",
    desde: filtroDesde ? filtroDesde.value.trim() : "",
    hasta: filtroHasta ? filtroHasta.value.trim() : ""
  };
}

// ---------- Utilidades ----------

function mostrarEstado(mensaje, tipo = "") {
  estado.textContent = mensaje;
  estado.className = tipo;
}

function crearCelda(texto, clase = "") {
  const td = document.createElement("td");
  td.textContent = texto;
  if (clase) td.className = clase;
  return td;
}

function crearCeldaHtml(html, clase = "") {
  const td = document.createElement("td");
  td.innerHTML = html;
  if (clase) td.className = clase;
  return td;
}

function renderResultados(hits) {
  tbody.innerHTML = "";
  hits.forEach((gen) => {
    const fila = document.createElement("tr");

    const simbolo = gen.symbol || "—";
    const nombre = gen.name || "—";
    const alias = Array.isArray(gen.alias) ? gen.alias.slice(0, 3).join(", ") : (gen.alias || "—");
    const entrez = gen.entrezgene || "—";
    const ensembl = gen.ensembl && gen.ensembl.gene ? gen.ensembl.gene : "—";
    const posicion = formatearPosicion(gen.genomic_pos);
    const taxid = gen.taxid || "—";
    const resumen = gen.summary ? gen.summary.slice(0, 200) + (gen.summary.length > 200 ? "…" : "") : "—";

    const enlaces = [];
    if (entrez !== "—") {
      enlaces.push(`<a href="https://www.ncbi.nlm.nih.gov/gene/${entrez}" target="_blank" rel="noopener noreferrer">NCBI</a>`);
    }
    if (ensembl !== "—") {
      enlaces.push(`<a href="https://www.ensembl.org/Homo_sapiens/Gene/Summary?g=${ensembl}" target="_blank" rel="noopener noreferrer">Ensembl</a>`);
    }

    fila.appendChild(crearCelda(simbolo));
    fila.appendChild(crearCelda(nombre));
    fila.appendChild(crearCelda(alias));
    fila.appendChild(crearCelda(entrez));
    fila.appendChild(crearCelda(ensembl));
    fila.appendChild(crearCelda(posicion));
    fila.appendChild(crearCelda(taxid));
    fila.appendChild(crearCelda(resumen, "resumen"));
    fila.appendChild(crearCeldaHtml(enlaces.join(" · ") || "—"));

    fila.tabIndex = 0;
    fila.setAttribute("role", "row");
    fila.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const primerEnlace = fila.querySelector("a");
        if (primerEnlace) primerEnlace.click();
      }
    });

    tbody.appendChild(fila);
  });
}

function aplicarFiltros(hits) {
  const chr = filtroChr.value.trim();
  const desde = parseInt(filtroDesde.value, 10);
  const hasta = parseInt(filtroHasta.value, 10);

  return hits.filter((gen) => {
    if (!chr && !desde && !hasta) return true;
    const pos = Array.isArray(gen.genomic_pos) ? gen.genomic_pos[0] : gen.genomic_pos;
    if (!pos || !pos.chr) return false;
    if (chr && String(pos.chr) !== chr) return false;
    if (!isNaN(desde) && pos.start < desde) return false;
    if (!isNaN(hasta) && pos.end > hasta) return false;
    return true;
  });
}

function actualizarEstadoResultados() {
  const total = resultadosFiltrados.length;
  const descargados = todosLosResultados.length;

  if (total === 0) {
    mostrarEstado(
      descargados > 0
        ? "Ningún resultado coincide con los filtros."
        : t("sinResultados", idiomaActual),
      "aviso"
    );
    return;
  }

  const limite = parseInt(selectLimite.value, 10);
  const desde = paginaActual * limite + 1;
  const hasta = Math.min((paginaActual + 1) * limite, total);

  if (total < descargados) {
    mostrarEstado(`Mostrando ${desde}–${hasta} de ${total} resultados (filtros aplicados).`, "aviso");
  } else if (totalSinFiltrar > descargados) {
    mostrarEstado(
      `Mostrando ${desde}–${hasta} de ${total} resultados (se descargaron ${descargados} de ${totalSinFiltrar}).`,
      "aviso"
    );
  } else {
    mostrarEstado(`Mostrando ${desde}–${hasta} de ${total} resultado(s).`);
  }
}

function renderPagina() {
  const limite = parseInt(selectLimite.value, 10);
  totalResultados = resultadosFiltrados.length;

  const totalPaginas = Math.max(1, Math.ceil(totalResultados / limite));
  const paginaSolicitada = paginaActual;
  if (paginaActual > totalPaginas - 1) paginaActual = totalPaginas - 1;
  if (paginaActual < 0) paginaActual = 0;

  const desde = paginaActual * limite;
  resultadosActuales = resultadosFiltrados.slice(desde, desde + limite);

  renderResultados(resultadosActuales);
  actualizarEstadoResultados();
  actualizarPaginacion();

  if (paginaActual !== paginaSolicitada) {
    actualizarURL(estadoActual(), true);
  }
}

function refrescarVista() {
  resultadosFiltrados = aplicarFiltros(todosLosResultados);
  aplicarOrden();
  renderPagina();
  actualizarGraficosConResultados(resultadosFiltrados);
}

function limpiarTabla() {
  tbody.innerHTML = "";
  todosLosResultados = [];
  resultadosFiltrados = [];
  resultadosActuales = [];
  totalResultados = 0;
  totalSinFiltrar = 0;
  btnCsv.disabled = true;
  btnJson.disabled = true;
  paginacion.hidden = true;
  window.__ultimosGenesGrafico = [];
  actualizarGrafico([], selectTipoGrafico.value);
}

// ---------- Historial con localStorage ----------

function leerHistorial() {
  try {
    const datos = localStorage.getItem(HISTORIAL_KEY);
    return datos ? JSON.parse(datos) : [];
  } catch {
    return [];
  }
}

function guardarHistorial(historial) {
  try {
    localStorage.setItem(HISTORIAL_KEY, JSON.stringify(historial));
  } catch {
    // localStorage puede fallar en modo privado
  }
}

function añadirAlHistorial(termino, especie) {
  const entrada = { termino, especie, fecha: Date.now() };
  let historial = leerHistorial();

  // Eliminar duplicados con mismo término y especie
  historial = historial.filter(
    (item) => !(item.termino === termino && item.especie === especie)
  );

  historial.unshift(entrada);
  historial = historial.slice(0, HISTORIAL_MAX);
  guardarHistorial(historial);
  renderHistorial();
}

function renderHistorial() {
  const historial = leerHistorial();
  historialLista.innerHTML = "";

  if (historial.length === 0) {
    historialVacio.hidden = false;
    btnLimpiarHistorial.hidden = true;
    return;
  }

  historialVacio.hidden = true;
  btnLimpiarHistorial.hidden = false;

  historial.forEach((item) => {
    const li = document.createElement("li");
    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = `${item.termino} · ${item.especie}`;
    boton.addEventListener("click", () => {
      inputGen.value = item.termino;
      selectEspecie.value = item.especie;
      paginaActual = 0;
      buscar(item.termino, item.especie, 0);
    });
    li.appendChild(boton);
    historialLista.appendChild(li);
  });
}

btnLimpiarHistorial.addEventListener("click", () => {
  if (confirm("¿Borrar todo el historial de búsquedas?")) {
    localStorage.removeItem(HISTORIAL_KEY);
    renderHistorial();
  }
});

// ---------- Paginación ----------

function actualizarPaginacion() {
  const limite = parseInt(selectLimite.value, 10);
  const totalPaginas = Math.max(1, Math.ceil(totalResultados / limite));
  const paginaHumana = paginaActual + 1;

  if (totalResultados === 0) {
    paginacion.hidden = true;
    return;
  }

  paginacion.hidden = false;
  infoPagina.textContent = `${t("pagina", idiomaActual)} ${paginaHumana} de ${totalPaginas}`;

  btnAnterior.disabled = paginaActual === 0;
  btnSiguiente.disabled = paginaHumana >= totalPaginas;
}

btnAnterior.addEventListener("click", () => {
  if (paginaActual === 0) return;
  paginaActual--;
  renderPagina();
  actualizarURL(estadoActual());
});

btnSiguiente.addEventListener("click", () => {
  const limite = parseInt(selectLimite.value, 10);
  const totalPaginas = Math.max(1, Math.ceil(totalResultados / limite));
  if (paginaActual + 1 >= totalPaginas) return;
  paginaActual++;
  renderPagina();
  actualizarURL(estadoActual());
});

// ---------- Búsqueda ----------

async function buscar(termino, especie, pagina, reemplazar = false) {
  const limite = parseInt(selectLimite.value, 10);

  actualizarURL(
    {
      gen: termino,
      especie,
      limite,
      pagina,
      orden: ordenActual.campo,
      direccion: ordenActual.direccion,
      chr: filtroChr ? filtroChr.value.trim() : "",
      desde: filtroDesde ? filtroDesde.value.trim() : "",
      hasta: filtroHasta ? filtroHasta.value.trim() : ""
    },
    reemplazar
  );

  mostrarEstado(t("buscando", idiomaActual));
  limpiarTabla();
  paginaActual = pagina;

  try {
    const campos = [
      "symbol",
      "name",
      "alias",
      "entrezgene",
      "ensembl.gene",
      "genomic_pos",
      "taxid",
      "summary"
    ].join(",");

    // Descargamos hasta MAX_RESULTADOS y paginamos, ordenamos y
    // filtramos en cliente para que la vista sea consistente.
    const url = `${API_URL}?q=${encodeURIComponent(termino)}&species=${encodeURIComponent(especie)}&fields=${campos}&size=${MAX_RESULTADOS}&from=0`;

    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status}: ${respuesta.statusText}`);
    }

    const datos = await respuesta.json();

    totalSinFiltrar = datos.total || 0;

    if (!datos.hits || datos.hits.length === 0) {
      mostrarEstado(t("sinResultados", idiomaActual), "aviso");
      actualizarPaginacion();
      return;
    }

    todosLosResultados = datos.hits;
    btnCsv.disabled = false;
    btnJson.disabled = false;

    refrescarVista();
  } catch (error) {
    console.error(error);

    const locales = await buscarEnDatosLocales(termino);
    if (locales.hits.length > 0) {
      todosLosResultados = locales.hits;
      totalSinFiltrar = locales.total;
      btnCsv.disabled = false;
      btnJson.disabled = false;
      refrescarVista();
      mostrarEstado(`API no disponible. Mostrando ${locales.hits.length} resultado(s) locales.`, "aviso");
      return;
    }

    if (!navigator.onLine) {
      mostrarEstado(t("errorRed", idiomaActual), "error");
    } else if (String(error.message || "").includes("HTTP")) {
      mostrarEstado(`${t("errorServidor", idiomaActual)} ${error.message}`, "error");
    } else if (error.name === "TypeError") {
      mostrarEstado(`${t("errorApi", idiomaActual)} Puede ser un problema de CORS o de red.`, "error");
    } else {
      mostrarEstado(`${t("errorInesperado", idiomaActual)} Revisa la consola.`, "error");
    }

    actualizarPaginacion();
  }
}

// ---------- Datos locales de respaldo ----------

async function buscarEnDatosLocales(termino) {
  try {
    const respuesta = await fetch("datos/genes-ejemplo.json");
    if (!respuesta.ok) throw new Error("No se pudo cargar datos locales");
    const datos = await respuesta.json();
    const filtrados = datos.hits.filter((g) =>
      (g.symbol || "").toLowerCase().includes(termino.toLowerCase()) ||
      (g.name || "").toLowerCase().includes(termino.toLowerCase())
    );
    return { hits: filtrados, total: filtrados.length };
  } catch {
    return { hits: [], total: 0 };
  }
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const termino = inputGen.value.trim();
  const especie = selectEspecie.value;

  if (!termino) {
    mostrarEstado("Escribe un símbolo o nombre de gen.", "error");
    return;
  }

  paginaActual = 0;
  ultimaBusqueda = { termino, especie };

  añadirAlHistorial(termino, especie);

  await buscar(termino, especie, 0);
});

// ---------- CSV ----------

btnCsv.addEventListener("click", () => {
  if (resultadosFiltrados.length === 0) return;

  const cabeceras = ["symbol", "name", "alias", "entrezgene", "ensembl", "genomic_pos", "taxid", "summary"];
  const filas = resultadosFiltrados.map((gen) => {
    const ensembl = gen.ensembl && gen.ensembl.gene ? gen.ensembl.gene : "";
    const pos = gen.genomic_pos ? formatearPosicion(gen.genomic_pos) : "";
    return [
      gen.symbol || "",
      gen.name || "",
      Array.isArray(gen.alias) ? gen.alias.join("; ") : (gen.alias || ""),
      gen.entrezgene || "",
      ensembl,
      pos,
      gen.taxid || "",
      gen.summary || ""
    ];
  });

  const escapar = (valor) => {
    const texto = String(valor).replace(/"/g, '""');
    return `"${texto}"`;
  };

  const contenido = [
    cabeceras.map(escapar).join(","),
    ...filas.map((fila) => fila.map(escapar).join(","))
  ].join("\n");

  const blob = new Blob([contenido], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `genes_${selectEspecie.value}_${Date.now()}.csv`;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
});

// ---------- JSON ----------

btnJson.addEventListener("click", () => {
  if (resultadosFiltrados.length === 0) return;

  const datos = resultadosFiltrados.map((gen) => ({
    symbol: gen.symbol || "",
    name: gen.name || "",
    alias: gen.alias || [],
    entrezgene: gen.entrezgene || null,
    ensembl: gen.ensembl && gen.ensembl.gene ? gen.ensembl.gene : null,
    genomic_pos: formatearPosicion(gen.genomic_pos),
    taxid: gen.taxid || null,
    summary: gen.summary || ""
  }));

  const blob = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `genes_${selectEspecie.value}_${Date.now()}.json`;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
});

// ---------- Ordenación ----------

document.querySelectorAll(".ordenar").forEach((boton) => {
  boton.addEventListener("click", () => {
    const campo = boton.dataset.campo;
    if (ordenActual.campo === campo) {
      ordenActual.direccion = ordenActual.direccion === "asc" ? "desc" : "asc";
    } else {
      ordenActual = { campo, direccion: "asc" };
    }
    aplicarOrden();
    renderPagina();
    actualizarIndicadoresOrden();
    actualizarURL(estadoActual());
  });
});

function aplicarOrden() {
  if (!ordenActual.campo) return;
  const { campo, direccion } = ordenActual;
  resultadosFiltrados.sort((a, b) => {
    const va = valorOrdenable(a, campo);
    const vb = valorOrdenable(b, campo);
    if (va < vb) return direccion === "asc" ? -1 : 1;
    if (va > vb) return direccion === "asc" ? 1 : -1;
    return 0;
  });
}

function actualizarIndicadoresOrden() {
  document.querySelectorAll("th[aria-sort]").forEach((th) => {
    th.setAttribute("aria-sort", "none");
  });
  if (!ordenActual.campo) return;
  const boton = document.querySelector(`.ordenar[data-campo="${ordenActual.campo}"]`);
  if (boton) {
    const th = boton.closest("th");
    th.setAttribute("aria-sort", ordenActual.direccion === "asc" ? "ascending" : "descending");
  }
}

// ---------- Gráficos ----------

function actualizarGraficosConResultados(genes) {
  window.__ultimosGenesGrafico = genes;
  actualizarGrafico(genes, selectTipoGrafico.value);
}

selectTipoGrafico.addEventListener("change", () => {
  actualizarGrafico(window.__ultimosGenesGrafico || [], selectTipoGrafico.value);
});

// ---------- Inicialización con URL ----------

function inicializarDesdeURL(reemplazar = false) {
  const p = leerParametrosURL();

  if (p.especie) selectEspecie.value = p.especie;
  if (p.limite) selectLimite.value = String(p.limite);
  ordenActual = { campo: p.orden, direccion: p.direccion };
  filtroChr.value = p.chr;
  filtroDesde.value = p.desde;
  filtroHasta.value = p.hasta;

  actualizarIndicadoresOrden();

  if (p.gen) {
    inputGen.value = p.gen;
    paginaActual = p.pagina || 0;
    ultimaBusqueda = { termino: p.gen, especie: p.especie || "human" };
    buscar(p.gen, p.especie || "human", paginaActual, reemplazar);
    return;
  }

  inputGen.value = "";
  ultimaBusqueda = null;
  paginaActual = 0;
  limpiarTabla();
  mostrarEstado("");
}

window.addEventListener("popstate", () => {
  inicializarDesdeURL(true);
});

// ---------- Idioma ----------

const selectorIdioma = document.getElementById("idioma");

function aplicarIdioma(idioma) {
  idiomaActual = idioma;
  document.documentElement.lang = idioma;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const clave = el.dataset.i18n;
    el.textContent = t(clave, idioma);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder, idioma);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nAriaLabel, idioma));
  });
  localStorage.setItem("idioma", idioma);
  if (Array.isArray(window.__ultimosGenesGrafico)) {
    actualizarGrafico(window.__ultimosGenesGrafico, selectTipoGrafico.value);
  }
}

selectorIdioma.addEventListener("change", () => {
  aplicarIdioma(selectorIdioma.value);
  actualizarIndicadoresOrden();
  actualizarPaginacion();
});

const idiomaGuardado = localStorage.getItem("idioma") || "es";
selectorIdioma.value = idiomaGuardado;
aplicarIdioma(idiomaGuardado);

renderHistorial();
inicializarDesdeURL(true);

// ---------- Asistente IA ----------

const formIA = document.getElementById("form-ia");
const preguntaIA = document.getElementById("pregunta-ia");
const respuestaIA = document.getElementById("respuesta-ia");
const accionesIA = document.getElementById("acciones-ia");
const btnBuscarIA = document.getElementById("btn-buscar-ia");
const btnEjemploIA = document.getElementById("btn-ejemplo-ia");

let ultimaAccionIA = null;

btnEjemploIA.addEventListener("click", () => {
  preguntaIA.value = t("iaEjemploPregunta", idiomaActual);
  preguntaIA.focus();
});

formIA.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const pregunta = preguntaIA.value.trim();
  if (!pregunta) {
    respuestaIA.textContent = t("iaSinPregunta", idiomaActual);
    accionesIA.hidden = true;
    return;
  }

  respuestaIA.textContent = t("iaPensando", idiomaActual);
  accionesIA.hidden = true;

  try {
    const datos = await preguntarIA(pregunta, idiomaActual);
    respuestaIA.textContent = datos.respuesta;
    ultimaAccionIA = datos;

    if (datos.accion === "buscar" && datos.termino) {
      accionesIA.hidden = false;
      btnBuscarIA.textContent =
        `${t("iaBuscar", idiomaActual)}: «${datos.termino}» (${datos.especie})`;
    }
  } catch (error) {
    console.error(error);
    respuestaIA.textContent = t("iaError", idiomaActual);
  }
});

btnBuscarIA.addEventListener("click", () => {
  if (!ultimaAccionIA || !ultimaAccionIA.termino) return;

  const termino = ultimaAccionIA.termino;
  const especie = ultimaAccionIA.especie || "human";

  inputGen.value = termino;
  selectEspecie.value = especie;
  paginaActual = 0;
  ultimaBusqueda = { termino, especie };

  añadirAlHistorial(termino, especie);
  buscar(termino, especie, 0);

  document.getElementById("resultados-titulo").scrollIntoView({ behavior: "smooth" });
});

// ---------- Service Worker ----------

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then((registro) => {
        console.log("Service Worker registrado:", registro.scope);
      })
      .catch((error) => {
        console.warn("No se pudo registrar el Service Worker:", error);
      });
  });
}