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
  SELECT
    ep.user_id,
    ep.full_name,
    users.email,
    ep.phone,
    ep.skills,
    ep.offered_services,
    ep.teaching_services,
    true AS can_view_contacts
  FROM public.expert_profiles AS ep
  JOIN public.user_roles AS expert_role
    ON expert_role.user_id = ep.user_id AND expert_role.role = 'expert'
  LEFT JOIN auth.users AS users ON users.id = ep.user_id
  ORDER BY ep.created_at, ep.user_id;
$$;
REVOKE ALL ON FUNCTION public.get_expert_directory() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_expert_directory() TO anon, authenticated;
