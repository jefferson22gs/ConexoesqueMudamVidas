import { z } from "zod";
import { sanitizeExternalUrl, sanitizeHttpsOnlyUrl, sanitizeTrackingValue } from "../security/urls.ts";

export const INQUIRY_CATEGORIES = [
  "geral",
  "participacao",
  "encontro",
  "livro",
  "mentoria",
  "mentoria_geral",
  "palestra",
  "coautoria",
  "voluntariado",
  "parceria",
  "empreendedorismo",
  "iniciativa",
  "evento_mulheres",
  "evento_casais",
  "consulta",
] as const;

export const INQUIRY_STATUSES = [
  "novo",
  "em_conversa",
  "proposta_enviada",
  "confirmado",
  "concluido",
  "encerrado",
] as const;

export const PARTNERSHIP_TYPES = [
  "ensino",
  "juridico",
  "saude",
  "psicologia",
  "empreendedorismo",
  "editora",
  "patrocinio",
  "organizacao_social",
  "outro",
] as const;

export const PLATFORM_STATUSES = [
  "ideia",
  "planejamento",
  "aberto",
  "em_andamento",
  "concluido",
  "arquivado",
] as const;

export const PILLAR_ICON_KEYS = [
  "balanca",
  "conexao",
  "vitrine",
  "estrela",
  "broto",
  "maos",
] as const;

export const EVENT_TYPES = [
  "encontro",
  "palestra",
  "roda_de_conversa",
  "networking",
  "lancamento",
  "feira",
  "acao_social",
  "outro",
] as const;

export const EVENT_AUDIENCE_TYPES = [
  "mulheres",
  "casais",
  "geral",
  "empreendedores",
  "estudantes",
  "profissionais",
] as const;

export const MENTORSHIP_FOCUS_AREAS = [
  "pessoal",
  "profissional",
  "empreendedorismo",
  "posicionamento",
  "autoconhecimento",
] as const;

export const OPPORTUNITY_KINDS = [
  "negocio",
  "feira",
  "exposicao",
  "colaboracao",
  "outro",
] as const;

export const MODERATION_STATUSES = [
  "em_triagem",
  "aprovada",
  "recusada",
  "encerrada",
] as const;

export const ROADMAP_STATUSES = [
  "rascunho",
  "aprovado",
  "em_andamento",
  "concluido",
] as const;

const optionalTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null));

const optionalEmailSchema = z
  .string()
  .trim()
  .max(180)
  .optional()
  .transform((v) => (v && v.length > 0 ? v.toLowerCase() : null))
  .refine((v) => v === null || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), {
    message: "Informe um endereço de e-mail válido.",
  });

const optionalWhatsappSchema = z
  .string()
  .trim()
  .max(32)
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine(
    (v) => {
      if (v === null) return true;
      const digits = v.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 15 && !/^(\d)\1+$/.test(digits);
    },
    {
      message: "Informe um número de WhatsApp com DDD (10 a 15 dígitos).",
    }
  );

const optionalUuidSchema = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine(
    (v) =>
      v === null ||
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v),
    { message: "Identificador inválido." }
  );

const optionalPartnershipTypeSchema = z
  .union([z.enum(PARTNERSHIP_TYPES), z.literal("")])
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null));

