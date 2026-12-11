// ia.js
// Asistente IA del catálogo de genes.
//
// Modo demo local: reglas sin backend y sin clave, coste cero.
// Modo real: si configuras ENDPOINT_IA con la URL del Worker (ver worker/),
// las preguntas se envían allí. Si el backend falla, se usan las reglas.

const ENDPOINT_IA = "";

export const AVISO_IA =
  "La IA puede equivocarse. Verifica siempre los datos en NCBI o Ensembl.";

const MENSAJES = {
  es: {
    vacia: "Escribe una pregunta para el asistente.",
    sinRespuesta:
      "No tengo una respuesta local para esa pregunta. Prueba con términos como «reparación del ADN», «BRCA», «TP53» o «EGFR». Para respuestas más completas, configura el backend IA."
  },
  en: {
    vacia: "Type a question for the assistant.",
    sinRespuesta:
      "I don't have a local answer for that question. Try terms such as “DNA repair”, “BRCA”, “TP53” or “EGFR”. For fuller answers, configure the AI backend."
  }
};

// ---------- Reglas locales ----------

const REGLAS = [
  // 1. Ortológos y especies concretas (más específicas primero)
  {
    patron: /ort[oó]log[oa]?.*tp53.*rat[oó]n|rat[oó]n.*ort[oó]log[oa]?.*tp53|tp53.*rat[oó]n|rat[oó]n.*tp53|trp53/i,
    termino: "Trp53",
    especie: "mouse",
    respuesta: {
      es:
        "El ortólogo de TP53 en ratón es Trp53 (también conocido como Tp53). Puedes buscarlo con la especie «Ratón».",
      en:
        "The TP53 ortholog in mouse is Trp53 (also known as Tp53). You can search for it with the species “Mouse”."
    }
  },
  {
    patron: /ort[oó]log[oa]?.*tp53.*zebrafish|zebrafish.*ort[oó]log[oa]?.*tp53|tp53.*zebrafish|zebrafish.*tp53|tp53.*danio/i,
    termino: "tp53",
    especie: "zebrafish",
    respuesta: {
      es:
        "El ortólogo de TP53 en zebrafish es tp53. Está bien estudiado en desarrollo y cáncer.",
      en:
        "The TP53 ortholog in zebrafish is tp53. It is well studied in development and cancer."
    }
  },
  {
    patron: /ort[oó]log[oa]?.*brca1.*rat[oó]n|rat[oó]n.*ort[oó]log[oa]?.*brca1|brca1.*rat[oó]n|rat[oó]n.*brca1/i,
    termino: "Brca1",
    especie: "mouse",
    respuesta: {
      es:
        "El ortólogo de BRCA1 en ratón es Brca1. Participa en la reparación del ADN por recombinación homóloga.",
      en:
        "The BRCA1 ortholog in mouse is Brca1. It takes part in DNA repair by homologous recombination."
    }
  },
  // 2. Genes concretos en humano
  {
    patron: /brca1/i,
    termino: "BRCA1",
    especie: "human",
    respuesta: {
      es:
        "BRCA1 participa en la reparación del ADN por recombinación homóloga. Mutaciones en BRCA1 se asocian a cáncer de mama y ovario hereditario.",
      en:
        "BRCA1 takes part in DNA repair by homologous recombination. BRCA1 mutations are associated with hereditary breast and ovarian cancer."
    }
  },
  {
    patron: /brca2/i,
    termino: "BRCA2",
    especie: "human",
    respuesta: {
      es:
        "BRCA2 participa en la reparación del ADN por recombinación homóloga. Mutaciones en BRCA2 se asocian a cáncer de mama, ovario y páncreas.",
      en:
        "BRCA2 takes part in DNA repair by homologous recombination. BRCA2 mutations are associated with breast, ovarian and pancreatic cancer."
    }
  },
  {
    patron: /egfr/i,
    termino: "EGFR",
    especie: "human",
    respuesta: {
      es:
        "EGFR es un receptor de factores de crecimiento implicado en la proliferación celular. Mutaciones y sobreexpresión se asocian a varios cánceres, especialmente de pulmón.",
      en:
        "EGFR is a growth factor receptor involved in cell proliferation. Mutations and overexpression are associated with several cancers, especially lung cancer."
    }
  },
  {
    patron: /tp53|p53/i,
    termino: "TP53",
    especie: "human",
    respuesta: {
      es:
        "TP53 es un gen supresor tumoral clave en la respuesta al daño en el ADN. Mutaciones en TP53 están implicadas en muchos tipos de cáncer.",
      en:
        "TP53 is a key tumour suppressor gene in the DNA damage response. TP53 mutations are involved in many types of cancer."
    }
  },

  // 3. Temas generales
  {
    patron: /reparaci[oó]n.*adn|adn.*reparaci[oó]n|dna repair/i,
    termino: "DNA repair",
    especie: "human",
    respuesta: {
      es:
        "Genes relacionados con la reparación del ADN en humanos: BRCA1, BRCA2, RAD51, ATM, TP53, PALB2 y BARD1. Puedes buscarlos por separado o usar «DNA repair» como término.",
      en:
        "Genes involved in DNA repair in humans: BRCA1, BRCA2, RAD51, ATM, TP53, PALB2 and BARD1. You can search for them individually or use “DNA repair” as the query."
    }
  },
  {
    patron: /c[aá]ncer.*mama|mama.*c[aá]ncer/i,
    termino: "BRCA1",
    especie: "human",
    respuesta: {
      es:
        "BRCA1 y BRCA2 se asocian a cáncer de mama y ovario hereditario. También participan en la reparación del ADN por recombinación homóloga.",
      en:
        "BRCA1 and BRCA2 are associated with hereditary breast and ovarian cancer. They also take part in DNA repair by homologous recombination."
    }
  },

  // 4. Especies genéricas (respaldo si no hay gen ni tema reconocido)
  {
    patron: /rat[oó]n|mouse|mus musculus/i,
    termino: "Trp53",
    especie: "mouse",
    respuesta: {
      es:
        "En ratón, el ortólogo de TP53 se llama Trp53. Puedes buscar «Trp53» con la especie «Ratón».",
      en:
        "In mouse, the TP53 ortholog is called Trp53. Search “Trp53” with the species “Mouse”."
    }
  },
  {
    patron: /zebrafish|danio rerio|pez cebra/i,
    termino: "tp53",
    especie: "zebrafish",
    respuesta: {
      es:
        "En zebrafish, tp53 es un gen bien estudiado en desarrollo y cáncer. Prueba a buscar «tp53» con la especie «Zebrafish».",
      en:
        "In zebrafish, tp53 is a well-studied gene in development and cancer. Try searching “tp53” with the species “Zebrafish”."
    }
  }
];

