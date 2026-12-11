import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/auth/require-admin";
import { buildInquiriesCsv } from "@/lib/repositories/inquiries-service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { InquiryRecord } from "@/lib/types/domain";
import { INQUIRY_CATEGORIES, INQUIRY_STATUSES } from "@/lib/validation/schemas";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json(
      { error: "Acesso administrativo necessário." },
      { status: auth.status === "forbidden" ? 403 : 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Banco de dados não configurado." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get("status");
  const categoryFilter = searchParams.get("category");

  let query = supabase
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5000);

  if (statusFilter && (INQUIRY_STATUSES as readonly string[]).includes(statusFilter)) {
    query = query.eq("status", statusFilter);
  }
  if (categoryFilter && (INQUIRY_CATEGORIES as readonly string[]).includes(categoryFilter)) {
    query = query.eq("category", categoryFilter);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json(
      { error: "Não foi possível exportar os contatos." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  const csv = buildInquiriesCsv((data ?? []) as InquiryRecord[]);
  const dateTag = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="contatos-conexao-${dateTag}.csv"`,
      "Cache-Control": "no-store, private",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
