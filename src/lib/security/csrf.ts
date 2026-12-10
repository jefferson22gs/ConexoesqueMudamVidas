import { headers } from "next/headers";
import { getSiteUrl } from "../env";

/**
 * Valida cabeçalho Origin/Referer em mutações (API routes e Server Actions)
 * para mitigação de CSRF compatível com cookies de sessão SSR.
 */
export function isTrustedOriginHeader(
  originHeader: string | null,
  hostHeader: string | null
): boolean {
  if (!originHeader) {
    // Em chamadas same-origin sem Origin (ex.: clientes simples em dev), exige host válido
    return Boolean(hostHeader);
  }

  try {
    const originUrl = new URL(originHeader);
    const configuredSiteOrigin = new URL(getSiteUrl()).origin;
    if (originUrl.origin === configuredSiteOrigin) return true;

    if (hostHeader) {
      const normalizedHost = hostHeader.trim().toLowerCase();
      if (originUrl.host.toLowerCase() === normalizedHost) return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function assertTrustedActionOrigin(): Promise<void> {
  const hdrs = await headers();
  const origin = hdrs.get("origin");
  const host = hdrs.get("x-forwarded-host") ?? hdrs.get("host");
  if (!isTrustedOriginHeader(origin, host)) {
    throw new Error("Origem da requisição não autorizada.");
  }
}
