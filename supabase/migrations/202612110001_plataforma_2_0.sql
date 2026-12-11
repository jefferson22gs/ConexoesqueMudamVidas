-- Migration 0002: Plataforma Institucional 2.0 — Conexão que Muda Vidas
-- Adiciona pilares, frentes (program_areas), ações sociais, oportunidades moderadas,
-- parceiros confirmados, plano estratégico (roadmap_milestones), auditoria (audit_logs),
-- papel editorial `editor`, livro coletivo proposto e novas categorias/status de contato.

-- ============================================================================
-- 1. PAPÉIS ADMINISTRATIVOS (owner, admin, editor) E FUNÇÕES DE AUTORIZAÇÃO
-- ============================================================================

DO $$
DECLARE c record;
BEGIN
  FOR c IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.admin_users'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%role%'
  LOOP
    EXECUTE format('ALTER TABLE public.admin_users DROP CONSTRAINT %I', c.conname);
  END LOOP;
END $$;

ALTER TABLE public.admin_users
  ADD CONSTRAINT chk_admin_users_role CHECK (role IN ('owner', 'admin', 'editor'));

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
      AND role IN ('owner', 'admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_content_editor()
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
      AND role IN ('owner', 'admin', 'editor')
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_content_editor() TO anon, authenticated, service_role;

-- Permite que o próprio usuário autenticado consulte seu papel em admin_users
DROP POLICY IF EXISTS admin_users_select_admin ON public.admin_users;
CREATE POLICY admin_users_select_admin ON public.admin_users
  FOR SELECT TO authenticated
  USING (public.is_admin() OR user_id = public.current_auth_uid());

-- Recria policies editoriais existentes usando is_content_editor()
DROP POLICY IF EXISTS content_sections_admin_all ON public.content_sections;
CREATE POLICY content_sections_admin_all ON public.content_sections
  FOR ALL TO authenticated
  USING (public.is_content_editor())
  WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS books_admin_all ON public.books;
CREATE POLICY books_admin_all ON public.books
  FOR ALL TO authenticated
  USING (public.is_content_editor())
  WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS mentorships_admin_all ON public.mentorships;
CREATE POLICY mentorships_admin_all ON public.mentorships
  FOR ALL TO authenticated
  USING (public.is_content_editor())
  WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS projects_admin_all ON public.projects;
CREATE POLICY projects_admin_all ON public.projects
  FOR ALL TO authenticated
  USING (public.is_content_editor())
  WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS events_admin_all ON public.events;
CREATE POLICY events_admin_all ON public.events
  FOR ALL TO authenticated
  USING (public.is_content_editor())
  WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS media_assets_admin_all ON public.media_assets;
CREATE POLICY media_assets_admin_all ON public.media_assets
  FOR ALL TO authenticated
  USING (public.is_content_editor())
  WITH CHECK (public.is_content_editor());

-- ============================================================================
-- 2. NOVAS TABELAS DA PLATAFORMA 2.0
-- ============================================================================

-- 2.1 Pilares do movimento
CREATE TABLE IF NOT EXISTS public.pillars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text NOT NULL,
  short_description text NOT NULL,
  body text NOT NULL DEFAULT '',
  icon_key text NOT NULL CHECK (
    icon_key IN ('balanca', 'conexao', 'vitrine', 'estrela', 'broto', 'maos')
  ),
  image_url text,
  image_alt text,
  disclaimer text,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT false,
  is_archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pillars_public_order
  ON public.pillars (is_published, is_archived, sort_order);

DROP TRIGGER IF EXISTS trg_pillars_updated_at ON public.pillars;
CREATE TRIGGER trg_pillars_updated_at
  BEFORE UPDATE ON public.pillars
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2.2 Frentes de atuação (program_areas)
CREATE TABLE IF NOT EXISTS public.program_areas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text NOT NULL,
  summary text NOT NULL,
  body text NOT NULL DEFAULT '',
  href text NOT NULL CHECK (href ~ '^/'),
  status text NOT NULL DEFAULT 'planejamento' CHECK (
    status IN ('ideia', 'planejamento', 'aberto', 'em_andamento', 'concluido', 'arquivado')
  ),
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT false,
  is_archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_program_areas_public_order
  ON public.program_areas (is_published, is_archived, sort_order);

DROP TRIGGER IF EXISTS trg_program_areas_updated_at ON public.program_areas;
CREATE TRIGGER trg_program_areas_updated_at
  BEFORE UPDATE ON public.program_areas
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2.3 Ações sociais
CREATE TABLE IF NOT EXISTS public.social_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text NOT NULL,
  objective text NOT NULL,
  audience text,
  location text,
  confirmed_partners text,
  stage text NOT NULL DEFAULT 'planejamento' CHECK (
    stage IN ('ideia', 'planejamento', 'aberto', 'em_andamento', 'concluido', 'arquivado')
  ),
  participation_ways text NOT NULL DEFAULT '',
  documented_results text,
  pillar_id uuid REFERENCES public.pillars(id) ON DELETE SET NULL,
  image_url text,
  image_alt text,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT false,
  is_archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_social_actions_public_order
  ON public.social_actions (is_published, is_archived, sort_order);

DROP TRIGGER IF EXISTS trg_social_actions_updated_at ON public.social_actions;
CREATE TRIGGER trg_social_actions_updated_at
  BEFORE UPDATE ON public.social_actions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2.4 Oportunidades e iniciativas de empreendedorismo (publicação moderada)
CREATE TABLE IF NOT EXISTS public.opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text NOT NULL,
  summary text NOT NULL,
  kind text NOT NULL DEFAULT 'colaboracao' CHECK (
    kind IN ('negocio', 'feira', 'exposicao', 'colaboracao', 'outro')
  ),
  pillar_id uuid REFERENCES public.pillars(id) ON DELETE SET NULL,
  external_url text CHECK (external_url IS NULL OR external_url ~ '^https://'),
  moderation_status text NOT NULL DEFAULT 'em_triagem' CHECK (
    moderation_status IN ('em_triagem', 'aprovada', 'recusada', 'encerrada')
  ),
  source_inquiry_id uuid REFERENCES public.inquiries(id) ON DELETE SET NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT false,
  is_archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_opportunities_public_order
  ON public.opportunities (is_published, is_archived, moderation_status, sort_order);

DROP TRIGGER IF EXISTS trg_opportunities_updated_at ON public.opportunities;
CREATE TRIGGER trg_opportunities_updated_at
  BEFORE UPDATE ON public.opportunities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2.5 Parceiros confirmados (nunca exibir parceiros não confirmados)
CREATE TABLE IF NOT EXISTS public.partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT 'outro' CHECK (
    category IN (
      'ensino',
      'juridico',
      'saude',
      'psicologia',
      'empreendedorismo',
      'editora',
      'patrocinio',
      'organizacao_social',
      'outro'
    )
  ),
  website_url text CHECK (website_url IS NULL OR website_url ~ '^https://'),
  logo_url text,
  description text NOT NULL DEFAULT '',
  is_confirmed boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT false,
  is_archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_partners_public_order
  ON public.partners (is_published, is_archived, is_confirmed, sort_order);

DROP TRIGGER IF EXISTS trg_partners_updated_at ON public.partners;
CREATE TRIGGER trg_partners_updated_at
  BEFORE UPDATE ON public.partners
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2.6 Marcos do plano estratégico (rascunho interno por padrão)
CREATE TABLE IF NOT EXISTS public.roadmap_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phase_order integer NOT NULL DEFAULT 0,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  period_label text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'rascunho' CHECK (
    status IN ('rascunho', 'aprovado', 'em_andamento', 'concluido')
  ),
  is_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_roadmap_order
  ON public.roadmap_milestones (phase_order);

DROP TRIGGER IF EXISTS trg_roadmap_milestones_updated_at ON public.roadmap_milestones;
CREATE TRIGGER trg_roadmap_milestones_updated_at
  BEFORE UPDATE ON public.roadmap_milestones
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2.7 Trilha de auditoria administrativa
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid,
  actor_email text NOT NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at
  ON public.audit_logs (created_at DESC);

-- ============================================================================
-- 3. EVOLUÇÃO DAS TABELAS EXISTENTES
-- ============================================================================

-- 3.1 projects: vínculo com pilar/frente, localidade, responsáveis e novos status
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS pillar_id uuid REFERENCES public.pillars(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS program_area_id uuid REFERENCES public.program_areas(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS locality text,
  ADD COLUMN IF NOT EXISTS responsible text;

DO $$
DECLARE c record;
BEGIN
  FOR c IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.projects'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%project_state%'
  LOOP
    EXECUTE format('ALTER TABLE public.projects DROP CONSTRAINT %I', c.conname);
  END LOOP;
END $$;

UPDATE public.projects
SET project_state = CASE project_state
  WHEN 'em_planejamento' THEN 'planejamento'
  WHEN 'captando_interesse' THEN 'aberto'
  WHEN 'ativo' THEN 'em_andamento'
  WHEN 'concluido' THEN 'concluido'
  ELSE 'planejamento'
END
WHERE project_state IN ('em_planejamento', 'captando_interesse', 'ativo');

ALTER TABLE public.projects
  ALTER COLUMN project_state SET DEFAULT 'planejamento',
  ADD CONSTRAINT chk_projects_state CHECK (
    project_state IN ('ideia', 'planejamento', 'aberto', 'em_andamento', 'concluido', 'arquivado')
  );

-- 3.2 events: tipo do evento, públicos ampliados, pilar e frente
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS event_type text NOT NULL DEFAULT 'encontro',
  ADD COLUMN IF NOT EXISTS pillar_id uuid REFERENCES public.pillars(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS program_area_id uuid REFERENCES public.program_areas(id) ON DELETE SET NULL;

DO $$
DECLARE c record;
BEGIN
  FOR c IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.events'::regclass
      AND contype = 'c'
      AND (
        pg_get_constraintdef(oid) ILIKE '%audience_type%'
        OR pg_get_constraintdef(oid) ILIKE '%event_type%'
      )
  LOOP
    EXECUTE format('ALTER TABLE public.events DROP CONSTRAINT %I', c.conname);
  END LOOP;
END $$;

ALTER TABLE public.events
  ADD CONSTRAINT chk_events_event_type CHECK (
    event_type IN (
      'encontro',
      'palestra',
      'roda_de_conversa',
      'networking',
      'lancamento',
      'feira',
      'acao_social',
      'outro'
    )
  ),
  ADD CONSTRAINT chk_events_audience_type CHECK (
    audience_type IN (
      'mulheres',
      'casais',
      'geral',
      'empreendedores',
      'estudantes',
      'profissionais'
    )
  );

-- 3.3 mentorships: suporta mentorias por livro (book_id obrigatório) e gerais (book_id nulo)
ALTER TABLE public.mentorships
  ALTER COLUMN book_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS mentorship_kind text NOT NULL DEFAULT 'livro',
  ADD COLUMN IF NOT EXISTS focus_area text;

DO $$
DECLARE c record;
BEGIN
  FOR c IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.mentorships'::regclass
      AND contype = 'c'
      AND (
        pg_get_constraintdef(oid) ILIKE '%mentorship_kind%'
        OR pg_get_constraintdef(oid) ILIKE '%focus_area%'
        OR pg_get_constraintdef(oid) ILIKE '%book_id%'
      )
  LOOP
    EXECUTE format('ALTER TABLE public.mentorships DROP CONSTRAINT %I', c.conname);
  END LOOP;
END $$;

ALTER TABLE public.mentorships
  ADD CONSTRAINT chk_mentorships_kind CHECK (mentorship_kind IN ('livro', 'geral')),
  ADD CONSTRAINT chk_mentorships_focus_area CHECK (
    focus_area IS NULL OR focus_area IN (
      'pessoal',
      'profissional',
      'empreendedorismo',
      'posicionamento',
      'autoconhecimento'
    )
  ),
  ADD CONSTRAINT chk_mentorships_livro_requires_book CHECK (
    mentorship_kind <> 'livro' OR book_id IS NOT NULL
  ),
  ADD CONSTRAINT chk_mentorships_geral_no_book CHECK (
    mentorship_kind <> 'geral' OR book_id IS NULL
  );

-- 3.4 books: aceita status 'proposto' (sem link comercial)
DO $$
DECLARE c record;
BEGIN
  FOR c IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.books'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%editorial_status%'
  LOOP
    EXECUTE format('ALTER TABLE public.books DROP CONSTRAINT %I', c.conname);
  END LOOP;
END $$;

ALTER TABLE public.books
  ADD CONSTRAINT chk_books_editorial_status CHECK (
    editorial_status IN ('disponivel', 'apresentacao_editorial', 'em_preparacao', 'proposto')
  ),
  ADD CONSTRAINT chk_books_proposto_no_purchase CHECK (
    editorial_status <> 'proposto' OR purchase_url IS NULL
  );

-- 3.5 editorial_notes: novos tipos de entidade
DO $$
DECLARE c record;
BEGIN
  FOR c IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.editorial_notes'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%entity_type%'
  LOOP
    EXECUTE format('ALTER TABLE public.editorial_notes DROP CONSTRAINT %I', c.conname);
  END LOOP;
END $$;

ALTER TABLE public.editorial_notes
  ADD CONSTRAINT chk_editorial_notes_entity_type CHECK (
    entity_type IN (
      'site',
      'book',
      'mentorship',
      'project',
      'event',
      'section',
      'pillar',
      'program_area',
      'social_action',
      'opportunity',
      'partner',
      'roadmap'
    )
  );

-- 3.6 inquiries: novas categorias, status de funil, partnership_type e social_action_id
ALTER TABLE public.inquiries
  ADD COLUMN IF NOT EXISTS partnership_type text,
  ADD COLUMN IF NOT EXISTS social_action_id uuid REFERENCES public.social_actions(id) ON DELETE SET NULL;

DO $$
DECLARE c record;
BEGIN
  FOR c IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.inquiries'::regclass
      AND contype = 'c'
      AND (
        pg_get_constraintdef(oid) ILIKE '%category%'
        OR (
          pg_get_constraintdef(oid) ILIKE '%status%'
          AND pg_get_constraintdef(oid) NOT ILIKE '%email_notification_status%'
        )
        OR pg_get_constraintdef(oid) ILIKE '%partnership_type%'
      )
  LOOP
    EXECUTE format('ALTER TABLE public.inquiries DROP CONSTRAINT %I', c.conname);
  END LOOP;
END $$;

ALTER TABLE public.inquiries
  ADD CONSTRAINT chk_inquiries_category CHECK (
    category IN (
      'geral',
      'livro',
      'mentoria',
      'mentoria_geral',
      'palestra',
      'evento_mulheres',
      'evento_casais',
      'encontro',
      'coautoria',
      'voluntariado',
      'parceria',
      'empreendedorismo',
      'iniciativa',
      'participacao',
      'consulta'
    )
  ),
  ADD CONSTRAINT chk_inquiries_mentoria_requires_book CHECK (
    category <> 'mentoria' OR book_id IS NOT NULL
  ),
  ADD CONSTRAINT chk_inquiries_status CHECK (
    status IN ('novo', 'em_conversa', 'proposta_enviada', 'confirmado', 'concluido', 'encerrado')
  ),
  ADD CONSTRAINT chk_inquiries_partnership_type CHECK (
    partnership_type IS NULL OR partnership_type IN (
      'ensino',
      'juridico',
      'saude',
      'psicologia',
      'empreendedorismo',
      'editora',
      'patrocinio',
      'organizacao_social',
      'outro'
    )
  );

CREATE OR REPLACE FUNCTION public.validate_inquiry_relations()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  m_kind text;
  m_book_id uuid;
BEGIN
  IF NEW.category = 'mentoria' AND NEW.book_id IS NULL THEN
    RAISE EXCEPTION 'mentoria_requires_book_id';
  END IF;

  IF NEW.mentorship_id IS NOT NULL THEN
    SELECT mentorship_kind, book_id INTO m_kind, m_book_id
    FROM public.mentorships
    WHERE id = NEW.mentorship_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'mentorship_not_found';
    END IF;

    IF NEW.category = 'mentoria' THEN
      IF m_kind <> 'livro' OR NEW.book_id IS NULL OR NEW.book_id <> m_book_id THEN
        RAISE EXCEPTION 'mentorship_book_mismatch';
      END IF;
    ELSIF NEW.category = 'mentoria_geral' THEN
      IF m_kind <> 'geral' OR NEW.book_id IS NOT NULL THEN
        RAISE EXCEPTION 'mentorship_book_mismatch';
      END IF;
    ELSE
      RAISE EXCEPTION 'mentorship_category_mismatch';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- ============================================================================
-- 4. RLS E GRANTS PARA AS NOVAS TABELAS
-- ============================================================================

GRANT SELECT ON
  public.pillars,
  public.program_areas,
  public.social_actions,
  public.opportunities,
  public.partners,
  public.roadmap_milestones
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON
  public.pillars,
  public.program_areas,
  public.social_actions,
  public.opportunities,
  public.partners,
  public.roadmap_milestones
TO authenticated;

GRANT SELECT, INSERT ON public.audit_logs TO authenticated;

GRANT ALL ON
  public.pillars,
  public.program_areas,
  public.social_actions,
  public.opportunities,
  public.partners,
  public.roadmap_milestones,
  public.audit_logs
TO service_role;

ALTER TABLE public.pillars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pillars FORCE ROW LEVEL SECURITY;
ALTER TABLE public.program_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.program_areas FORCE ROW LEVEL SECURITY;
ALTER TABLE public.social_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_actions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities FORCE ROW LEVEL SECURITY;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partners FORCE ROW LEVEL SECURITY;
ALTER TABLE public.roadmap_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roadmap_milestones FORCE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pillars_public_read ON public.pillars;
CREATE POLICY pillars_public_read ON public.pillars
  FOR SELECT TO anon, authenticated
  USING (is_published = true AND is_archived = false);

DROP POLICY IF EXISTS pillars_editor_all ON public.pillars;
CREATE POLICY pillars_editor_all ON public.pillars
  FOR ALL TO authenticated
  USING (public.is_content_editor())
  WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS program_areas_public_read ON public.program_areas;
CREATE POLICY program_areas_public_read ON public.program_areas
  FOR SELECT TO anon, authenticated
  USING (is_published = true AND is_archived = false);

DROP POLICY IF EXISTS program_areas_editor_all ON public.program_areas;
CREATE POLICY program_areas_editor_all ON public.program_areas
  FOR ALL TO authenticated
  USING (public.is_content_editor())
  WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS social_actions_public_read ON public.social_actions;
CREATE POLICY social_actions_public_read ON public.social_actions
  FOR SELECT TO anon, authenticated
  USING (is_published = true AND is_archived = false);

DROP POLICY IF EXISTS social_actions_editor_all ON public.social_actions;
CREATE POLICY social_actions_editor_all ON public.social_actions
  FOR ALL TO authenticated
  USING (public.is_content_editor())
  WITH CHECK (public.is_content_editor());

DROP POLICY IF EXISTS opportunities_public_read ON public.opportunities;
CREATE POLICY opportunities_public_read ON public.opportunities
  FOR SELECT TO anon, authenticated
  USING (is_published = true AND is_archived = false AND moderation_status = 'aprovada');

DROP POLICY IF EXISTS opportunities_admin_all ON public.opportunities;
CREATE POLICY opportunities_admin_all ON public.opportunities
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS partners_public_read ON public.partners;
CREATE POLICY partners_public_read ON public.partners
  FOR SELECT TO anon, authenticated
  USING (is_published = true AND is_archived = false AND is_confirmed = true);

DROP POLICY IF EXISTS partners_admin_all ON public.partners;
CREATE POLICY partners_admin_all ON public.partners
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS roadmap_public_read ON public.roadmap_milestones;
CREATE POLICY roadmap_public_read ON public.roadmap_milestones
  FOR SELECT TO anon, authenticated
  USING (is_public = true AND status <> 'rascunho');

DROP POLICY IF EXISTS roadmap_admin_all ON public.roadmap_milestones;
CREATE POLICY roadmap_admin_all ON public.roadmap_milestones
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS audit_logs_admin_select ON public.audit_logs;
CREATE POLICY audit_logs_admin_select ON public.audit_logs
  FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS audit_logs_editor_insert ON public.audit_logs;
CREATE POLICY audit_logs_editor_insert ON public.audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (public.is_content_editor() AND actor_id = public.current_auth_uid());
