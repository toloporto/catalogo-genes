import { t, formatearNumero, formatearFecha } from "./i18n.js";
import { preguntarIA } from "./ia.js";
import { actualizarGrafico } from "./graficos.js";
import { formatearPosicion, valorOrdenable, detallesGen, consultaListaGenes, parsearListaGenes, resumirFuncionesGO, ortologosPorEspecie, FILTROS_CLINVAR, terminoClinVar, urlBusquedaClinVar, funcionesCompartidas, terminosGO, longitudGen, consultaRegion, parsearRegion, posicionPrincipal, generarCsvGO, ORGANISMOS_GPROFILER, formatearPValor, resumirEnriquecimiento, construirPromptInforme, informeLocal, extraerTextoInforme, resumirAsociaciones, urlOpenTargets, accesoUniProt, resumirAlphaFold, resumirRutasReactome, urlFastaProteina, urlFastaGenomica, urlVepVariante, resumirVariante, resumirInteracciones, resumirExpresion, resumirRestriccion, resumirFrecuenciaGnomad, resumirDominios, resumirMecanismos } from "./utils.js";

const form = document.getElementById("form-busqueda");
const inputGen = document.getElementById("gen");
const selectEspecie = document.getElementById("especie");
const selectLimite = document.getElementById("limite");
const btnCsv = document.getElementById("btn-csv");
const btnJson = document.getElementById("btn-json");
const btnFunciones = document.getElementById("btn-funciones");
const btnFuncionesCsv = document.getElementById("btn-funciones-csv");
const btnEnriquecimiento = document.getElementById("btn-enriquecimiento");
const enriquecimientoResultado = document.getElementById("enriquecimiento-resultado");
const btnInformeIA = document.getElementById("btn-informe-ia");
const informeIA = document.getElementById("informe-ia");
let ultimoEnriquecimiento = null;
let ultimoResumenGO = null;
const funcionesEstado = document.getElementById("funciones-estado");
const funcionesResultado = document.getElementById("funciones-resultado");
const estado = document.getElementById("estado");
const tbody = document.querySelector("#tabla-genes tbody");
const tituloResultados = document.getElementById("resultados-titulo");
const fichaGen = document.getElementById("ficha-gen");
const fichaTitulo = document.getElementById("ficha-titulo");
const fichaEstado = document.getElementById("ficha-estado");
const fichaDatos = document.getElementById("ficha-datos");
const fichaResumen = document.getElementById("ficha-resumen");
const fichaEnlaces = document.getElementById("ficha-enlaces");
const fichaOrtologos = document.getElementById("ficha-ortologos");
const fichaClinvar = document.getElementById("ficha-clinvar");
const fichaOpenTargets = document.getElementById("ficha-opentargets");
const fichaAlphaFold = document.getElementById("ficha-alphafold");
const fichaReactome = document.getElementById("ficha-reactome");
const fichaFasta = document.getElementById("ficha-fasta");
const fichaString = document.getElementById("ficha-string");
const fichaExpresion = document.getElementById("ficha-expresion");
const fichaGnomad = document.getElementById("ficha-gnomad");
const fichaInterpro = document.getElementById("ficha-interpro");
const fichaChembl = document.getElementById("ficha-chembl");
let fichaSecuencia = 0;

// Lleva el foco y la vista al encabezado de resultados.
function enfocarResultados() {
  tituloResultados.focus({ preventScroll: true });
  tituloResultados.scrollIntoView({ behavior: "smooth" });
}

// Vincula un error al campo que lo provocó para que los lectores de
// pantalla lo anuncien junto a su etiqueta.
function marcarErrorCampo(campo, descripcionId) {
  campo.setAttribute("aria-invalid", "true");
  campo.setAttribute("aria-describedby", descripcionId);
}

function limpiarErrorCampo(campo) {
  campo.removeAttribute("aria-invalid");
  campo.removeAttribute("aria-describedby");
}

function limpiarErroresBusqueda() {
  [inputGen, filtroDesde, filtroHasta].forEach(limpiarErrorCampo);
}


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
let ultimoEstado = null;

const filtroChr = document.getElementById("filtro-chr");
const filtroDesde = document.getElementById("filtro-desde");
const filtroHasta = document.getElementById("filtro-hasta");
const selectTipoGrafico = document.getElementById("tipo-grafico");

[inputGen, filtroDesde, filtroHasta].forEach((campo) => {
  campo.addEventListener("input", () => limpiarErrorCampo(campo));
});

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

// Muestra un mensaje traducible y recuerda clave y parámetros para poder
// repintarlo al cambiar de idioma sin repetir la acción.
function mostrarEstadoTraducido(clave, tipo = "", params = {}) {
  ultimoEstado = { clave, tipo, params };
  const traducidos = {};
  for (const [nombre, valor] of Object.entries(params)) {
    traducidos[nombre] =
      typeof valor === "number" ? formatearNumero(valor, idiomaActual) : valor;
  }
  mostrarEstado(t(clave, idiomaActual, traducidos), tipo);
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

    const celdaSimbolo = document.createElement("td");
    const btnFicha = document.createElement("button");
    btnFicha.type = "button";
    btnFicha.className = "btn-ficha";
    btnFicha.textContent = simbolo;
    btnFicha.setAttribute("aria-label", t("verFicha", idiomaActual, { simbolo }));
    btnFicha.addEventListener("click", () => abrirFicha(gen));
    celdaSimbolo.appendChild(btnFicha);
    fila.appendChild(celdaSimbolo);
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
    fila.setAttribute(
      "aria-label",
      nombre === "—" ? simbolo : `${simbolo} — ${nombre}`
    );
    fila.addEventListener("keydown", (e) => {
      // Solo cuando el foco está en la propia fila; si está en un enlace,
      // Enter ya lo activa y no debe dispararse dos veces.
      if (e.key === "Enter" && e.target === fila) {
        e.preventDefault();
        abrirFicha(gen);
      }
    });

    tbody.appendChild(fila);
  });
}

// ---------- Ficha detalle de un gen ----------

function pintarFicha(gen) {
  const d = detallesGen(gen);
  fichaTitulo.textContent = d.nombre ? `${d.simbolo} — ${d.nombre}` : d.simbolo;
  const filas = [
    [t("colAlias", idiomaActual), d.alias.join(", ")],
    [t("fichaTipo", idiomaActual), d.tipo],
    [t("colPosicion", idiomaActual), d.posicion === "—" ? "" : d.posicion],
    [t("fichaHebra", idiomaActual),
      d.hebra === 1 ? t("fichaHebraPositiva", idiomaActual)
      : d.hebra === -1 ? t("fichaHebraNegativa", idiomaActual) : ""],
    [t("colEntrez", idiomaActual), d.entrez],
    [t("colEnsembl", idiomaActual), d.ensembl],
    ["OMIM (MIM)", d.mim],
    ["HGNC", d.hgnc],
    [t("colTaxid", idiomaActual), d.taxid]
  ];
  fichaDatos.innerHTML = "";
  filas.forEach(([etiqueta, valor]) => {
    if (!valor) return;
    const dt = document.createElement("dt");
    dt.textContent = etiqueta;
    const dd = document.createElement("dd");
    dd.textContent = valor;
    fichaDatos.append(dt, dd);
  });
  fichaResumen.textContent = d.resumen || t("fichaSinResumen", idiomaActual);
  const enlaces = [];
  if (d.entrez) enlaces.push(`<a href="https://www.ncbi.nlm.nih.gov/gene/${d.entrez}" target="_blank" rel="noopener noreferrer">NCBI</a>`);
  if (d.ensembl) enlaces.push(`<a href="https://www.ensembl.org/Homo_sapiens/Gene/Summary?g=${d.ensembl}" target="_blank" rel="noopener noreferrer">Ensembl</a>`);
  if (d.mim) enlaces.push(`<a href="https://www.omim.org/entry/${d.mim}" target="_blank" rel="noopener noreferrer">OMIM</a>`);
  fichaEnlaces.innerHTML = enlaces.join(" · ");
}