export const inquirySubmissionSchema = z
  .object({
    submissionToken: z
      .string()
      .trim()
      .regex(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
        "Token de envio inválido."
      ),
    category: z.enum(INQUIRY_CATEGORIES),
    name: z
      .string()
      .trim()
      .min(2, "Informe seu nome completo ou como prefere ser chamado(a).")
      .max(120, "O nome pode ter no máximo 120 caracteres."),
    email: optionalEmailSchema,
    whatsapp: optionalWhatsappSchema,
    message: optionalTrimmed(1500),
    organization: optionalTrimmed(160),
    partnershipType: optionalPartnershipTypeSchema,
    city: optionalTrimmed(120),
    preferredDateText: optionalTrimmed(80),
    bookId: optionalUuidSchema,
    bookSlug: optionalTrimmed(120),
    mentorshipId: optionalUuidSchema,
    projectId: optionalUuidSchema,
    eventId: optionalUuidSchema,
    socialActionId: optionalUuidSchema,
    sourcePath: z
      .string()
      .trim()
      .max(200)
      .optional()
      .transform((v) => (v && v.startsWith("/") && !v.startsWith("//") ? v : "/")),
    ctaOrigin: optionalTrimmed(100).transform((v) => sanitizeTrackingValue(v)),
    utmSource: optionalTrimmed(100).transform((v) => sanitizeTrackingValue(v)),
    utmMedium: optionalTrimmed(100).transform((v) => sanitizeTrackingValue(v)),
    utmCampaign: optionalTrimmed(100).transform((v) => sanitizeTrackingValue(v)),
    utmContent: optionalTrimmed(100).transform((v) => sanitizeTrackingValue(v)),
    marketingOptIn: z.boolean().optional().default(false),
    privacyAccepted: z.literal(true, {
      message: "É necessário confirmar ciência da Política de Privacidade.",
    }),
    // Honeypot anti-spam: deve permanecer vazio
    website: z.string().max(200).optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (!data.email && !data.whatsapp) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "Informe pelo menos um canal de retorno: e-mail ou WhatsApp.",
      });
    }
    if (data.category === "mentoria" && !data.bookId && !data.bookSlug) {
      ctx.addIssue({
        code: "custom",
        path: ["bookSlug"],
        message: "Selecione o livro associado à mentoria de interesse.",
      });
    }
  });

export type InquirySubmissionInput = z.infer<typeof inquirySubmissionSchema>;

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Informe um identificador (slug) válido.")
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use apenas letras minúsculas, números e hífens.");

const optionalHttpsField = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine((v) => v === null || sanitizeHttpsOnlyUrl(v) !== null, {
    message: "Informe uma URL segura iniciada com https://",
  });

const optionalSafeHrefField = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine((v) => v === null || sanitizeExternalUrl(v) !== null, {
    message: "Informe um caminho interno (/...) ou URL iniciada com https://",
  });

export const siteSettingsUpdateSchema = z.object({
  brand_name: z.string().trim().min(2).max(120),
  brand_signature: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(4).max(260),
  contact_email: optionalEmailSchema,
  whatsapp_number: optionalWhatsappSchema,
  whatsapp_default_message: z.string().trim().min(4).max(260),
  instagram_url: optionalHttpsField,
  youtube_url: optionalHttpsField,
  linkedin_url: optionalHttpsField,
  seo_title: z.string().trim().min(4).max(140),
  seo_description: z.string().trim().min(10).max(320),
});

export const bookUpsertSchema = z
  .object({
    id: optionalUuidSchema,
    slug: slugSchema,
    title: z.string().trim().min(2).max(180),
    subtitle: optionalTrimmed(180),
    author_credits: z.string().trim().min(2).max(220),
    simone_role: z.enum(["autora", "coautora", "organizadora", "participante"]),
    editorial_coordinator: optionalTrimmed(140),
    publisher: optionalTrimmed(140),
    asin: optionalTrimmed(32),
    short_description: z.string().trim().min(10).max(500),
    full_description: z.string().trim().min(10).max(4000),
    cover_image_url: optionalSafeHrefField,
    cover_alt: z.string().trim().min(4).max(240),
    purchase_url: optionalHttpsField,
    purchase_label: optionalTrimmed(80),
    required_query_params_json: z.string().optional().default("{}"),
    editorial_status: z.enum([
      "disponivel",
      "apresentacao_editorial",
      "em_preparacao",
      "proposto",
    ]),
    mentorship_teaser: z.string().trim().max(800).default(""),
    is_featured: z.boolean().default(false),
    is_published: z.boolean().default(false),
    is_archived: z.boolean().default(false),
    sort_order: z.coerce.number().int().min(0).max(999).default(0),
    internal_notes: z.string().trim().max(2500).optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.editorial_status === "proposto" && data.purchase_url) {
      ctx.addIssue({
        code: "custom",
        path: ["purchase_url"],
        message: "Livro com status proposto não deve conter link comercial de compra.",
      });
    }
  });

