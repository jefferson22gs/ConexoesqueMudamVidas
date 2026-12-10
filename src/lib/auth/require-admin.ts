import { redirect } from "next/navigation";
import { isSupabasePublicConfigured } from "../env";
import { createSupabaseServerClient } from "../supabase/server";

export interface AdminSessionResult {
  status: "unconfigured" | "unauthenticated" | "forbidden" | "authorized";
  userId?: string;
  email?: string;
  role?: "admin" | "owner";
}

/**
 * Verifica no servidor a sessão autenticada no Supabase E a autorização explícita
 * na tabela `admin_users`. Usuário autenticado comum NÃO tem acesso administrativo.
 */
export async function getAdminSession(): Promise<AdminSessionResult> {
  if (!isSupabasePublicConfigured()) {
    return { status: "unconfigured" };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { status: "unconfigured" };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { status: "unauthenticated" };
  }

  const { data: adminRow, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id, email, role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !adminRow) {
    return {
      status: "forbidden",
      userId: user.id,
      email: user.email ?? undefined,
    };
  }

  return {
    status: "authorized",
    userId: adminRow.user_id,
    email: adminRow.email,
    role: adminRow.role === "owner" ? "owner" : "admin",
  };
}

export async function requireAdminOrRedirect(): Promise<{
  userId: string;
  email: string;
  role: "admin" | "owner";
}> {
  const session = await getAdminSession();
  if (session.status === "unconfigured" || session.status === "unauthenticated") {
    redirect("/admin/login");
  }
  if (session.status === "forbidden") {
    redirect("/admin/login?erro=sem_permissao");
  }
  return {
    userId: session.userId!,
    email: session.email!,
    role: session.role!,
  };
}

export async function requireAdminApi() {
  const session = await getAdminSession();
  if (session.status !== "authorized") {
    return { ok: false as const, status: session.status };
  }
  return {
    ok: true as const,
    userId: session.userId!,
    email: session.email!,
    role: session.role!,
  };
}