// Matriz de ortólogos: una fila por especie del catálogo, con el gen
// equivalente según HomoloGene o el aviso de que no consta.
function pintarOrtologos(matriz, detalles) {
  fichaOrtologos.innerHTML = "";
  const tabla = document.createElement("table");
  const thead = document.createElement("thead");
  const cabecera = document.createElement("tr");
  for (const clave of ["colEspecie", "colSimbolo", "colNombre", "colPosicion"]) {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = t(clave, idiomaActual);
    cabecera.appendChild(th);
  }
  thead.appendChild(cabecera);
  tabla.appendChild(thead);
  const cuerpo = document.createElement("tbody");
  matriz.forEach(({ clave, entrez }) => {
    const fila = document.createElement("tr");
    const gen = entrez ? detalles.get(entrez) : null;
    const celdaEspecie = document.createElement("th");
    celdaEspecie.scope = "row";
    celdaEspecie.textContent = t(clave, idiomaActual);
    fila.appendChild(celdaEspecie);
    const celdaSimbolo = document.createElement("td");
    if (gen?.symbol) {
      const enlace = document.createElement("a");
      enlace.href = `https://www.ncbi.nlm.nih.gov/gene/${entrez}`;
      enlace.target = "_blank";
      enlace.rel = "noopener noreferrer";
      enlace.textContent = gen.symbol;
      celdaSimbolo.appendChild(enlace);
    } else {
      celdaSimbolo.textContent = "—";
    }
    const celdaNombre = document.createElement("td");
    celdaNombre.textContent = gen?.name || t("ortologosSinDatos", idiomaActual);
    const celdaPosicion = document.createElement("td");
    celdaPosicion.textContent = gen ? formatearPosicion(gen.genomic_pos) : "—";
    fila.append(celdaSimbolo, celdaNombre, celdaPosicion);
    cuerpo.appendChild(fila);
  });
  tabla.appendChild(cuerpo);
  fichaOrtologos.appendChild(tabla);
}


// Recuentos ClinVar vía NCBI E-utilities (solo humano). Las consultas
// van en serie con una pausa: el límite sin clave es 3 por segundo.
async function cargarClinVar(gen, secuencia) {
  fichaClinvar.innerHTML = "";
  fichaOpenTargets.innerHTML = "";
  fichaAlphaFold.innerHTML = "";
  fichaReactome.innerHTML = "";
  fichaFasta.innerHTML = "";
  fichaString.innerHTML = "";
  fichaExpresion.innerHTML = "";
  fichaGnomad.innerHTML = "";
  fichaInterpro.innerHTML = "";
  fichaChembl.innerHTML = "";
  const taxid = Number(gen.taxid);
  if (taxid && taxid !== 9606) {
    fichaClinvar.textContent = t("clinvarSoloHumano", idiomaActual);
    return;
  }
  if (!gen.symbol) return;
  fichaClinvar.textContent = t("clinvarCargando", idiomaActual);
  const conteos = {};
  try {
    for (const { clave, filtro } of FILTROS_CLINVAR) {
      const url = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?" +
        new URLSearchParams({ db: "clinvar", term: terminoClinVar(gen.symbol, filtro), retmode: "json", retmax: "0" });
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(String(resp.status));
      const datos = await resp.json();
      conteos[clave] = Number(datos?.esearchresult?.count ?? 0);
      await new Promise((r) => setTimeout(r, 350));
    }
  } catch {
    if (secuencia === fichaSecuencia && fichaGen.open) fichaClinvar.innerHTML = "";
    return;
  }
  if (secuencia !== fichaSecuencia || !fichaGen.open) return;
  fichaClinvar.innerHTML = "";
  const lista = document.createElement("dl");
  lista.className = "ficha-clinvar-lista";
  const filas = [
    ["clinvarTotal", conteos.total],
    ["clinvarPatogenicas", conteos.patogenicas],
    ["clinvarVus", conteos.vus],
    ["clinvarBenignas", conteos.benignas]
  ];
  for (const [clave, valor] of filas) {
    const dt = document.createElement("dt");
    dt.textContent = t(clave, idiomaActual);
    const dd = document.createElement("dd");
    dd.textContent = Number(valor || 0).toLocaleString(idiomaActual === "en" ? "en" : idiomaActual === "gl" ? "gl-ES" : "es-ES");
    lista.append(dt, dd);
  }
  const enlace = document.createElement("a");
  enlace.href = urlBusquedaClinVar(gen.symbol);
  enlace.target = "_blank";
  enlace.rel = "noopener noreferrer";
  enlace.textContent = t("clinvarVer", idiomaActual);
  const aviso = document.createElement("p");
  aviso.className = "ficha-clinvar-aviso";
  aviso.textContent = t("clinvarAviso", idiomaActual);
  fichaClinvar.append(lista, enlace, aviso);
}


// Asociaciones con enfermedades vía Open Targets GraphQL (solo humano).
async function cargarOpenTargets(gen, secuencia) {
  fichaOpenTargets.innerHTML = "";
  const taxid = Number(gen.taxid);
  if (taxid && taxid !== 9606) {
    fichaOpenTargets.textContent = t("openTargetsSoloHumano", idiomaActual);
    return;
  }
  const ensemblId = gen.ensembl?.gene || (typeof gen.ensembl === "string" ? gen.ensembl : null);
  if (!ensemblId) return;
  fichaOpenTargets.textContent = t("openTargetsCargando", idiomaActual);
  try {
    const respuesta = await fetch("https://api.platform.opentargets.org/api/v4/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: "query($id:String!){target(ensemblId:$id){associatedDiseases(page:{index:0,size:8}){count rows{score disease{id name}}}}}",
        variables: { id: ensemblId }
      })
    });
    if (!respuesta.ok) throw new Error(String(respuesta.status));
    const datos = await respuesta.json();
    if (secuencia !== fichaSecuencia || !fichaGen.open) return;
    const filas = resumirAsociaciones(datos, 8);
    fichaOpenTargets.innerHTML = "";
    if (filas.length === 0) {
      fichaOpenTargets.textContent = t("openTargetsSinDatos", idiomaActual);
      return;
    }
    const tabla = document.createElement("table");
    const thead = document.createElement("thead");
    const cab = document.createElement("tr");
    for (const clave of ["colEnfermedad", "colPuntuacion"]) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = t(clave, idiomaActual);
      cab.appendChild(th);
    }
    thead.appendChild(cab);
    tabla.appendChild(thead);
    const cuerpo = document.createElement("tbody");
    for (const fila of filas) {
      const tr = document.createElement("tr");
      const tdEnfermedad = document.createElement("td");
      const enlace = document.createElement("a");
      enlace.href = `https://platform.opentargets.org/disease/${encodeURIComponent(fila.id)}`;
      enlace.target = "_blank";
      enlace.rel = "noopener noreferrer";
      enlace.textContent = fila.enfermedad;
      tdEnfermedad.appendChild(enlace);
      const tdPuntuacion = document.createElement("td");
      tdPuntuacion.textContent = fila.puntuacion.toFixed(2);
      tr.append(tdEnfermedad, tdPuntuacion);
      cuerpo.appendChild(tr);
    }
    tabla.appendChild(cuerpo);
    const enlaceVer = document.createElement("a");
    enlaceVer.href = urlOpenTargets(ensemblId);
    enlaceVer.target = "_blank";
    enlaceVer.rel = "noopener noreferrer";
    enlaceVer.textContent = t("openTargetsVer", idiomaActual);
    fichaOpenTargets.append(tabla, enlaceVer);
  } catch {
    if (secuencia === fichaSecuencia && fichaGen.open) fichaOpenTargets.innerHTML = "";
  }
}


