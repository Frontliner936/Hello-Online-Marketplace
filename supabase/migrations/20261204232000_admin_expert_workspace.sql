-- Admin-only role helper used by feedback RLS and admin RPCs.
CREATE OR REPLACE FUNCTION public.is_current_user_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.user_roles AS ur
    WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
  );
$$;
REVOKE ALL ON FUNCTION public.is_current_user_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_current_user_admin() FROM anon;
GRANT EXECUTE ON FUNCTION public.is_current_user_admin() TO authenticated;

-- Experts can send feedback and read only their own messages; KALO admins can read all.
CREATE TABLE IF NOT EXISTS public.expert_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  expert_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message text NOT NULL CHECK (length(btrim(message)) BETWEEN 1 AND 5000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS expert_feedback_created_at_idx
  ON public.expert_feedback (created_at DESC, expert_id);
ALTER TABLE public.expert_feedback ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.expert_feedback FROM anon, authenticated;
GRANT SELECT, INSERT ON public.expert_feedback TO authenticated;

DROP POLICY IF EXISTS expert_feedback_insert_own ON public.expert_feedback;
CREATE POLICY expert_feedback_insert_own
  ON public.expert_feedback FOR INSERT TO authenticated
  WITH CHECK (expert_id = auth.uid() AND public.is_registered_expert());

DROP POLICY IF EXISTS expert_feedback_select_own ON public.expert_feedback;
CREATE POLICY expert_feedback_select_own
  ON public.expert_feedback FOR SELECT TO authenticated
  USING (expert_id = auth.uid() AND public.is_registered_expert());

DROP POLICY IF EXISTS expert_feedback_select_admin ON public.expert_feedback;
CREATE POLICY expert_feedback_select_admin
  ON public.expert_feedback FOR SELECT TO authenticated
  USING (public.is_current_user_admin());

-- Expose full contact information and offer data only after checking the caller's admin role.
CREATE OR REPLACE FUNCTION public.get_admin_expert_directory()
RETURNS TABLE (
  user_id uuid,
  full_name text,
  email text,
  phone text,
  skills text[],
  offered_services jsonb,
  teaching_services jsonb,
  created_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_current_user_admin() THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    roles.user_id,
    COALESCE(NULLIF(BTRIM(profiles.full_name), ''), NULLIF(SPLIT_PART(COALESCE(users.email, ''), '@', 1), ''), 'KALO Expert')::text,
    users.email::text,
    COALESCE(profiles.phone, ''::text),
    COALESCE(profiles.skills, ARRAY[]::text[]),
    COALESCE(profiles.offered_services, '[]'::jsonb),
    COALESCE(profiles.teaching_services, '[]'::jsonb),
    COALESCE(profiles.created_at, users.created_at)
  FROM public.user_roles AS roles
  JOIN auth.users AS users ON users.id = roles.user_id
  LEFT JOIN public.expert_profiles AS profiles ON profiles.user_id = roles.user_id
  WHERE roles.role = 'expert'
  ORDER BY COALESCE(profiles.created_at, users.created_at) DESC, roles.user_id;
END;
$$;
REVOKE ALL ON FUNCTION public.get_admin_expert_directory() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_admin_expert_directory() FROM anon;
GRANT EXECUTE ON FUNCTION public.get_admin_expert_directory() TO authenticated;

CREATE OR REPLACE FUNCTION public.get_admin_expert_feedback()
RETURNS TABLE (
  id uuid,
  expert_id uuid,
  expert_name text,
  expert_email text,
  message text,
  created_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_current_user_admin() THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    feedback.id,
    feedback.expert_id,
    COALESCE(NULLIF(BTRIM(profiles.full_name), ''), NULLIF(SPLIT_PART(COALESCE(users.email, ''), '@', 1), ''), 'KALO Expert')::text,
    users.email::text,
    feedback.message,
    feedback.created_at
  FROM public.expert_feedback AS feedback
  JOIN auth.users AS users ON users.id = feedback.expert_id
  LEFT JOIN public.expert_profiles AS profiles ON profiles.user_id = feedback.expert_id
  ORDER BY feedback.created_at DESC;
END;
$$;
REVOKE ALL ON FUNCTION public.get_admin_expert_feedback() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_admin_expert_feedback() FROM anon;
GRANT EXECUTE ON FUNCTION public.get_admin_expert_feedback() TO authenticated;
