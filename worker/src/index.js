// Worker serverless del asistente IA del catálogo de genes.
//
// Proveedor principal: Cloudflare Workers AI mediante el binding AI
// (sin clave API externa). Como alternativa se pueden configurar
// GEMINI_API_KEY u OPENAI_API_KEY como secretos de Wrangler.
// Sin proveedor disponible, el cliente usa sus reglas locales.

const MAX_PREGUNTA = 500;
const MAX_CUERPO = 4096;
const MAX_TOKENS_RESPUESTA = 350;
// Gemma 4 razona antes de responder: necesita margen para no agotar
// el límite en el razonamiento interno y devolver contenido vacío.
const MAX_TOKENS_WORKERS_AI = 1536;
const MODELO_WORKERS_AI = "@cf/google/gemma-4-26b-a4b-it";
const ESPECIES = ["human", "mouse", "rat", "zebrafish", "fruitfly", "yeast"];

export default {
  async fetch(request, env) {
    const origenPermitido = env.ORIGEN_PERMITIDO || "https://toloporto.github.io";
    const origen = request.headers.get("Origin") || "";
    const origenLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origen);
    const origenValido = origen === origenPermitido || origenLocal;

    const cabecerasCORS = {
      "Access-Control-Allow-Origin": origenValido ? origen : origenPermitido,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json",
      Vary: "Origin"
    };

    const json = (datos, status = 200) =>
      new Response(JSON.stringify(datos), { status, headers: cabecerasCORS });

    if (request.method === "OPTIONS") {
      return origenValido
        ? new Response(null, { headers: cabecerasCORS })
        : json({ error: "Origen no permitido" }, 403);
    }

    if (request.method !== "POST") {
      return json({ error: "Método no permitido" }, 405);
    }

    if (!origenValido) {
      return json({ error: "Origen no permitido" }, 403);
    }

    if (env.RATE_LIMITER) {
      const ip = request.headers.get("CF-Connecting-IP") || "sin-ip";
      const { success } = await env.RATE_LIMITER.limit({ key: ip });
      if (!success) {
        return json({ error: "Demasiadas preguntas. Inténtalo en un minuto." }, 429);
      }
    }

    const longitud = Number(request.headers.get("Content-Length") || 0);
    if (longitud > MAX_CUERPO) {
      return json({ error: "Pregunta demasiado larga" }, 413);
    }

    let pregunta;
    let idioma = "es";
    try {
      const body = await request.json();
      pregunta = (body.pregunta || "").toString().trim();
      idioma = ["en", "gl"].includes(body.idioma) ? body.idioma : "es";
    } catch {
      return json({ error: "JSON inválido" }, 400);
    }

    if (!pregunta) {
      return json({ error: "Falta la pregunta" }, 400);
    }

    if (pregunta.length > MAX_PREGUNTA) {
      return json({ error: "Pregunta demasiado larga" }, 413);
    }

    try {
      if (env.AI) {
        return json(await llamarWorkersAI(pregunta, idioma, env));
      }

      if (env.GEMINI_API_KEY) {
        return json(await llamarGemini(pregunta, idioma, env));
      }

      if (env.OPENAI_API_KEY) {
        return json(await llamarOpenAI(pregunta, idioma, env));
      }

      return json(
        {
          respuesta:
            idioma === "en"
              ? "The AI backend has no provider configured. The local demo mode is used instead."
              : idioma === "gl"
                ? "O backend IA non ten provedor configurado. Úsase o modo demo local."
                : "El backend IA no tiene proveedor configurado. Se usa el modo demo local.",
          accion: null,
          fuente: "backend"
        },
        503
      );
    } catch (error) {
      console.error("Error del proveedor IA:", error);
      return json(
        {
          respuesta:
            idioma === "en"
              ? "The AI backend failed. The local demo mode is used instead."
              : idioma === "gl"
                ? "O backend IA fallou. Úsase o modo demo local."
                : "El backend IA falló. Se usa el modo demo local.",
          accion: null,
          fuente: "backend"
        },
        502
      );
    }
  }
};