// Estructura predicha AlphaFold a partir del acceso UniProt Swiss-Prot.
async function cargarAlphaFold(gen, secuencia) {
  fichaAlphaFold.innerHTML = "";
  const acceso = accesoUniProt(gen);
  if (!acceso) {
    fichaAlphaFold.textContent = t("alphaFoldSinDatos", idiomaActual);
    return;
  }
  fichaAlphaFold.textContent = t("alphaFoldCargando", idiomaActual);
  try {
    const respuesta = await fetch(`https://alphafold.ebi.ac.uk/api/prediction/${encodeURIComponent(acceso)}`);
    if (!respuesta.ok) throw new Error(String(respuesta.status));
    const datos = await respuesta.json();
    if (secuencia !== fichaSecuencia || !fichaGen.open) return;
    const resumen = resumirAlphaFold(datos);
    fichaAlphaFold.innerHTML = "";
    if (!resumen) {
      fichaAlphaFold.textContent = t("alphaFoldSinDatos", idiomaActual);
      return;
    }
    const lista = document.createElement("dl");
    lista.className = "ficha-clinvar-lista";
    const dt = document.createElement("dt");
    dt.textContent = `${t("alphaFoldPlddt", idiomaActual)} (${acceso})`;
    const dd = document.createElement("dd");
    dd.textContent = resumen.plddtMedio !== null ? resumen.plddtMedio.toFixed(1) : "—";
    lista.append(dt, dd);
    const confianza = document.createElement("p");
    confianza.textContent = t("alphaFoldConfianza", idiomaActual, resumen);
    const enlaceVer = document.createElement("a");
    enlaceVer.href = `https://alphafold.ebi.ac.uk/entry/${encodeURIComponent(acceso)}`;
    enlaceVer.target = "_blank";
    enlaceVer.rel = "noopener noreferrer";
    enlaceVer.textContent = t("alphaFoldVer", idiomaActual);
    fichaAlphaFold.append(lista, confianza, enlaceVer);
    if (resumen.pdbUrl) {
      const separador = document.createTextNode(" · ");
      const enlacePdb = document.createElement("a");
      enlacePdb.href = resumen.pdbUrl;
      enlacePdb.target = "_blank";
      enlacePdb.rel = "noopener noreferrer";
      enlacePdb.textContent = t("alphaFoldPdb", idiomaActual);
      fichaAlphaFold.append(separador, enlacePdb);
      const contenedor3d = document.createElement("div");
      const boton3d = document.createElement("button");
      boton3d.type = "button";
      boton3d.textContent = t("alphaFold3d", idiomaActual);
      boton3d.addEventListener("click", () => mostrarEstructura3D(resumen.pdbUrl, contenedor3d, boton3d));
      fichaAlphaFold.append(document.createElement("br"), boton3d, contenedor3d);
    }
  } catch {
    if (secuencia === fichaSecuencia && fichaGen.open) {
      fichaAlphaFold.textContent = t("alphaFoldSinDatos", idiomaActual);
    }
  }
}



// Visor 3D AlphaFold: carga 3Dmol.js bajo demanda y colorea por pLDDT (factor B).
let promesa3Dmol = null;
function cargar3Dmol() {
  if (!promesa3Dmol) {
    promesa3Dmol = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://3dmol.csb.pitt.edu/build/3Dmol-min.js";
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
  return promesa3Dmol;
}

async function mostrarEstructura3D(pdbUrl, contenedor, boton, posicionResaltada = null) {
  boton.disabled = true;
  boton.textContent = t("alphaFold3dCargando", idiomaActual);
  try {
    await cargar3Dmol();
    const respuesta = await fetch(pdbUrl);
    if (!respuesta.ok) throw new Error(String(respuesta.status));
    const pdb = await respuesta.text();
    contenedor.style.height = "320px";
    contenedor.style.position = "relative";
    const visor = window.$3Dmol.createViewer(contenedor, { backgroundColor: "white" });
    visor.addModel(pdb, "pdb");
    visor.setStyle({}, { cartoon: { colorscheme: { prop: "b", gradient: "roygb", min: 50, max: 100 } } });
    if (posicionResaltada) {
      visor.addStyle({ resi: posicionResaltada }, { sphere: { color: "red", radius: 1.2 } });
      visor.addLabel(String(posicionResaltada), { fontSize: 14, backgroundColor: "red", fontColor: "white" }, { resi: posicionResaltada });
    }
    visor.zoomTo();
    visor.render();
    boton.remove();
    const leyenda = document.createElement("p");
    leyenda.textContent = t("alphaFoldLeyenda", idiomaActual);
    contenedor.after(leyenda);
  } catch {
    boton.disabled = false;
    boton.textContent = t("alphaFold3d", idiomaActual);
  }
}

// Rutas biológicas Reactome a partir del acceso UniProt.
async function cargarReactome(gen, secuencia) {
  fichaReactome.innerHTML = "";
  const acceso = accesoUniProt(gen);
  if (!acceso) {
    fichaReactome.textContent = t("reactomeSinDatos", idiomaActual);
    return;
  }
  fichaReactome.textContent = t("reactomeCargando", idiomaActual);
  try {
    const especie = gen.taxid ? `?species=${encodeURIComponent(gen.taxid)}` : "";
    const respuesta = await fetch(`https://reactome.org/ContentService/data/mapping/UniProt/${encodeURIComponent(acceso)}/pathways${especie}`);
    if (!respuesta.ok) throw new Error(String(respuesta.status));
    const datos = await respuesta.json();
    if (secuencia !== fichaSecuencia || !fichaGen.open) return;
    const rutas = resumirRutasReactome(datos, 10);
    fichaReactome.innerHTML = "";
    if (rutas.length === 0) {
      fichaReactome.textContent = t("reactomeSinDatos", idiomaActual);
      return;
    }
    const ul = document.createElement("ul");
    for (const ruta of rutas) {
      const li = document.createElement("li");
      const enlace = document.createElement("a");
      enlace.href = `https://reactome.org/PathwayBrowser/#/${encodeURIComponent(ruta.id)}`;
      enlace.target = "_blank";
      enlace.rel = "noopener noreferrer";
      enlace.textContent = `${ruta.nombre} (${ruta.id})`;
      li.appendChild(enlace);
      ul.appendChild(li);
    }
    fichaReactome.appendChild(ul);
  } catch {
    if (secuencia === fichaSecuencia && fichaGen.open) {
      fichaReactome.textContent = t("reactomeSinDatos", idiomaActual);
    }
  }
}

// Descarga FASTA: proteína desde UniProt y genómica desde Ensembl.
function pintarFasta(gen) {
  fichaFasta.innerHTML = "";
  const acceso = accesoUniProt(gen);
  const ensemblId = gen.ensembl?.gene || (typeof gen.ensembl === "string" ? gen.ensembl : null);
  const enlaces = [];
  if (acceso) enlaces.push([t("fastaProteina", idiomaActual), urlFastaProteina(acceso), `${gen.symbol || acceso}_proteina.fasta`]);
  if (ensemblId) enlaces.push([t("fastaGenomica", idiomaActual), urlFastaGenomica(ensemblId), `${gen.symbol || ensemblId}_genomica.fasta`]);
  if (enlaces.length === 0) {
    fichaFasta.textContent = t("fastaSinDatos", idiomaActual);
    return;
  }
  enlaces.forEach(([texto, url, nombre], indice) => {
    if (indice > 0) fichaFasta.appendChild(document.createTextNode(" · "));
    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = texto;
    boton.addEventListener("click", async () => {
      try {
        const respuesta = await fetch(url, { headers: { Accept: "text/x-fasta" } });
        if (!respuesta.ok) throw new Error(String(respuesta.status));
        const blob = await respuesta.blob();
        const enlace = document.createElement("a");
        enlace.href = URL.createObjectURL(blob);
        enlace.download = nombre;
        enlace.click();
        URL.revokeObjectURL(enlace.href);
      } catch {
        window.open(url, "_blank", "noopener");
      }
    });
    fichaFasta.appendChild(boton);
  });
}


// Interacciones proteína-proteína de STRING.
async function cargarString(gen, secuencia) {
  fichaString.innerHTML = "";
  if (!gen.symbol || !gen.taxid) {
    fichaString.textContent = t("stringSinDatos", idiomaActual);
    return;
  }
  fichaString.textContent = t("stringCargando", idiomaActual);
  try {
    const respuesta = await fetch(`https://string-db.org/api/json/interaction_partners?identifiers=${encodeURIComponent(gen.symbol)}&species=${encodeURIComponent(gen.taxid)}&limit=10`);
    if (!respuesta.ok) throw new Error(String(respuesta.status));
    const datos = await respuesta.json();
    if (secuencia !== fichaSecuencia || !fichaGen.open) return;
    const interacciones = resumirInteracciones(datos, 10);
    fichaString.innerHTML = "";
    if (interacciones.length === 0) {
      fichaString.textContent = t("stringSinDatos", idiomaActual);
      return;
    }
    const tabla = document.createElement("table");
    const cabecera = document.createElement("tr");
    for (const clave of ["stringSocio", "stringPuntuacion"]) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = t(clave, idiomaActual);
      cabecera.appendChild(th);
    }
    tabla.appendChild(cabecera);
    for (const interaccion of interacciones) {
      const fila = document.createElement("tr");
      const tdSocio = document.createElement("td");
      tdSocio.textContent = interaccion.socio;
      const tdPuntuacion = document.createElement("td");
      tdPuntuacion.textContent = typeof interaccion.puntuacion === "number" ? interaccion.puntuacion.toFixed(3) : "—";
      fila.append(tdSocio, tdPuntuacion);
      tabla.appendChild(fila);
    }
    const enlace = document.createElement("a");
    enlace.href = `https://string-db.org/cgi/network?identifiers=${encodeURIComponent(gen.symbol)}&species=${encodeURIComponent(gen.taxid)}`;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    enlace.textContent = t("stringVer", idiomaActual);
    fichaString.append(tabla, enlace);
  } catch {
    if (secuencia === fichaSecuencia && fichaGen.open) {
      fichaString.textContent = t("stringSinDatos", idiomaActual);
    }
  }
}


