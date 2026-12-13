DO $$
DECLARE
  rls_count integer;
  secured_function_count integer;
  timezone_policy text;
  storage_rls boolean;
  stories_bucket_private boolean;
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
    AND c.relname = ANY (ARRAY['profiles','challenges','challenge_members','checkins','kudos','reports','user_blocks','stories','story_views','story_reactions']);
  IF rls_count <> 10 THEN RAISE EXCEPTION 'Expected RLS on 10 application tables, found %', rls_count; END IF;
  SELECT c.relrowsecurity INTO storage_rls FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='storage' AND c.relname='objects';
  IF storage_rls IS DISTINCT FROM true THEN RAISE EXCEPTION 'Storage object RLS is not enabled'; END IF;
  SELECT NOT public INTO stories_bucket_private FROM storage.buckets WHERE id='crew-stories';
  IF stories_bucket_private IS DISTINCT FROM true THEN RAISE EXCEPTION 'Crew story bucket must be private'; END IF;
  SELECT count(*) INTO secured_function_count
  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.prosecdef
    AND coalesce(array_to_string(p.proconfig, ','), '') LIKE '%search_path=%';
  IF secured_function_count < 10 THEN RAISE EXCEPTION 'Expected hardened SECURITY DEFINER functions, found %', secured_function_count; END IF;
  IF to_regprocedure('public.validate_profile_timezone()') IS NULL THEN
    RAISE EXCEPTION 'Profile timezone validation trigger function is missing';
  END IF;
  IF to_regprocedure('public.validate_kudos_membership()') IS NULL THEN
    RAISE EXCEPTION 'Kudos membership validation trigger function is missing';
  END IF;
  IF to_regprocedure('public.can_view_story(uuid)') IS NULL OR to_regprocedure('public.prepare_story()') IS NULL THEN
    RAISE EXCEPTION 'Story access or expiry enforcement function is missing';
  END IF;
  IF to_regprocedure('public.list_expired_stories_for_cleanup()') IS NULL
     OR to_regprocedure('public.finalize_expired_story_cleanup(uuid[])') IS NULL THEN
    RAISE EXCEPTION 'Storage API Story cleanup RPCs are missing';
  END IF;
  IF has_table_privilege('authenticated','public.stories','DELETE') THEN
    RAISE EXCEPTION 'Authenticated users must delete Stories through the Edge Function';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_policy
    WHERE polrelid='public.stories'::regclass AND polcmd='d'
  ) THEN
    RAISE EXCEPTION 'Direct Story row deletion policy would bypass Storage API cleanup';
  END IF;
  IF to_regclass('public.kudos_one_per_recipient_per_day') IS NULL THEN
    RAISE EXCEPTION 'Global one-cheer-per-recipient-per-day constraint is missing';
  END IF;
  SELECT pg_get_expr(pol.polwithcheck, pol.polrelid) INTO timezone_policy
  FROM pg_policy pol JOIN pg_class c ON c.oid = pol.polrelid
  WHERE c.relname = 'checkins' AND pol.polname = 'member can submit today''s own checkin';
  IF timezone_policy IS NULL OR timezone_policy NOT LIKE '%p.timezone%' THEN
    RAISE EXCEPTION 'Check-in policy does not use the trusted profile timezone';
  END IF;
END;
$$;