import type { SupabaseClient } from "@supabase/supabase-js";
import type { AdminIdentity } from "./require-admin";

/**
 * Grava um registro mínimo na tabela `audit_logs` usando a sessão autenticada.
 * Importante: NÃO usa `.select()` após `.insert()`, pois o papel `editor` possui
 * permissão RLS de INSERT (para o próprio actor_id), mas não de SELECT em `audit_logs`.
 */
export async function recordAudit(
  supabase: SupabaseClient,
  admin: Pick<AdminIdentity, "userId" | "email">,
  action: string,
  entityType: string,
  entityId: string
): Promise<void> {
  try {
    const { error } = await supabase.from("audit_logs").insert({
      actor_id: admin.userId,
      actor_email: admin.email,
      action,
      entity_type: entityType,
      entity_id: entityId,
    });
    if (error) {
      console.error("[audit_logs] falha ao gravar auditoria", {
        code: error.code,
        entityType,
        action,
      });
    }
  } catch {
    console.error("[audit_logs] exceção ao gravar auditoria", {
      entityType,
      action,
    });
  }
}
