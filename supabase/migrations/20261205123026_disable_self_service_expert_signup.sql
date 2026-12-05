DROP TRIGGER IF EXISTS on_auth_user_created_add_expert_profile ON auth.users;
DROP FUNCTION IF EXISTS public.handle_expert_user_signup();
