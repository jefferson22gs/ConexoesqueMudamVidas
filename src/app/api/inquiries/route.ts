import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseSecretKey } from "@/lib/env";
import {
  createResendNotifier,
  createSupabaseInquiryPersistence,
  processInquirySubmission,
} from "@/lib/repositories/inquiries-service";
import { isTrustedOriginHeader } from "@/lib/security/csrf";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!isTrustedOriginHeader(origin, host)) {
    return NextResponse.json(
      {
        ok: false,
        code: "FORBIDDEN_ORIGIN",
        message: "Origem da requisição não permitida.",
      },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_JSON",
        message: "Formato de envio inválido.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Usa apenas IP transitório para gerar hash sem armazenar IP bruto nem PII
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";

  const result = await processInquirySubmission({
    rawPayload: body,
    clientFingerprint: ip,
    persistence: createSupabaseInquiryPersistence(),
    notifier: createResendNotifier(),
    rateLimitSalt: getSupabaseSecretKey()?.slice(0, 16) ?? "conexoes-local-salt",
  });

  return NextResponse.json(result, {
    status: result.status,
    headers: { "Cache-Control": "no-store" },
  });
}
