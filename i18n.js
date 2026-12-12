export const traducciones = {
  es: {
    // Cabecera
    titulo: "Catálogo de genes",
    subtitulo: "Busca un gen por símbolo o nombre. Datos de MyGene.info.",
    etiquetaCabecera: "Datos abiertos · MyGene.info",
    ventajaEspecies: "6 especies",
    ventajaExportacion: "Exportación CSV/JSON",
    ventajaGraficos: "Gráficos interactivos",
    ventajaPwa: "PWA con uso offline",
    compartir: "Compartir",
    idioma: "Idioma",

    // Formulario
    buscar: "Buscar gen",
    simbolo: "Símbolo o nombre:",
    especie: "Especie:",
    limite: "Resultados por página:",
    filtros: "Filtros (opcionales)",
    cromosoma: "Cromosoma:",
    desde: "Posición desde:",
    hasta: "Posición hasta:",
    botonBuscar: "Buscar",
    botonCsv: "Descargar CSV",
    botonJson: "Descargar JSON",
    placeholderGen: "Ejemplo: BRCA1",
    placeholderChr: "Ej: 17",
    placeholderDesde: "Ej: 43000000",
    placeholderHasta: "Ej: 43200000",

    // Especies
    humano: "Humano (Homo sapiens)",
    raton: "Ratón (Mus musculus)",
    rata: "Rata (Rattus norvegicus)",
    zebrafish: "Zebrafish (Danio rerio)",
    mosca: "Mosca (Drosophila melanogaster)",
    levadura: "Levadura (Saccharomyces cerevisiae)",

    // Resultados
    resultados: "Resultados",
    captionTabla: "Genes encontrados",
    colSimbolo: "Símbolo",
    colNombre: "Nombre",
    colAlias: "Alias",
    colEntrez: "Entrez",
    colEnsembl: "Ensembl",
    colPosicion: "Posición",
    colTaxid: "Tax ID",
    colResumen: "Resumen",
    colEnlaces: "Enlaces",
    verFicha: "Ver ficha de {simbolo}",
    cerrarFicha: "Cerrar",
    fichaCargando: "Cargando datos extra de MyGene.info…",
    fichaSinExtra: "No se pudieron cargar datos extra; se muestra lo ya descargado.",
    fichaTipo: "Tipo de gen",
    fichaHebra: "Hebra",
    fichaHebraPositiva: "Positiva (+)",
    fichaHebraNegativa: "Negativa (−)",
    fichaResumen: "Resumen completo",
    fichaSinResumen: "Sin resumen disponible.",

    // Estados
    buscando: "Buscando…",
    mostrando: "Mostrando {desde}–{hasta} de {total} resultado(s).",
    mostrandoFiltrados:
      "Mostrando {filtrados} de {total} resultados (filtros aplicados).",
    mostrandoDescargados:
      "Mostrando {desde}–{hasta} de {descargados} resultados descargados (de un total de {total} en MyGene.info).",
    sinResultados: "No se encontraron genes para esa búsqueda.",
    sinFiltros: "Ningún resultado coincide con los filtros.",
    errorRed: "No hay conexión a Internet. Comprueba tu red.",
    errorServidor: "El servidor respondió con un error: {detalle}",
    errorApi:
      "No se pudo contactar con la API. Puede ser un problema de CORS o de red.",
    errorInesperado:
      "Ha ocurrido un error inesperado. Revisa la consola.",
    avisoDatosLocales:
      "API no disponible. Mostrando {n} resultado(s) locales.",
    escribeGen: "Escribe un símbolo o nombre de gen.",
    errorRangoPosicion: "La posición desde no puede ser mayor que la posición hasta.",
    errorPosicionNegativa: "Las posiciones genómicas no pueden ser negativas.",

    // Paginación
    paginacion: "Paginación de resultados",
    pagina: "Página {actual} de {total}",
    anterior: "← Anterior",
    siguiente: "Siguiente →",

    // Historial
    historial: "Búsquedas recientes",
    limpiarHistorial: "Limpiar historial",
    historialVacio: "Aún no has hecho ninguna búsqueda.",
    confirmarLimpiar: "¿Borrar todo el historial de búsquedas?",

    // Asistente
    asistente: "Asistente IA",
    avisoIA:
      "La IA puede equivocarse. Verifica siempre los datos en NCBI o Ensembl.",
    iaAvisoFuerte: "Aviso:",
    iaAvisoTexto: "La IA puede equivocarse. Verifica siempre los datos en",
    iaAvisoO: "o",
    preguntaIA: "Pregunta en lenguaje natural:",
    placeholderIA:
      "Ej: Busca genes relacionados con reparación del ADN en humanos",
    preguntar: "Preguntar",
    ejemplo: "Ejemplo",
    pensando: "Pensando…",
    buscarEstosGenes: "Buscar estos genes",
    buscarGenEn: 'Buscar "{termino}" en {especie}',
    errorAsistente:
      "No se pudo contactar con el asistente. Inténtalo de nuevo.",
    escribePregunta: "Escribe una pregunta para el asistente.",
    sinRespuestaLocal:
      "No tengo una respuesta local para esa pregunta. Prueba con términos como «reparación del ADN», «BRCA», «TP53» o «EGFR». Para respuestas más completas, configura el backend IA.",
    avisoBackend:
      "El backend IA no está configurado. Usando modo demo local.",

    // Gráficos
    visualizacion: "Visualización",
    tipoGrafico: "Tipo de gráfico:",
    graficoCromosomas: "Distribución por cromosoma",
    graficoPosiciones: "Posición genómica",
    graficoTipos: "Tipos de gen",
    graficoLongitudes: "Genes más largos",
    graficoHebras: "Distribución por hebra",
    graficoVacio: "Haz una búsqueda para ver los gráficos.",
    graficoAria: "Gráfico de los resultados de la búsqueda",
    graficoAriaCromosomas: "Distribución por cromosoma de {n} genes",
    graficoAriaPosiciones: "Posición genómica de {n} genes",
    graficoAriaTipos: "Tipos de gen de {n} genes",
    graficoAriaLongitudes: "Genes más largos de {n} genes",
    graficoAriaHebras: "Distribución por hebra de {n} genes",
    graficoNoDisponible:
      "Plotly no está disponible. Los gráficos no se pueden mostrar.",
    verDatosGrafico: "Ver datos del gráfico",
    captionTablaGrafico: "Datos del gráfico",
    colNumeroGenes: "N.º de genes",
    colGenGrafico: "Gen",
    tituloGraficoCromosomas: "Distribución por cromosoma",
    tituloGraficoPosiciones: "Posición genómica de los genes",
    tituloGraficoTipos: "Tipos de gen",
    tituloGraficoLongitudes: "Genes más largos",
    tituloGraficoHebras: "Distribución por hebra",
    ejeCromosoma: "Cromosoma",
    ejePosicion: "Posición (pb)",
    ejeLongitud: "Longitud (kb)",
    colTipoGen: "Tipo de gen",
    colLongitud: "Longitud (pb)",
    colHebra: "Hebra",
    tipoDesconocido: "Desconocido",
    hoverGen: "{simbolo}<br>{nombre}<br>chr{chr}:{posicion}",
    hoverCromosoma: "gen(es)",

    // Pie
    datos: "Datos:",
    licencia: "Licencia",
    autor: "toloporto",

    // Accesibilidad
    saltarResultados: "Saltar a resultados",
    cerrarAviso: "Cerrar aviso"
  },

  en: {
    // Header
    titulo: "Gene catalog",
    subtitulo: "Search a gene by symbol or name. Data from MyGene.info.",
    etiquetaCabecera: "Open data · MyGene.info",
    ventajaEspecies: "6 species",
    ventajaExportacion: "CSV/JSON export",
    ventajaGraficos: "Interactive charts",
    ventajaPwa: "Offline-ready PWA",
    compartir: "Share",
    idioma: "Language",

    // Form
    buscar: "Search gene",
    simbolo: "Symbol or name:",
    especie: "Species:",
    limite: "Results per page:",
    filtros: "Filters (optional)",
    cromosoma: "Chromosome:",
    desde: "Position from:",
    hasta: "Position to:",
    botonBuscar: "Search",
    botonCsv: "Download CSV",
    botonJson: "Download JSON",
    placeholderGen: "Example: BRCA1",
    placeholderChr: "E.g.: 17",
    placeholderDesde: "E.g.: 43000000",
    placeholderHasta: "E.g.: 43200000",

    // Species
    humano: "Human (Homo sapiens)",
    raton: "Mouse (Mus musculus)",
    rata: "Rat (Rattus norvegicus)",
    zebrafish: "Zebrafish (Danio rerio)",
    mosca: "Fruit fly (Drosophila melanogaster)",
    levadura: "Yeast (Saccharomyces cerevisiae)",

    // Results
    resultados: "Results",
    captionTabla: "Genes found",
    colSimbolo: "Symbol",
    colNombre: "Name",
    colAlias: "Alias",
    colEntrez: "Entrez",
    colEnsembl: "Ensembl",
    colPosicion: "Position",
    colTaxid: "Tax ID",
    colResumen: "Summary",
    colEnlaces: "Links",
    verFicha: "View details for {simbolo}",
    cerrarFicha: "Close",
    fichaCargando: "Loading extra data from MyGene.info…",
    fichaSinExtra: "Extra data could not be loaded; showing what was already downloaded.",
    fichaTipo: "Gene type",
    fichaHebra: "Strand",
    fichaHebraPositiva: "Forward (+)",
    fichaHebraNegativa: "Reverse (−)",
    fichaResumen: "Full summary",
    fichaSinResumen: "No summary available.",

    // States
    buscando: "Searching…",
    mostrando: "Showing {desde}–{hasta} of {total} result(s).",
    mostrandoFiltrados:
      "Showing {filtrados} of {total} results (filters applied).",
    mostrandoDescargados:
      "Showing {desde}–{hasta} of {descargados} downloaded results (of {total} total in MyGene.info).",
    sinResultados: "No genes found for that search.",
    sinFiltros: "No results match the filters.",
    errorRed: "No Internet connection. Check your network.",
    errorServidor: "The server responded with an error: {detalle}",
    errorApi:
      "Could not contact the API. It may be a CORS or network issue.",
    errorInesperado: "An unexpected error occurred. Check the console.",
    avisoDatosLocales:
      "API unavailable. Showing {n} local result(s).",
    escribeGen: "Type a gene symbol or name.",
    errorRangoPosicion: "The start position cannot be greater than the end position.",
    errorPosicionNegativa: "Genomic positions cannot be negative.",

    // Pagination
    paginacion: "Results pagination",
    pagina: "Page {actual} of {total}",
    anterior: "← Previous",
    siguiente: "Next →",

    // History
    historial: "Recent searches",
    limpiarHistorial: "Clear history",
    historialVacio: "You haven't searched yet.",
    confirmarLimpiar: "Delete all search history?",

    // Assistant
    asistente: "AI assistant",
    avisoIA:
      "AI can make mistakes. Always verify data on NCBI or Ensembl.",
    iaAvisoFuerte: "Disclaimer:",
    iaAvisoTexto: "AI can be wrong. Always verify data in",
    iaAvisoO: "or",
    preguntaIA: "Question in natural language:",
    placeholderIA:
      "E.g.: Find genes related to DNA repair in humans",
    preguntar: "Ask",
    ejemplo: "Example",
    pensando: "Thinking…",
    buscarEstosGenes: "Search these genes",
    buscarGenEn: 'Search "{termino}" in {especie}',
    errorAsistente: "Could not contact the assistant. Try again.",
    escribePregunta: "Type a question for the assistant.",
    sinRespuestaLocal:
      "I don't have a local answer for that question. Try terms like “DNA repair”, “BRCA”, “TP53” or “EGFR”. For fuller answers, configure the AI backend.",
    avisoBackend: "AI backend not configured. Using local demo mode.",

    // Charts
    visualizacion: "Visualization",
    tipoGrafico: "Chart type:",
    graficoCromosomas: "Distribution by chromosome",
    graficoPosiciones: "Genomic position",
    graficoTipos: "Gene types",
    graficoLongitudes: "Longest genes",
    graficoHebras: "Distribution by strand",
    graficoVacio: "Run a search to see the charts.",
    graficoAria: "Chart of search results",
    graficoAriaCromosomas: "Distribution by chromosome for {n} genes",
    graficoAriaPosiciones: "Genomic position of {n} genes",
    graficoAriaTipos: "Gene types for {n} genes",
    graficoAriaLongitudes: "Longest genes among {n} genes",
    graficoAriaHebras: "Distribution by strand for {n} genes",
    graficoNoDisponible:
      "Plotly is not available. Charts cannot be shown.",
    verDatosGrafico: "Show chart data",
    captionTablaGrafico: "Chart data",
    colNumeroGenes: "Number of genes",
    colGenGrafico: "Gene",
    tituloGraficoCromosomas: "Distribution by chromosome",
    tituloGraficoPosiciones: "Genomic position of genes",
    tituloGraficoTipos: "Gene types",
    tituloGraficoLongitudes: "Longest genes",
    tituloGraficoHebras: "Distribution by strand",
    ejeCromosoma: "Chromosome",
    ejePosicion: "Position (bp)",
    ejeLongitud: "Length (kb)",
    colTipoGen: "Gene type",
    colLongitud: "Length (bp)",
    colHebra: "Strand",
    tipoDesconocido: "Unknown",
    hoverGen: "{simbolo}<br>{nombre}<br>chr{chr}:{posicion}",
    hoverCromosoma: "gene(s)",

    // Footer
    datos: "Data:",
    licencia: "License",
    autor: "toloporto",

    // Accessibility
    saltarResultados: "Skip to results",
    cerrarAviso: "Close notice"
  }
};

export function t(clave, idioma = "es", params = {}) {
  const plantilla =
    traducciones[idioma]?.[clave] || traducciones.es[clave] || clave;
  return plantilla.replace(/\{(\w+)\}/g, (_, k) =>
    params[k] !== undefined ? params[k] : `{${k}}`
  );
}

export function idiomaActual() {
  return localStorage.getItem("idioma") || "es";
}

export function formatearNumero(n, idioma = idiomaActual()) {
  // "always" fuerza el separador de miles también en números de 4 cifras,
  // que es lo que se espera en el contexto de posiciones y recuentos.
  return new Intl.NumberFormat(idioma === "en" ? "en-US" : "es-ES", {
    useGrouping: "always"
  }).format(n);
}

export function formatearFecha(fecha, idioma = idiomaActual()) {
  return new Intl.DateTimeFormat(idioma === "en" ? "en-US" : "es-ES", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(fecha));
}