// Expresión por tejidos de Human Protein Atlas (solo humano).
async function cargarExpresion(gen, secuencia) {
  fichaExpresion.innerHTML = "";
  const ensemblId = gen.ensembl?.gene || (typeof gen.ensembl === "string" ? gen.ensembl : null);
  if (gen.taxid !== 9606 || !ensemblId) {
    fichaExpresion.textContent = t("expresionSoloHumano", idiomaActual);
    return;
  }
  fichaExpresion.textContent = t("expresionCargando", idiomaActual);
  try {
    const respuesta = await fetch(`https://www.proteinatlas.org/${encodeURIComponent(ensemblId)}.json`);
    if (!respuesta.ok) throw new Error(String(respuesta.status));
    const resumen = resumirExpresion(await respuesta.json());
    if (secuencia !== fichaSecuencia || !fichaGen.open) return;
    fichaExpresion.innerHTML = "";
    if (!resumen || (!resumen.especificidad && resumen.enriquecimiento.length === 0)) {
      fichaExpresion.textContent = t("expresionSinDatos", idiomaActual);
      return;
    }
    const p = document.createElement("p");
    p.textContent = [resumen.especificidad, resumen.distribucion, resumen.cluster].filter(Boolean).join(" · ");
    fichaExpresion.appendChild(p);
    if (resumen.enriquecimiento.length > 0) {
      const ul = document.createElement("ul");
      for (const item of resumen.enriquecimiento) {
        const li = document.createElement("li");
        li.textContent = item;
        ul.appendChild(li);
      }
      fichaExpresion.appendChild(ul);
    }
    const enlace = document.createElement("a");
    enlace.href = `https://www.proteinatlas.org/${encodeURIComponent(ensemblId)}`;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    enlace.textContent = t("expresionVer", idiomaActual);
    fichaExpresion.appendChild(enlace);
  } catch {
    if (secuencia === fichaSecuencia && fichaGen.open) {
      fichaExpresion.textContent = t("expresionSinDatos", idiomaActual);
    }
  }
}


// Restricción poblacional gnomAD (solo humano).
async function consultarGnomad(query) {
  const respuesta = await fetch("https://gnomad.broadinstitute.org/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query })
  });
  if (!respuesta.ok) throw new Error(String(respuesta.status));
  return respuesta.json();
}

async function cargarGnomad(gen, secuencia) {
  fichaGnomad.innerHTML = "";
  if (gen.taxid !== 9606 || !gen.symbol) {
    fichaGnomad.textContent = t("gnomadSoloHumano", idiomaActual);
    return;
  }
  fichaGnomad.textContent = t("gnomadCargando", idiomaActual);
  try {
    const simbolo = gen.symbol.replace(/[^A-Za-z0-9-]/g, "");
    const datos = await consultarGnomad(`{ gene(gene_symbol: "${simbolo}", reference_genome: GRCh38) { gnomad_constraint { pLI oe_lof oe_lof_upper exp_lof obs_lof } } }`);
    if (secuencia !== fichaSecuencia || !fichaGen.open) return;
    const resumen = resumirRestriccion(datos);
    fichaGnomad.innerHTML = "";
    if (!resumen) {
      fichaGnomad.textContent = t("gnomadSinDatos", idiomaActual);
      return;
    }
    const p = document.createElement("p");
    p.textContent = t("gnomadTexto", idiomaActual, {
      pLI: typeof resumen.pLI === "number" ? resumen.pLI.toFixed(2) : "—",
      loeuf: typeof resumen.oeLofUpper === "number" ? resumen.oeLofUpper.toFixed(2) : "—",
      observadas: resumen.observadasLof ?? "—",
      esperadas: typeof resumen.esperadasLof === "number" ? Math.round(resumen.esperadasLof) : "—"
    });
    const enlace = document.createElement("a");
    enlace.href = `https://gnomad.broadinstitute.org/gene/${encodeURIComponent(gen.symbol)}?dataset=gnomad_r4`;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    enlace.textContent = t("gnomadVer", idiomaActual);
    fichaGnomad.append(p, enlace);
  } catch {
    if (secuencia === fichaSecuencia && fichaGen.open) {
      fichaGnomad.textContent = t("gnomadSinDatos", idiomaActual);
    }
  }
}


// Dominios de la proteína según InterPro.
async function cargarInterpro(gen, secuencia) {
  fichaInterpro.innerHTML = "";
  const acceso = accesoUniProt(gen);
  if (!acceso) {
    fichaInterpro.textContent = t("interproSinDatos", idiomaActual);
    return;
  }
  fichaInterpro.textContent = t("interproCargando", idiomaActual);
  try {
    const respuesta = await fetch(`https://www.ebi.ac.uk/interpro/api/entry/interpro/protein/uniprot/${encodeURIComponent(acceso)}/?page_size=20`);
    if (!respuesta.ok) throw new Error(String(respuesta.status));
    const dominios = resumirDominios(await respuesta.json(), 12);
    if (secuencia !== fichaSecuencia || !fichaGen.open) return;
    fichaInterpro.innerHTML = "";
    if (dominios.length === 0) {
      fichaInterpro.textContent = t("interproSinDatos", idiomaActual);
      return;
    }
    const tabla = document.createElement("table");
    const cabecera = document.createElement("tr");
    for (const clave of ["interproDominio", "interproPosiciones"]) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = t(clave, idiomaActual);
      cabecera.appendChild(th);
    }
    tabla.appendChild(cabecera);
    for (const dominio of dominios) {
      const fila = document.createElement("tr");
      const tdNombre = document.createElement("td");
      const enlace = document.createElement("a");
      enlace.href = `https://www.ebi.ac.uk/interpro/entry/InterPro/${encodeURIComponent(dominio.acceso)}/`;
      enlace.target = "_blank";
      enlace.rel = "noopener noreferrer";
      enlace.textContent = `${dominio.nombre} (${dominio.acceso})`;
      tdNombre.appendChild(enlace);
      const tdPosiciones = document.createElement("td");
      tdPosiciones.textContent = dominio.posiciones || "—";
      fila.append(tdNombre, tdPosiciones);
      tabla.appendChild(fila);
    }
    fichaInterpro.appendChild(tabla);
  } catch {
    if (secuencia === fichaSecuencia && fichaGen.open) {
      fichaInterpro.textContent = t("interproSinDatos", idiomaActual);
    }
  }
}


