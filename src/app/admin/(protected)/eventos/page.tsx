import Link from "next/link";
import { upsertEventAction } from "@/app/admin/actions";
import { getSupabaseSecretKey } from "@/lib/env";
import { signPreviewToken } from "@/lib/security/urls";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  EditorialNoteRecord,
  EventAudienceType,
  EventRecord,
  EventType,
  PillarRecord,
  ProgramAreaRecord,
} from "@/lib/types/domain";
import { EVENT_AUDIENCE_TYPES, EVENT_TYPES } from "@/lib/validation/schemas";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const EVENT_TYPE_LABELS: Record<EventType, string> = {
  encontro: "Encontro",
  palestra: "Palestra",
  roda_de_conversa: "Roda de conversa",
  networking: "Networking",
  lancamento: "Lançamento de livro",
  feira: "Feira ou exposição",
  acao_social: "Ação social",
  outro: "Outro formato",
};

const AUDIENCE_LABELS: Record<EventAudienceType, string> = {
  geral: "Público geral",
  mulheres: "Mulheres",
  empreendedores: "Empreendedores",
  profissionais: "Profissionais",
  estudantes: "Estudantes",
  casais: "Casais",
};

function buildPreviewHref(id: string): string | null {
  const secret = getSupabaseSecretKey();
  if (!secret) return null;
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = signPreviewToken("event", id, exp, secret);
  return `/admin/previa/event/${id}?exp=${exp}&token=${encodeURIComponent(token)}`;
}

