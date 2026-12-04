CREATE TABLE public.expert_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT 'KALO Expert',
  phone text NOT NULL DEFAULT '',
  skills text[] NOT NULL DEFAULT ARRAY[]::text[],
  offered_services jsonb NOT NULL DEFAULT '[]'::jsonb,
  teaching_services jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT expert_profiles_offered_services_array CHECK (jsonb_typeof(offered_services) = 'array'),
  CONSTRAINT expert_profiles_teaching_services_array CHECK (jsonb_typeof(teaching_services) = 'array')
);

CREATE INDEX expert_profiles_created_at_idx ON public.expert_profiles (created_at, user_id);
ALTER TABLE public.expert_profiles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.expert_profiles FROM anon, authenticated;
GRANT SELECT (user_id, full_name, phone, skills, offered_services, teaching_services, created_at, updated_at) ON public.expert_profiles TO authenticated;
GRANT INSERT (user_id, full_name, phone, skills, offered_services, teaching_services, updated_at) ON public.expert_profiles TO authenticated;
GRANT UPDATE (full_name, phone, skills, offered_services, teaching_services, updated_at) ON public.expert_profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.is_registered_expert()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.user_roles AS ur
    WHERE ur.user_id = auth.uid() AND ur.role = 'expert'
  );
$$;
REVOKE ALL ON FUNCTION public.is_registered_expert() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_registered_expert() TO authenticated;

CREATE POLICY expert_profiles_select_own
  ON public.expert_profiles FOR SELECT TO authenticated
  USING (user_id = auth.uid() AND public.is_registered_expert());
CREATE POLICY expert_profiles_insert_own
  ON public.expert_profiles FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND public.is_registered_expert());
CREATE POLICY expert_profiles_update_own
  ON public.expert_profiles FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND public.is_registered_expert())
  WITH CHECK (user_id = auth.uid() AND public.is_registered_expert());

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

INSERT INTO public.user_roles AS existing_role (user_id, role)
SELECT users.id, 'expert'
FROM auth.users AS users
WHERE NULLIF(BTRIM(users.raw_user_meta_data->>'full_name'), '') IS NOT NULL
  AND NULLIF(BTRIM(users.raw_user_meta_data->>'phone'), '') IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM public.user_roles AS role_record
    WHERE role_record.user_id = users.id AND role_record.role = 'admin'
  )
ON CONFLICT (user_id) DO UPDATE SET role = 'expert'
WHERE existing_role.role = 'customer';

INSERT INTO public.expert_profiles (user_id, full_name, phone)
SELECT
  users.id,
  COALESCE(NULLIF(BTRIM(users.raw_user_meta_data->>'full_name'), ''), NULLIF(SPLIT_PART(COALESCE(users.email, ''), '@', 1), ''), 'KALO Expert'),
  COALESCE(NULLIF(BTRIM(users.raw_user_meta_data->>'phone'), ''), '')
FROM auth.users AS users
JOIN public.user_roles AS roles ON roles.user_id = users.id AND roles.role = 'expert'
ON CONFLICT (user_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.handle_expert_user_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NEW.raw_user_meta_data->>'account_type' = 'expert' THEN
    INSERT INTO public.user_roles AS existing_role (user_id, role)
    VALUES (NEW.id, 'expert')
    ON CONFLICT (user_id) DO UPDATE SET role = 'expert'
    WHERE existing_role.role = 'customer';

    INSERT INTO public.expert_profiles (user_id, full_name, phone)
    VALUES (
      NEW.id,
      COALESCE(NULLIF(BTRIM(NEW.raw_user_meta_data->>'full_name'), ''), NULLIF(SPLIT_PART(COALESCE(NEW.email, ''), '@', 1), ''), 'KALO Expert'),
      COALESCE(NULLIF(BTRIM(NEW.raw_user_meta_data->>'phone'), ''), '')
    )
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.handle_expert_user_signup() FROM PUBLIC;

CREATE TRIGGER on_auth_user_created_add_expert_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_expert_user_signup();
