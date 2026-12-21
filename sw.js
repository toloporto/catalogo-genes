// sw.js
// Service Worker del Catálogo de genes.
// Cachea archivos estáticos y sirve offline cuando la red falla.
// Al modificar archivos, incrementa CACHE_NAME para invalidar la caché.

const CACHE_NAME = "catalogo-genes-v40";

const ARCHIVOS_CACHE = [
  "./",
  "./index.html",
  "./estilos.css",
  "./app.js",
  "./ia.js",
  "./graficos.js",
  "./i18n.js",
  "./utils.js",
  "./favicon.svg",
  "./manifest.json",
  "./iconos/icon-192.png",
  "./iconos/icon-512.png",
  "./iconos/icon-maskable-512.png",
  "./datos/genes-ejemplo.json"
];

// Instalación: cachear archivos estáticos
self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ARCHIVOS_CACHE))
  );
  self.skipWaiting();
});

// Activación: borrar cachés antiguas
self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys().then((claves) =>
      Promise.all(
        claves
          .filter((clave) => clave !== CACHE_NAME)
          .map((clave) => caches.delete(clave))
      )
    )
  );
  self.clients.claim();
});

// Fetch: red primero y caché como respaldo offline.
self.addEventListener("fetch", (evento) => {
  const url = new URL(evento.request.url);

  // No interceptar peticiones a otros orígenes (APIs externas como
  // MyGene.info, ClinVar, AlphaFold, Reactome o Ensembl VEP) ni al backend IA
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) {
    return;
  }

  // Solo interceptar peticiones GET
  if (evento.request.method !== "GET") {
    return;
  }

  // Red primero: con conexión siempre se sirve la versión publicada;
  // la caché solo entra si la red falla (uso offline).
  evento.respondWith(
    fetch(evento.request)
      .then((respuestaRed) => {
        if (respuestaRed.ok) {
          const copia = respuestaRed.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(evento.request, copia);
          });
        }
        return respuestaRed;
      })
      .catch(async () => {
        const respuestaCache = await caches.match(evento.request);
        if (respuestaCache) return respuestaCache;
        if (evento.request.mode === "navigate") {
          return caches.match("./index.html");
        }
        if (url.pathname.endsWith(".json")) {
          return caches.match("./datos/genes-ejemplo.json");
        }
        return Response.error();
      })
  );
});