// Fármacos que actúan sobre el gen según ChEMBL.
async function cargarChembl(gen, secuencia) {
  fichaChembl.innerHTML = "";
  if (Number(gen.taxid) !== 9606) {
    fichaChembl.textContent = t("chemblSoloHumano", idiomaActual);
    return;
  }
  fichaChembl.textContent = t("chemblCargando", idiomaActual);
  try {
    const busqueda = await fetch(`https://www.ebi.ac.uk/chembl/api/data/target/search.json?q=${encodeURIComponent(gen.symbol || "")}&limit=10`);
    if (!busqueda.ok) throw new Error(String(busqueda.status));
    const acceso = accesoUniProt(gen);
    const dianas = (await busqueda.json()).targets || [];
    const diana = dianas.find((d) => d.target_type === "SINGLE PROTEIN" && acceso
        && (d.target_components || []).some((c) => c.accession === acceso))
      || dianas.find((d) => d.target_type === "SINGLE PROTEIN" && d.organism === "Homo sapiens")
      || dianas.find((d) => d.organism === "Homo sapiens");
    if (!diana) throw new Error("sin diana");
    const mecanismos = await fetch(`https://www.ebi.ac.uk/chembl/api/data/mechanism.json?target_chembl_id=${encodeURIComponent(diana.target_chembl_id)}&limit=30`);
    if (!mecanismos.ok) throw new Error(String(mecanismos.status));
    const filas = resumirMecanismos(await mecanismos.json(), 8);
    if (secuencia !== fichaSecuencia || !fichaGen.open) return;
    fichaChembl.innerHTML = "";
    if (filas.length === 0) {
      fichaChembl.textContent = t("chemblSinDatos", idiomaActual);
    } else {
      const tabla = document.createElement("table");
      const cabecera = document.createElement("tr");
      for (const clave of ["chemblMolecula", "chemblAccion", "chemblFase"]) {
        const th = document.createElement("th");
        th.scope = "col";
        th.textContent = t(clave, idiomaActual);
        cabecera.appendChild(th);
      }
      tabla.appendChild(cabecera);
      for (const fila of filas) {
        const tr = document.createElement("tr");
        const tdMolecula = document.createElement("td");
        const enlace = document.createElement("a");
        enlace.href = `https://www.ebi.ac.uk/chembl/compound_report_card/${encodeURIComponent(fila.molecula)}/`;
        enlace.target = "_blank";
        enlace.rel = "noopener noreferrer";
        enlace.textContent = fila.molecula;
        tdMolecula.appendChild(enlace);
        const tdAccion = document.createElement("td");
        tdAccion.textContent = fila.accion || "—";
        const tdFase = document.createElement("td");
        tdFase.textContent = fila.fase === null || fila.fase === undefined ? "—" : String(fila.fase);
        tr.append(tdMolecula, tdAccion, tdFase);
        tabla.appendChild(tr);
      }
      fichaChembl.appendChild(tabla);
    }
    const parrafo = document.createElement("p");
    const enlaceDiana = document.createElement("a");
    enlaceDiana.href = `https://www.ebi.ac.uk/chembl/target_report_card/${encodeURIComponent(diana.target_chembl_id)}/`;
    enlaceDiana.target = "_blank";
    enlaceDiana.rel = "noopener noreferrer";
    enlaceDiana.textContent = t("chemblVer", idiomaActual);
    parrafo.appendChild(enlaceDiana);
    fichaChembl.appendChild(parrafo);
  } catch {
    if (secuencia === fichaSecuencia && fichaGen.open) {
      fichaChembl.textContent = t("chemblSinDatos", idiomaActual);
    }
  }
}

// Muestra al instante lo ya descargado y pide bajo demanda los campos
// extra (tipo, MIM, HGNC, hebra). Si la red falla, la ficha sigue útil.
async function abrirFicha(gen) {
  const secuencia = ++fichaSecuencia;
  pintarFicha(gen);
  fichaOrtologos.innerHTML = "";
  fichaClinvar.innerHTML = "";
  fichaEstado.textContent = "";
  if (typeof fichaGen.showModal === "function" && !fichaGen.open) {
    fichaGen.showModal();
  } else {
    fichaGen.setAttribute("open", "");
  }
  const id = gen.entrezgene || gen._id;
  if (!id) return;
  fichaEstado.textContent = t("fichaCargando", idiomaActual);
  try {
    const campos = "symbol,name,alias,summary,type_of_gene,genomic_pos,entrezgene,ensembl,taxid,MIM,HGNC,homologene,uniprot";
    const respuesta = await fetch(`https://mygene.info/v3/gene/${encodeURIComponent(id)}?fields=${campos}`);
    if (!respuesta.ok) throw new Error(String(respuesta.status));
    const extra = await respuesta.json();
    if (secuencia !== fichaSecuencia || !fichaGen.open) return;
    pintarFicha({ ...gen, ...extra });
    fichaEstado.textContent = "";
    const matriz = ortologosPorEspecie(extra.homologene);
    const ids = matriz.map((o) => o.entrez).filter(Boolean);
    const detalles = new Map();
    if (ids.length > 0) {
      const respOrto = await fetch("https://mygene.info/v3/gene", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ ids: ids.join(","), fields: "symbol,name,taxid,genomic_pos" })
      });
      if (respOrto.ok) {
        const lista = await respOrto.json();
        (Array.isArray(lista) ? lista : []).forEach((g) => detalles.set(String(g._id), g));
      }
    }
    if (secuencia !== fichaSecuencia || !fichaGen.open) return;
    pintarOrtologos(matriz, detalles);
    cargarClinVar({ ...gen, ...extra }, secuencia);
    cargarOpenTargets({ ...gen, ...extra }, secuencia);
    cargarAlphaFold({ ...gen, ...extra }, secuencia);
    cargarReactome({ ...gen, ...extra }, secuencia);
    pintarFasta({ ...gen, ...extra });
    cargarString({ ...gen, ...extra }, secuencia);
    cargarExpresion({ ...gen, ...extra }, secuencia);
    cargarGnomad({ ...gen, ...extra }, secuencia);
    cargarInterpro({ ...gen, ...extra }, secuencia);
    cargarChembl({ ...gen, ...extra }, secuencia);
  } catch {
    if (secuencia === fichaSecuencia && fichaGen.open) {
      fichaEstado.textContent = t("fichaSinExtra", idiomaActual);
    }
  }
}

document.getElementById("btn-cerrar-ficha").addEventListener("click", () => {
  fichaSecuencia++;
  fichaGen.close();
});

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
    mostrarEstadoTraducido(
      descargados > 0 ? "sinFiltros" : "sinResultados",
      "aviso"
    );
    return;
  }

  const limite = parseInt(selectLimite.value, 10);
  const desde = paginaActual * limite + 1;
  const hasta = Math.min((paginaActual + 1) * limite, total);

  if (total < descargados) {
    mostrarEstadoTraducido("mostrandoFiltrados", "aviso", {
      filtrados: total,
      total: descargados
    });
  } else if (totalSinFiltrar > descargados) {
    mostrarEstadoTraducido("mostrandoDescargados", "aviso", {
      desde,
      hasta,
      descargados,
      total: totalSinFiltrar
    });
  } else {
    mostrarEstadoTraducido("mostrando", "", { desde, hasta, total });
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
  if (btnFunciones) btnFunciones.disabled = resultadosFiltrados.length === 0;
  if (btnEnriquecimiento) btnEnriquecimiento.disabled = resultadosFiltrados.length === 0;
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
  if (btnFunciones) btnFunciones.disabled = true;
  if (funcionesResultado) funcionesResultado.innerHTML = "";
  if (funcionesEstado) funcionesEstado.textContent = "";
  paginacion.hidden = true;
  window.__ultimosGenesGrafico = [];
  actualizarGrafico([], selectTipoGrafico.value);
}


// ---------- Análisis de funciones GO ----------


