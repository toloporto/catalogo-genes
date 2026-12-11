import { describe, expect, it, vi } from "vitest";
import worker from "../../worker/src/index.js";

const ORIGEN = "https://toloporto.github.io";

function peticion(body, headers = {}) {
  return new Request("https://catalogo-genes-ia.example.workers.dev", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: ORIGEN,
      ...headers
    },
    body: JSON.stringify(body)
  });
}

function entorno(respuestaModelo) {
  return {
    ORIGEN_PERMITIDO: ORIGEN,
    AI: {
      run: vi.fn(async () => ({ response: respuestaModelo }))
    }
  };
}

describe("Worker IA", () => {
  it("responde con Workers AI y normaliza la acción de búsqueda", async () => {
    const env = entorno(
      JSON.stringify({
        respuesta: "BRCA1 participa en la reparación del ADN.",
        accion: "buscar",
        termino: "BRCA1",
        especie: "human"
      })
    );

    const respuesta = await worker.fetch(
      peticion({ pregunta: "Busca BRCA1", idioma: "es" }),
      env
    );
    const datos = await respuesta.json();

    expect(respuesta.status).toBe(200);
    expect(datos).toMatchObject({
      accion: "buscar",
      termino: "BRCA1",
      especie: "human",
      fuente: "workers-ai"
    });
    expect(env.AI.run).toHaveBeenCalledWith(
      "@cf/google/gemma-4-26b-a4b-it",
      expect.objectContaining({ max_tokens: 1536 })
    );
  });

  it("rechaza orígenes no permitidos sin llamar al modelo", async () => {
    const env = entorno("No debería llamarse");

    const respuesta = await worker.fetch(
      peticion(
        { pregunta: "Busca BRCA1" },
        { Origin: "https://ejemplo-no-permitido.test" }
      ),
      env
    );

    expect(respuesta.status).toBe(403);
    expect(env.AI.run).not.toHaveBeenCalled();
  });

  it("rechaza preguntas demasiado largas", async () => {
    const env = entorno("No debería llamarse");

    const respuesta = await worker.fetch(
      peticion({ pregunta: "a".repeat(501) }),
      env
    );

    expect(respuesta.status).toBe(413);
    expect(env.AI.run).not.toHaveBeenCalled();
  });

  it("aplica el límite de preguntas por IP", async () => {
    const env = entorno("No debería llamarse");
    env.RATE_LIMITER = {
      limit: vi.fn(async () => ({ success: false }))
    };

    const respuesta = await worker.fetch(
      peticion(
        { pregunta: "Busca BRCA1" },
        { "CF-Connecting-IP": "203.0.113.10" }
      ),
      env
    );

    expect(respuesta.status).toBe(429);
    expect(env.AI.run).not.toHaveBeenCalled();
  });

  it("acepta texto no JSON del modelo como respuesta", async () => {
    const env = entorno("TP53 es un gen supresor tumoral.");

    const respuesta = await worker.fetch(
      peticion({ pregunta: "Háblame de TP53" }),
      env
    );
    const datos = await respuesta.json();

    expect(respuesta.status).toBe(200);
    expect(datos.respuesta).toContain("TP53");
    expect(datos.fuente).toBe("workers-ai");
  });
});
