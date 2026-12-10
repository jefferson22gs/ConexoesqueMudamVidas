-- Migration 0001: Schema inicial, integridade relacional e RLS
-- Projeto: Conexões que Mudam Vidas

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    CREATE ROLE anon NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    CREATE ROLE authenticated NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    CREATE ROLE service_role NOLOGIN BYPASSRLS;
  END IF;
END $$;

-- Função auxiliar de timestamp de atualização
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

-- Lê o UUID autenticado do JWT no Supabase e em ambientes Postgres/PGlite de teste
CREATE OR REPLACE FUNCTION public.current_auth_uid()
RETURNS uuid
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  uid_text text;
BEGIN
  uid_text := nullif(current_setting('request.jwt.claim.sub', true), '');
  IF uid_text IS NULL THEN
    uid_text := nullif((nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'), '');
  END IF;
  IF uid_text IS NULL THEN
    RETURN NULL;
  END IF;
  RETURN uid_text::uuid;
EXCEPTION WHEN others THEN
  RETURN NULL;
END;
$$;

-- 1. Administradores autorizados (usuário autenticado NÃO é automaticamente administrador)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY,
  email text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'owner')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = public.current_auth_uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = public.current_auth_uid()
      AND role = 'owner'
  );
$$;

-- 2. Biblioteca de mídia
CREATE TABLE IF NOT EXISTS public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket text NOT NULL CHECK (bucket IN ('public-media', 'private-media')),
  storage_path text NOT NULL UNIQUE,
  public_url text,
  alt_text text NOT NULL DEFAULT '',
  width integer CHECK (width IS NULL OR width > 0),
  height integer CHECK (height IS NULL OR height > 0),
  mime_type text NOT NULL,
  size_bytes bigint CHECK (size_bytes IS NULL OR size_bytes >= 0),
  is_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (NOT is_public OR bucket = 'public-media')
);

CREATE TRIGGER trg_media_assets_updated_at
  BEFORE UPDATE ON public.media_assets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Configurações públicas aprovadas da marca e identidade
CREATE TABLE IF NOT EXISTS public.site_settings (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name text NOT NULL DEFAULT 'Conexões que Mudam Vidas',
  brand_signature text NOT NULL DEFAULT 'Com Simone Rodrigues',
  tagline text NOT NULL DEFAULT 'Livros, mentorias e encontros para conectar histórias e pessoas.',
  contact_email text,
  whatsapp_number text,
  whatsapp_default_message text NOT NULL DEFAULT 'Olá! Vim pelo site Conexões que Mudam Vidas e gostaria de conversar.',
  instagram_url text,
  youtube_url text,
  linkedin_url text,
  seo_title text NOT NULL DEFAULT 'Conexões que Mudam Vidas | Com Simone Rodrigues',
  seo_description text NOT NULL DEFAULT 'Conheça os livros de Simone Rodrigues, as mentorias ligadas a cada obra e os projetos de palestras, encontros, parcerias, consultas e coautoria.',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. Seções editáveis das páginas
CREATE TABLE IF NOT EXISTS public.content_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_key text NOT NULL,
  section_key text NOT NULL,
  eyebrow text,
  title text NOT NULL,
  subtitle text,
  body text NOT NULL DEFAULT '',
  cta_primary_label text,
  cta_primary_href text,
  cta_secondary_label text,
  cta_secondary_href text,
  image_url text,
  image_alt text,
  media_asset_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  is_published boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (page_key, section_key)
);

CREATE INDEX IF NOT EXISTS idx_content_sections_page_order
  ON public.content_sections (page_key, sort_order);