export const mentorshipUpsertSchema = z
  .object({
    id: optionalUuidSchema,
    mentorship_kind: z.enum(["livro", "geral"]).default("livro"),
    book_id: optionalUuidSchema,
    focus_area: z
      .union([z.enum(MENTORSHIP_FOCUS_AREAS), z.literal("")])
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    slug: slugSchema,
    title: z.string().trim().min(2).max(180),
    summary: z.string().trim().min(10).max(600),
    body: z.string().trim().max(4000).default(""),
    audience: optionalTrimmed(300),
    format: optionalTrimmed(200),
    duration: optionalTrimmed(120),
    pricing_notes: optionalTrimmed(300),
    conditions: optionalTrimmed(600),
    external_cta_url: optionalHttpsField,
    external_cta_label: optionalTrimmed(80),
    offer_status: z.enum(["interesse", "aberta", "encerrada"]).default("interesse"),
    is_published: z.boolean().default(false),
    is_archived: z.boolean().default(false),
    sort_order: z.coerce.number().int().min(0).max(999).default(0),
    internal_notes: z.string().trim().max(2500).optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.mentorship_kind === "livro" && !data.book_id) {
      ctx.addIssue({
        code: "custom",
        path: ["book_id"],
        message: "Selecione o livro obrigatório vinculado a esta mentoria.",
      });
    }
    if (data.mentorship_kind === "geral" && data.book_id) {
      ctx.addIssue({
        code: "custom",
        path: ["book_id"],
        message: "Mentoria geral de desenvolvimento não deve ser vinculada a um livro.",
      });
    }
  });

export const eventUpsertSchema = z
  .object({
    id: optionalUuidSchema,
    slug: slugSchema,
    title: z.string().trim().min(2).max(180),
    description: z.string().trim().min(10).max(3000),
    event_type: z.enum(EVENT_TYPES).default("encontro"),
    audience_type: z.enum(EVENT_AUDIENCE_TYPES),
    pillar_id: optionalUuidSchema,
    program_area_id: optionalUuidSchema,
    organizer: z.string().trim().min(2).max(160),
    guests: optionalTrimmed(240),
    delivery_format: z
      .enum(["presencial", "online", "hibrido", ""])
      .optional()
      .transform((v) => (v ? v : null)),
    venue: optionalTrimmed(180),
    city: optionalTrimmed(120),
    starts_at: optionalTrimmed(64),
    ends_at: optionalTrimmed(64),
    timezone: z.string().trim().min(3).max(64).default("America/Sao_Paulo"),
    image_url: optionalSafeHrefField,
    image_alt: optionalTrimmed(240),
    event_status: z.enum(["planejamento", "confirmado", "encerrado", "cancelado"]),
    participation_mode: z.enum(["interesse", "inscricao_externa", "informativo"]),
    external_registration_url: optionalHttpsField,
    is_published: z.boolean().default(false),
    is_archived: z.boolean().default(false),
    sort_order: z.coerce.number().int().min(0).max(999).default(0),
    internal_notes: z.string().trim().max(2500).optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.participation_mode === "inscricao_externa" && !data.external_registration_url) {
      ctx.addIssue({
        code: "custom",
        path: ["external_registration_url"],
        message: "Para modo de inscrição externa, informe uma URL https:// válida.",
      });
    }
  });

export const projectUpsertSchema = z.object({
  id: optionalUuidSchema,
  slug: slugSchema,
  title: z.string().trim().min(2).max(180),
  category: z.enum(["coautoria", "palestra", "parceria", "consulta", "iniciativa"]),
  pillar_id: optionalUuidSchema,
  program_area_id: optionalUuidSchema,
  locality: optionalTrimmed(140),
  responsible: optionalTrimmed(180),
  summary: z.string().trim().min(10).max(600),
  content: z.string().trim().max(5000).default(""),
  participants: optionalTrimmed(260),
  project_state: z.enum(PLATFORM_STATUSES).default("planejamento"),
  image_url: optionalSafeHrefField,
  image_alt: optionalTrimmed(240),
  cta_label: optionalTrimmed(80),
  cta_url: optionalSafeHrefField,
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(false),
  is_archived: z.boolean().default(false),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  internal_notes: z.string().trim().max(2500).optional().default(""),
});

