import crypto from "node:crypto";

const EMAIL_LIKE_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_LIKE_PATTERN = /(?:\+?\d[\s().-]*){8,}/;

export function sanitizeExternalUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Permite caminhos internos relativos seguros (sem protocol-relative //)
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function sanitizeHttpsOnlyUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function sanitizeTrackingValue(value: string | null | undefined): string | null {
  if (!value) return null;
  const cleaned = value.trim().slice(0, 100);
  if (!cleaned) return null;
  // Nunca permitir PII (e-mails ou telefones) em parâmetros de rastreio/UTM
  if (EMAIL_LIKE_PATTERN.test(cleaned) || PHONE_LIKE_PATTERN.test(cleaned)) {
    return null;
  }
  const safe = cleaned.replace(/[^a-zA-Z0-9._:/-]/g, "");
  return safe.length > 0 ? safe : null;
}

export interface UtmParams {
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
}

/**
 * Monta URL externa comercial preservando parâmetros obrigatórios (ex.: parceiro=11972 na Literare),
 * inclusive quando UTMs adicionais são informados.
 */
export function buildExternalBookUrl(
  rawBaseUrl: string | null | undefined,
  requiredQueryParams: Record<string, string> = {},
  utmParams?: UtmParams
): string | null {
  const safeUrl = sanitizeHttpsOnlyUrl(rawBaseUrl);
  if (!safeUrl) return null;

  const url = new URL(safeUrl);

  if (utmParams) {
    const entries: Array<[string, string | null | undefined]> = [
      ["utm_source", utmParams.utm_source],
      ["utm_medium", utmParams.utm_medium],
      ["utm_campaign", utmParams.utm_campaign],
      ["utm_content", utmParams.utm_content],
    ];
    for (const [key, val] of entries) {
      const clean = sanitizeTrackingValue(val);
      if (clean && !url.searchParams.has(key)) {
        url.searchParams.set(key, clean);
      }
    }
  }

  // Parâmetros comerciais obrigatórios sempre prevalecem
  for (const [key, value] of Object.entries(requiredQueryParams)) {
    if (key.trim() && value.trim()) {
      url.searchParams.set(key.trim(), value.trim());
    }
  }

  return url.toString();
}

/**
 * Valida número internacional de WhatsApp (10 a 15 dígitos E.164 sem "+")
 * e gera URL wa.me segura com texto contextual codificado.
 * Retorna null quando ausente ou inválido (nunca produz link quebrado).
 */
export function buildWhatsAppUrl(
  rawPhone: string | null | undefined,
  contextText?: string | null
): string | null {
  if (!rawPhone) return null;
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) {
    return null;
  }
  // Evita números repetidos inválidos como 00000000000 ou 99999999999
  if (/^(\d)\1+$/.test(digits)) {
    return null;
  }

  const base = `https://wa.me/${digits}`;
  const cleanText = contextText?.trim().slice(0, 260);
  if (!cleanText) return base;
  return `${base}?text=${encodeURIComponent(cleanText)}`;
}

/**
 * Sanitiza texto para exibição segura, removendo caracteres de controle invisíveis.
 */
export function sanitizePlainText(input: string | null | undefined, maxLength = 4000): string {
  if (!input) return "";
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

/**
 * Protege células CSV contra CSV Formula Injection (=, +, -, @, TAB, CR)
 * e aplica escape RFC 4180.
 */
export function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const normalized = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const formulaUnsafe = /^[\t\r\n ]*[=+\-@]/.test(normalized) || normalized.startsWith("\t");
  const safe = formulaUnsafe ? `'${normalized}` : normalized;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

export function signPreviewToken(
  entityType: string,
  entityId: string,
  expiresAtUnix: number,
  secret: string
): string {
  const payload = `${entityType}:${entityId}:${expiresAtUnix}`;
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

export function verifyPreviewToken(
  entityType: string,
  entityId: string,
  expiresAtUnix: number,
  token: string,
  secret: string,
  nowUnix = Math.floor(Date.now() / 1000)
): boolean {
  if (!token || !secret) return false;
  if (!Number.isFinite(expiresAtUnix) || expiresAtUnix < nowUnix) return false;

  const expected = signPreviewToken(entityType, entityId, expiresAtUnix, secret);
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function hashFingerprint(rawValue: string, salt: string): string {
  return crypto.createHash("sha256").update(`${salt}:${rawValue}`).digest("hex");
}
