export type AdminRole = "owner" | "admin" | "editor";

export type SimoneRole = "autora" | "coautora" | "organizadora" | "participante";

export type BookEditorialStatus =
  | "disponivel"
  | "apresentacao_editorial"
  | "em_preparacao"
  | "proposto";

export type MentorshipOfferStatus = "interesse" | "aberta" | "encerrada";
export type MentorshipKind = "livro" | "geral";
export type MentorshipFocusArea =
  | "pessoal"
  | "profissional"
  | "empreendedorismo"
  | "posicionamento"
  | "autoconhecimento";

export type PlatformStatus =
  | "ideia"
  | "planejamento"
  | "aberto"
  | "em_andamento"
  | "concluido"
  | "arquivado";

export type PillarIconKey =
  | "balanca"
  | "conexao"
  | "vitrine"
  | "estrela"
  | "broto"
  | "maos";

export type ProjectCategory =
  | "coautoria"
  | "palestra"
  | "parceria"
  | "consulta"
  | "iniciativa";

export type ProjectState = PlatformStatus;

export type EventType =
  | "encontro"
  | "palestra"
  | "roda_de_conversa"
  | "networking"
  | "lancamento"
  | "feira"
  | "acao_social"
  | "outro";

export type EventAudienceType =
  | "mulheres"
  | "casais"
  | "geral"
  | "empreendedores"
  | "estudantes"
  | "profissionais";

export type EventDeliveryFormat = "presencial" | "online" | "hibrido";
export type EventStatus = "planejamento" | "confirmado" | "encerrado" | "cancelado";
export type EventParticipationMode = "interesse" | "inscricao_externa" | "informativo";

export type OpportunityKind =
  | "negocio"
  | "feira"
  | "exposicao"
  | "colaboracao"
  | "outro";

export type ModerationStatus =
  | "em_triagem"
  | "aprovada"
  | "recusada"
  | "encerrada";

export type PartnershipType =
  | "ensino"
  | "juridico"
  | "saude"
  | "psicologia"
  | "empreendedorismo"
  | "editora"
  | "patrocinio"
  | "organizacao_social"
  | "outro";

export type RoadmapStatus = "rascunho" | "aprovado" | "em_andamento" | "concluido";

export type InquiryCategory =
  | "geral"
  | "participacao"
  | "encontro"
  | "livro"
  | "mentoria"
  | "mentoria_geral"
  | "palestra"
  | "coautoria"
  | "voluntariado"
  | "parceria"
  | "empreendedorismo"
  | "iniciativa"
  | "evento_mulheres"
  | "evento_casais"
  | "consulta";

export type InquiryStatus =
  | "novo"
  | "em_conversa"
  | "proposta_enviada"
  | "confirmado"
  | "concluido"
  | "encerrado";

export type EmailNotificationStatus =
  | "not_configured"
  | "sent"
  | "failed"
  | "skipped_duplicate";

export interface SiteSettingsRecord {
  id: number;
  brand_name: string;
  brand_signature: string;
  tagline: string;
  contact_email: string | null;
  whatsapp_number: string | null;
  whatsapp_default_message: string;
  instagram_url: string | null;
  youtube_url: string | null;
  linkedin_url: string | null;
  seo_title: string;
  seo_description: string;
  updated_at: string;
}

export interface ContentSectionRecord {
  id: string;
  page_key: string;
  section_key: string;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  body: string;
  cta_primary_label: string | null;
  cta_primary_href: string | null;
  cta_secondary_label: string | null;
  cta_secondary_href: string | null;
  image_url: string | null;
  image_alt: string | null;
  media_asset_id: string | null;
  metadata: Record<string, unknown>;
  sort_order: number;
  is_visible: boolean;
  is_published: boolean;
  updated_at: string;
}

