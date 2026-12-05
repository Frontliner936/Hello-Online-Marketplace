CREATE OR REPLACE FUNCTION public.get_expert_directory()
RETURNS TABLE (
  user_id uuid,
  full_name text,
  email text,
  phone text,
  skills text[],
  offered_services jsonb,
  teaching_services jsonb,
  can_view_contacts boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  WITH viewer AS (
    SELECT EXISTS (
      SELECT 1 FROM public.user_roles AS viewer_role
      WHERE viewer_role.user_id = auth.uid() AND viewer_role.role = 'expert'
    ) AS can_view_contacts
  )
  SELECT
    ep.user_id,
    ep.full_name,
    CASE WHEN viewer.can_view_contacts THEN users.email ELSE NULL END,
    CASE WHEN viewer.can_view_contacts THEN ep.phone ELSE NULL END,
    ep.skills,
    ep.offered_services,
    ep.teaching_services,
    viewer.can_view_contacts
  FROM public.expert_profiles AS ep
  JOIN public.user_roles AS expert_role
    ON expert_role.user_id = ep.user_id AND expert_role.role = 'expert'
  LEFT JOIN auth.users AS users ON users.id = ep.user_id
  CROSS JOIN viewer
  ORDER BY ep.created_at, ep.user_id;
$$;
REVOKE ALL ON FUNCTION public.get_expert_directory() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_expert_directory() TO anon, authenticated;
