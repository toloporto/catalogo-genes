// Worker serverless del asistente IA del catálogo de genes.
// Usa OpenAI o Gemini según los secretos configurados:
//   wrangler secret put OPENAI_API_KEY
//   wrangler secret put GEMINI_API_KEY
// Sin secretos, responde indicando que se use el modo demo local.

export default {
  async fetch(request, env) {
    const origenPermitido = env.ORIGEN_PERMITIDO || "*";

    const cabecerasCORS = {
      "Access-Control-Allow-Origin": origenPermitido,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json"
    };

    const json = (datos, status = 200) =>
      new Response(JSON.stringify(datos), { status, headers: cabecerasCORS });

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cabecerasCORS });
    }

    if (request.method !== "POST") {
      return json({ error: "Método no permitido" }, 405);
    }

    let pregunta;
    let idioma = "es";
    try {
      const body = await request.json();
      pregunta = (body.pregunta || "").toString().slice(0, 500);
      idioma = body.idioma === "en" ? "en" : "es";
    } catch {
      return json({ error: "JSON inválido" }, 400);
    }

    if (!pregunta.trim()) {
      return json({ error: "Falta la pregunta" }, 400);
    }

    try {
      if (env.OPENAI_API_KEY) {
        return json(await llamarOpenAI(pregunta, idioma, env));
      }

      if (env.GEMINI_API_KEY) {
        return json(await llamarGemini(pregunta, idioma, env));
      }

      return json({
        respuesta:
          idioma === "en"
            ? "The AI backend has no provider configured. The local demo mode is used instead."
            : "El backend IA no tiene proveedor configurado. Se usa el modo demo local.",
        accion: null,
        fuente: "backend"
      });
    } catch (error) {
      console.error("Error del proveedor IA:", error);
      return json(
        {
          respuesta:
            idioma === "en"
              ? "The AI backend failed. The local demo mode is used instead."
              : "El backend IA falló. Se usa el modo demo local.",
          accion: null,
          fuente: "backend"
        },
        500
      );
    }
  }
};

const INSTRUCCIONES = {
  es:
    "Eres un asistente bioinformático. Responde en español, con precisión y sin inventar datos. Si no estás seguro, dilo. Cuando propongas una búsqueda, indica el término y la especie.",
  en:
    "You are a bioinformatics assistant. Answer in English, accurately and without making up data. If you are unsure, say so. When you propose a search, state the query term and the species."
};

async function llamarOpenAI(pregunta, idioma, env) {
  const respuesta = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: INSTRUCCIONES[idioma] },
        { role: "user", content: pregunta }
      ],
      temperature: 0.2
    })
  });

  if (!respuesta.ok) {
    throw new Error(`OpenAI HTTP ${respuesta.status}`);
  }

  const datos = await respuesta.json();
  const texto = datos.choices?.[0]?.message?.content || sinRespuesta(idioma);

  return {
    respuesta: texto,
    accion: detectarAccion(pregunta),
    termino: detectarTermino(pregunta),
    especie: detectarEspecie(pregunta),
    fuente: "openai"
  };
}

async function llamarGemini(pregunta, idioma, env) {
  const modelo = env.GEMINI_MODEL || "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`;

  const respuesta = await fetch(url, {
    method: "POST",
    headers: {
      // La clave va en cabecera para no dejarla en la URL ni en los logs.
      "x-goog-api-key": env.GEMINI_API_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: `${INSTRUCCIONES[idioma]}\n\n${pregunta}` }]
        }
      ],
      generationConfig: { temperature: 0.2 }
    })
  });

  if (!respuesta.ok) {
    throw new Error(`Gemini HTTP ${respuesta.status}`);
  }

  const datos = await respuesta.json();
  const texto =
    datos.candidates?.[0]?.content?.parts?.[0]?.text || sinRespuesta(idioma);

  return {
    respuesta: texto,
    accion: detectarAccion(pregunta),
    termino: detectarTermino(pregunta),
    especie: detectarEspecie(pregunta),
    fuente: "gemini"
  };
}

function sinRespuesta(idioma) {
  return idioma === "en" ? "No answer." : "Sin respuesta.";
}

function detectarAccion(pregunta) {
  return /\b(busca|buscar|encuentra|search|find)\b/i.test(pregunta)
    ? "buscar"
    : null;
}

function detectarTermino(pregunta) {
  const coincidencia = pregunta.match(
    /BRCA\d?|TP53|Trp53|EGFR|RAD51|ATM|DNA repair|reparaci[oó]n del ADN/i
  );
  return coincidencia ? coincidencia[0] : null;
}

function detectarEspecie(pregunta) {
  if (/rat[oó]n|mouse|mus musculus/i.test(pregunta)) return "mouse";
  if (/rata|rattus norvegicus/i.test(pregunta)) return "rat";
  if (/zebrafish|danio rerio|pez cebra/i.test(pregunta)) return "zebrafish";
  if (/mosca|drosophila|fruit fly/i.test(pregunta)) return "fruitfly";
  if (/levadura|yeast|saccharomyces/i.test(pregunta)) return "yeast";
  return "human";
}
