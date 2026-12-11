const form = document.getElementById("form-busqueda");
const inputGen = document.getElementById("gen");
const selectEspecie = document.getElementById("especie");
const selectLimite = document.getElementById("limite");
const btnCsv = document.getElementById("btn-csv");
const estado = document.getElementById("estado");
const tbody = document.querySelector("#tabla-genes tbody");

const API_URL = "https://mygene.info/v3/query";

let resultadosActuales = [];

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

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const termino = inputGen.value.trim();
  const especie = selectEspecie.value;
  const limite = selectLimite.value;

  if (!termino) {
    mostrarEstado("Escribe un símbolo o nombre de gen.", "error");
    return;
  }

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

    const url = `${API_URL}?q=${encodeURIComponent(termino)}&species=${encodeURIComponent(especie)}&fields=${campos}&size=${limite}`;

    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status}: ${respuesta.statusText}`);
    }

    const datos = await respuesta.json();

    if (!datos.hits || datos.hits.length === 0) {
      mostrarEstado("No se encontraron genes para esa búsqueda.", "aviso");
      return;
    }

    resultadosActuales = datos.hits;
    btnCsv.disabled = false;

    datos.hits.forEach((gen) => {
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

      tbody.appendChild(fila);
    });

    mostrarEstado(`Se encontraron ${datos.hits.length} resultado(s).`);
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
  }
});

// Descarga CSV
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
  enlace.download = `genes_${selectEspecie.value}_${Date.now()}.csv`;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
});