// --- Comparador de dos genes ---
const comparadorA = document.getElementById("comparador-a");
const comparadorB = document.getElementById("comparador-b");
const comparadorEstado = document.getElementById("comparador-estado");
const comparadorResultado = document.getElementById("comparador-resultado");

async function buscarGenExacto(simbolo) {
  const url = "https://mygene.info/v3/query?" + new URLSearchParams({
    q: `symbol:${simbolo}`,
    species: selectEspecie.value,
    fields: "symbol,name,alias,type_of_gene,genomic_pos,entrezgene,ensembl,go",
    size: "5"
  });
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(String(resp.status));
  const datos = await resp.json();
  const hits = datos.hits || [];
  return hits.find((g) => (g.symbol || "").toLowerCase() === simbolo.toLowerCase()) || null;
}

async function compararGenes() {
  const simboloA = comparadorA.value.trim();
  const simboloB = comparadorB.value.trim();
  comparadorResultado.innerHTML = "";
  if (!simboloA || !simboloB) {
    comparadorEstado.textContent = t("comparadorFaltan", idiomaActual);
    return;
  }
  comparadorEstado.textContent = t("comparadorBuscando", idiomaActual);
  try {
    const [a, b] = await Promise.all([buscarGenExacto(simboloA), buscarGenExacto(simboloB)]);
    if (!a || !b) {
      comparadorEstado.textContent = t("comparadorNoEncontrado", idiomaActual, { simbolo: !a ? simboloA : simboloB });
      return;
    }
    comparadorEstado.textContent = "";
    const filas = [
      [t("colNombre", idiomaActual), a.name || "—", b.name || "—"],
      [t("fichaTipo", idiomaActual), a.type_of_gene || "—", b.type_of_gene || "—"],
      [t("colPosicion", idiomaActual), formatearPosicion(a.genomic_pos), formatearPosicion(b.genomic_pos)],
      [t("comparadorLongitud", idiomaActual), (longitudGen(a) / 1000).toFixed(1), (longitudGen(b) / 1000).toFixed(1)],
      [t("comparadorAlias", idiomaActual), String([].concat(a.alias || []).length), String([].concat(b.alias || []).length)],
      [t("comparadorTerminosGO", idiomaActual), String(terminosGO(a).size), String(terminosGO(b).size)],
      ["Entrez", String(a.entrezgene || "—"), String(b.entrezgene || "—")]
    ];
    const tabla = document.createElement("table");
    tabla.className = "comparador-tabla";
    const thead = document.createElement("thead");
    const cab = document.createElement("tr");
    for (const texto of [t("comparadorCampo", idiomaActual), a.symbol, b.symbol]) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = texto;
      cab.appendChild(th);
    }
    thead.appendChild(cab);
    tabla.appendChild(thead);
    const cuerpo = document.createElement("tbody");
    for (const [campo, va, vb] of filas) {
      const tr = document.createElement("tr");
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = campo;
      const tdA = document.createElement("td"); tdA.textContent = va;
      const tdB = document.createElement("td"); tdB.textContent = vb;
      tr.append(th, tdA, tdB);
      cuerpo.appendChild(tr);
    }
    tabla.appendChild(cuerpo);
    comparadorResultado.appendChild(tabla);
    const compartidas = funcionesCompartidas(a, b);
    const titulo = document.createElement("h3");
    titulo.textContent = t("comparadorCompartidas", idiomaActual, { n: compartidas.length });
    comparadorResultado.appendChild(titulo);
    if (compartidas.length === 0) {
      const p = document.createElement("p");
      p.textContent = t("comparadorSinCompartidas", idiomaActual);
      comparadorResultado.appendChild(p);
    } else {
      const ul = document.createElement("ul");
      for (const { id, termino } of compartidas.slice(0, 20)) {
        const li = document.createElement("li");
        const enlace = document.createElement("a");
        enlace.href = `https://amigo.geneontology.org/amigo/term/${id}`;
        enlace.target = "_blank";
        enlace.rel = "noopener noreferrer";
        enlace.textContent = `${termino} (${id})`;
        li.appendChild(enlace);
        ul.appendChild(li);
      }
      comparadorResultado.appendChild(ul);
    }
  } catch {
    comparadorEstado.textContent = t("comparadorError", idiomaActual);
  }
}


// Interpretador de variantes: Ensembl VEP con AlphaMissense y ClinVar.
const varianteEntrada = document.getElementById("variante-entrada");
const varianteEstado = document.getElementById("variante-estado");
const varianteResultado = document.getElementById("variante-resultado");
document.getElementById("btn-variante").addEventListener("click", async () => {
  const url = urlVepVariante(varianteEntrada.value);
  varianteResultado.innerHTML = "";
  if (!url) {
    varianteEstado.textContent = t("varianteInvalida", idiomaActual);
    return;
  }
  varianteEstado.textContent = t("varianteBuscando", idiomaActual);
  try {
    const respuesta = await fetch(url, { headers: { Accept: "application/json" } });
    if (!respuesta.ok) throw new Error(String(respuesta.status));
    const resumen = resumirVariante(await respuesta.json());
    if (!resumen || resumen.consecuencias.length === 0) {
      varianteEstado.textContent = t("varianteSinDatos", idiomaActual);
      return;
    }
    varianteEstado.textContent = resumen.posicion;
    const tabla = document.createElement("table");
    const cabecera = document.createElement("tr");
    for (const clave of ["varianteGen", "varianteConsecuencia", "varianteCambio", "AlphaMissense", "SIFT", "PolyPhen"]) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = clave.startsWith("variante") ? t(clave, idiomaActual) : clave;
      cabecera.appendChild(th);
    }
    tabla.appendChild(cabecera);
    for (const c of resumen.consecuencias) {
      const fila = document.createElement("tr");
      const valores = [c.gen, c.consecuencia,
        c.aminoacidos && c.posicionProteina ? `${c.aminoacidos} (${c.posicionProteina})` : c.aminoacidos,
        c.alphamissense !== null ? `${c.alphamissense.toFixed(3)} ${c.claseAlphaMissense}` : "—",
        c.sift || "—", c.polyphen || "—"];
      for (const valor of valores) {
        const td = document.createElement("td");
        td.textContent = valor;
        fila.appendChild(td);
      }
      tabla.appendChild(fila);
    }
    varianteResultado.appendChild(tabla);
    if (resumen.clinvar.length > 0) {
      const p = document.createElement("p");
      p.textContent = `${t("varianteClinvar", idiomaActual)}: ${resumen.clinvar.join(", ")}`;
      varianteResultado.appendChild(p);
    }
    const entradaRs = varianteEntrada.value.trim();
    if (/^rs\d+$/i.test(entradaRs)) {
      consultarGnomad(`{ variant_search(query: "${entradaRs.toLowerCase()}", dataset: gnomad_r4) { variant_id } }`)
        .then(async (busqueda) => {
          const ids = (busqueda?.data?.variant_search || []).map((v) => v.variant_id).slice(0, 3);
          const frecuencias = [];
          for (const id of ids) {
            const datos = await consultarGnomad(`{ variant(variantId: "${id}", dataset: gnomad_r4) { variant_id genome { af } exome { af } } }`);
            const frecuencia = resumirFrecuenciaGnomad(datos);
            if (frecuencia && frecuencia.af !== null) frecuencias.push(`${frecuencia.id}: ${frecuencia.af.toExponential(2)}`);
          }
          if (frecuencias.length > 0) {
            const p = document.createElement("p");
            p.textContent = `${t("varianteGnomad", idiomaActual)}: ${frecuencias.join(" · ")}`;
            varianteResultado.appendChild(p);
          }
        })
        .catch(() => {});
    }
    const principal = resumen.consecuencias.find((c) => c.posicionProteina);
    if (principal) {
      const contenedor3d = document.createElement("div");
      const boton3d = document.createElement("button");
      boton3d.type = "button";
      boton3d.textContent = t("varianteVer3d", idiomaActual);
      boton3d.addEventListener("click", async () => {
        boton3d.disabled = true;
        try {
          const respGen = await fetch(`https://mygene.info/v3/query?q=symbol:${encodeURIComponent(principal.gen)}&species=human&fields=uniprot&size=1`);
          const datosGen = await respGen.json();
          const acceso = accesoUniProt(datosGen.hits?.[0]);
          if (!acceso) throw new Error("sin acceso");
          const respAf = await fetch(`https://alphafold.ebi.ac.uk/api/prediction/${encodeURIComponent(acceso)}`);
          const resumenAf = resumirAlphaFold(await respAf.json());
          if (!resumenAf?.pdbUrl) throw new Error("sin pdb");
          await mostrarEstructura3D(resumenAf.pdbUrl, contenedor3d, boton3d, principal.posicionProteina);
        } catch {
          boton3d.disabled = false;
          varianteEstado.textContent = t("varianteSinEstructura", idiomaActual);
        }
      });
      varianteResultado.append(boton3d, contenedor3d);
    }
  } catch {
    varianteEstado.textContent = t("varianteSinDatos", idiomaActual);
  }
});

