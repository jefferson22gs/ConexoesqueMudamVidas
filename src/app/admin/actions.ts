"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  CONTENT_SECTION_OPTIONAL_FIELDS,
  omitUnsubmittedFields,
} from "@/lib/admin/form-fields";
import { recordAudit } from "@/lib/auth/audit";
import { requireRoleOrRedirect } from "@/lib/auth/require-admin";
import { assertTrustedActionOrigin } from "@/lib/security/csrf";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  bookUpsertSchema,
  contentSectionUpdateSchema,
  eventUpsertSchema,
  inquiryAdminUpdateSchema,
  mentorshipUpsertSchema,
  projectUpsertSchema,
  siteSettingsUpdateSchema,
} from "@/lib/validation/schemas";

export async function revalidateAllPublicPaths() {
  const paths = [
    "/",
    "/sobre",
    "/pilares",
    "/literatura",
    "/livros",
    "/mentorias",
    "/palestras",
    "/encontros",
    "/empreendedorismo",
    "/acoes-sociais",
    "/parcerias",
    "/coautoria",
    "/projetos",
    "/contato",
    "/privacidade",
    "/sitemap.xml",
  ];
  for (const path of paths) {
    revalidatePath(path);
  }
}

export async function signOutAdminAction() {
  await assertTrustedActionOrigin();
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

export async function saveSiteSettingsAction(formData: FormData) {
  await assertTrustedActionOrigin();
  const admin = await requireRoleOrRedirect(["owner", "admin"]);

  const parsed = siteSettingsUpdateSchema.safeParse({
    brand_name: formData.get("brand_name"),
    brand_signature: formData.get("brand_signature"),
    tagline: formData.get("tagline"),
    contact_email: formData.get("contact_email") ?? "",
    whatsapp_number: formData.get("whatsapp_number") ?? "",
    whatsapp_default_message: formData.get("whatsapp_default_message"),
    instagram_url: formData.get("instagram_url") ?? "",
    youtube_url: formData.get("youtube_url") ?? "",
    linkedin_url: formData.get("linkedin_url") ?? "",
    seo_title: formData.get("seo_title"),
    seo_description: formData.get("seo_description"),
  });

  if (!parsed.success) {
    redirect(
      `/admin/identidade?erro=${encodeURIComponent(
        parsed.error.issues[0]?.message ?? "Dados inválidos."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const { error } = await supabase
    .from("site_settings")
    .upsert({ id: 1, ...parsed.data }, { onConflict: "id" });

  if (error) {
    redirect(
      `/admin/identidade?erro=${encodeURIComponent("Não foi possível salvar.")}`
    );
  }

  await recordAudit(supabase, admin, "update", "site_settings", "1");
  await revalidateAllPublicPaths();
  revalidatePath("/admin/identidade");
  redirect("/admin/identidade?salvo=1");
}

export async function saveContentSectionAction(formData: FormData) {
  await assertTrustedActionOrigin();
  const admin = await requireRoleOrRedirect(["owner", "admin", "editor"]);

  const parsed = contentSectionUpdateSchema.safeParse({
    id: formData.get("id"),
    eyebrow: formData.get("eyebrow") ?? "",
    title: formData.get("title"),
    subtitle: formData.get("subtitle") ?? "",
    body: formData.get("body") ?? "",
    cta_primary_label: formData.get("cta_primary_label") ?? "",
    cta_primary_href: formData.get("cta_primary_href") ?? "",
    cta_secondary_label: formData.get("cta_secondary_label") ?? "",
    cta_secondary_href: formData.get("cta_secondary_href") ?? "",
    image_url: formData.get("image_url") ?? "",
    image_alt: formData.get("image_alt") ?? "",
    sort_order: formData.get("sort_order") ?? 0,
    is_visible: formData.get("is_visible") === "on",
    is_published: formData.get("is_published") === "on",
  });

  const redirectTo = String(formData.get("redirect_to") || "/admin/conteudos");

  if (!parsed.success) {
    redirect(
      `${redirectTo}?erro=${encodeURIComponent(
        parsed.error.issues[0]?.message ?? "Dados inválidos."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const { id, ...fields } = parsed.data;
  const themesRaw = formData.get("themes_lines");
  const updatePayload: Record<string, unknown> = { ...fields };
  if (typeof themesRaw === "string") {
    const themes = themesRaw
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    updatePayload.metadata = { themes };
  }

  const safeUpdatePayload = omitUnsubmittedFields(
    updatePayload,
    formData,
    CONTENT_SECTION_OPTIONAL_FIELDS
  );

  const { error } = await supabase
    .from("content_sections")
    .update(safeUpdatePayload)
    .eq("id", id);

  if (error) {
    redirect(
      `${redirectTo}?erro=${encodeURIComponent("Falha ao atualizar seção.")}`
    );
  }

  await recordAudit(supabase, admin, "update", "content_section", id);
  await revalidateAllPublicPaths();
  revalidatePath(redirectTo);
  redirect(`${redirectTo}?salvo=1`);
}

export async function upsertBookAction(formData: FormData) {
  await assertTrustedActionOrigin();
  const admin = await requireRoleOrRedirect(["owner", "admin", "editor"]);

  const parsed = bookUpsertSchema.safeParse({
    id: formData.get("id") ?? "",
    slug: formData.get("slug"),
    title: formData.get("title"),
    subtitle: formData.get("subtitle") ?? "",
    author_credits: formData.get("author_credits"),
    simone_role: formData.get("simone_role"),
    editorial_coordinator: formData.get("editorial_coordinator") ?? "",
    publisher: formData.get("publisher") ?? "",
    asin: formData.get("asin") ?? "",
    short_description: formData.get("short_description"),
    full_description: formData.get("full_description"),
    cover_image_url: formData.get("cover_image_url") ?? "",
    cover_alt: formData.get("cover_alt"),
    purchase_url: formData.get("purchase_url") ?? "",
    purchase_label: formData.get("purchase_label") ?? "",
    required_query_params_json: formData.get("required_query_params_json") ?? "{}",
    editorial_status: formData.get("editorial_status"),
    mentorship_teaser: formData.get("mentorship_teaser") ?? "",
    is_featured: formData.get("is_featured") === "on",
    is_published: formData.get("is_published") === "on",
    is_archived: formData.get("is_archived") === "on",
    sort_order: formData.get("sort_order") ?? 0,
    internal_notes: formData.get("internal_notes") ?? "",
  });

  if (!parsed.success) {
    redirect(
      `/admin/livros?erro=${encodeURIComponent(
        parsed.error.issues[0]?.message ?? "Revise os dados do livro."
      )}`
    );
  }

  let requiredQueryParams: Record<string, string> = {};
  try {
    const rawJson = JSON.parse(parsed.data.required_query_params_json || "{}");
    if (rawJson && typeof rawJson === "object" && !Array.isArray(rawJson)) {
      requiredQueryParams = Object.fromEntries(
        Object.entries(rawJson)
          .filter(([, v]) => typeof v === "string" && v.trim().length > 0)
          .map(([k, v]) => [k.trim(), String(v).trim()])
      );
    }
  } catch {
    redirect(
      `/admin/livros?erro=${encodeURIComponent(
        "Parâmetros comerciais obrigatórios devem estar em formato JSON válido."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const { id, internal_notes, ...rawBookFields } = parsed.data;
  const payload = {
    slug: rawBookFields.slug,
    title: rawBookFields.title,
    subtitle: rawBookFields.subtitle,
    author_credits: rawBookFields.author_credits,
    simone_role: rawBookFields.simone_role,
    editorial_coordinator: rawBookFields.editorial_coordinator,
    publisher: rawBookFields.publisher,
    asin: rawBookFields.asin,
    short_description: rawBookFields.short_description,
    full_description: rawBookFields.full_description,
    cover_image_url: rawBookFields.cover_image_url,
    cover_alt: rawBookFields.cover_alt,
    purchase_url: rawBookFields.purchase_url,
    purchase_label: rawBookFields.purchase_label,
    editorial_status: rawBookFields.editorial_status,
    mentorship_teaser: rawBookFields.mentorship_teaser,
    is_featured: rawBookFields.is_featured,
    is_published: rawBookFields.is_published,
    is_archived: rawBookFields.is_archived,
    sort_order: rawBookFields.sort_order,
    required_query_params: requiredQueryParams,
  };

  let savedId = id;
  if (id) {
    const { error } = await supabase.from("books").update(payload).eq("id", id);
    if (error) {
      redirect(
        `/admin/livros?erro=${encodeURIComponent("Não foi possível atualizar o livro.")}`
      );
    }
  } else {
    const { data, error } = await supabase
      .from("books")
      .insert(payload)
      .select("id")
      .single();
    if (error || !data) {
      redirect(
        `/admin/livros?erro=${encodeURIComponent("Não foi possível criar o livro.")}`
      );
    }
    savedId = data.id;
  }

  if (savedId) {
    await supabase.from("editorial_notes").upsert(
      {
        entity_type: "book",
        entity_id: savedId,
        internal_notes: internal_notes ?? "",
      },
      { onConflict: "entity_type,entity_id" }
    );
    await recordAudit(supabase, admin, id ? "update" : "create", "book", savedId);
  }

  await revalidateAllPublicPaths();
  revalidatePath(`/livros/${parsed.data.slug}`);
  revalidatePath("/admin/livros");
  redirect("/admin/livros?salvo=1");
}

export async function upsertMentorshipAction(formData: FormData) {
  await assertTrustedActionOrigin();
  const admin = await requireRoleOrRedirect(["owner", "admin", "editor"]);

  const rawKind = String(formData.get("mentorship_kind") ?? "livro");
  const rawBookId =
    rawKind === "geral" ? "" : String(formData.get("book_id") ?? "");

  const parsed = mentorshipUpsertSchema.safeParse({
    id: formData.get("id") ?? "",
    mentorship_kind: rawKind,
    book_id: rawBookId,
    focus_area: formData.get("focus_area") ?? "",
    slug: formData.get("slug"),
    title: formData.get("title"),
    summary: formData.get("summary"),
    body: formData.get("body") ?? "",
    audience: formData.get("audience") ?? "",
    format: formData.get("format") ?? "",
    duration: formData.get("duration") ?? "",
    pricing_notes: formData.get("pricing_notes") ?? "",
    conditions: formData.get("conditions") ?? "",
    external_cta_url: formData.get("external_cta_url") ?? "",
    external_cta_label: formData.get("external_cta_label") ?? "",
    offer_status: formData.get("offer_status") ?? "interesse",
    is_published: formData.get("is_published") === "on",
    is_archived: formData.get("is_archived") === "on",
    sort_order: formData.get("sort_order") ?? 0,
    internal_notes: formData.get("internal_notes") ?? "",
  });

  if (!parsed.success) {
    redirect(
      `/admin/mentorias?erro=${encodeURIComponent(
        parsed.error.issues[0]?.message ?? "Revise os dados da mentoria."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const { id, internal_notes, ...fields } = parsed.data;
  let savedId = id;
  if (id) {
    const { error } = await supabase
      .from("mentorships")
      .update(fields)
      .eq("id", id);
    if (error) {
      redirect(
        `/admin/mentorias?erro=${encodeURIComponent("Falha ao atualizar mentoria.")}`
      );
    }
  } else {
    const { data, error } = await supabase
      .from("mentorships")
      .insert(fields)
      .select("id")
      .single();
    if (error || !data) {
      redirect(
        `/admin/mentorias?erro=${encodeURIComponent("Falha ao criar mentoria.")}`
      );
    }
    savedId = data.id;
  }

  if (savedId) {
    await supabase.from("editorial_notes").upsert(
      {
        entity_type: "mentorship",
        entity_id: savedId,
        internal_notes: internal_notes ?? "",
      },
      { onConflict: "entity_type,entity_id" }
    );
    await recordAudit(
      supabase,
      admin,
      id ? "update" : "create",
      "mentorship",
      savedId
    );
  }

  await revalidateAllPublicPaths();
  revalidatePath(`/mentorias/${parsed.data.slug}`);
  revalidatePath("/admin/mentorias");
  redirect("/admin/mentorias?salvo=1");
}

export async function upsertEventAction(formData: FormData) {
  await assertTrustedActionOrigin();
  const admin = await requireRoleOrRedirect(["owner", "admin", "editor"]);

  const parsed = eventUpsertSchema.safeParse({
    id: formData.get("id") ?? "",
    slug: formData.get("slug"),
    title: formData.get("title"),
    description: formData.get("description"),
    event_type: formData.get("event_type") ?? "encontro",
    audience_type: formData.get("audience_type"),
    pillar_id: formData.get("pillar_id") ?? "",
    program_area_id: formData.get("program_area_id") ?? "",
    organizer: formData.get("organizer"),
    guests: formData.get("guests") ?? "",
    delivery_format: formData.get("delivery_format") ?? "",
    venue: formData.get("venue") ?? "",
    city: formData.get("city") ?? "",
    starts_at: formData.get("starts_at") ?? "",
    ends_at: formData.get("ends_at") ?? "",
    timezone: formData.get("timezone") ?? "America/Sao_Paulo",
    image_url: formData.get("image_url") ?? "",
    image_alt: formData.get("image_alt") ?? "",
    event_status: formData.get("event_status"),
    participation_mode: formData.get("participation_mode"),
    external_registration_url: formData.get("external_registration_url") ?? "",
    is_published: formData.get("is_published") === "on",
    is_archived: formData.get("is_archived") === "on",
    sort_order: formData.get("sort_order") ?? 0,
    internal_notes: formData.get("internal_notes") ?? "",
  });

  if (!parsed.success) {
    redirect(
      `/admin/eventos?erro=${encodeURIComponent(
        parsed.error.issues[0]?.message ?? "Revise os dados do evento."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const { id, internal_notes, ...fields } = parsed.data;
  let savedId = id;
  if (id) {
    const { error } = await supabase.from("events").update(fields).eq("id", id);
    if (error) {
      redirect(
        `/admin/eventos?erro=${encodeURIComponent("Falha ao atualizar evento.")}`
      );
    }
  } else {
    const { data, error } = await supabase
      .from("events")
      .insert(fields)
      .select("id")
      .single();
    if (error || !data) {
      redirect(
        `/admin/eventos?erro=${encodeURIComponent("Falha ao criar evento.")}`
      );
    }
    savedId = data.id;
  }

  if (savedId) {
    await supabase.from("editorial_notes").upsert(
      {
        entity_type: "event",
        entity_id: savedId,
        internal_notes: internal_notes ?? "",
      },
      { onConflict: "entity_type,entity_id" }
    );
    await recordAudit(supabase, admin, id ? "update" : "create", "event", savedId);
  }

  await revalidateAllPublicPaths();
  revalidatePath(`/eventos/${parsed.data.slug}`);
  revalidatePath("/admin/eventos");
  redirect("/admin/eventos?salvo=1");
}

export async function upsertProjectAction(formData: FormData) {
  await assertTrustedActionOrigin();
  const admin = await requireRoleOrRedirect(["owner", "admin", "editor"]);

  const parsed = projectUpsertSchema.safeParse({
    id: formData.get("id") ?? "",
    slug: formData.get("slug"),
    title: formData.get("title"),
    category: formData.get("category"),
    pillar_id: formData.get("pillar_id") ?? "",
    program_area_id: formData.get("program_area_id") ?? "",
    locality: formData.get("locality") ?? "",
    responsible: formData.get("responsible") ?? "",
    summary: formData.get("summary"),
    content: formData.get("content") ?? "",
    participants: formData.get("participants") ?? "",
    project_state: formData.get("project_state"),
    image_url: formData.get("image_url") ?? "",
    image_alt: formData.get("image_alt") ?? "",
    cta_label: formData.get("cta_label") ?? "",
    cta_url: formData.get("cta_url") ?? "",
    is_featured: formData.get("is_featured") === "on",
    is_published: formData.get("is_published") === "on",
    is_archived: formData.get("is_archived") === "on",
    sort_order: formData.get("sort_order") ?? 0,
    internal_notes: formData.get("internal_notes") ?? "",
  });

  if (!parsed.success) {
    redirect(
      `/admin/projetos?erro=${encodeURIComponent(
        parsed.error.issues[0]?.message ?? "Revise os dados do projeto."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const { id, internal_notes, ...fields } = parsed.data;
  let savedId = id;
  if (id) {
    const { error } = await supabase
      .from("projects")
      .update(fields)
      .eq("id", id);
    if (error) {
      redirect(
        `/admin/projetos?erro=${encodeURIComponent("Falha ao atualizar projeto.")}`
      );
    }
  } else {
    const { data, error } = await supabase
      .from("projects")
      .insert(fields)
      .select("id")
      .single();
    if (error || !data) {
      redirect(
        `/admin/projetos?erro=${encodeURIComponent("Falha ao criar projeto.")}`
      );
    }
    savedId = data.id;
  }

  if (savedId) {
    await supabase.from("editorial_notes").upsert(
      {
        entity_type: "project",
        entity_id: savedId,
        internal_notes: internal_notes ?? "",
      },
      { onConflict: "entity_type,entity_id" }
    );
    await recordAudit(
      supabase,
      admin,
      id ? "update" : "create",
      "project",
      savedId
    );
  }

  await revalidateAllPublicPaths();
  revalidatePath(`/projetos/${parsed.data.slug}`);
  revalidatePath("/admin/projetos");
  redirect("/admin/projetos?salvo=1");
}

export async function updateInquiryAdminAction(formData: FormData) {
  await assertTrustedActionOrigin();
  const admin = await requireRoleOrRedirect(["owner", "admin"]);

  const parsed = inquiryAdminUpdateSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
    internal_notes: formData.get("internal_notes") ?? "",
  });

  if (!parsed.success) {
    redirect("/admin/contatos?erro=Dados%20inv%C3%A1lidos");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const { error } = await supabase
    .from("inquiries")
    .update({
      status: parsed.data.status,
      internal_notes: parsed.data.internal_notes,
    })
    .eq("id", parsed.data.id);

  if (error) {
    redirect("/admin/contatos?erro=Falha%20ao%20atualizar%20contato");
  }

  await recordAudit(supabase, admin, "update", "inquiry", parsed.data.id);
  revalidatePath("/admin/contatos");
  revalidatePath("/admin");
  redirect("/admin/contatos?salvo=1");
}
