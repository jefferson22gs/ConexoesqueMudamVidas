/* Service Worker leve — Conexões que Mudam Vidas
 * Regras estritas de segurança:
 * - Jamais armazena em cache /admin, /api, /auth ou prévias protegidas
 * - Jamais armazena métodos não-GET ou respostas com no-store / private / Set-Cookie
 * - Fornece página /offline honesta quando não há conexão
 */

const CACHE_NAME = "conexoes-public-v1";
const PRECACHE_ASSETS = ["/offline", "/icon.svg", "/icons/icon-192.png"];
const FORBIDDEN_PREFIXES = ["/admin", "/api", "/auth"];

function isAllowedPath(url) {
  const pathname = url.pathname.toLowerCase();
  for (const prefix of FORBIDDEN_PREFIXES) {
    if (pathname === prefix || pathname.startsWith(prefix + "/")) {
      return false;
    }
  }
  const search = url.search.toLowerCase();
  if (search.includes("preview=") || search.includes("token=")) {
    return false;
  }
  return true;
}

function canCacheResponse(request, response, url) {
  if (request.method !== "GET") return false;
  if (!response || response.status !== 200 || response.type !== "basic") return false;
  if (!isAllowedPath(url)) return false;
  if (response.headers.has("set-cookie")) return false;
  const cc = (response.headers.get("cache-control") || "").toLowerCase();
  if (cc.includes("no-store") || cc.includes("private")) return false;
  return true;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!isAllowedPath(url)) return;

  // Navegação de páginas públicas: network-first com fallback honesto /offline
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (canCacheResponse(request, response, url)) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const offlinePage = await caches.match("/offline");
          return (
            offlinePage ||
            new Response("Sem conexão no momento.", {
              status: 503,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            })
          );
        })
    );
    return;
  }

  // Ativos estáticos públicos (imagens, ícones, bundles Next)
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/images/") ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (canCacheResponse(request, response, url)) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
      )
    );
  }
});
