CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1
    FROM public.user_roles AS role_record
    WHERE role_record.user_id = auth.uid()
      AND role_record.role = 'admin'
  );
$$;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

CREATE TABLE public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_path text NOT NULL UNIQUE,
  caption text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT testimonials_caption_length CHECK (char_length(btrim(caption)) <= 180)
);
CREATE INDEX testimonials_created_at_idx ON public.testimonials (created_at DESC, id);
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.testimonials FROM PUBLIC;
GRANT SELECT ON public.testimonials TO anon, authenticated;
GRANT INSERT, DELETE ON public.testimonials TO authenticated;

CREATE POLICY testimonials_public_read
  ON public.testimonials FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY testimonials_admin_insert
  ON public.testimonials FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());
CREATE POLICY testimonials_admin_delete
  ON public.testimonials FOR DELETE TO authenticated
  USING (public.is_admin());

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'testimonials',
  'testimonials',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']::text[]
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY testimony_images_public_read
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'testimonials');
CREATE POLICY testimony_images_admin_upload
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'testimonials' AND public.is_admin());
CREATE POLICY testimony_images_admin_delete
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'testimonials' AND public.is_admin());