CREATE TRIGGER trg_content_sections_updated_at
  BEFORE UPDATE ON public.content_sections
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Livros (diferenciando status editorial do livro e is_published no CMS)
CREATE TABLE IF NOT EXISTS public.books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text NOT NULL,
  subtitle text,
  author_credits text NOT NULL,
  simone_role text NOT NULL CHECK (simone_role IN ('autora', 'coautora', 'organizadora', 'participante')),
  editorial_coordinator text,
  publisher text,
  asin text,
  short_description text NOT NULL,
  full_description text NOT NULL,
  cover_image_url text,
  cover_alt text NOT NULL,
  media_asset_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  purchase_url text CHECK (purchase_url IS NULL OR purchase_url ~ '^https://'),
  purchase_label text,
  required_query_params jsonb NOT NULL DEFAULT '{}'::jsonb,
  editorial_status text NOT NULL CHECK (editorial_status IN ('disponivel', 'apresentacao_editorial', 'em_preparacao')),
  mentorship_teaser text NOT NULL DEFAULT '',
  is_featured boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT false,
  is_archived boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_books_public_order
  ON public.books (is_published, is_archived, sort_order);

CREATE TRIGGER trg_books_updated_at
  BEFORE UPDATE ON public.books
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. Mentorias (vínculo obrigatório ao livro via book_id)
CREATE TABLE IF NOT EXISTS public.mentorships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid NOT NULL REFERENCES public.books(id) ON DELETE RESTRICT,
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text NOT NULL,
  summary text NOT NULL,
  body text NOT NULL DEFAULT '',
  audience text,
  format text,
  duration text,
  pricing_notes text,
  conditions text,
  external_cta_url text CHECK (external_cta_url IS NULL OR external_cta_url ~ '^https://'),
  external_cta_label text,
  offer_status text NOT NULL DEFAULT 'interesse' CHECK (offer_status IN ('interesse', 'aberta', 'encerrada')),
  is_published boolean NOT NULL DEFAULT false,
  is_archived boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mentorships_book_id
  ON public.mentorships (book_id);

CREATE TRIGGER trg_mentorships_updated_at
  BEFORE UPDATE ON public.mentorships
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. Projetos e novas iniciativas (coautoria, palestras, parcerias, consultas e novos projetos)
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('coautoria', 'palestra', 'parceria', 'consulta', 'iniciativa')),
  summary text NOT NULL,
  content text NOT NULL DEFAULT '',
  participants text,
  project_state text NOT NULL DEFAULT 'em_planejamento' CHECK (project_state IN ('em_planejamento', 'captando_interesse', 'ativo', 'concluido')),
  image_url text,
  image_alt text,
  media_asset_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  cta_label text,
  cta_url text CHECK (cta_url IS NULL OR cta_url ~ '^(https://|/)'),
  is_featured boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT false,
  is_archived boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_public_order
  ON public.projects (is_published, is_archived, category, sort_order);

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 8. Eventos e encontros (mulheres e casais; organizador separado de convidados)
CREATE TABLE IF NOT EXISTS public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text NOT NULL,
  description text NOT NULL,
  audience_type text NOT NULL CHECK (audience_type IN ('mulheres', 'casais', 'geral')),
  organizer text NOT NULL DEFAULT 'Conexões que Mudam Vidas',
  guests text,
  delivery_format text CHECK (delivery_format IS NULL OR delivery_format IN ('presencial', 'online', 'hibrido')),
  venue text,
  city text,
  starts_at timestamptz,
  ends_at timestamptz,
  timezone text NOT NULL DEFAULT 'America/Sao_Paulo',
  image_url text,
  image_alt text,
  media_asset_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  event_status text NOT NULL DEFAULT 'planejamento' CHECK (event_status IN ('planejamento', 'confirmado', 'encerrado', 'cancelado')),
  participation_mode text NOT NULL DEFAULT 'interesse' CHECK (participation_mode IN ('interesse', 'inscricao_externa', 'informativo')),
  external_registration_url text CHECK (external_registration_url IS NULL OR external_registration_url ~ '^https://'),
  is_published boolean NOT NULL DEFAULT false,
  is_archived boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at >= starts_at),
  CHECK (participation_mode <> 'inscricao_externa' OR external_registration_url IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_events_public_order
  ON public.events (is_published, is_archived, starts_at);

CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 9. Notas internas e pendências editoriais (separação física total do payload público)
CREATE TABLE IF NOT EXISTS public.editorial_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL CHECK (entity_type IN ('site', 'book', 'mentorship', 'project', 'event', 'section')),
  entity_id text NOT NULL,
  internal_notes text NOT NULL DEFAULT '',
  pending_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (entity_type, entity_id)
);

