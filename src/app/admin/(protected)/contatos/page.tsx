import Link from "next/link";
import { updateInquiryAdminAction } from "@/app/admin/actions";
import { requireRoleOrRedirect } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  INQUIRY_CATEGORY_LABELS,
  INQUIRY_STATUS_LABELS,
  PARTNERSHIP_TYPE_LABELS,
  type BookRecord,
  type EventRecord,
  type InquiryCategory,
  type InquiryRecord,
  type InquiryStatus,
  type MentorshipRecord,
  type ProjectRecord,
  type SocialActionRecord,
} from "@/lib/types/domain";
import { INQUIRY_CATEGORIES, INQUIRY_STATUSES } from "@/lib/validation/schemas";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminContatosPage({ searchParams }: PageProps) {
  await requireRoleOrRedirect(["owner", "admin"]);
  const query = await searchParams;

  const statusFilter =
    typeof query.status === "string" &&
    (INQUIRY_STATUSES as readonly string[]).includes(query.status)
      ? (query.status as InquiryStatus)
      : "";

  const rawCategory =
    typeof query.category === "string"
      ? query.category
      : typeof query.categoria === "string"
        ? query.categoria
        : "";
  const categoryFilter = (INQUIRY_CATEGORIES as readonly string[]).includes(
    rawCategory
  )
    ? (rawCategory as InquiryCategory)
    : "";

  const searchQuery =
    typeof query.q === "string" ? query.q.trim().slice(0, 100) : "";
  const bookFilter = typeof query.book_id === "string" ? query.book_id : "";
  const mentorshipFilter =
    typeof query.mentorship_id === "string" ? query.mentorship_id : "";
  const projectFilter =
    typeof query.project_id === "string" ? query.project_id : "";

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  let inquiriesQuery = supabase
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (statusFilter) inquiriesQuery = inquiriesQuery.eq("status", statusFilter);
  if (categoryFilter) {
    inquiriesQuery = inquiriesQuery.eq("category", categoryFilter);
  }
  if (bookFilter) inquiriesQuery = inquiriesQuery.eq("book_id", bookFilter);
  if (mentorshipFilter) {
    inquiriesQuery = inquiriesQuery.eq("mentorship_id", mentorshipFilter);
  }
  if (projectFilter) {
    inquiriesQuery = inquiriesQuery.eq("project_id", projectFilter);
  }
  if (searchQuery) {
    // Escapa caracteres especiais de filtro PostgREST antes de usar ilike
    const safePattern = searchQuery.replace(/[,%*()]/g, "").trim();
    if (safePattern) {
      inquiriesQuery = inquiriesQuery.or(
        `name.ilike.%${safePattern}%,email.ilike.%${safePattern}%,organization.ilike.%${safePattern}%`
      );
    }
  }

  const [
    inquiriesRes,
    booksRes,
    mentorshipsRes,
    projectsRes,
    eventsRes,
    socialActionsRes,
  ] = await Promise.all([
    inquiriesQuery,
    supabase.from("books").select("id, title"),
    supabase.from("mentorships").select("id, title"),
    supabase.from("projects").select("id, title"),
    supabase.from("events").select("id, title"),
    supabase.from("social_actions").select("id, title"),
  ]);

  const inquiries = (inquiriesRes.data ?? []) as InquiryRecord[];
  const books = (booksRes.data ?? []) as Pick<BookRecord, "id" | "title">[];
  const mentorships = (mentorshipsRes.data ?? []) as Pick<
    MentorshipRecord,
    "id" | "title"
  >[];
  const projects = (projectsRes.data ?? []) as Pick<
    ProjectRecord,
    "id" | "title"
  >[];
  const events = (eventsRes.data ?? []) as Pick<EventRecord, "id" | "title">[];
  const socialActions = (socialActionsRes.data ?? []) as Pick<
    SocialActionRecord,
    "id" | "title"
  >[];

  const bookMap = new Map(books.map((b) => [b.id, b.title]));
  const mentorshipMap = new Map(mentorships.map((m) => [m.id, m.title]));
  const projectMap = new Map(projects.map((p) => [p.id, p.title]));
  const eventMap = new Map(events.map((e) => [e.id, e.title]));
  const socialActionMap = new Map(socialActions.map((s) => [s.id, s.title]));

  const exportParams = new URLSearchParams();
  if (statusFilter) exportParams.set("status", statusFilter);
  if (categoryFilter) exportParams.set("category", categoryFilter);
  const exportHref = `/api/admin/inquiries/export${
    exportParams.toString() ? `?${exportParams.toString()}` : ""
  }`;

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-editorial text-3xl font-semibold text-ink">
              Interessados e contatos recebidos
            </h1>
            <p className="mt-1 text-sm text-muted">
              Acompanhe contatos, funil de parcerias, interessados em coautoria,
              mentorias, encontros, voluntariado e empreendedorismo.
            </p>
          </div>
          <a href={exportHref} className="btn-secondary text-sm">
            Exportar CSV protegido
          </a>
        </div>

        {/* Atalhos rápidos por funil */}
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <Link
            href="/admin/contatos?category=parceria"
            className="rounded-full border border-gold bg-canvas px-3 py-1 font-semibold text-gold-deep hover:bg-sand/50"
          >
            Funil de parcerias
          </Link>
          <Link
            href="/admin/contatos?category=coautoria"
            className="rounded-full border border-border-subtle bg-canvas px-3 py-1 font-medium text-ink hover:border-gold"
          >
            Interessados em coautoria
          </Link>
          <Link
            href="/admin/contatos?category=mentoria"
            className="rounded-full border border-border-subtle bg-canvas px-3 py-1 font-medium text-ink hover:border-gold"
          >
            Mentorias por livro
          </Link>
          <Link
            href="/admin/contatos?category=empreendedorismo"
            className="rounded-full border border-border-subtle bg-canvas px-3 py-1 font-medium text-ink hover:border-gold"
          >
            Indicações de empreendedorismo
          </Link>
          <Link
            href="/admin/contatos?category=voluntariado"
            className="rounded-full border border-border-subtle bg-canvas px-3 py-1 font-medium text-ink hover:border-gold"
          >
            Voluntariado social
          </Link>
        </div>

        {/* Filtros em <search> semântico */}
        <search className="mt-5">
          <form
            method="GET"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            <input
              name="q"
              type="search"
              defaultValue={searchQuery}
              placeholder="Buscar por nome, e-mail ou organização"
              aria-label="Buscar por nome, e-mail ou organização"
              className="editorial-input"
            />

            <select
              name="status"
              defaultValue={statusFilter}
              aria-label="Filtrar por situação"
              className="editorial-input"
            >
              <option value="">Todas as situações</option>
              {INQUIRY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {INQUIRY_STATUS_LABELS[s]}
                </option>
              ))}
            </select>

            <select
              name="category"
              defaultValue={categoryFilter}
              aria-label="Filtrar por categoria"
              className="editorial-input"
            >
              <option value="">Todas as categorias</option>
              {INQUIRY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {INQUIRY_CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>

            <select
              name="book_id"
              defaultValue={bookFilter}
              aria-label="Filtrar por livro"
              className="editorial-input"
            >
              <option value="">Todos os livros</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>

            <select
              name="mentorship_id"
              defaultValue={mentorshipFilter}
              aria-label="Filtrar por mentoria"
              className="editorial-input"
            >
              <option value="">Todas as mentorias</option>
              {mentorships.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>

            <select
              name="project_id"
              defaultValue={projectFilter}
              aria-label="Filtrar por projeto"
              className="editorial-input"
            >
              <option value="">Todos os projetos</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>

            <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
              <button type="submit" className="btn-primary text-sm">
                Aplicar filtros
              </button>
              <Link href="/admin/contatos" className="btn-secondary text-sm">
                Limpar filtros
              </Link>
            </div>
          </form>
        </search>

        {query.salvo === "1" ? (
          <p role="status" className="mt-3 text-sm font-medium text-success">
            Situação do contato atualizada.
          </p>
        ) : null}
      </div>

      {inquiries.length === 0 ? (
        <div className="rounded-[12px] border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
          Nenhum contato encontrado com os filtros atuais.
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <form
              key={inq.id}
              action={updateInquiryAdminAction}
              className="space-y-4 rounded-[12px] border border-border-subtle bg-surface p-6"
            >
              <input type="hidden" name="id" value={inq.id} />
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-3">
                <div>
                  <p className="text-xs font-semibold text-gold-deep uppercase">
                    {INQUIRY_CATEGORY_LABELS[inq.category]} · Origem:{" "}
                    {inq.source_path}
                  </p>
                  <h2 className="mt-1 font-editorial text-2xl font-semibold text-ink">
                    {inq.name}
                  </h2>
                  <p className="text-sm text-muted">
                    {inq.email ? `E-mail: ${inq.email}` : null}
                    {inq.email && inq.whatsapp ? " · " : null}
                    {inq.whatsapp ? `WhatsApp: ${inq.whatsapp}` : null}
                  </p>
                </div>
                <span className="text-xs text-muted">
                  {new Date(inq.created_at).toLocaleString("pt-BR", {
                    timeZone: "America/Sao_Paulo",
                  })}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                {inq.book_id ? (
                  <span className="rounded-full border border-border-subtle bg-canvas px-3 py-1">
                    Livro: {bookMap.get(inq.book_id) ?? inq.book_id}
                  </span>
                ) : null}
                {inq.mentorship_id ? (
                  <span className="rounded-full border border-border-subtle bg-canvas px-3 py-1">
                    Mentoria:{" "}
                    {mentorshipMap.get(inq.mentorship_id) ?? inq.mentorship_id}
                  </span>
                ) : null}
                {inq.project_id ? (
                  <span className="rounded-full border border-border-subtle bg-canvas px-3 py-1">
                    Projeto: {projectMap.get(inq.project_id) ?? inq.project_id}
                  </span>
                ) : null}
                {inq.event_id ? (
                  <span className="rounded-full border border-border-subtle bg-canvas px-3 py-1">
                    Evento: {eventMap.get(inq.event_id) ?? inq.event_id}
                  </span>
                ) : null}
                {inq.social_action_id ? (
                  <span className="rounded-full border border-border-subtle bg-canvas px-3 py-1">
                    Ação social:{" "}
                    {socialActionMap.get(inq.social_action_id) ??
                      inq.social_action_id}
                  </span>
                ) : null}
                {inq.partnership_type ? (
                  <span className="rounded-full border border-gold bg-canvas px-3 py-1 font-medium text-gold-deep">
                    Parceria: {PARTNERSHIP_TYPE_LABELS[inq.partnership_type]}
                  </span>
                ) : null}
                {inq.organization ? (
                  <span className="rounded-full border border-border-subtle bg-canvas px-3 py-1">
                    Organização: {inq.organization}
                  </span>
                ) : null}
                {inq.city ? (
                  <span className="rounded-full border border-border-subtle bg-canvas px-3 py-1">
                    Cidade: {inq.city}
                  </span>
                ) : null}
                {inq.preferred_date_text ? (
                  <span className="rounded-full border border-border-subtle bg-canvas px-3 py-1">
                    Data pretendida: {inq.preferred_date_text}
                  </span>
                ) : null}
                {inq.marketing_opt_in ? (
                  <span className="rounded-full border border-gold bg-canvas px-3 py-1 font-medium text-gold-deep">
                    Aceitou receber novidades futuras
                  </span>
                ) : null}
              </div>

              {inq.message ? (
                <p className="rounded-[10px] border border-border-subtle bg-canvas/50 p-3.5 text-sm leading-relaxed text-ink">
                  {inq.message}
                </p>
              ) : null}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold text-muted uppercase">
                    Situação
                  </label>
                  <select
                    name="status"
                    defaultValue={inq.status}
                    className="editorial-input mt-1"
                  >
                    {INQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {INQUIRY_STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-muted uppercase">
                    Notas internas (somente equipe)
                  </label>
                  <input
                    name="internal_notes"
                    defaultValue={inq.internal_notes ?? ""}
                    placeholder="Ex.: Retorno enviado via WhatsApp em..."
                    className="editorial-input mt-1"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-xs text-muted">
                  ID: {inq.id} · Aviso e-mail: {inq.email_notification_status}
                  {inq.cta_origin ? ` · CTA: ${inq.cta_origin}` : ""}
                </span>
                <button type="submit" className="btn-primary text-sm">
                  Salvar acompanhamento
                </button>
              </div>
            </form>
          ))}
        </div>
      )}
    </div>
  );
}