export default async function AdminEventosPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const [eventsRes, notesRes, pillarsRes, areasRes] = supabase
    ? await Promise.all([
        supabase
          .from("events")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("editorial_notes")
          .select("*")
          .eq("entity_type", "event"),
        supabase
          .from("pillars")
          .select("id, title")
          .order("sort_order", { ascending: true }),
        supabase
          .from("program_areas")
          .select("id, title")
          .order("sort_order", { ascending: true }),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }];

  const events = (eventsRes.data ?? []) as EventRecord[];
  const pillars = (pillarsRes.data ?? []) as Pick<PillarRecord, "id" | "title">[];
  const areas = (areasRes.data ?? []) as Pick<ProgramAreaRecord, "id" | "title">[];
  const notesMap = new Map(
    ((notesRes.data ?? []) as EditorialNoteRecord[]).map((n) => [
      n.entity_id,
      n.internal_notes,
    ])
  );

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <h1 className="font-editorial text-3xl font-semibold text-ink">
          Encontros, eventos e convidados
        </h1>
        <p className="mt-1 text-sm text-muted">
          Cadastre encontros presenciais ou online, palestras, rodas de conversa,
          lançamentos e ações. Publique somente quando dados e datas estiverem
          confirmados.
        </p>
        {query.salvo === "1" ? (
          <p role="status" className="mt-3 text-sm font-medium text-success">
            Evento salvo com sucesso.
          </p>
        ) : null}
        {typeof query.erro === "string" ? (
          <p role="alert" className="mt-3 text-sm font-medium text-danger">
            {query.erro}
          </p>
        ) : null}
      </div>

      <details className="rounded-[12px] border border-gold bg-surface p-6">
        <summary className="cursor-pointer font-editorial text-2xl font-semibold text-ink">
          + Criar novo evento ou encontro
        </summary>
        <form action={upsertEventAction} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input name="title" required placeholder="Título do evento" className="editorial-input" />
            <input name="slug" required placeholder="slug-do-evento" className="editorial-input" />
            <select name="event_type" defaultValue="encontro" className="editorial-input">
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {EVENT_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
            <select name="audience_type" defaultValue="geral" className="editorial-input">
              {EVENT_AUDIENCE_TYPES.map((aud) => (
                <option key={aud} value={aud}>
                  {AUDIENCE_LABELS[aud]}
                </option>
              ))}
            </select>
            <select name="pillar_id" defaultValue="" className="editorial-input">
              <option value="">Pilar relacionado (opcional)</option>
              {pillars.map((pil) => (
                <option key={pil.id} value={pil.id}>
                  {pil.title}
                </option>
              ))}
            </select>
            <select name="program_area_id" defaultValue="" className="editorial-input">
              <option value="">Frente do movimento (opcional)</option>
              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.title}
                </option>
              ))}
            </select>
            <select name="event_status" defaultValue="planejamento" className="editorial-input">
              <option value="planejamento">Em planejamento</option>
              <option value="confirmado">Confirmado</option>
              <option value="encerrado">Encerrado</option>
              <option value="cancelado">Cancelado</option>
            </select>
            <select name="participation_mode" defaultValue="interesse" className="editorial-input">
              <option value="interesse">Captação de interesse (Tenho interesse)</option>
              <option value="inscricao_externa">Inscrição externa (Inscrever-se)</option>
              <option value="informativo">Apenas informativo</option>
            </select>
            <input name="organizer" required defaultValue="Conexão que Muda Vidas" placeholder="Organização" className="editorial-input" />
            <input name="guests" placeholder="Convidados confirmados (opcional)" className="editorial-input" />
            <select name="delivery_format" defaultValue="" className="editorial-input">
              <option value="">Formato ainda em definição</option>
              <option value="presencial">Presencial</option>
              <option value="online">Online</option>
              <option value="hibrido">Híbrido</option>
            </select>
            <input name="timezone" defaultValue="America/Sao_Paulo" className="editorial-input" />
            <input name="venue" placeholder="Local (opcional)" className="editorial-input" />
            <input name="city" placeholder="Cidade (opcional)" className="editorial-input" />
            <input name="starts_at" placeholder="Início ISO (ex.: 2027-03-15T19:00:00-03:00)" className="editorial-input" />
            <input name="ends_at" placeholder="Fim ISO (opcional)" className="editorial-input" />
            <input name="external_registration_url" type="url" placeholder="Link de inscrição externa (https://...)" className="editorial-input sm:col-span-2" />
          </div>
          <textarea name="description" required rows={3} placeholder="Descrição do encontro" className="editorial-input" />
          <textarea name="internal_notes" rows={2} placeholder="Notas internas privadas" className="editorial-input" />
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="is_published" className="h-4 w-4 accent-[#1A1816]" />
            Publicar na agenda pública
          </label>
          <div>
            <button type="submit" className="btn-primary text-sm">
              Criar evento
            </button>
          </div>
        </form>
      </details>

      {events.map((ev) => {
        const previewHref = buildPreviewHref(ev.id);
        return (
          <form
            key={ev.id}
            action={upsertEventAction}
            className="space-y-4 rounded-[12px] border border-border-subtle bg-surface p-6"
          >
            <input type="hidden" name="id" value={ev.id} />
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-ink">
                  {ev.title}
                </h2>
                <p className="text-xs text-muted">
                  /eventos/{ev.slug} · {ev.is_published ? "Publicado" : "Rascunho privado"}
                </p>
              </div>
              {previewHref ? (
                <Link
                  href={previewHref}
                  className="btn-secondary min-h-[38px] px-3 py-1.5 text-xs"
                >
                  Prévia protegida
                </Link>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input name="title" required defaultValue={ev.title} className="editorial-input" />
              <input name="slug" required defaultValue={ev.slug} className="editorial-input" />
              <select name="event_type" defaultValue={ev.event_type ?? "encontro"} className="editorial-input">
                {EVENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {EVENT_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
              <select name="audience_type" defaultValue={ev.audience_type} className="editorial-input">
                {EVENT_AUDIENCE_TYPES.map((aud) => (
                  <option key={aud} value={aud}>
                    {AUDIENCE_LABELS[aud]}
                  </option>
                ))}
              </select>
              <select name="pillar_id" defaultValue={ev.pillar_id ?? ""} className="editorial-input">
                <option value="">Sem pilar</option>
                {pillars.map((pil) => (
                  <option key={pil.id} value={pil.id}>
                    {pil.title}
                  </option>
                ))}
              </select>
              <select name="program_area_id" defaultValue={ev.program_area_id ?? ""} className="editorial-input">
                <option value="">Sem frente</option>
                {areas.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.title}
                  </option>
                ))}
              </select>
              <select name="event_status" defaultValue={ev.event_status} className="editorial-input">
                <option value="planejamento">Em planejamento</option>
                <option value="confirmado">Confirmado</option>
                <option value="encerrado">Encerrado</option>
                <option value="cancelado">Cancelado</option>
              </select>
              <select name="participation_mode" defaultValue={ev.participation_mode} className="editorial-input">
                <option value="interesse">Tenho interesse</option>
                <option value="inscricao_externa">Inscrever-se (externo)</option>
                <option value="informativo">Informativo</option>
              </select>
              <input name="organizer" required defaultValue={ev.organizer} className="editorial-input" />
              <input name="guests" defaultValue={ev.guests ?? ""} placeholder="Convidados" className="editorial-input" />
              <select name="delivery_format" defaultValue={ev.delivery_format ?? ""} className="editorial-input">
                <option value="">Formato indefinido</option>
                <option value="presencial">Presencial</option>
                <option value="online">Online</option>
                <option value="hibrido">Híbrido</option>
              </select>
              <input name="timezone" defaultValue={ev.timezone} className="editorial-input" />
              <input name="venue" defaultValue={ev.venue ?? ""} placeholder="Local" className="editorial-input" />
              <input name="city" defaultValue={ev.city ?? ""} placeholder="Cidade" className="editorial-input" />
              <input name="starts_at" defaultValue={ev.starts_at ?? ""} placeholder="Início ISO" className="editorial-input" />
              <input name="ends_at" defaultValue={ev.ends_at ?? ""} placeholder="Fim ISO" className="editorial-input" />
              <input name="external_registration_url" type="url" defaultValue={ev.external_registration_url ?? ""} placeholder="URL de inscrição" className="editorial-input sm:col-span-2" />
            </div>

            <textarea name="description" required rows={3} defaultValue={ev.description} className="editorial-input" />
            <textarea
              name="internal_notes"
              rows={2}
              defaultValue={notesMap.get(ev.id) ?? ""}
              placeholder="Notas internas privadas"
              className="editorial-input bg-canvas/50"
            />

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
              <div className="flex flex-wrap items-center gap-5 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_published" defaultChecked={ev.is_published} className="h-4 w-4 accent-[#1A1816]" />
                  Publicado
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_archived" defaultChecked={ev.is_archived} className="h-4 w-4 accent-[#1A1816]" />
                  Arquivado
                </label>
                <label className="inline-flex items-center gap-2">
                  Ordem:
                  <input name="sort_order" type="number" defaultValue={ev.sort_order} className="editorial-input w-20" />
                </label>
              </div>
              <button type="submit" className="btn-primary text-sm">
                Salvar evento
              </button>
            </div>
          </form>
        );
      })}
    </div>
  );
}
