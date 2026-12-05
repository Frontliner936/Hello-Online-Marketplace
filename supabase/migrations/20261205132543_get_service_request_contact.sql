CREATE OR REPLACE FUNCTION public.get_service_request_contact(
  p_expert_user_id uuid,
  p_offer_name text,
  p_offer_type text
)
RETURNS TABLE (
  expert_name text,
  expert_phone text,
  request_questions jsonb
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT
    COALESCE(ep.full_name, 'KALO Expert') AS expert_name,
    ep.phone AS expert_phone,
    CASE
      WHEN jsonb_typeof(catalog_item.value -> 'questions') = 'array'
        THEN catalog_item.value -> 'questions'
      ELSE '[]'::jsonb
    END AS request_questions
  FROM public.expert_profiles AS ep
  JOIN public.user_roles AS expert_role
    ON expert_role.user_id = ep.user_id
   AND expert_role.role = 'expert'
  CROSS JOIN LATERAL jsonb_array_elements(
    CASE
      WHEN p_offer_type = 'service'
       AND jsonb_typeof(ep.offered_services) = 'array'
        THEN ep.offered_services
      WHEN p_offer_type = 'teaching'
       AND jsonb_typeof(ep.teaching_services) = 'array'
        THEN ep.teaching_services
      ELSE '[]'::jsonb
    END
  ) AS catalog_item(value)
  WHERE ep.user_id = p_expert_user_id
    AND p_offer_name IS NOT NULL
    AND p_offer_type IN ('service', 'teaching')
    AND catalog_item.value ->> 'name' = p_offer_name
  LIMIT 1;
$$;
REVOKE ALL ON FUNCTION public.get_service_request_contact(uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_service_request_contact(uuid, text, text) TO anon, authenticated;