document.getElementById("btn-comparar").addEventListener("click", compararGenes);


// Enriquecimiento GO con g:Profiler: p-valores ajustados por FDR.
async function analizarEnriquecimiento() {
  const simbolos = [...new Set(resultadosFiltrados.slice(0, 100).map((g) => g.symbol).filter(Boolean))];
  if (simbolos.length === 0) return;
  btnEnriquecimiento.disabled = true;
  enriquecimientoResultado.innerHTML = "";
  funcionesEstado.textContent = t("enriquecimientoAnalizando", idiomaActual);
  try {
    const respuesta = await fetch("https://biit.cs.ut.ee/gprofiler/api/gost/profile/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        organism: ORGANISMOS_GPROFILER[selectEspecie.value] || "hsapiens",
        query: simbolos,
        sources: ["GO:BP", "GO:MF", "GO:CC"],
        user_threshold: 0.05,
        significance_threshold_method: "fdr",
        no_evidences: true
      })
    });
    if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
    const datos = await respuesta.json();
    const filas = resumirEnriquecimiento(datos.result, 15);
    ultimoEnriquecimiento = { simbolos, filas };
    if (btnInformeIA) btnInformeIA.disabled = filas.length === 0;
    if (filas.length === 0) {
      funcionesEstado.textContent = t("enriquecimientoSinDatos", idiomaActual);
      return;
    }
    funcionesEstado.textContent = t("enriquecimientoNota", idiomaActual);
    const tabla = document.createElement("table");
    const thead = document.createElement("thead");
    const cab = document.createElement("tr");
    for (const clave of ["colTerminoGO", "colFuente", "colInterseccion", "colTamanoTermino", "colPValor"]) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = t(clave, idiomaActual);
      cab.appendChild(th);
    }
    thead.appendChild(cab);
    tabla.appendChild(thead);
    const cuerpo = document.createElement("tbody");
    for (const fila of filas) {
      const tr = document.createElement("tr");
      const tdTermino = document.createElement("td");
      const enlace = document.createElement("a");
      enlace.href = `https://amigo.geneontology.org/amigo/term/${fila.id}`;
      enlace.target = "_blank";
      enlace.rel = "noopener noreferrer";
      enlace.textContent = `${fila.termino} (${fila.id})`;
      tdTermino.appendChild(enlace);
      const tdFuente = document.createElement("td"); tdFuente.textContent = fila.fuente;
      const tdInter = document.createElement("td"); tdInter.textContent = `${fila.interseccion} / ${fila.consulta}`;
      const tdTamano = document.createElement("td"); tdTamano.textContent = formatearNumero(fila.tamanoTermino, idiomaActual);
      const tdP = document.createElement("td"); tdP.textContent = formatearPValor(fila.pValor);
      tr.append(tdTermino, tdFuente, tdInter, tdTamano, tdP);
      cuerpo.appendChild(tr);
    }
    tabla.appendChild(cuerpo);
    enriquecimientoResultado.appendChild(tabla);
  } catch (error) {
    console.error(error);
    funcionesEstado.textContent = t("enriquecimientoError", idiomaActual);
  } finally {
    btnEnriquecimiento.disabled = resultadosFiltrados.length === 0;
  }
}

if (btnEnriquecimiento) {
  btnEnriquecimiento.addEventListener("click", analizarEnriquecimiento);
}


// Informe automático: la IA redacta a partir de los términos enriquecidos;
// si el backend no responde, se genera un informe local con los mismos datos.
async function generarInformeIA() {
  if (!ultimoEnriquecimiento) return;
  const { simbolos, filas } = ultimoEnriquecimiento;
  btnInformeIA.disabled = true;
  informeIA.innerHTML = "";
  const estadoInforme = document.createElement("p");
  estadoInforme.textContent = t("informeGenerando", idiomaActual);
  informeIA.appendChild(estadoInforme);
  let texto = "";
  try {
    const datos = await preguntarIA(construirPromptInforme(simbolos, filas, idiomaActual), idiomaActual);
    const respuestaIA = extraerTextoInforme(datos.respuesta || "");
    texto = datos.fuente === "local" || !respuestaIA || respuestaIA === "Sin respuesta."
      ? informeLocal(simbolos, filas, idiomaActual)
      : respuestaIA;
  } catch {
    texto = informeLocal(simbolos, filas, idiomaActual);
  }
  informeIA.innerHTML = "";
  const titulo = document.createElement("h3");
  titulo.textContent = t("informeTitulo", idiomaActual);
  const parrafo = document.createElement("p");
  parrafo.textContent = texto || informeLocal(simbolos, filas, idiomaActual);
  informeIA.append(titulo, parrafo);
  btnInformeIA.disabled = false;
}

if (btnInformeIA) {
  btnInformeIA.addEventListener("click", generarInformeIA);
}

async function analizarFuncionesGO() {
  const genes = resultadosFiltrados.slice(0, 100);
  const ids = genes.map((gen) => gen._id || gen.entrezgene).filter(Boolean);
  if (ids.length === 0) return;

  btnFunciones.disabled = true;
  funcionesEstado.textContent = t("funcionesAnalizando", idiomaActual, {
    n: formatearNumero(ids.length, idiomaActual)
  });
  funcionesResultado.innerHTML = "";

  try {
    const respuesta = await fetch("https://mygene.info/v3/gene", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ ids: ids.join(","), fields: "symbol,go" })
    });
    if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);
    const datos = await respuesta.json();
    const resumen = resumirFuncionesGO(Array.isArray(datos) ? datos : [], 10);
    ultimoResumenGO = resumen;
    if (btnFuncionesCsv) btnFuncionesCsv.disabled = false;
    const totalTerminos = Object.values(resumen).flat().length;

    if (totalTerminos === 0) {
      funcionesEstado.textContent = t("funcionesSinDatos", idiomaActual);
      return;
    }

    funcionesEstado.textContent = t("funcionesNota", idiomaActual, {
      n: formatearNumero(ids.length, idiomaActual)
    });

    for (const categoria of ["BP", "MF", "CC"]) {
      const terminos = resumen[categoria];
      if (terminos.length === 0) continue;

      const titulo = document.createElement("h3");
      titulo.textContent = t(`go${categoria}`, idiomaActual);
      funcionesResultado.appendChild(titulo);

      const tabla = document.createElement("table");
      const caption = document.createElement("caption");
      caption.textContent = t(`go${categoria}`, idiomaActual);
      tabla.appendChild(caption);
      const thead = document.createElement("thead");
      const filaCabecera = document.createElement("tr");
      for (const clave of ["colTerminoGO", "colNumeroGenes", "colGenesGO"]) {
        const th = document.createElement("th");
        th.scope = "col";
        th.textContent = t(clave, idiomaActual);
        filaCabecera.appendChild(th);
      }
      thead.appendChild(filaCabecera);
      tabla.appendChild(thead);

      const cuerpo = document.createElement("tbody");
      terminos.forEach(({ id, termino, genes: simbolos }) => {
        const fila = document.createElement("tr");
        const celdaTermino = document.createElement("td");
        const enlace = document.createElement("a");
        enlace.href = `https://amigo.geneontology.org/amigo/term/${id}`;
        enlace.target = "_blank";
        enlace.rel = "noopener noreferrer";
        enlace.textContent = `${termino} (${id})`;
        celdaTermino.appendChild(enlace);
        const celdaTotal = document.createElement("td");
        celdaTotal.textContent = formatearNumero(simbolos.length, idiomaActual);
        const celdaGenes = document.createElement("td");
        celdaGenes.textContent = simbolos.join(", ");
        fila.append(celdaTermino, celdaTotal, celdaGenes);
        cuerpo.appendChild(fila);
      });
      tabla.appendChild(cuerpo);
      funcionesResultado.appendChild(tabla);
    }
  } catch (error) {
    console.error(error);
    funcionesEstado.textContent = t("funcionesError", idiomaActual);
  } finally {
    btnFunciones.disabled = resultadosFiltrados.length === 0;
  }
}

