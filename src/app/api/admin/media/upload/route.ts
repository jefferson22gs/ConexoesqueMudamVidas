import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/auth/require-admin";
import { isTrustedOriginHeader } from "@/lib/security/csrf";
import { sanitizePlainText } from "@/lib/security/urls";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!isTrustedOriginHeader(origin, host)) {
    return NextResponse.json(
      { error: "Origem não autorizada." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const auth = await requireAdminApi(["owner", "admin", "editor"]);
  if (!auth.ok) {
    return NextResponse.json(
      { error: "Acesso administrativo necessário." },
      { status: auth.status === "forbidden" ? 403 : 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Storage do Supabase não configurado neste ambiente." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const isPublic = formData.get("is_public") === "true";
  const altText = sanitizePlainText(String(formData.get("alt_text") ?? ""), 240);

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Selecione um arquivo de imagem válido." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      { error: "Formato não permitido. Use JPG, PNG, WebP ou AVIF." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "O arquivo deve ter no máximo 5 MB." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (isPublic && altText.length < 3) {
    return NextResponse.json(
      { error: "Informe um texto alternativo descritivo para imagens públicas." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const bucket = isPublic ? "public-media" : "private-media";
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : file.type === "image/avif" ? "avif" : "jpg";
  const storagePath = `${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await adminClient.storage
    .from(bucket)
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: "Não foi possível enviar a imagem para o Storage." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  const publicUrl = isPublic
    ? adminClient.storage.from(bucket).getPublicUrl(storagePath).data.publicUrl
    : null;

  const { data: asset, error: dbError } = await adminClient
    .from("media_assets")
    .insert({
      bucket,
      storage_path: storagePath,
      public_url: publicUrl,
      alt_text: altText,
      mime_type: file.type,
      size_bytes: file.size,
      is_public: isPublic,
    })
    .select("*")
    .single();

  if (dbError) {
    return NextResponse.json(
      { error: "Imagem enviada, mas houve falha ao salvar o registro na biblioteca." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { ok: true, asset },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
