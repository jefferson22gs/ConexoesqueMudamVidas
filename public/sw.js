/* Service Worker v2 — Conexões que Mudam Vidas
 * Regras estritas de segurança:
 * - Jamais armazena em cache /admin, /api, /auth ou prévias protegidas (preview=, token=)
 * - Jamais armazena métodos não-GET ou respostas com no-store / private / Set-Cookie / status != 200
 * - Não executa skipWaiting() automático no install: aguarda mensagem SKIP_WAITING do cliente
 * - Fornece página /offline honesta quando não há conexão e a rota não está em cache
 */

const VERSION = "v2";
const STATIC_CACHE = `conexoes-static-${VERSION}`;
const PAGES_CACHE = `conexoes-pages-${VERSION}`;
const IMAGES_CACHE = `conexoes-images-${VERSION}`;
const ACTIVE_CACHES = [STATIC_CACHE, PAGES_CACHE, IMAGES_CACHE];

const MAX_IMAGE_ENTRIES = 60;
const NAV_TIMEOUT_MS = 4000;

const PRECACHE_ASSETS = [
  "/offline",
  "/manifest.webmanifest",
  "/icon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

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

function isNextRscRequest(request, url) {
  return (
    request.headers.get("RSC") === "1" ||
    request.headers.has("Next-Router-Prefetch") ||
    url.searchParams.has("_rsc")
  );
}

function isStaticAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    /\.(?:woff2?|ttf|otf)$/i.test(pathname)
  );
}

function isImageAsset(pathname) {
  return (
    pathname.startsWith("/images/") ||
    pathname.startsWith("/icons/") ||
    pathname.startsWith("/splash/") ||
    pathname.startsWith("/screenshots/") ||
    pathname === "/_next/image"
  );
}

async function pruneCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.length - maxEntries;
  await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)));
}

async function handleNavigation(event, url) {
  const { request } = event;

  const networkPromise = (async () => {
    const preload = event.preloadResponse
      ? await event.preloadResponse.catch(() => null)
      : null;
    const response = preload || (await fetch(request));
    if (canCacheResponse(request, response, url)) {
      const copy = response.clone();
      caches.open(PAGES_CACHE).then((cache) => cache.put(request, copy));
    }
    return response;
  })();

  // Evita rejeição não tratada caso o timeout vença a corrida antes da rede falhar
  networkPromise.catch(() => {});

  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error("navigation-timeout")), NAV_TIMEOUT_MS);
  });

  try {
    const response = await Promise.race([networkPromise, timeoutPromise]);
    clearTimeout(timeoutId);
    return response;
  } catch {
    clearTimeout(timeoutId);
    const pagesCache = await caches.open(PAGES_CACHE);
    const cachedPage =
      (await pagesCache.match(request)) ||
      (await pagesCache.match(url.pathname));
    if (cachedPage) return cachedPage;

    const offlinePage = await caches.match("/offline");
    return (
      offlinePage ||
      new Response("Sem conexão no momento.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      })
    );
  }
}

async function handleStaticAsset(request, url) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (canCacheResponse(request, response, url)) {
    cache.put(request, response.clone());
  }
  return response;
}

async function handleImageAsset(event, url) {
  const { request } = event;
  const cache = await caches.open(IMAGES_CACHE);
  const cached = await cache.match(request);

  const networkUpdate = fetch(request)
    .then(async (response) => {
      if (canCacheResponse(request, response, url)) {
        await cache.put(request, response.clone());
        await pruneCache(IMAGES_CACHE, MAX_IMAGE_ENTRIES);
      }
      return response;
    })
    .catch(() => null);

  if (cached) {
    event.waitUntil(networkUpdate);
    return cached;
  }

  const fresh = await networkUpdate;
  if (fresh) return fresh;

  return new Response("", { status: 504 });
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) => key.startsWith("conexoes-") && !ACTIVE_CACHES.includes(key)
          )
          .map((key) => caches.delete(key))
      );

      if (self.registration.navigationPreload) {
        await self.registration.navigationPreload.enable().catch(() => {});
      }

      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!isAllowedPath(url)) return;
  if (isNextRscRequest(request, url)) return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(event, url));
    return;
  }

  if (isStaticAsset(url.pathname)) {
    event.respondWith(handleStaticAsset(request, url));
    return;
  }

  if (isImageAsset(url.pathname)) {
    event.respondWith(handleImageAsset(event, url));
  }
});