CREATE TRIGGER trg_editorial_notes_updated_at
  BEFORE UPDATE ON public.editorial_notes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 10. Contatos / manifestações de interesse
CREATE TABLE IF NOT EXISTS public.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_token uuid NOT NULL UNIQUE,
  category text NOT NULL CHECK (
    category IN (
      'geral',
      'livro',
      'mentoria',
      'palestra',
      'evento_mulheres',
      'evento_casais',
      'coautoria',
      'parceria',
      'consulta'
    )
  ),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 120),
  email text CHECK (email IS NULL OR char_length(trim(email)) <= 180),
  whatsapp text CHECK (whatsapp IS NULL OR char_length(trim(whatsapp)) <= 32),
  message text CHECK (message IS NULL OR char_length(message) <= 1500),
  organization text CHECK (organization IS NULL OR char_length(organization) <= 160),
  city text CHECK (city IS NULL OR char_length(city) <= 120),
  preferred_date_text text CHECK (preferred_date_text IS NULL OR char_length(preferred_date_text) <= 80),
  book_id uuid REFERENCES public.books(id) ON DELETE SET NULL,
  mentorship_id uuid REFERENCES public.mentorships(id) ON DELETE SET NULL,
  project_id uuid REFERENCES public.projects(id) ON DELETE SET NULL,
  event_id uuid REFERENCES public.events(id) ON DELETE SET NULL,
  source_path text NOT NULL DEFAULT '/',
  cta_origin text,
  utm_source text CHECK (utm_source IS NULL OR char_length(utm_source) <= 100),
  utm_medium text CHECK (utm_medium IS NULL OR char_length(utm_medium) <= 100),
  utm_campaign text CHECK (utm_campaign IS NULL OR char_length(utm_campaign) <= 100),
  utm_content text CHECK (utm_content IS NULL OR char_length(utm_content) <= 100),
  marketing_opt_in boolean NOT NULL DEFAULT false,
  privacy_accepted boolean NOT NULL DEFAULT true CHECK (privacy_accepted = true),
  status text NOT NULL DEFAULT 'novo' CHECK (status IN ('novo', 'em_conversa', 'concluido')),
  internal_notes text NOT NULL DEFAULT '',
  email_notification_status text NOT NULL DEFAULT 'not_configured' CHECK (
    email_notification_status IN ('not_configured', 'sent', 'failed', 'skipped_duplicate')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (coalesce(trim(email), '') <> '' OR coalesce(trim(whatsapp), '') <> ''),
  CHECK (category <> 'mentoria' OR book_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status_category
  ON public.inquiries (status, category, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_inquiries_book_mentorship
  ON public.inquiries (book_id, mentorship_id);

CREATE OR REPLACE FUNCTION public.validate_inquiry_relations()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  linked_book_id uuid;
BEGIN
  IF NEW.category = 'mentoria' AND NEW.book_id IS NULL THEN
    RAISE EXCEPTION 'mentoria_requires_book_id';
  END IF;

  IF NEW.mentorship_id IS NOT NULL THEN
    SELECT book_id INTO linked_book_id
    FROM public.mentorships
    WHERE id = NEW.mentorship_id;

    IF linked_book_id IS NULL THEN
      RAISE EXCEPTION 'mentorship_not_found';
    END IF;

    IF NEW.book_id IS NULL OR NEW.book_id <> linked_book_id THEN
      RAISE EXCEPTION 'mentorship_book_mismatch';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_inquiries_validate_relations
  BEFORE INSERT OR UPDATE ON public.inquiries
  FOR EACH ROW EXECUTE FUNCTION public.validate_inquiry_relations();

CREATE TRIGGER trg_inquiries_updated_at
  BEFORE UPDATE ON public.inquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 11. Controle de frequência distribuído sem armazenamento de PII
CREATE TABLE IF NOT EXISTS public.inquiry_rate_limits (
  fingerprint_hash text NOT NULL,
  window_bucket timestamptz NOT NULL,
  hit_count integer NOT NULL DEFAULT 1 CHECK (hit_count > 0),
  PRIMARY KEY (fingerprint_hash, window_bucket)
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) E GRANTS
-- ============================================================================

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Leitura pública apenas nas tabelas de conteúdo publicado
GRANT SELECT ON public.site_settings, public.content_sections, public.books, public.mentorships, public.projects, public.events, public.media_assets TO anon, authenticated;

-- Escrita e leitura administrativa passam pelas policies RLS exigindo public.is_admin()
GRANT INSERT, UPDATE, DELETE ON public.site_settings, public.content_sections, public.books, public.mentorships, public.projects, public.events, public.media_assets, public.editorial_notes, public.admin_users TO authenticated;
GRANT SELECT ON public.editorial_notes, public.admin_users TO authenticated;
GRANT SELECT, UPDATE ON public.inquiries TO authenticated;

-- Service role (somente servidor) tem acesso pleno para endpoint de contato e seed
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT EXECUTE ON FUNCTION public.current_auth_uid(), public.is_admin(), public.is_owner() TO anon, authenticated, service_role;

-- Ativar e forçar RLS em todas as tabelas
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users FORCE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets FORCE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings FORCE ROW LEVEL SECURITY;
ALTER TABLE public.content_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_sections FORCE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books FORCE ROW LEVEL SECURITY;
ALTER TABLE public.mentorships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorships FORCE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects FORCE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events FORCE ROW LEVEL SECURITY;
ALTER TABLE public.editorial_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.editorial_notes FORCE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries FORCE ROW LEVEL SECURITY;
ALTER TABLE public.inquiry_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiry_rate_limits FORCE ROW LEVEL SECURITY;

-- Policies: admin_users
CREATE POLICY admin_users_select_admin ON public.admin_users
  FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE POLICY admin_users_manage_owner ON public.admin_users
  FOR ALL TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- Policies: site_settings
CREATE POLICY site_settings_public_read ON public.site_settings
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY site_settings_admin_write ON public.site_settings
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Policies: content_sections
CREATE POLICY content_sections_public_read ON public.content_sections
  FOR SELECT TO anon, authenticated
  USING (is_published = true AND is_visible = true);

CREATE POLICY content_sections_admin_all ON public.content_sections
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Policies: books
CREATE POLICY books_public_read ON public.books
  FOR SELECT TO anon, authenticated
  USING (is_published = true AND is_archived = false);

CREATE POLICY books_admin_all ON public.books
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Policies: mentorships
CREATE POLICY mentorships_public_read ON public.mentorships
  FOR SELECT TO anon, authenticated
  USING (is_published = true AND is_archived = false);

CREATE POLICY mentorships_admin_all ON public.mentorships
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Policies: projects
CREATE POLICY projects_public_read ON public.projects
  FOR SELECT TO anon, authenticated
  USING (is_published = true AND is_archived = false);

CREATE POLICY projects_admin_all ON public.projects
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Policies: events
CREATE POLICY events_public_read ON public.events
  FOR SELECT TO anon, authenticated
  USING (is_published = true AND is_archived = false);

CREATE POLICY events_admin_all ON public.events
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Policies: media_assets (mídia privada e rascunhos invisíveis ao público)
CREATE POLICY media_assets_public_read ON public.media_assets
  FOR SELECT TO anon, authenticated
  USING (is_public = true AND bucket = 'public-media');

CREATE POLICY media_assets_admin_all ON public.media_assets
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Policies: editorial_notes (100% restrita a administradores)
CREATE POLICY editorial_notes_admin_all ON public.editorial_notes
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Policies: inquiries (leitura e atualização somente para administradores; inserção apenas via endpoint com service_role)
CREATE POLICY inquiries_admin_select ON public.inquiries
  FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE POLICY inquiries_admin_update ON public.inquiries
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
