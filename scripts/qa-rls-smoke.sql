INSERT INTO auth.users (id) VALUES
  ('00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000002'),
  ('00000000-0000-4000-8000-000000000003');

INSERT INTO public.profiles (id, display_name, username, timezone) VALUES
  ('00000000-0000-4000-8000-000000000001', 'Owner', 'qa_owner', 'Europe/Stockholm'),
  ('00000000-0000-4000-8000-000000000002', 'Member', 'qa_member', 'America/New_York'),
  ('00000000-0000-4000-8000-000000000003', 'Outsider', 'qa_outsider', 'UTC');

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

-- An unrelated user cannot read the private challenge or creator profile.
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000003', false);
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM public.challenges WHERE id = '10000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Unrelated user can read a private challenge';
  END IF;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE id = '00000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Unrelated user can read a private profile';
  END IF;
END $$;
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

-- Kudos are accepted for active, unblocked members.
INSERT INTO public.kudos (challenge_id, from_user_id, to_user_id, local_date)
VALUES ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002',
        '00000000-0000-4000-8000-000000000001', (now() AT TIME ZONE 'America/New_York')::date);

-- Once blocked, profile visibility and kudos between the pair are denied.
INSERT INTO public.user_blocks (blocker_id, blocked_id)
VALUES ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001');
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM public.profiles WHERE id = '00000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Blocked profile remains visible';
  END IF;
  DECLARE denied boolean := false;
  BEGIN
    BEGIN
      INSERT INTO public.kudos (challenge_id, from_user_id, to_user_id, local_date)
      VALUES ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002',
              '00000000-0000-4000-8000-000000000001', (now() AT TIME ZONE 'America/New_York')::date);
    EXCEPTION WHEN raise_exception THEN denied := true;
    END;
    IF NOT denied THEN RAISE EXCEPTION 'Expected kudos between blocked users to be rejected'; END IF;
  END;
END $$;

-- Leaving a challenge revokes access to its private content.
SELECT public.leave_challenge('10000000-0000-4000-8000-000000000001');
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM public.challenges WHERE id = '10000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Former member can still read private challenge';
  END IF;
END $$;
RESET ROLE;

SELECT 'RLS integration smoke checks passed' AS result;