export const pillarUpsertSchema = z.object({
  id: optionalUuidSchema,
  slug: slugSchema,
  title: z.string().trim().min(2).max(140),
  short_description: z.string().trim().min(10).max(360),
  body: z.string().trim().max(4000).default(""),
  icon_key: z.enum(PILLAR_ICON_KEYS),
  image_url: optionalSafeHrefField,
  image_alt: optionalTrimmed(240),
  disclaimer: optionalTrimmed(400),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_published: z.boolean().default(false),
  is_archived: z.boolean().default(false),
});

export const programAreaUpsertSchema = z.object({
  id: optionalUuidSchema,
  slug: slugSchema,
  title: z.string().trim().min(2).max(140),
  summary: z.string().trim().min(10).max(400),
  body: z.string().trim().max(4000).default(""),
  href: z
    .string()
    .trim()
    .regex(/^\/[a-z0-9\-/]*$/, "Informe um caminho interno começando com /."),
  status: z.enum(PLATFORM_STATUSES).default("planejamento"),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_published: z.boolean().default(false),
  is_archived: z.boolean().default(false),
});

export const socialActionUpsertSchema = z.object({
  id: optionalUuidSchema,
  slug: slugSchema,
  title: z.string().trim().min(2).max(180),
  objective: z.string().trim().min(10).max(1000),
  audience: optionalTrimmed(200),
  location: optionalTrimmed(180),
  confirmed_partners: optionalTrimmed(300),
  stage: z.enum(PLATFORM_STATUSES).default("planejamento"),
  participation_ways: z.string().trim().max(1500).default(""),
  documented_results: optionalTrimmed(1500),
  pillar_id: optionalUuidSchema,
  image_url: optionalSafeHrefField,
  image_alt: optionalTrimmed(240),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_published: z.boolean().default(false),
  is_archived: z.boolean().default(false),
});

export const opportunityUpsertSchema = z.object({
  id: optionalUuidSchema,
  slug: slugSchema,
  title: z.string().trim().min(2).max(180),
  summary: z.string().trim().min(10).max(1000),
  kind: z.enum(OPPORTUNITY_KINDS).default("colaboracao"),
  pillar_id: optionalUuidSchema,
  external_url: optionalHttpsField,
  moderation_status: z.enum(MODERATION_STATUSES).default("em_triagem"),
  source_inquiry_id: optionalUuidSchema,
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_published: z.boolean().default(false),
  is_archived: z.boolean().default(false),
});

export const partnerUpsertSchema = z.object({
  id: optionalUuidSchema,
  name: z.string().trim().min(2).max(160),
  category: z.enum(PARTNERSHIP_TYPES).default("outro"),
  website_url: optionalHttpsField,
  logo_url: optionalSafeHrefField,
  description: z.string().trim().max(1200).default(""),
  is_confirmed: z.boolean().default(false),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_published: z.boolean().default(false),
  is_archived: z.boolean().default(false),
});

export const roadmapMilestoneUpsertSchema = z
  .object({
    id: optionalUuidSchema,
    phase_order: z.coerce.number().int().min(0).max(999).default(0),
    title: z.string().trim().min(2).max(180),
    description: z.string().trim().max(2000).default(""),
    period_label: z.string().trim().max(80).default(""),
    status: z.enum(ROADMAP_STATUSES).default("rascunho"),
    is_public: z.boolean().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.is_public && data.status === "rascunho") {
      ctx.addIssue({
        code: "custom",
        path: ["is_public"],
        message: "Marcos em rascunho não podem ser marcados como públicos.",
      });
    }
  });

export const contentSectionUpdateSchema = z.object({
  id: z.string().uuid(),
  eyebrow: optionalTrimmed(120),
  title: z.string().trim().min(2).max(220),
  subtitle: optionalTrimmed(420),
  body: z.string().trim().max(5000).default(""),
  cta_primary_label: optionalTrimmed(80),
  cta_primary_href: optionalSafeHrefField,
  cta_secondary_label: optionalTrimmed(80),
  cta_secondary_href: optionalSafeHrefField,
  image_url: optionalSafeHrefField,
  image_alt: optionalTrimmed(240),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_visible: z.boolean().default(true),
  is_published: z.boolean().default(true),
});

export const inquiryAdminUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(INQUIRY_STATUSES),
  internal_notes: z.string().trim().max(2500).default(""),
});
