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
  contentSectionUpdateSchema,
  opportunityUpsertSchema,
  partnerUpsertSchema,
  pillarUpsertSchema,
  programAreaUpsertSchema,
  roadmapMilestoneUpsertSchema,
  socialActionUpsertSchema,
} from "@/lib/validation/schemas";
import { revalidateAllPublicPaths } from "./actions";

function splitNonEmptyLines(raw: FormDataEntryValue | null): string[] {
  if (typeof raw !== "string") return [];
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export async function upsertPillarAction(formData: FormData) {
  await assertTrustedActionOrigin();
  const admin = await requireRoleOrRedirect(["owner", "admin", "editor"]);

  const parsed = pillarUpsertSchema.safeParse({
    id: formData.get("id") ?? "",
    slug: formData.get("slug"),
    title: formData.get("title"),
    short_description: formData.get("short_description"),
    body: formData.get("body") ?? "",
    icon_key: formData.get("icon_key"),
    image_url: formData.get("image_url") ?? "",
    image_alt: formData.get("image_alt") ?? "",
    disclaimer: formData.get("disclaimer") ?? "",
    sort_order: formData.get("sort_order") ?? 0,
    is_published: formData.get("is_published") === "on",
    is_archived: formData.get("is_archived") === "on",
  });

  if (!parsed.success) {
    redirect(
      `/admin/pilares?erro=${encodeURIComponent(
        parsed.error.issues[0]?.message ?? "Revise os dados do pilar."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const { id, ...fields } = parsed.data;
  let savedId = id;
  if (id) {
    const { error } = await supabase.from("pillars").update(fields).eq("id", id);
    if (error) {
      redirect(
        `/admin/pilares?erro=${encodeURIComponent("Falha ao atualizar pilar.")}`
      );
    }
  } else {
    const { data, error } = await supabase
      .from("pillars")
      .insert(fields)
      .select("id")
      .single();
    if (error || !data) {
      redirect(
        `/admin/pilares?erro=${encodeURIComponent("Falha ao criar pilar.")}`
      );
    }
    savedId = data.id;
  }

  if (savedId) {
    await recordAudit(supabase, admin, id ? "update" : "create", "pillar", savedId);
  }

  await revalidateAllPublicPaths();
  revalidatePath(`/pilares/${parsed.data.slug}`);
  revalidatePath("/admin/pilares");
  redirect("/admin/pilares?salvo=1");
}

export async function upsertProgramAreaAction(formData: FormData) {
  await assertTrustedActionOrigin();
  const admin = await requireRoleOrRedirect(["owner", "admin", "editor"]);

  const parsed = programAreaUpsertSchema.safeParse({
    id: formData.get("id") ?? "",
    slug: formData.get("slug"),
    title: formData.get("title"),
    summary: formData.get("summary"),
    body: formData.get("body") ?? "",
    href: formData.get("href"),
    status: formData.get("status") ?? "planejamento",
    sort_order: formData.get("sort_order") ?? 0,
    is_published: formData.get("is_published") === "on",
    is_archived: formData.get("is_archived") === "on",
  });

  if (!parsed.success) {
    redirect(
      `/admin/frentes?erro=${encodeURIComponent(
        parsed.error.issues[0]?.message ?? "Revise os dados da frente."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const { id, ...fields } = parsed.data;
  let savedId = id;
  if (id) {
    const { error } = await supabase
      .from("program_areas")
      .update(fields)
      .eq("id", id);
    if (error) {
      redirect(
        `/admin/frentes?erro=${encodeURIComponent("Falha ao atualizar frente.")}`
      );
    }
  } else {
    const { data, error } = await supabase
      .from("program_areas")
      .insert(fields)
      .select("id")
      .single();
    if (error || !data) {
      redirect(
        `/admin/frentes?erro=${encodeURIComponent("Falha ao criar frente.")}`
      );
    }
    savedId = data.id;
  }

  if (savedId) {
    await recordAudit(
      supabase,
      admin,
      id ? "update" : "create",
      "program_area",
      savedId
    );
  }

  await revalidateAllPublicPaths();
  revalidatePath("/admin/frentes");
  redirect("/admin/frentes?salvo=1");
}

export async function upsertSocialActionAction(formData: FormData) {
  await assertTrustedActionOrigin();
  const admin = await requireRoleOrRedirect(["owner", "admin", "editor"]);

  const parsed = socialActionUpsertSchema.safeParse({
    id: formData.get("id") ?? "",
    slug: formData.get("slug"),
    title: formData.get("title"),
    objective: formData.get("objective"),
    audience: formData.get("audience") ?? "",
    location: formData.get("location") ?? "",
    confirmed_partners: formData.get("confirmed_partners") ?? "",
    stage: formData.get("stage") ?? "planejamento",
    participation_ways: formData.get("participation_ways") ?? "",
    documented_results: formData.get("documented_results") ?? "",
    pillar_id: formData.get("pillar_id") ?? "",
    image_url: formData.get("image_url") ?? "",
    image_alt: formData.get("image_alt") ?? "",
    sort_order: formData.get("sort_order") ?? 0,
    is_published: formData.get("is_published") === "on",
    is_archived: formData.get("is_archived") === "on",
  });

  if (!parsed.success) {
    redirect(
      `/admin/acoes-sociais?erro=${encodeURIComponent(
        parsed.error.issues[0]?.message ?? "Revise os dados da ação social."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const { id, ...fields } = parsed.data;
  let savedId = id;
  if (id) {
    const { error } = await supabase
      .from("social_actions")
      .update(fields)
      .eq("id", id);
    if (error) {
      redirect(
        `/admin/acoes-sociais?erro=${encodeURIComponent(
          "Falha ao atualizar ação social."
        )}`
      );
    }
  } else {
    const { data, error } = await supabase
      .from("social_actions")
      .insert(fields)
      .select("id")
      .single();
    if (error || !data) {
      redirect(
        `/admin/acoes-sociais?erro=${encodeURIComponent(
          "Falha ao criar ação social."
        )}`
      );
    }
    savedId = data.id;
  }

  if (savedId) {
    await recordAudit(
      supabase,
      admin,
      id ? "update" : "create",
      "social_action",
      savedId
    );
  }

  await revalidateAllPublicPaths();
  revalidatePath("/admin/acoes-sociais");
  redirect("/admin/acoes-sociais?salvo=1");
}

export async function upsertOpportunityAction(formData: FormData) {
  await assertTrustedActionOrigin();
  const admin = await requireRoleOrRedirect(["owner", "admin"]);

  const parsed = opportunityUpsertSchema.safeParse({
    id: formData.get("id") ?? "",
    slug: formData.get("slug"),
    title: formData.get("title"),
    summary: formData.get("summary"),
    kind: formData.get("kind") ?? "colaboracao",
    pillar_id: formData.get("pillar_id") ?? "",
    external_url: formData.get("external_url") ?? "",
    moderation_status: formData.get("moderation_status") ?? "em_triagem",
    source_inquiry_id: formData.get("source_inquiry_id") ?? "",
    sort_order: formData.get("sort_order") ?? 0,
    is_published: formData.get("is_published") === "on",
    is_archived: formData.get("is_archived") === "on",
  });

  if (!parsed.success) {
    redirect(
      `/admin/oportunidades?erro=${encodeURIComponent(
        parsed.error.issues[0]?.message ?? "Revise os dados da oportunidade."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const { id, ...fields } = parsed.data;
  let savedId = id;
  if (id) {
    const { error } = await supabase
      .from("opportunities")
      .update(fields)
      .eq("id", id);
    if (error) {
      redirect(
        `/admin/oportunidades?erro=${encodeURIComponent(
          "Falha ao atualizar oportunidade."
        )}`
      );
    }
  } else {
    const { data, error } = await supabase
      .from("opportunities")
      .insert(fields)
      .select("id")
      .single();
    if (error || !data) {
      redirect(
        `/admin/oportunidades?erro=${encodeURIComponent(
          "Falha ao criar oportunidade."
        )}`
      );
    }
    savedId = data.id;
  }

  if (savedId) {
    await recordAudit(
      supabase,
      admin,
      id ? "update" : "create",
      "opportunity",
      savedId
    );
  }

  await revalidateAllPublicPaths();
  revalidatePath("/admin/oportunidades");
  redirect("/admin/oportunidades?salvo=1");
}

export async function upsertPartnerAction(formData: FormData) {
  await assertTrustedActionOrigin();
  const admin = await requireRoleOrRedirect(["owner", "admin"]);

  const parsed = partnerUpsertSchema.safeParse({
    id: formData.get("id") ?? "",
    name: formData.get("name"),
    category: formData.get("category") ?? "outro",
    website_url: formData.get("website_url") ?? "",
    logo_url: formData.get("logo_url") ?? "",
    description: formData.get("description") ?? "",
    is_confirmed: formData.get("is_confirmed") === "on",
    sort_order: formData.get("sort_order") ?? 0,
    is_published: formData.get("is_published") === "on",
    is_archived: formData.get("is_archived") === "on",
  });

  if (!parsed.success) {
    redirect(
      `/admin/parceiros?erro=${encodeURIComponent(
        parsed.error.issues[0]?.message ?? "Revise os dados do parceiro."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const { id, ...fields } = parsed.data;
  let savedId = id;
  if (id) {
    const { error } = await supabase
      .from("partners")
      .update(fields)
      .eq("id", id);
    if (error) {
      redirect(
        `/admin/parceiros?erro=${encodeURIComponent("Falha ao atualizar parceiro.")}`
      );
    }
  } else {
    const { data, error } = await supabase
      .from("partners")
      .insert(fields)
      .select("id")
      .single();
    if (error || !data) {
      redirect(
        `/admin/parceiros?erro=${encodeURIComponent("Falha ao criar parceiro.")}`
      );
    }
    savedId = data.id;
  }

  if (savedId) {
    await recordAudit(
      supabase,
      admin,
      id ? "update" : "create",
      "partner",
      savedId
    );
  }

  await revalidateAllPublicPaths();
  revalidatePath("/admin/parceiros");
  redirect("/admin/parceiros?salvo=1");
}

export async function upsertRoadmapMilestoneAction(formData: FormData) {
  await assertTrustedActionOrigin();
  const admin = await requireRoleOrRedirect(["owner", "admin"]);

  const parsed = roadmapMilestoneUpsertSchema.safeParse({
    id: formData.get("id") ?? "",
    phase_order: formData.get("phase_order") ?? 0,
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    period_label: formData.get("period_label") ?? "",
    status: formData.get("status") ?? "rascunho",
    is_public: formData.get("is_public") === "on",
  });

  if (!parsed.success) {
    redirect(
      `/admin/plano?erro=${encodeURIComponent(
        parsed.error.issues[0]?.message ?? "Revise os dados do marco estratégico."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const { id, ...fields } = parsed.data;
  let savedId = id;
  if (id) {
    const { error } = await supabase
      .from("roadmap_milestones")
      .update(fields)
      .eq("id", id);
    if (error) {
      redirect(
        `/admin/plano?erro=${encodeURIComponent("Falha ao atualizar marco.")}`
      );
    }
  } else {
    const { data, error } = await supabase
      .from("roadmap_milestones")
      .insert(fields)
      .select("id")
      .single();
    if (error || !data) {
      redirect(
        `/admin/plano?erro=${encodeURIComponent("Falha ao criar marco.")}`
      );
    }
    savedId = data.id;
  }

  if (savedId) {
    await recordAudit(
      supabase,
      admin,
      id ? "update" : "create",
      "roadmap_milestone",
      savedId
    );
  }

  revalidatePath("/admin/plano");
  redirect("/admin/plano?salvo=1");
}

export async function saveCoautoriaConfigAction(formData: FormData) {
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
    sort_order: formData.get("sort_order") ?? 1,
    is_visible: formData.get("is_visible") === "on",
    is_published: formData.get("is_published") === "on",
  });

  if (!parsed.success) {
    redirect(
      `/admin/coautoria?erro=${encodeURIComponent(
        parsed.error.issues[0]?.message ?? "Revise os dados da proposta de coautoria."
      )}`
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const { id, ...fields } = parsed.data;
  const metadata = {
    parts: splitNonEmptyLines(formData.get("parts_lines")),
    chapter_structure: splitNonEmptyLines(formData.get("structure_lines")),
    flow: splitNonEmptyLines(formData.get("flow_lines")),
  };

  const safeUpdatePayload = omitUnsubmittedFields(
    { ...fields, metadata },
    formData,
    CONTENT_SECTION_OPTIONAL_FIELDS
  );

  const { error } = await supabase
    .from("content_sections")
    .update(safeUpdatePayload)
    .eq("id", id);

  if (error) {
    redirect(
      `/admin/coautoria?erro=${encodeURIComponent(
        "Não foi possível atualizar a proposta editorial de coautoria."
      )}`
    );
  }

  await recordAudit(supabase, admin, "update", "content_section", id);
  await revalidateAllPublicPaths();
  revalidatePath("/admin/coautoria");
  redirect("/admin/coautoria?salvo=1");
}
