-- The expert dashboard saves profile fields with PostgREST upsert.
-- Table-level privileges are required by this API operation; existing RLS
-- policies still restrict authenticated experts to their own profile row.
GRANT SELECT, INSERT, UPDATE ON TABLE public.expert_profiles TO authenticated;