const INSTRUCCIONES = {
  es:
    "Eres un asistente bioinformático. Responde en español, con precisión y sin inventar datos. Si no estás seguro, dilo. Responde solo con JSON válido con esta forma: {\"respuesta\":\"texto breve\",\"accion\":\"buscar\" o null,\"termino\":\"término de búsqueda\" o null,\"especie\":\"human|mouse|rat|zebrafish|fruitfly|yeast\"}. Propón buscar solo cuando la pregunta pida genes o una búsqueda concreta.",
  gl:
    "Es un asistente bioinformático. Responde en galego, con precisión e sen inventar datos. Se non estás seguro, dio. Responde só con JSON válido con esta forma: {\"respuesta\":\"texto breve\",\"accion\":\"buscar\" ou null,\"termino\":\"termo de busca\" ou null,\"especie\":\"human|mouse|rat|zebrafish|fruitfly|yeast\"}. Propón buscar só cando a pregunta pida xenes ou unha busca concreta.",
  en:
    "You are a bioinformatics assistant. Answer in English, accurately and without making up data. If you are unsure, say so. Reply only with valid JSON in this shape: {\"respuesta\":\"short text\",\"accion\":\"buscar\" or null,\"termino\":\"search term\" or null,\"especie\":\"human|mouse|rat|zebrafish|fruitfly|yeast\"}. Suggest a search only when the question asks for genes or a specific search."
};

async function llamarWorkersAI(pregunta, idioma, env) {
  const datos = await env.AI.run(env.WORKERS_AI_MODEL || MODELO_WORKERS_AI, {
    messages: [
      { role: "system", content: INSTRUCCIONES[idioma] },
      { role: "user", content: pregunta }
    ],
    max_tokens: MAX_TOKENS_WORKERS_AI,
    temperature: 0.2,
    response_format: { type: "json_object" }
  });

  const texto =
    datos.choices?.[0]?.message?.content ||
    datos.response ||
    datos.result?.response ||
    "";

  return normalizarRespuesta(texto, pregunta, idioma, "workers-ai");
}

async function llamarGemini(pregunta, idioma, env) {
  const modelo = env.GEMINI_MODEL || "gemini-3.8-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`;

  const respuesta = await fetch(url, {
    method: "POST",
    headers: {
      "x-goog-api-key": env.GEMINI_API_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: INSTRUCCIONES[idioma] }] },
      contents: [{ parts: [{ text: pregunta }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: MAX_TOKENS_RESPUESTA,
        responseMimeType: "application/json"
      }
    }),
    signal: AbortSignal.timeout(20000)
  });

  if (!respuesta.ok) {
    throw new Error(`Gemini HTTP ${respuesta.status}`);
  }

  const datos = await respuesta.json();
  const texto =
    datos.candidates?.[0]?.content?.parts?.map((parte) => parte.text || "").join("") || "";

  return normalizarRespuesta(texto, pregunta, idioma, "gemini");
}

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
      temperature: 0.2,
      max_tokens: MAX_TOKENS_RESPUESTA,
      response_format: { type: "json_object" }
    }),
    signal: AbortSignal.timeout(20000)
  });

  if (!respuesta.ok) {
    throw new Error(`OpenAI HTTP ${respuesta.status}`);
  }

  const datos = await respuesta.json();
  const texto = datos.choices?.[0]?.message?.content || "";

  return normalizarRespuesta(texto, pregunta, idioma, "openai");
}

function normalizarRespuesta(texto, pregunta, idioma, fuente) {
  let datos = null;
  try {
    const inicio = texto.indexOf("{");
    const fin = texto.lastIndexOf("}");
    if (inicio >= 0 && fin > inicio) {
      datos = JSON.parse(texto.slice(inicio, fin + 1));
    }
  } catch {
    datos = null;
  }

  const respuesta =
    typeof datos?.respuesta === "string" && datos.respuesta.trim()
      ? datos.respuesta.trim().slice(0, 2000)
      : texto.trim().slice(0, 2000) || sinRespuesta(idioma);

  const termino =
    typeof datos?.termino === "string" && datos.termino.trim()
      ? datos.termino.trim().slice(0, 80)
      : detectarTermino(pregunta);

  const especie = ESPECIES.includes(datos?.especie)
    ? datos.especie
    : detectarEspecie(pregunta);

  return {
    respuesta,
    accion: datos?.accion === "buscar" && termino ? "buscar" : detectarAccion(pregunta, termino),
    termino,
    especie,
    fuente
  };
}

function sinRespuesta(idioma) {
  return idioma === "en" ? "No answer." : idioma === "gl" ? "Sen resposta." : "Sin respuesta.";
}

function detectarAccion(pregunta, termino) {
  return termino && /\b(busca|buscar|encuentra|search|find)\b/i.test(pregunta)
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
