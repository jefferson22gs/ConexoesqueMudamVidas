import {
  APPROVED_BOOKS,
  APPROVED_CONTENT_SECTIONS,
  APPROVED_EVENTS,
  APPROVED_MENTORSHIPS,
  APPROVED_OPPORTUNITIES,
  APPROVED_PARTNERS,
  APPROVED_PILLARS,
  APPROVED_PROGRAM_AREAS,
  APPROVED_PROJECTS,
  APPROVED_SITE_SETTINGS,
  APPROVED_SOCIAL_ACTIONS,
} from "../content/approved-seed";
import { isSupabasePublicConfigured } from "../env";
import { createSupabaseServerClient } from "../supabase/server";
import type {
  BookRecord,
  ContentSectionRecord,
  EventRecord,
  MentorshipRecord,
  OpportunityRecord,
  PartnerRecord,
  PillarRecord,
  ProgramAreaRecord,
  ProjectRecord,
  RoadmapMilestoneRecord,
  SiteSettingsRecord,
  SocialActionRecord,
} from "../types/domain";

/**
 * Repositório de leitura pública da Plataforma 2.0.
 * - Usa Supabase quando configurado (respeitando RLS de conteúdo publicado).
 * - Quando o ambiente local ainda não possui credenciais do Supabase, lê exclusivamente
 *   os dados públicos aprovados (`approved-seed.ts`), sem expor rascunhos ou notas internas.
 */

export async function getPublicSiteSettings(): Promise<SiteSettingsRecord> {
  if (!isSupabasePublicConfigured()) {
    return APPROVED_SITE_SETTINGS;
  }
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return APPROVED_SITE_SETTINGS;
    const { data, error } = await supabase
      .from("site_settings")
      .select(
        "id, brand_name, brand_signature, tagline, contact_email, whatsapp_number, whatsapp_default_message, instagram_url, youtube_url, linkedin_url, seo_title, seo_description, updated_at"
      )
      .eq("id", 1)
      .maybeSingle();
    if (error || !data) return APPROVED_SITE_SETTINGS;
    return data as SiteSettingsRecord;
  } catch {
    return APPROVED_SITE_SETTINGS;
  }
}

export async function getPublicSections(
  pageKey: string
): Promise<Record<string, ContentSectionRecord>> {
  const fallback = APPROVED_CONTENT_SECTIONS.filter(
    (s) => s.page_key === pageKey && s.is_published && s.is_visible
  );
  const toMap = (items: ContentSectionRecord[]) =>
    Object.fromEntries(items.map((item) => [item.section_key, item]));

  if (!isSupabasePublicConfigured()) {
    return toMap(fallback);
  }
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return toMap(fallback);
    const { data, error } = await supabase
      .from("content_sections")
      .select(
        "id, page_key, section_key, eyebrow, title, subtitle, body, cta_primary_label, cta_primary_href, cta_secondary_label, cta_secondary_href, image_url, image_alt, media_asset_id, metadata, sort_order, is_visible, is_published, updated_at"
      )
      .eq("page_key", pageKey)
      .eq("is_published", true)
      .eq("is_visible", true)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return toMap(fallback);
    return toMap(data as ContentSectionRecord[]);
  } catch {
    return toMap(fallback);
  }
}

export async function getPublicPillars(): Promise<PillarRecord[]> {
  const fallback = APPROVED_PILLARS.filter((p) => p.is_published && !p.is_archived).sort(
    (a, b) => a.sort_order - b.sort_order
  );
  if (!isSupabasePublicConfigured()) {
    return fallback;
  }
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return fallback;
    const { data, error } = await supabase
      .from("pillars")
      .select(
        "id, slug, title, short_description, body, icon_key, image_url, image_alt, disclaimer, sort_order, is_published, is_archived, created_at, updated_at"
      )
      .eq("is_published", true)
      .eq("is_archived", false)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return fallback;
    return data as PillarRecord[];
  } catch {
    return fallback;
  }
}

export async function getPublicPillarBySlug(slug: string): Promise<PillarRecord | null> {
  const items = await getPublicPillars();
  return items.find((p) => p.slug === slug) ?? null;
}

export async function getPublicProgramAreas(): Promise<ProgramAreaRecord[]> {
  const fallback = APPROVED_PROGRAM_AREAS.filter(
    (a) => a.is_published && !a.is_archived
  ).sort((a, b) => a.sort_order - b.sort_order);
  if (!isSupabasePublicConfigured()) {
    return fallback;
  }
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return fallback;
    const { data, error } = await supabase
      .from("program_areas")
      .select(
        "id, slug, title, summary, body, href, status, sort_order, is_published, is_archived, created_at, updated_at"
      )
      .eq("is_published", true)
      .eq("is_archived", false)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return fallback;
    return data as ProgramAreaRecord[];
  } catch {
    return fallback;
  }
}

export async function getPublicBooks(): Promise<BookRecord[]> {
  const fallback = APPROVED_BOOKS.filter((b) => b.is_published && !b.is_archived).sort(
    (a, b) => a.sort_order - b.sort_order
  );
  if (!isSupabasePublicConfigured()) {
    return fallback;
  }
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return fallback;
    const { data, error } = await supabase
      .from("books")
      .select(
        "id, slug, title, subtitle, author_credits, simone_role, editorial_coordinator, publisher, asin, short_description, full_description, cover_image_url, cover_alt, media_asset_id, purchase_url, purchase_label, required_query_params, editorial_status, mentorship_teaser, is_featured, is_published, is_archived, sort_order, created_at, updated_at"
      )
      .eq("is_published", true)
      .eq("is_archived", false)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return fallback;
    return data as BookRecord[];
  } catch {
    return fallback;
  }
}

