const form = document.getElementById("form-busqueda");
const inputGen = document.getElementById("gen");
const estado = document.getElementById("estado");
const tbody = document.querySelector("#tabla-genes tbody");

const API_URL = "https://mygene.info/v3/query";

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const termino = inputGen.value.trim();
  if (!termino) {
    estado.textContent = "Escribe un símbolo o nombre de gen.";
    return;
  }

  estado.textContent = "Buscando…";
  tbody.innerHTML = "";

  try {
    const url = `${API_URL}?q=${encodeURIComponent(termino)}&species=human&fields=symbol,name,entrezgene,ensembl.gene&size=10`;
    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    const datos = await respuesta.json();

    if (!datos.hits || datos.hits.length === 0) {
      estado.textContent = "No se encontraron genes para esa búsqueda.";
      return;
    }

    datos.hits.forEach((gen) => {
      const fila = document.createElement("tr");

      const simbolo = gen.symbol || "—";
      const nombre = gen.name || "—";
      const entrez = gen.entrezgene || "—";
      const ensembl = gen.ensembl && gen.ensembl.gene ? gen.ensembl.gene : "—";

      const enlaces = [];
      if (entrez !== "—") {
        enlaces.push(`<a href="https://www.ncbi.nlm.nih.gov/gene/${entrez}" target="_blank" rel="noopener noreferrer">NCBI</a>`);
      }
      if (ensembl !== "—") {
        enlaces.push(`<a href="https://www.ensembl.org/Homo_sapiens/Gene/Summary?g=${ensembl}" target="_blank" rel="noopener noreferrer">Ensembl</a>`);
      }

      fila.innerHTML = `
        <td>${simbolo}</td>
        <td>${nombre}</td>
        <td>${entrez}</td>
        <td>${ensembl}</td>
        <td>${enlaces.join(" · ") || "—"}</td>
      `;

      tbody.appendChild(fila);
    });

    estado.textContent = `Se encontraron ${datos.hits.length} resultado(s).`;
  } catch (error) {
    console.error(error);
    estado.textContent = "Ha ocurrido un error al consultar la API. Inténtalo de nuevo.";
  }
});