if (btnFuncionesCsv) {
  btnFuncionesCsv.addEventListener("click", () => {
    if (!ultimoResumenGO) return;
    const blob = new Blob(["\ufeff" + generarCsvGO(ultimoResumenGO)], { type: "text/csv;charset=utf-8" });
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = `analisis-go_${Date.now()}.csv`;
    enlace.click();
    URL.revokeObjectURL(enlace.href);
  });
}

if (btnFunciones) {
  btnFunciones.addEventListener("click", analizarFuncionesGO);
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
    if (item.fecha) {
      boton.title = formatearFecha(item.fecha, idiomaActual);
    }
    boton.addEventListener("click", () => {
      inputGen.value = item.termino;
      selectEspecie.value = item.especie;
      paginaActual = 0;
      buscar(item.termino, item.especie, 0);
      enfocarResultados();
    });
    li.appendChild(boton);
    historialLista.appendChild(li);
  });
}

btnLimpiarHistorial.addEventListener("click", () => {
  if (confirm(t("confirmarLimpiar", idiomaActual))) {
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
  infoPagina.textContent = t("pagina", idiomaActual, {
    actual: formatearNumero(paginaHumana, idiomaActual),
    total: formatearNumero(totalPaginas, idiomaActual)
  });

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

  mostrarEstadoTraducido("buscando");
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
      "summary",
      "type_of_gene"
    ].join(",");

    // Descargamos hasta MAX_RESULTADOS y paginamos, ordenamos y
    // filtramos en cliente para que la vista sea consistente.
    const consulta = consultaRegion(termino) || consultaListaGenes(termino) || termino;
    const url = `${API_URL}?q=${encodeURIComponent(consulta)}&species=${encodeURIComponent(especie)}&fields=${campos}&size=${MAX_RESULTADOS}&from=0`;

    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status}: ${respuesta.statusText}`);
    }

    const datos = await respuesta.json();

    totalSinFiltrar = datos.total || 0;

    if (!datos.hits || datos.hits.length === 0) {
      mostrarEstadoTraducido("sinResultados", "aviso");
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
      mostrarEstadoTraducido("avisoDatosLocales", "aviso", {
        n: locales.hits.length
      });
      return;
    }

    if (!navigator.onLine) {
      mostrarEstadoTraducido("errorRed", "error");
    } else if (String(error.message || "").includes("HTTP")) {
      mostrarEstadoTraducido("errorServidor", "error", {
        detalle: error.message
      });
    } else if (error.name === "TypeError") {
      mostrarEstadoTraducido("errorApi", "error");
    } else {
      mostrarEstadoTraducido("errorInesperado", "error");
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
    const region = parsearRegion(termino);
    if (region) {
      const enRegion = datos.hits.filter((g) => {
        const pos = posicionPrincipal(g.genomic_pos);
        return pos && String(pos.chr).toUpperCase() === region.cromosoma &&
          pos.start <= region.fin && pos.end >= region.inicio;
      });
      return { hits: enRegion, total: enRegion.length };
    }
    const terminos = parsearListaGenes(termino).map((t) => t.toLowerCase());
    const filtrados = datos.hits.filter((g) =>
      terminos.some((t) =>
        (g.symbol || "").toLowerCase().includes(t) ||
        (g.name || "").toLowerCase().includes(t)
      )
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

  limpiarErroresBusqueda();

  if (!termino) {
    mostrarEstadoTraducido("escribeGen", "error");
    marcarErrorCampo(inputGen, "estado");
    inputGen.focus();
    return;
  }

  const desde = filtroDesde.value === "" ? null : Number(filtroDesde.value);
  const hasta = filtroHasta.value === "" ? null : Number(filtroHasta.value);

  if ((desde !== null && desde < 0) || (hasta !== null && hasta < 0)) {
    mostrarEstadoTraducido("errorPosicionNegativa", "error");
    const campo = desde !== null && desde < 0 ? filtroDesde : filtroHasta;
    marcarErrorCampo(campo, "estado");
    campo.focus();
    return;
  }

  if (desde !== null && hasta !== null && desde > hasta) {
    mostrarEstadoTraducido("errorRangoPosicion", "error");
    marcarErrorCampo(filtroDesde, "estado");
    marcarErrorCampo(filtroHasta, "estado");
    filtroDesde.focus();
    return;
  }

  paginaActual = 0;
  ultimaBusqueda = { termino, especie };

  añadirAlHistorial(termino, especie);

  await buscar(termino, especie, 0);
  enfocarResultados();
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
  ultimoEstado = null;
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
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    el.title = t(el.dataset.i18nTitle, idioma);
  });
  localStorage.setItem("idioma", idioma);

  // Repintar los mensajes dinámicos que ya estaban visibles.
  if (ultimoEstado) {
    mostrarEstadoTraducido(
      ultimoEstado.clave,
      ultimoEstado.tipo,
      ultimoEstado.params
    );
  }

  if (Array.isArray(window.__ultimosGenesGrafico)) {
    actualizarGrafico(window.__ultimosGenesGrafico, selectTipoGrafico.value);
  }
}

selectorIdioma.addEventListener("change", () => {
  aplicarIdioma(selectorIdioma.value);
  actualizarIndicadoresOrden();
  actualizarPaginacion();
  renderHistorial();
  actualizarBotonBuscarIA();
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

const CLAVES_ESPECIE = {
  human: "humano",
  mouse: "raton",
  rat: "rata",
  zebrafish: "zebrafish",
  fruitfly: "mosca",
  yeast: "levadura"
};

function nombreEspecieClave(codigo) {
  return CLAVES_ESPECIE[codigo] || "humano";
}

function actualizarBotonBuscarIA() {
  if (!ultimaAccionIA || ultimaAccionIA.accion !== "buscar" || !ultimaAccionIA.termino) {
    return;
  }

  btnBuscarIA.textContent = t("buscarGenEn", idiomaActual, {
    termino: ultimaAccionIA.termino,
    especie: t(nombreEspecieClave(ultimaAccionIA.especie), idiomaActual)
  });
}

btnEjemploIA.addEventListener("click", () => {
  preguntaIA.value = t("placeholderIA", idiomaActual);
  preguntaIA.focus();
});

preguntaIA.addEventListener("input", () => limpiarErrorCampo(preguntaIA));

formIA.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const pregunta = preguntaIA.value.trim();
  if (!pregunta) {
    respuestaIA.textContent = t("escribePregunta", idiomaActual);
    accionesIA.hidden = true;
    marcarErrorCampo(preguntaIA, "respuesta-ia");
    preguntaIA.focus();
    return;
  }

  limpiarErrorCampo(preguntaIA);

  respuestaIA.textContent = t("pensando", idiomaActual);
  accionesIA.hidden = true;

  try {
    const datos = await preguntarIA(pregunta, idiomaActual);
    respuestaIA.textContent = datos.respuesta;
    ultimaAccionIA = datos;

    if (datos.accion === "buscar" && datos.termino) {
      accionesIA.hidden = false;
      actualizarBotonBuscarIA();
    }
  } catch (error) {
    console.error(error);
    respuestaIA.textContent = t("errorAsistente", idiomaActual);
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

  enfocarResultados();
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