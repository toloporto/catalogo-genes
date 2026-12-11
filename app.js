const form = document.getElementById("form-busqueda");
const inputGen = document.getElementById("gen");
const selectEspecie = document.getElementById("especie");
const selectLimite = document.getElementById("limite");
const btnCsv = document.getElementById("btn-csv");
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

let resultadosActuales = [];
let totalResultados = 0;
let paginaActual = 0;
let ultimaBusqueda = null;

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

function formatearPosicion(pos) {
  if (!pos) return "—";
  const p = Array.isArray(pos) ? pos[0] : pos;
  if (!p || !p.chr) return "—";
  return `chr${p.chr}:${p.start}-${p.end}`;
}

function limpiarTabla() {
  tbody.innerHTML = "";
  resultadosActuales = [];
  btnCsv.disabled = true;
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
  infoPagina.textContent = `Página ${paginaHumana} de ${totalPaginas}`;

  btnAnterior.disabled = paginaActual === 0;
  btnSiguiente.disabled = paginaHumana >= totalPaginas;
}

btnAnterior.addEventListener("click", () => {
  if (!ultimaBusqueda || paginaActual === 0) return;
  paginaActual--;
  buscar(ultimaBusqueda.termino, ultimaBusqueda.especie, paginaActual);
});

btnSiguiente.addEventListener("click", () => {
  if (!ultimaBusqueda) return;
  const limite = parseInt(selectLimite.value, 10);
  const totalPaginas = Math.ceil(totalResultados / limite);
  if (paginaActual + 1 >= totalPaginas) return;
  paginaActual++;
  buscar(ultimaBusqueda.termino, ultimaBusqueda.especie, paginaActual);
});

// ---------- Búsqueda ----------

async function buscar(termino, especie, pagina) {
  const limite = parseInt(selectLimite.value, 10);
  const from = pagina * limite;

  mostrarEstado("Buscando…");
  limpiarTabla();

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

    const url = `${API_URL}?q=${encodeURIComponent(termino)}&species=${encodeURIComponent(especie)}&fields=${campos}&size=${limite}&from=${from}`;

    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status}: ${respuesta.statusText}`);
    }

    const datos = await respuesta.json();

    totalResultados = datos.total || 0;

    if (!datos.hits || datos.hits.length === 0) {
      mostrarEstado("No se encontraron genes para esa búsqueda.", "aviso");
      actualizarPaginacion();
      return;
    }

    resultadosActuales = datos.hits;
    btnCsv.disabled = false;

    datos.hits.forEach((gen) => {
      const fila = document.createElement("tr");

      const simbolo = gen.symbol || "—";
      const nombre = gen.name || "—";
      const alias = Array.isArray(gen.alias)
        ? gen.alias.slice(0, 3).join(", ")
        : (gen.alias || "—");
      const entrez = gen.entrezgene || "—";
      const ensembl = gen.ensembl && gen.ensembl.gene ? gen.ensembl.gene : "—";
      const posicion = formatearPosicion(gen.genomic_pos);
      const taxid = gen.taxid || "—";
      const resumen = gen.summary
        ? gen.summary.slice(0, 200) + (gen.summary.length > 200 ? "…" : "")
        : "—";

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

      tbody.appendChild(fila);
    });

    const limiteActual = parseInt(selectLimite.value, 10);
    const desde = pagina * limiteActual + 1;
    const hasta = Math.min((pagina + 1) * limiteActual, totalResultados);
    mostrarEstado(`Mostrando ${desde}–${hasta} de ${totalResultados} resultado(s).`);

    actualizarPaginacion();
  } catch (error) {
    console.error(error);

    if (!navigator.onLine) {
      mostrarEstado("No hay conexión a Internet. Comprueba tu red.", "error");
    } else if (error.message.includes("HTTP")) {
      mostrarEstado(`El servidor respondió con un error: ${error.message}`, "error");
    } else if (error.name === "TypeError") {
      mostrarEstado("No se pudo contactar con la API. Puede ser un problema de CORS o de red.", "error");
    } else {
      mostrarEstado("Ha ocurrido un error inesperado. Revisa la consola.", "error");
    }

    actualizarPaginacion();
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
  if (resultadosActuales.length === 0) return;

  const cabeceras = ["symbol", "name", "alias", "entrezgene", "ensembl", "genomic_pos", "taxid", "summary"];
  const filas = resultadosActuales.map((gen) => {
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
  enlace.download = `genes_${selectEspecie.value}_pagina${paginaActual + 1}_${Date.now()}.csv`;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
});

// ---------- Inicialización ----------

renderHistorial();
paginacion.hidden = true;