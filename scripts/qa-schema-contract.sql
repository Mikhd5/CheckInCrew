DO $$
DECLARE
  rls_count integer;
  secured_function_count integer;
  timezone_policy text;
BEGIN
  IF to_regprocedure('public.is_active_member(uuid)') IS NULL THEN
    RAISE EXCEPTION 'Caller-only membership helper is missing';
  END IF;
  IF to_regprocedure('public.is_active_member(uuid,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'Unsafe arbitrary-user membership helper still exists';
  END IF;
  SELECT count(*) INTO rls_count
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relrowsecurity
    AND c.relname = ANY (ARRAY['profiles','challenges','challenge_members','checkins','kudos','reports','user_blocks']);
  IF rls_count <> 7 THEN RAISE EXCEPTION 'Expected RLS on 7 tables, found %', rls_count; END IF;
  SELECT count(*) INTO secured_function_count
  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.prosecdef
    AND coalesce(array_to_string(p.proconfig, ','), '') LIKE '%search_path=%';
  IF secured_function_count < 6 THEN RAISE EXCEPTION 'Expected hardened SECURITY DEFINER functions, found %', secured_function_count; END IF;
  IF to_regprocedure('public.validate_profile_timezone()') IS NULL THEN
    RAISE EXCEPTION 'Profile timezone validation trigger function is missing';
  END IF;
  IF to_regprocedure('public.validate_kudos_membership()') IS NULL THEN
    RAISE EXCEPTION 'Kudos membership validation trigger function is missing';
  END IF;
  SELECT pg_get_expr(pol.polwithcheck, pol.polrelid) INTO timezone_policy
  FROM pg_policy pol JOIN pg_class c ON c.oid = pol.polrelid
  WHERE c.relname = 'checkins' AND pol.polname = 'member can submit today''s own checkin';
  IF timezone_policy IS NULL OR timezone_policy NOT LIKE '%p.timezone%' THEN
    RAISE EXCEPTION 'Check-in policy does not use the trusted profile timezone';
  END IF;
END;
$$;