function respuestaLocal(pregunta, idioma) {
  const mensajes = MENSAJES[idioma] || MENSAJES.es;

  for (const regla of REGLAS) {
    if (regla.patron.test(pregunta)) {
      return {
        respuesta: regla.respuesta[idioma] || regla.respuesta.es,
        accion: "buscar",
        termino: regla.termino,
        especie: regla.especie || "human",
        fuente: "local"
      };
    }
  }

  return {
    respuesta: mensajes.sinRespuesta,
    accion: null,
    fuente: "local"
  };
}

// ---------- Llamada al backend ----------

async function preguntarAlBackend(pregunta, idioma) {
  const respuesta = await fetch(ENDPOINT_IA, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pregunta, idioma })
  });

  if (!respuesta.ok) {
    throw new Error(`Error HTTP ${respuesta.status}`);
  }

  return respuesta.json();
}

// ---------- Función principal ----------

export async function preguntarIA(pregunta, idioma = "es") {
  const mensajes = MENSAJES[idioma] || MENSAJES.es;

  if (!pregunta || !pregunta.trim()) {
    return {
      respuesta: mensajes.vacia,
      accion: null,
      fuente: "local"
    };
  }

  // Sin endpoint configurado no se hace ninguna petición: modo local.
  if (!ENDPOINT_IA) {
    return respuestaLocal(pregunta, idioma);
  }

  try {
    const datos = await preguntarAlBackend(pregunta, idioma);
    return { ...datos, fuente: datos.fuente || "backend" };
  } catch {
    return respuestaLocal(pregunta, idioma);
  }
}
