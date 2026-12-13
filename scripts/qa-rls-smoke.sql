INSERT INTO auth.users (id,email,raw_user_meta_data) VALUES
  ('00000000-0000-4000-8000-000000000001','owner@example.test','{"display_name":"Owner","timezone":"Europe/Stockholm"}'),
  ('00000000-0000-4000-8000-000000000002','member@example.test','{"display_name":"Member","timezone":"America/New_York"}'),
  ('00000000-0000-4000-8000-000000000003','outsider@example.test','{"display_name":"Outsider","timezone":"UTC"}');

DO $qa$ BEGIN
  IF (SELECT count(*) FROM public.profiles WHERE id IN (
    '00000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8000-000000000002',
    '00000000-0000-4000-8000-000000000003'
  )) <> 3 THEN
    RAISE EXCEPTION 'Supabase Auth signup did not provision all profiles';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id='00000000-0000-4000-8000-000000000002'
      AND display_name='Member'
      AND timezone='America/New_York'
      AND username='member_8000000000000002'
  ) THEN
    RAISE EXCEPTION 'Auth metadata was not applied to the generated profile';
  END IF;
END $qa$;

INSERT INTO public.challenges (id, creator_id, title, daily_action, category, duration_days, invite_code)
VALUES ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'QA challenge', 'Read ten pages', 'Learning', 7, 'qa-invite-secret');

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- The challenge creator can read the private challenge.
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
DO $$ BEGIN
  IF (SELECT count(*) FROM public.challenges WHERE id = '10000000-0000-4000-8000-000000000001') <> 1 THEN
    RAISE EXCEPTION 'Creator cannot read own private challenge';
  END IF;
END $$;
RESET ROLE;

-- A community member can read community profiles but cannot read another user's private challenge.
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000003', false);
DO $community$ BEGIN
  IF EXISTS (SELECT 1 FROM public.challenges WHERE id = '10000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Community member can read a private challenge without joining it';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = '00000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Signed-in community member cannot read another member profile';
  END IF;
END $community$;
RESET ROLE;

-- Invite redemption grants membership; a valid local-day check-in succeeds.
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', false);
SELECT public.join_challenge('qa-invite-secret');
DO $$ BEGIN
  IF (SELECT count(*) FROM public.challenges WHERE id = '10000000-0000-4000-8000-000000000001') <> 1 THEN
    RAISE EXCEPTION 'Joined member cannot read private challenge';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = '00000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Joined member cannot read crew profile';
  END IF;
END $$;
INSERT INTO public.checkins (challenge_id, user_id, local_date, timezone, note)
VALUES ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002',
        (now() AT TIME ZONE 'America/New_York')::date, 'America/New_York', 'QA valid check-in');

-- A client-supplied timezone/date cannot bypass the trusted profile timezone.
DO $$ BEGIN
  BEGIN
    INSERT INTO public.checkins (challenge_id, user_id, local_date, timezone, note)
    VALUES ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002',
            (now() AT TIME ZONE 'UTC')::date, 'UTC', 'QA invalid timezone');
    RAISE EXCEPTION 'Expected invalid timezone check-in to be rejected';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;

-- One check-in per challenge/member/local day is enforced by the unique constraint.
DO $$ BEGIN
  BEGIN
    INSERT INTO public.checkins (challenge_id, user_id, local_date, timezone, note)
    VALUES ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002',
            (now() AT TIME ZONE 'America/New_York')::date, 'America/New_York', 'QA duplicate');
    RAISE EXCEPTION 'Expected duplicate check-in to be rejected';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
END $$;

-- A member cannot create another user's membership directly.
DO $$ BEGIN
  BEGIN
    INSERT INTO public.challenge_members (challenge_id, user_id, role)
    VALUES ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000003', 'member');
    RAISE EXCEPTION 'Expected direct membership insert to be rejected';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;

-- Kudos are accepted once per recipient per local day.
INSERT INTO public.kudos (challenge_id, from_user_id, to_user_id, local_date)
VALUES ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002',
        '00000000-0000-4000-8000-000000000001', (now() AT TIME ZONE 'America/New_York')::date);

-- A private story image is uploaded under the author's own folder before its row is published.
INSERT INTO storage.objects (bucket_id,name,owner_id,metadata)
VALUES (
  'crew-stories',
  '00000000-0000-4000-8000-000000000002/20000000-0000-4000-8000-000000000001.jpg',
  '00000000-0000-4000-8000-000000000002',
  '{"mimetype":"image/jpeg"}'::jsonb
);
INSERT INTO public.stories (id,author_id,challenge_id,storage_path,caption)
VALUES (
  '20000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000002',
  '10000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000002/20000000-0000-4000-8000-000000000001.jpg',
  'A little step today'
);