export async function getPublicBookBySlug(slug: string): Promise<BookRecord | null> {
  const books = await getPublicBooks();
  return books.find((b) => b.slug === slug) ?? null;
}

export async function getPublicMentorships(): Promise<MentorshipRecord[]> {
  if (!isSupabasePublicConfigured()) {
    return APPROVED_MENTORSHIPS.filter((m) => m.is_published && !m.is_archived);
  }
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("mentorships")
      .select(
        "id, book_id, mentorship_kind, focus_area, slug, title, summary, body, audience, format, duration, pricing_notes, conditions, external_cta_url, external_cta_label, offer_status, is_published, is_archived, sort_order, created_at, updated_at"
      )
      .eq("is_published", true)
      .eq("is_archived", false)
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return data as MentorshipRecord[];
  } catch {
    return [];
  }
}

export async function getPublicMentorshipBySlug(
  slug: string
): Promise<MentorshipRecord | null> {
  const items = await getPublicMentorships();
  return items.find((m) => m.slug === slug) ?? null;
}

export async function getPublicMentorshipByBookId(
  bookId: string
): Promise<MentorshipRecord | null> {
  const items = await getPublicMentorships();
  return items.find((m) => m.mentorship_kind === "livro" && m.book_id === bookId) ?? null;
}

export async function getPublicEvents(): Promise<EventRecord[]> {
  if (!isSupabasePublicConfigured()) {
    return APPROVED_EVENTS.filter((e) => e.is_published && !e.is_archived);
  }
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("events")
      .select(
        "id, slug, title, description, event_type, audience_type, pillar_id, program_area_id, organizer, guests, delivery_format, venue, city, starts_at, ends_at, timezone, image_url, image_alt, media_asset_id, event_status, participation_mode, external_registration_url, is_published, is_archived, sort_order, created_at, updated_at"
      )
      .eq("is_published", true)
      .eq("is_archived", false)
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return data as EventRecord[];
  } catch {
    return [];
  }
}

export async function getPublicEventBySlug(slug: string): Promise<EventRecord | null> {
  const items = await getPublicEvents();
  return items.find((e) => e.slug === slug) ?? null;
}

export async function getPublicProjects(
  category?: ProjectRecord["category"]
): Promise<ProjectRecord[]> {
  if (!isSupabasePublicConfigured()) {
    return APPROVED_PROJECTS.filter(
      (p) => p.is_published && !p.is_archived && (!category || p.category === category)
    );
  }
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    let query = supabase
      .from("projects")
      .select(
        "id, slug, title, category, pillar_id, program_area_id, locality, responsible, summary, content, participants, project_state, image_url, image_alt, media_asset_id, cta_label, cta_url, is_featured, is_published, is_archived, sort_order, created_at, updated_at"
      )
      .eq("is_published", true)
      .eq("is_archived", false)
      .order("sort_order", { ascending: true });
    if (category) {
      query = query.eq("category", category);
    }
    const { data, error } = await query;
    if (error || !data) return [];
    return data as ProjectRecord[];
  } catch {
    return [];
  }
}

export async function getPublicProjectBySlug(slug: string): Promise<ProjectRecord | null> {
  const items = await getPublicProjects();
  return items.find((p) => p.slug === slug) ?? null;
}

export async function getPublicSocialActions(): Promise<SocialActionRecord[]> {
  if (!isSupabasePublicConfigured()) {
    return APPROVED_SOCIAL_ACTIONS.filter((a) => a.is_published && !a.is_archived);
  }
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("social_actions")
      .select(
        "id, slug, title, objective, audience, location, confirmed_partners, stage, participation_ways, documented_results, pillar_id, image_url, image_alt, sort_order, is_published, is_archived, created_at, updated_at"
      )
      .eq("is_published", true)
      .eq("is_archived", false)
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return data as SocialActionRecord[];
  } catch {
    return [];
  }
}

export async function getPublicOpportunities(): Promise<OpportunityRecord[]> {
  if (!isSupabasePublicConfigured()) {
    return APPROVED_OPPORTUNITIES.filter(
      (o) => o.is_published && !o.is_archived && o.moderation_status === "aprovada"
    );
  }
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("opportunities")
      .select(
        "id, slug, title, summary, kind, pillar_id, external_url, moderation_status, source_inquiry_id, sort_order, is_published, is_archived, created_at, updated_at"
      )
      .eq("is_published", true)
      .eq("is_archived", false)
      .eq("moderation_status", "aprovada")
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return data as OpportunityRecord[];
  } catch {
    return [];
  }
}

export async function getPublicPartners(): Promise<PartnerRecord[]> {
  if (!isSupabasePublicConfigured()) {
    return APPROVED_PARTNERS.filter(
      (p) => p.is_published && !p.is_archived && p.is_confirmed
    );
  }
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("partners")
      .select(
        "id, name, category, website_url, logo_url, description, is_confirmed, sort_order, is_published, is_archived, created_at, updated_at"
      )
      .eq("is_published", true)
      .eq("is_archived", false)
      .eq("is_confirmed", true)
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return data as PartnerRecord[];
  } catch {
    return [];
  }
}

export async function getPublicRoadmap(): Promise<RoadmapMilestoneRecord[]> {
  if (!isSupabasePublicConfigured()) {
    return [];
  }
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("roadmap_milestones")
      .select(
        "id, phase_order, title, description, period_label, status, is_public, created_at, updated_at"
      )
      .eq("is_public", true)
      .neq("status", "rascunho")
      .order("phase_order", { ascending: true });
    if (error || !data) return [];
    return data as RoadmapMilestoneRecord[];
  } catch {
    return [];
  }
}
