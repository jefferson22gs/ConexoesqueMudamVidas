/**
 * Política pura de cache do Service Worker da PWA.
 * Garante que rotas administrativas, autenticação, contatos/APIs, prévias
 * e requisições de escrita jamais sejam armazenadas em cache.
 */

const FORBIDDEN_PREFIXES = ["/admin", "/api", "/auth"];

export function isPathAllowedInSwCache(pathname: string, search = ""): boolean {
  const normalized = pathname.toLowerCase();
  for (const prefix of FORBIDDEN_PREFIXES) {
    if (normalized === prefix || normalized.startsWith(`${prefix}/`)) {
      return false;
    }
  }
  if (search.toLowerCase().includes("preview=") || search.toLowerCase().includes("token=")) {
    return false;
  }
  return true;
}

export function shouldCacheResponse(params: {
  method: string;
  pathname: string;
  search?: string;
  status: number;
  cacheControlHeader?: string | null;
  hasSetCookieHeader?: boolean;
}): boolean {
  if (params.method.toUpperCase() !== "GET") return false;
  if (params.status !== 200) return false;
  if (!isPathAllowedInSwCache(params.pathname, params.search ?? "")) return false;
  if (params.hasSetCookieHeader) return false;

  const cc = (params.cacheControlHeader ?? "").toLowerCase();
  if (cc.includes("no-store") || cc.includes("private")) {
    return false;
  }

  return true;
}