export interface PillarRecord {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  body: string;
  icon_key: PillarIconKey;
  image_url: string | null;
  image_alt: string | null;
  disclaimer: string | null;
  sort_order: number;
  is_published: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProgramAreaRecord {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  href: string;
  status: PlatformStatus;
  sort_order: number;
  is_published: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialActionRecord {
  id: string;
  slug: string;
  title: string;
  objective: string;
  audience: string | null;
  location: string | null;
  confirmed_partners: string | null;
  stage: PlatformStatus;
  participation_ways: string;
  documented_results: string | null;
  pillar_id: string | null;
  image_url: string | null;
  image_alt: string | null;
  sort_order: number;
  is_published: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface OpportunityRecord {
  id: string;
  slug: string;
  title: string;
  summary: string;
  kind: OpportunityKind;
  pillar_id: string | null;
  external_url: string | null;
  moderation_status: ModerationStatus;
  source_inquiry_id: string | null;
  sort_order: number;
  is_published: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface PartnerRecord {
  id: string;
  name: string;
  category: PartnershipType;
  website_url: string | null;
  logo_url: string | null;
  description: string;
  is_confirmed: boolean;
  sort_order: number;
  is_published: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface RoadmapMilestoneRecord {
  id: string;
  phase_order: number;
  title: string;
  description: string;
  period_label: string;
  status: RoadmapStatus;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuditLogRecord {
  id: string;
  actor_id: string | null;
  actor_email: string;
  action: string;
  entity_type: string;
  entity_id: string;
  created_at: string;
}

export interface BookRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  author_credits: string;
  simone_role: SimoneRole;
  editorial_coordinator: string | null;
  publisher: string | null;
  asin: string | null;
  short_description: string;
  full_description: string;
  cover_image_url: string | null;
  cover_alt: string;
  media_asset_id: string | null;
  purchase_url: string | null;
  purchase_label: string | null;
  required_query_params: Record<string, string>;
  editorial_status: BookEditorialStatus;
  mentorship_teaser: string;
  is_featured: boolean;
  is_published: boolean;
  is_archived: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface MentorshipRecord {
  id: string;
  book_id: string | null;
  mentorship_kind: MentorshipKind;
  focus_area: MentorshipFocusArea | null;
  slug: string;
  title: string;
  summary: string;
  body: string;
  audience: string | null;
  format: string | null;
  duration: string | null;
  pricing_notes: string | null;
  conditions: string | null;
  external_cta_url: string | null;
  external_cta_label: string | null;
  offer_status: MentorshipOfferStatus;
  is_published: boolean;
  is_archived: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectRecord {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  pillar_id?: string | null;
  program_area_id?: string | null;
  locality?: string | null;
  responsible?: string | null;
  summary: string;
  content: string;
  participants: string | null;
  project_state: ProjectState;
  image_url: string | null;
  image_alt: string | null;
  media_asset_id: string | null;
  cta_label: string | null;
  cta_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  is_archived: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface EventRecord {
  id: string;
  slug: string;
  title: string;
  description: string;
  event_type?: EventType;
  audience_type: EventAudienceType;
  pillar_id?: string | null;
  program_area_id?: string | null;
  organizer: string;
  guests: string | null;
  delivery_format: EventDeliveryFormat | null;
  venue: string | null;
  city: string | null;
  starts_at: string | null;
  ends_at: string | null;
  timezone: string;
  image_url: string | null;
  image_alt: string | null;
  media_asset_id: string | null;
  event_status: EventStatus;
  participation_mode: EventParticipationMode;
  external_registration_url: string | null;
  is_published: boolean;
  is_archived: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface MediaAssetRecord {
  id: string;
  bucket: "public-media" | "private-media";
  storage_path: string;
  public_url: string | null;
  alt_text: string;
  width: number | null;
  height: number | null;
  mime_type: string;
  size_bytes: number | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface EditorialNoteRecord {
  id: string;
  entity_type:
    | "site"
    | "book"
    | "mentorship"
    | "project"
    | "event"
    | "section"
    | "pillar"
    | "program_area"
    | "social_action"
    | "opportunity"
    | "partner"
    | "roadmap";
  entity_id: string;
  internal_notes: string;
  pending_items: string[];
  updated_at: string;
}

export interface InquiryRecord {
  id: string;
  submission_token: string;
  category: InquiryCategory;
  name: string;
  email: string | null;
  whatsapp: string | null;
  message: string | null;
  organization: string | null;
  partnership_type: PartnershipType | null;
  city: string | null;
  preferred_date_text: string | null;
  book_id: string | null;
  mentorship_id: string | null;
  project_id: string | null;
  event_id: string | null;
  social_action_id: string | null;
  source_path: string;
  cta_origin: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  marketing_opt_in: boolean;
  privacy_accepted: boolean;
  status: InquiryStatus;
  internal_notes: string;
  email_notification_status: EmailNotificationStatus;
  created_at: string;
  updated_at: string;
}

export const INQUIRY_PUBLIC_CATEGORIES: InquiryCategory[] = [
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
];

export const INQUIRY_CATEGORY_LABELS: Record<InquiryCategory, string> = {
  geral: "Contato geral",
  participacao: "Quero fazer parte",
  encontro: "Participação em encontros",
  livro: "Sobre um livro",
  mentoria: "Interesse em mentoria de livro",
  mentoria_geral: "Interesse em mentorias de desenvolvimento",
  palestra: "Propor palestra",
  coautoria: "Participar de coautoria",
  voluntariado: "Voluntariado em ações sociais",
  parceria: "Parceria institucional ou patrocínio",
  empreendedorismo: "Indicar oportunidade de empreendedorismo",
  iniciativa: "Propor uma iniciativa",
  evento_mulheres: "Encontros para mulheres (legado)",
  evento_casais: "Eventos para casais (legado)",
  consulta: "Consultas (legado)",
};

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  novo: "Novo",
  em_conversa: "Em conversa",
  proposta_enviada: "Proposta enviada",
  confirmado: "Confirmado",
  concluido: "Concluído",
  encerrado: "Encerrado",
};

export const PARTNERSHIP_TYPE_LABELS: Record<PartnershipType, string> = {
  ensino: "Instituição de ensino",
  juridico: "Área jurídica e educação cidadã",
  saude: "Saúde e bem-estar",
  psicologia: "Psicologia e desenvolvimento humano",
  empreendedorismo: "Empreendedorismo e negócios",
  editora: "Editoras e livrarias",
  patrocinio: "Empresa patrocinadora",
  organizacao_social: "Organização social ou comunitária",
  outro: "Outro tipo de colaboração",
};

export const PLATFORM_STATUS_LABELS: Record<PlatformStatus, string> = {
  ideia: "Ideia",
  planejamento: "Em planejamento",
  aberto: "Aberto à participação",
  em_andamento: "Em andamento",
  concluido: "Concluído",
  arquivado: "Arquivado",
};

export const OPPORTUNITY_KIND_LABELS: Record<OpportunityKind, string> = {
  negocio: "Pequeno negócio",
  feira: "Feira",
  exposicao: "Exposição",
  colaboracao: "Colaboração",
  outro: "Outra oportunidade",
};

export const MODERATION_STATUS_LABELS: Record<ModerationStatus, string> = {
  em_triagem: "Em triagem",
  aprovada: "Aprovada",
  recusada: "Recusada",
  encerrada: "Encerrada",
};

export const MENTORSHIP_FOCUS_LABELS: Record<MentorshipFocusArea, string> = {
  pessoal: "Desenvolvimento pessoal",
  profissional: "Desenvolvimento profissional",
  empreendedorismo: "Empreendedorismo",
  posicionamento: "Posicionamento",
  autoconhecimento: "Autoconhecimento",
};