-- The database enforces at most ten Stories in a rolling 24-hour window.
DO $qa$
DECLARE
  i integer;
  story_id uuid;
  story_path text;
  quota_rejected boolean := false;
BEGIN
  FOR i IN 1..9 LOOP
    story_id := gen_random_uuid();
    story_path := '00000000-0000-4000-8000-000000000002/' || story_id::text || '.jpg';
    INSERT INTO storage.objects (bucket_id,name,owner_id,metadata)
    VALUES ('crew-stories',story_path,'00000000-0000-4000-8000-000000000002','{"mimetype":"image/jpeg"}'::jsonb);
    INSERT INTO public.stories (id,author_id,challenge_id,storage_path,caption)
    VALUES (story_id,'00000000-0000-4000-8000-000000000002',
            '10000000-0000-4000-8000-000000000001',story_path,'Daily Story quota fixture');
  END LOOP;

  story_id := gen_random_uuid();
  story_path := '00000000-0000-4000-8000-000000000002/' || story_id::text || '.jpg';
  -- The server quota is checked before the photo-existence check, so a failed
  -- eleventh insert must not need (or create) an upload object.

  BEGIN
    INSERT INTO public.stories (id,author_id,challenge_id,storage_path,caption)
    VALUES (story_id,'00000000-0000-4000-8000-000000000002',
            '10000000-0000-4000-8000-000000000001',story_path,'This eleventh Story must fail');
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM = 'Story limit reached for the last 24 hours' THEN
      quota_rejected := true;
    ELSE
      RAISE;
    END IF;
  END;
  IF NOT quota_rejected THEN
    RAISE EXCEPTION 'The eleventh Story was not rejected by the server quota';
  END IF;
END $qa$;

-- The other active member can see the story and its private media, and can react.
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
DO $qa$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.stories WHERE id='20000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Crew member cannot read an unexpired story';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM storage.objects WHERE name='00000000-0000-4000-8000-000000000002/20000000-0000-4000-8000-000000000001.jpg') THEN
    RAISE EXCEPTION 'Crew member cannot read authorized private story media';
  END IF;
END $qa$;
INSERT INTO public.story_views (story_id,viewer_id)
VALUES ('20000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000001');
INSERT INTO public.story_reactions (story_id,user_id,reaction)
VALUES ('20000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000001','heart');

-- A user outside the linked private challenge cannot read its Story or photo.
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000003', false);
DO $qa$ BEGIN
  IF EXISTS (SELECT 1 FROM public.stories WHERE id='20000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Unrelated user can read a private story';
  END IF;
  IF EXISTS (SELECT 1 FROM storage.objects WHERE name='00000000-0000-4000-8000-000000000002/20000000-0000-4000-8000-000000000001.jpg') THEN
    RAISE EXCEPTION 'Unrelated user can read private story media';
  END IF;
END $qa$;

-- The global one-cheer-per-recipient rule applies even across separate challenges.
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
INSERT INTO public.challenges (id,creator_id,title,daily_action,category,duration_days,invite_code)
VALUES ('10000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000001','Second QA challenge','Walk ten minutes','Activity',7,'qa-invite-second');
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', false);
SELECT public.join_challenge('qa-invite-second');
DO $qa$ BEGIN
  BEGIN
    INSERT INTO public.kudos (challenge_id,from_user_id,to_user_id,local_date)
    VALUES ('10000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000002',
            '00000000-0000-4000-8000-000000000001',(now() AT TIME ZONE 'America/New_York')::date);
    RAISE EXCEPTION 'Expected cross-challenge daily cheer to be rejected';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
END $qa$;

-- Add progress created by the future blocked member before the block is created.
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
INSERT INTO public.checkins (challenge_id,user_id,local_date,timezone,note)
VALUES ('10000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000001',
        (now() AT TIME ZONE 'Europe/Stockholm')::date,'Europe/Stockholm','Owner QA check-in');
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', false);
DO $qa$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.checkins WHERE user_id='00000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Shared crew member cannot see the pre-block progress fixture';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.challenge_members WHERE user_id='00000000-0000-4000-8000-000000000001') THEN
    -- Before blocking, the owner should still be visible as an active member.
    RAISE EXCEPTION 'Owner membership fixture is missing';
  END IF;
END $qa$;

