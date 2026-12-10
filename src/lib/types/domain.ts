export type SimoneRole = "autora" | "coautora" | "organizadora" | "participante";

export type BookEditorialStatus =
  | "disponivel"
  | "apresentacao_editorial"
  | "em_preparacao";

export type MentorshipOfferStatus = "interesse" | "aberta" | "encerrada";

export type ProjectCategory =
  | "coautoria"
  | "palestra"
  | "parceria"
  | "consulta"
  | "iniciativa";

export type ProjectState =
  | "em_planejamento"
  | "captando_interesse"
  | "ativo"
  | "concluido";

export type EventAudienceType = "mulheres" | "casais" | "geral";
export type EventDeliveryFormat = "presencial" | "online" | "hibrido";
export type EventStatus = "planejamento" | "confirmado" | "encerrado" | "cancelado";
export type EventParticipationMode = "interesse" | "inscricao_externa" | "informativo";

export type InquiryCategory =
  | "geral"
  | "livro"
  | "mentoria"
  | "palestra"
  | "evento_mulheres"
  | "evento_casais"
  | "coautoria"
  | "parceria"
  | "consulta";

export type InquiryStatus = "novo" | "em_conversa" | "concluido";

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
  book_id: string;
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
  audience_type: EventAudienceType;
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
  entity_type: "site" | "book" | "mentorship" | "project" | "event" | "section";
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
  city: string | null;
  preferred_date_text: string | null;
  book_id: string | null;
  mentorship_id: string | null;
  project_id: string | null;
  event_id: string | null;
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

export const INQUIRY_CATEGORY_LABELS: Record<InquiryCategory, string> = {
  geral: "Contato geral",
  livro: "Sobre um livro",
  mentoria: "Interesse em mentoria",
  palestra: "Convite para palestra",
  evento_mulheres: "Encontros para mulheres",
  evento_casais: "Eventos para casais",
  coautoria: "Projetos de coautoria",
  parceria: "Parcerias",
  consulta: "Consultas",
};

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  novo: "Novo",
  em_conversa: "Em conversa",
  concluido: "Concluído",
};
