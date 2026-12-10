-- Migration 0002: Buckets e políticas de Supabase Storage
-- Aplica-se exclusivamente em projetos Supabase com schema storage habilitado.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'public-media',
    'public-media',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'private-media',
    'private-media',
    false,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  )
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Leitura pública apenas do bucket public-media
DROP POLICY IF EXISTS "public_media_select" ON storage.objects;
CREATE POLICY "public_media_select"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'public-media');

-- Escrita e remoção em public-media apenas por administradores
DROP POLICY IF EXISTS "public_media_admin_write" ON storage.objects;
CREATE POLICY "public_media_admin_write"
  ON storage.objects
  FOR ALL
  TO authenticated
  USING (bucket_id = 'public-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'public-media' AND public.is_admin());

-- Bucket private-media: leitura e escrita restritas a administradores
DROP POLICY IF EXISTS "private_media_admin_all" ON storage.objects;
CREATE POLICY "private_media_admin_all"
  ON storage.objects
  FOR ALL
  TO authenticated
  USING (bucket_id = 'private-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'private-media' AND public.is_admin());