-- Once blocked, the blocker cannot see the blocked user's profile.
INSERT INTO public.user_blocks (blocker_id, blocked_id)
VALUES ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001');
DO $qa$
DECLARE denied boolean := false;
BEGIN
  IF EXISTS (SELECT 1 FROM public.profiles WHERE id = '00000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Blocked profile remains visible to blocker';
  END IF;
  IF EXISTS (SELECT 1 FROM public.challenge_members WHERE user_id='00000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Blocked member remains visible in shared crew member list';
  END IF;
  IF EXISTS (SELECT 1 FROM public.checkins WHERE user_id='00000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Blocked member progress remains visible in the crew feed';
  END IF;
  IF EXISTS (SELECT 1 FROM public.story_views WHERE viewer_id='00000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Blocked story viewer remains visible';
  END IF;
  IF EXISTS (SELECT 1 FROM public.story_reactions WHERE user_id='00000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Blocked story reaction remains visible';
  END IF;
  BEGIN
    INSERT INTO public.kudos (challenge_id, from_user_id, to_user_id, local_date)
    VALUES ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002',
            '00000000-0000-4000-8000-000000000001', (now() AT TIME ZONE 'America/New_York')::date);
  EXCEPTION WHEN raise_exception THEN denied := true;
  END;
  IF NOT denied THEN RAISE EXCEPTION 'Expected kudos between blocked users to be rejected'; END IF;
END $qa$;

-- The blocked person cannot see the blocker's profile, Stories, media, or Cheer history.
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
DO $qa$ BEGIN
  IF EXISTS (SELECT 1 FROM public.profiles WHERE id='00000000-0000-4000-8000-000000000002') THEN
    RAISE EXCEPTION 'Blocker profile remains visible to blocked person';
  END IF;
  IF EXISTS (SELECT 1 FROM public.stories WHERE id='20000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Blocker Story remains visible to blocked person';
  END IF;
  IF EXISTS (SELECT 1 FROM public.story_views WHERE story_id='20000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Story view history remains visible when the Story is blocked';
  END IF;
  IF EXISTS (SELECT 1 FROM storage.objects WHERE name='00000000-0000-4000-8000-000000000002/20000000-0000-4000-8000-000000000001.jpg') THEN
    RAISE EXCEPTION 'Blocker Story media remains visible to blocked person';
  END IF;
  IF EXISTS (SELECT 1 FROM public.kudos WHERE from_user_id='00000000-0000-4000-8000-000000000002' AND to_user_id='00000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Blocked Cheer history remains visible to blocked person';
  END IF;
  IF EXISTS (SELECT 1 FROM public.checkins WHERE user_id='00000000-0000-4000-8000-000000000002') THEN
    RAISE EXCEPTION 'Blocked person can still see the blocker progress';
  END IF;
END $qa$;

-- Expired story metadata is listed for the trusted Edge Function.
RESET ROLE;
UPDATE public.stories
SET expires_at=now()-interval '1 minute'
WHERE id='20000000-0000-4000-8000-000000000001';
SET ROLE service_role;
DO $qa$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.list_expired_stories_for_cleanup()
    WHERE story_id='20000000-0000-4000-8000-000000000001'
      AND storage_path='00000000-0000-4000-8000-000000000002/20000000-0000-4000-8000-000000000001.jpg'
  ) THEN
    RAISE EXCEPTION 'Expired Story was not returned for Storage API cleanup';
  END IF;
END $qa$;
RESET ROLE;

-- Test harness simulation of the successful Storage API remove() call.
-- Production never deletes from storage.objects with SQL.
DELETE FROM storage.objects
WHERE bucket_id='crew-stories'
  AND name='00000000-0000-4000-8000-000000000002/20000000-0000-4000-8000-000000000001.jpg';

SET ROLE service_role;
SELECT public.finalize_expired_story_cleanup(ARRAY['20000000-0000-4000-8000-000000000001'::uuid]);
RESET ROLE;
DO $qa$ BEGIN
  IF EXISTS (SELECT 1 FROM public.stories WHERE id='20000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Expired Story metadata was not finalized';
  END IF;
  IF EXISTS (SELECT 1 FROM storage.objects WHERE name='00000000-0000-4000-8000-000000000001/20000000-0000-4000-8000-000000000001.jpg') THEN
    RAISE EXCEPTION 'Expired Story photo was not removed';
  END IF;
END $qa$;

-- Leaving a challenge revokes access to its private content.
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', false);
SELECT public.leave_challenge('10000000-0000-4000-8000-000000000001');
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM public.challenges WHERE id = '10000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Former member can still read private challenge';
  END IF;
END $$;
RESET ROLE;

SELECT 'RLS integration smoke checks passed' AS result;