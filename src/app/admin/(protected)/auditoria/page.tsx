import { requireRoleOrRedirect } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AuditLogRecord } from "@/lib/types/domain";

export default async function AdminAuditoriaPage() {
  await requireRoleOrRedirect(["owner", "admin"]);
  const supabase = await createSupabaseServerClient();

  const { data } = supabase
    ? await supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100)
    : { data: [] };

  const logs = (data ?? []) as AuditLogRecord[];

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <h1 className="font-editorial text-3xl font-semibold text-ink">
          Auditoria de alterações
        </h1>
        <p className="mt-1 text-sm text-muted">
          Registro somente leitura das 100 alterações administrativas mais recentes
          (sem dados pessoais de visitantes).
        </p>
      </div>

      {logs.length === 0 ? (
        <div className="rounded-[12px] border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
          Nenhum registro de auditoria ainda.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[12px] border border-border-subtle bg-surface">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle bg-canvas/70 text-xs font-semibold text-muted uppercase">
                <th className="px-4 py-3">Data / Hora</th>
                <th className="px-4 py-3">Responsável</th>
                <th className="px-4 py-3">Ação</th>
                <th className="px-4 py-3">Entidade</th>
                <th className="px-4 py-3">ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 text-xs text-muted whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString("pt-BR", {
                      timeZone: "America/Sao_Paulo",
                    })}
                  </td>
                  <td className="px-4 py-3 font-medium text-ink">
                    {log.actor_email}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full border border-border-subtle bg-canvas px-2.5 py-0.5 text-xs font-medium text-ink">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{log.entity_type}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">
                    {log.entity_id}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
