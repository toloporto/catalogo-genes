// ia.js
// Asistente IA del catálogo de genes.
//
// Modo demo local: reglas sin backend y sin clave, coste cero.
// Modo real: si configuras ENDPOINT_IA con la URL del Worker (ver worker/),
// las preguntas se envían allí. Si el backend falla, se usan las reglas.

import { t } from "./i18n.js";

const ENDPOINT_IA = "https://catalogo-genes-ia.antolin-porto.workers.dev";

export const AVISO_IA = t("avisoIA", "es");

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
        "The TP53 ortholog in mouse is Trp53 (also known as Tp53). You can search for it with the species “Mouse”.",
      gl:
        "O ortólogo de TP53 no rato é Trp53 (tamén coñecido como Tp53). Podes buscalo coa especie «Rato»."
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
        "The TP53 ortholog in zebrafish is tp53. It is well studied in development and cancer.",
      gl:
        "O ortólogo de TP53 no peixe cebra é tp53. Está ben estudado en desenvolvemento e cancro."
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
        "The BRCA1 ortholog in mouse is Brca1. It takes part in DNA repair by homologous recombination.",
      gl:
        "O ortólogo de BRCA1 no rato é Brca1. Participa na reparación do ADN por recombinación homóloga."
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
        "BRCA1 takes part in DNA repair by homologous recombination. BRCA1 mutations are associated with hereditary breast and ovarian cancer.",
      gl:
        "BRCA1 participa na reparación do ADN por recombinación homóloga. As mutacións en BRCA1 asócianse a cancro de mama e ovario hereditario."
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
        "BRCA2 takes part in DNA repair by homologous recombination. BRCA2 mutations are associated with breast, ovarian and pancreatic cancer.",
      gl:
        "BRCA2 participa na reparación do ADN por recombinación homóloga. As mutacións en BRCA2 asócianse a cancro de mama, ovario e páncreas."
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
        "EGFR is a growth factor receptor involved in cell proliferation. Mutations and overexpression are associated with several cancers, especially lung cancer.",
      gl:
        "EGFR é un receptor de factores de crecemento implicado na proliferación celular. As mutacións e a sobreexpresión asócianse a varios cancros, especialmente de pulmón."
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
        "TP53 is a key tumour suppressor gene in the DNA damage response. TP53 mutations are involved in many types of cancer.",
      gl:
        "TP53 é un xene supresor tumoral clave na resposta ao dano no ADN. As mutacións en TP53 están implicadas en moitos tipos de cancro."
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
        "Genes involved in DNA repair in humans: BRCA1, BRCA2, RAD51, ATM, TP53, PALB2 and BARD1. You can search for them individually or use “DNA repair” as the query.",
      gl:
        "Xenes relacionados coa reparación do ADN en humanos: BRCA1, BRCA2, RAD51, ATM, TP53, PALB2 e BARD1. Podes buscalos por separado ou usar «DNA repair» como termo."
    }
  },
  {
    patron: /c[aá]ncer.*mama|mama.*c[aá]ncer|cancro.*mama|mama.*cancro/i,
    termino: "BRCA1",
    especie: "human",
    respuesta: {
      es:
        "BRCA1 y BRCA2 se asocian a cáncer de mama y ovario hereditario. También participan en la reparación del ADN por recombinación homóloga.",
      en:
        "BRCA1 and BRCA2 are associated with hereditary breast and ovarian cancer. They also take part in DNA repair by homologous recombination.",
      gl:
        "BRCA1 e BRCA2 asócianse a cancro de mama e ovario hereditario. Tamén participan na reparación do ADN por recombinación homóloga."
    }
  },

  // 4. Especies genéricas (respaldo si no hay gen ni tema reconocido)
  {
    patron: /rat[oó]n|rato|mouse|mus musculus/i,
    termino: "Trp53",
    especie: "mouse",
    respuesta: {
      es:
        "En ratón, el ortólogo de TP53 se llama Trp53. Puedes buscar «Trp53» con la especie «Ratón».",
      en:
        "In mouse, the TP53 ortholog is called Trp53. Search “Trp53” with the species “Mouse”.",
      gl:
        "No rato, o ortólogo de TP53 chámase Trp53. Podes buscar «Trp53» coa especie «Rato»."
    }
  },
  {
    patron: /zebrafish|danio rerio|pez cebra|peixe cebra/i,
    termino: "tp53",
    especie: "zebrafish",
    respuesta: {
      es:
        "En zebrafish, tp53 es un gen bien estudiado en desarrollo y cáncer. Prueba a buscar «tp53» con la especie «Zebrafish».",
      en:
        "In zebrafish, tp53 is a well-studied gene in development and cancer. Try searching “tp53” with the species “Zebrafish”.",
      gl:
        "No peixe cebra, tp53 é un xene ben estudado en desenvolvemento e cancro. Proba a buscar «tp53» coa especie «Peixe cebra»."
    }
  }
];

function respuestaLocal(pregunta, idioma) {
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
    respuesta: t("sinRespuestaLocal", idioma),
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
  if (!pregunta || !pregunta.trim()) {
    return {
      respuesta: t("escribePregunta", idioma),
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
