-- CheckInCrew — one-time database bootstrap for a NEW / EMPTY Supabase project.
-- Review before running. Paste this entire file once into Supabase Dashboard → SQL Editor.
--
-- IMPORTANT:
--   • Use this combined file only for a new project where the CheckInCrew schema
--     and the migrations below have NOT already been applied.
--   • For an existing/partially configured project, do not rerun this file;
--     follow the ordered migration instructions in supabase/README.md instead.
--   • This script creates tables, minimal PostgREST grants, RLS policies, RPCs
--     and triggers. It does NOT create the private Storage bucket or deploy
--     Edge Functions; those steps are listed in supabase/README.md.
--   • Never paste a Supabase service-role key into this SQL file or the app.
--
-- Applied sections in order:
--   1. Initial schema and minimal authenticated table privileges
--   2. Story Realtime publication compatibility
--   3. Timezone-aware challenge lifecycle
--   4. OAuth profile-name handling
--   5. Safe account deletion / challenge ownership handoff
--   6. Private challenge-scoped Stories
--   7. Private blocked-account display RPC



-- ============================================================================
-- SECTION 1: supabase/schema.sql
-- ============================================================================

-- CheckInCrew v2 — initial Supabase/PostgreSQL schema
-- Apply only after creating a Supabase project and reviewing the policies with real test accounts.
-- The browser uses Supabase Auth and public.profiles when configured; challenge/story adapters are still local-preview only.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 32),
  username text not null check (char_length(username) between 2 and 24),
  bio text not null default '' check (char_length(bio) <= 100),
  avatar_url text,
  timezone text not null default 'UTC' check (char_length(timezone) <= 64),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists profiles_username_ci_unique
  on public.profiles (lower(username));

-- Create a profile for every confirmed Auth user. Usernames are deterministic
-- and collision-resistant; people can choose a public username later in Profile.
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $profile$
declare
  profile_display_name text;
  profile_timezone text;
begin
  profile_display_name := coalesce(
    nullif(left(btrim(coalesce(
      new.raw_user_meta_data ->> 'display_name',
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name'
    )),32),''),
    nullif(left(split_part(coalesce(new.email,''),'@',1),32),''),
    'Crew member'
  );
  profile_timezone := coalesce(
    nullif(new.raw_user_meta_data ->> 'timezone',''),
    'UTC'
  );
  if not exists (
    select 1 from pg_catalog.pg_timezone_names tz
    where tz.name = profile_timezone
  ) then
    profile_timezone := 'UTC';
  end if;

  insert into public.profiles(id,display_name,username,bio,timezone)
  values (
    new.id,
    profile_display_name,
    'member_' || right(replace(new.id::text,'-',''),16),
    '',
    profile_timezone
  )
  on conflict (id) do nothing;

  return new;
end;
$profile$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

-- Backfill Auth accounts that already existed before the profile trigger was installed.
insert into public.profiles(id,display_name,username,bio,timezone)
select
  u.id,
  coalesce(
    nullif(left(btrim(u.raw_user_meta_data ->> 'display_name'),32),''),
    nullif(left(split_part(coalesce(u.email,''),'@',1),32),''),
    'Crew member'
  ),
  'member_' || right(replace(u.id::text,'-',''),16),
  '',
  coalesce(nullif(u.raw_user_meta_data ->> 'timezone',''),'UTC')
from auth.users u
on conflict (id) do nothing;

create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid references public.profiles(id) on delete restrict,
  is_community boolean not null default false,
  title text not null check (char_length(title) between 1 and 48),
  daily_action text not null check (char_length(daily_action) between 1 and 140),
  description text not null default '' check (char_length(description) <= 180),
  category text not null check (category in ('Activity','Learning','Wellness','Lifestyle','Creativity')),
  duration_days integer not null check (duration_days in (7,14,21,30)),
  starts_on date not null default current_date,
  visibility text not null default 'private' check (visibility = 'private'),
  status text not null default 'active' check (status in ('active','completed','ended')),
  invite_code text not null unique default encode(gen_random_bytes(12),'hex'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists challenges_creator_idx on public.challenges(creator_id, created_at desc);
create index if not exists challenges_status_idx on public.challenges(status, starts_on);

create table if not exists public.challenge_members (
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('creator','member')),
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  primary key (challenge_id,user_id)
);

create index if not exists challenge_members_user_idx
  on public.challenge_members(user_id, joined_at desc);

create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  local_date date not null,
  timezone text not null check (char_length(timezone) between 1 and 64),
  note text not null default '' check (char_length(note) <= 160),
  created_at timestamptz not null default now(),
  constraint one_checkin_per_member_per_local_day unique (challenge_id,user_id,local_date)
);

create index if not exists checkins_challenge_day_idx on public.checkins(challenge_id,local_date desc);
create index if not exists checkins_user_day_idx on public.checkins(user_id,local_date desc);

create table if not exists public.kudos (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  from_user_id uuid not null references public.profiles(id) on delete cascade,
  to_user_id uuid not null references public.profiles(id) on delete cascade,
  local_date date not null,
  created_at timestamptz not null default now(),
  check (from_user_id <> to_user_id),
  unique (challenge_id,from_user_id,to_user_id,local_date)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  challenge_id uuid references public.challenges(id) on delete cascade,
  reported_user_id uuid references public.profiles(id) on delete cascade,
  reason text not null check (char_length(reason) between 3 and 80),
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  check (challenge_id is not null or reported_user_id is not null)
);

create index if not exists reports_status_idx on public.reports(status,created_at);

create table if not exists public.user_blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (blocker_id <> blocked_id),
  primary key (blocker_id,blocked_id)
);

-- Validate IANA time zones at profile write time.
create or replace function public.validate_profile_timezone()
returns trigger language plpgsql set search_path = pg_catalog, public as $$
begin
  if new.timezone is null or not exists (select 1 from pg_catalog.pg_timezone_names tz where tz.name = new.timezone) then
    raise exception 'A valid IANA time zone is required';
  end if;
  return new;
end;
$$;
drop trigger if exists profiles_validate_timezone on public.profiles;
create trigger profiles_validate_timezone before insert or update of timezone on public.profiles
for each row execute function public.validate_profile_timezone();

-- Keep profile timestamps current.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists challenges_set_updated_at on public.challenges;
create trigger challenges_set_updated_at before update on public.challenges
for each row execute function public.set_updated_at();


-- Complete active challenges after their final local calendar day.
-- The creator's profile timezone defines the challenge calendar. If the
-- creator has deleted their account, UTC is used as a stable fallback.
create or replace function public.complete_expired_challenges()
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $lifecycle$
declare
  completed_count integer;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  update public.challenges c
  set status = 'completed', updated_at = now()
  where c.status = 'active'
    and c.is_community = false
    and (now() at time zone coalesce(
      (select p.timezone from public.profiles p where p.id = c.creator_id),
      'UTC'
    ))::date > (c.starts_on + c.duration_days - 1);

  get diagnostics completed_count = row_count;
  return completed_count;
end;
$lifecycle$;

revoke all on function public.complete_expired_challenges() from public, anon;
grant execute on function public.complete_expired_challenges() to authenticated;

-- A newly created challenge automatically has its creator as a member.
create or replace function public.add_challenge_creator()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into public.challenge_members(challenge_id,user_id,role)
  values (new.id,new.creator_id,'creator')
  on conflict (challenge_id,user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists challenges_add_creator on public.challenges;
create trigger challenges_add_creator after insert on public.challenges
for each row execute function public.add_challenge_creator();

-- Secure invite redemption. The client never inserts another user into challenge_members directly.
create or replace function public.join_challenge(invite_code_input text)
returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare
  target_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select id into target_id
  from public.challenges
  where invite_code = invite_code_input and status = 'active' and visibility = 'private';

  if target_id is null then
    raise exception 'Invitation is invalid or challenge is unavailable';
  end if;

  insert into public.challenge_members(challenge_id,user_id,role)
  values (target_id,auth.uid(),'member')
  on conflict (challenge_id,user_id) do update
    set left_at = null;

  return target_id;
end;
$$;

revoke all on function public.join_challenge(text) from public;
grant execute on function public.join_challenge(text) to authenticated;

-- Leaving preserves history, but prevents new check-ins.
create or replace function public.leave_challenge(challenge_id_input uuid)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;

  update public.challenge_members
  set left_at = now()
  where challenge_id = challenge_id_input
    and user_id = auth.uid()
    and role <> 'creator'
    and left_at is null;

  if not found then raise exception 'Membership cannot be left'; end if;
end;
$$;

revoke all on function public.leave_challenge(uuid) from public;
grant execute on function public.leave_challenge(uuid) to authenticated;

-- SECURITY DEFINER helpers avoid recursive row-level policies on challenge_members.
drop function if exists public.is_active_member(uuid,uuid);
-- RLS policies must see a block from either side. The user_blocks SELECT policy is
-- intentionally private to the blocker, so direct subqueries would miss a block
-- when evaluated as the blocked user. This helper bypasses that table's RLS but
-- refuses requests about pairs that do not include the current authenticated user.
create or replace function public.is_blocked_between(user_a uuid, user_b uuid)
returns boolean
language sql stable security definer
set search_path = pg_catalog, public, pg_temp
as '
  select auth.uid() is not null
    and auth.uid() in (user_a, user_b)
    and exists (
      select 1
      from public.user_blocks b
      where (b.blocker_id = user_a and b.blocked_id = user_b)
         or (b.blocker_id = user_b and b.blocked_id = user_a)
    );
';

revoke all on function public.is_blocked_between(uuid, uuid) from public;
grant execute on function public.is_blocked_between(uuid, uuid) to authenticated;

create or replace function public.is_active_member(challenge_id_input uuid)
returns boolean language sql stable security definer set search_path = pg_catalog, public, pg_temp as $$
  select auth.uid() is not null and exists (
    select 1 from public.challenge_members cm
    where cm.challenge_id = challenge_id_input and cm.user_id = auth.uid() and cm.left_at is null
  );
$$;

create or replace function public.shares_active_challenge(profile_id_input uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1
    from public.challenge_members mine
    join public.challenge_members theirs on theirs.challenge_id = mine.challenge_id
    where mine.user_id = auth.uid()
      and mine.left_at is null
      and theirs.user_id = profile_id_input
      and theirs.left_at is null
      and not public.is_blocked_between(auth.uid(), profile_id_input)
  );
$$;

revoke all on function public.is_active_member(uuid) from public;
revoke all on function public.shares_active_challenge(uuid) from public;
grant execute on function public.is_active_member(uuid) to authenticated;
grant execute on function public.shares_active_challenge(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.challenges enable row level security;
alter table public.challenge_members enable row level security;
alter table public.checkins enable row level security;
alter table public.kudos enable row level security;
alter table public.reports enable row level security;
alter table public.user_blocks enable row level security;

-- A profile is visible to its owner and people who share an active challenge.
create policy "profile owner or shared crew can read"
on public.profiles for select to authenticated
using (id = auth.uid() or public.shares_active_challenge(id));

create policy "profile owner can insert"
on public.profiles for insert to authenticated
with check (id = auth.uid());

create policy "profile owner can update"
on public.profiles for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

-- PostgREST privileges complement the owner-only RLS policies above.
grant select, insert, update on public.profiles to authenticated;

create policy "members and creator can read private challenges"
on public.challenges for select to authenticated
using (creator_id = auth.uid() or public.is_active_member(id));

create policy "authenticated user can create own private challenge"
on public.challenges for insert to authenticated
with check (creator_id = auth.uid() and visibility = 'private');

create policy "creator can edit before first checkin"
on public.challenges for update to authenticated
using (
  creator_id = auth.uid()
  and status = 'active'
  and not exists (select 1 from public.checkins ci where ci.challenge_id = challenges.id)
)
with check (creator_id = auth.uid() and visibility = 'private');

create or replace function public.end_challenge(challenge_id_input uuid)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  update public.challenges
  set status='ended', updated_at=now()
  where id=challenge_id_input and creator_id=auth.uid() and status='active';
  if not found then raise exception 'Challenge cannot be ended'; end if;
end;
$$;
revoke all on function public.end_challenge(uuid) from public;
grant execute on function public.end_challenge(uuid) to authenticated;

drop policy if exists "members can read members in their challenges" on public.challenge_members;
create policy "members can read unblocked members in their challenges"
on public.challenge_members for select to authenticated
using (
  user_id = auth.uid()
  or (
    public.is_active_member(challenge_id)
    and not public.is_blocked_between(auth.uid(), challenge_members.user_id)
  )
);

-- Membership inserts are only allowed through join_challenge(invite_code).
-- Creator membership is inserted by the trigger above.

drop policy if exists "challenge members can read checkins" on public.checkins;
create policy "challenge members can read unblocked checkins"
on public.checkins for select to authenticated
using (
  public.is_active_member(challenge_id)
  and not public.is_blocked_between(auth.uid(), checkins.user_id)
);

create policy "member can submit today's own checkin"
on public.checkins for insert to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.profiles p where p.id = auth.uid()
      and checkins.timezone = p.timezone
      and checkins.local_date = (now() at time zone p.timezone)::date
  )
  and exists (
    select 1 from public.challenge_members cm
    join public.challenges c on c.id = cm.challenge_id
    where cm.challenge_id = checkins.challenge_id
      and cm.user_id = auth.uid()
      and cm.left_at is null
      and c.status = 'active'
      and checkins.local_date >= c.starts_on
      and checkins.local_date < c.starts_on + c.duration_days
  )
);

create policy "members can read crew kudos"
on public.kudos for select to authenticated
using (public.is_active_member(challenge_id));

create or replace function public.validate_kudos_membership()
returns trigger language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare sender_timezone text;
begin
  if auth.uid() is null or new.from_user_id <> auth.uid() then raise exception 'Authentication required'; end if;
  select p.timezone into sender_timezone from public.profiles p where p.id = auth.uid();
  if sender_timezone is null or new.local_date <> (now() at time zone sender_timezone)::date then
    raise exception 'Kudos must use the sender current local date';
  end if;
  if not exists (select 1 from public.challenge_members cm where cm.challenge_id = new.challenge_id and cm.user_id = new.from_user_id and cm.left_at is null)
     or not exists (select 1 from public.challenge_members cm where cm.challenge_id = new.challenge_id and cm.user_id = new.to_user_id and cm.left_at is null) then
    raise exception 'Both users must be active members of the challenge';
  end if;
  if exists (select 1 from public.user_blocks b where (b.blocker_id = new.from_user_id and b.blocked_id = new.to_user_id) or (b.blocker_id = new.to_user_id and b.blocked_id = new.from_user_id)) then
    raise exception 'Kudos are unavailable between blocked users';
  end if;
  return new;
end;
$$;
drop trigger if exists kudos_validate_membership on public.kudos;
create trigger kudos_validate_membership before insert on public.kudos for each row execute function public.validate_kudos_membership();
revoke all on function public.validate_kudos_membership() from public;

create policy "member can send one kudos per day"
on public.kudos for insert to authenticated
with check (from_user_id = auth.uid() and public.is_active_member(challenge_id));

create policy "reporter can create report"
on public.reports for insert to authenticated
with check (reporter_id = auth.uid());

create policy "reporter can read own reports"
on public.reports for select to authenticated
using (reporter_id = auth.uid());

create policy "user can manage own blocks"
on public.user_blocks for select to authenticated
using (blocker_id = auth.uid());

create policy "user can block another user"
on public.user_blocks for insert to authenticated
with check (blocker_id = auth.uid());

create policy "user can unblock"
on public.user_blocks for delete to authenticated
using (blocker_id = auth.uid());

-- Before production: add profile provisioning from auth.users, admin-only moderation access,
-- account deletion workflow, rate limits, email verification, timezone tests and RLS integration tests.


-- Ephemeral crew Stories. These are optional social moments, never proof of check-ins.
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  challenge_id uuid references public.challenges(id) on delete cascade,
  storage_path text not null unique,
  caption text not null default '' check (char_length(caption) <= 120),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  check (expires_at <= created_at + interval '24 hours')
);

create index if not exists stories_author_expiry_idx
  on public.stories(author_id, expires_at desc);
create index if not exists stories_challenge_expiry_idx
  on public.stories(challenge_id, expires_at desc);

create table if not exists public.story_views (
  story_id uuid not null references public.stories(id) on delete cascade,
  viewer_id uuid not null references public.profiles(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  primary key (story_id,viewer_id)
);

create index if not exists story_views_viewer_idx
  on public.story_views(viewer_id, viewed_at desc);

create table if not exists public.story_reactions (
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction text not null check (reaction in ('heart','fire','muscle','clap')),
  created_at timestamptz not null default now(),
  primary key (story_id,user_id)
);

create index if not exists story_reactions_story_idx
  on public.story_reactions(story_id, created_at desc);

-- A user may cheer each other person once per local day across the whole app,
-- not once per challenge. Keep the older per-challenge key as a harmless extra guard.
create unique index if not exists kudos_one_per_recipient_per_day
  on public.kudos(from_user_id,to_user_id,local_date);

-- Provision the private crew-stories bucket through the Supabase Storage API or dashboard.
-- Configure it as private, 5 MB maximum, and image/jpeg only. Never write storage.buckets with SQL.

create or replace function public.can_view_story(story_id_input uuid)
returns boolean
language sql stable security definer
set search_path = pg_catalog, public, pg_temp
as $story$
  select auth.uid() is not null and exists (
    select 1
    from public.stories s
    where s.id = story_id_input
      and s.expires_at > now()
      and (
        s.author_id = auth.uid()
        or (
          not exists (
            select 1 from public.user_blocks b
            where (b.blocker_id = auth.uid() and b.blocked_id = s.author_id)
               or (b.blocker_id = s.author_id and b.blocked_id = auth.uid())
          )
          and (
          case
            when s.challenge_id is not null then exists (
              select 1
              from public.challenge_members viewer
              join public.challenge_members author
                on author.challenge_id = viewer.challenge_id
              where viewer.challenge_id = s.challenge_id
                and viewer.user_id = auth.uid()
                and viewer.left_at is null
                and author.user_id = s.author_id
                and author.left_at is null
            )
            else public.shares_active_challenge(s.author_id)
          end
          )
        )
      )
  );
$story$;

revoke all on function public.can_view_story(uuid) from public;
grant execute on function public.can_view_story(uuid) to authenticated;

create or replace function public.prepare_story()
returns trigger
language plpgsql security definer
set search_path = pg_catalog, public, pg_temp
as $story$
declare
  recent_story_count integer;
begin
  if auth.uid() is null or new.author_id <> auth.uid() then
    raise exception 'Authentication required';
  end if;

  -- Serialize per-author inserts so concurrent requests cannot bypass the rolling limit.
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 0));
  select count(*) into recent_story_count
  from public.stories
  where author_id = auth.uid()
    and created_at > now() - interval '24 hours';
  if recent_story_count >= 10 then
    raise exception 'Story limit reached for the last 24 hours';
  end if;

  if new.storage_path <> auth.uid()::text || '/' || new.id::text || '.jpg' then
    raise exception 'Story media path must belong to the author and story';
  end if;

  if not exists (
    select 1 from storage.objects
    where bucket_id='crew-stories' and name=new.storage_path
  ) then
    raise exception 'The private story photo must be uploaded before publishing';
  end if;

  if new.challenge_id is not null then
    if not exists (
      select 1
      from public.challenge_members cm
      join public.challenges c on c.id = cm.challenge_id
      where cm.challenge_id = new.challenge_id
        and cm.user_id = auth.uid()
        and cm.left_at is null
        and c.status = 'active'
    ) then
      raise exception 'An active challenge membership is required to post this story';
    end if;
  elsif not exists (
    select 1
    from public.challenge_members mine
    join public.challenge_members theirs
      on theirs.challenge_id = mine.challenge_id
    where mine.user_id = auth.uid()
      and mine.left_at is null
      and theirs.user_id <> auth.uid()
      and theirs.left_at is null
      and not exists (
        select 1 from public.user_blocks b
        where (b.blocker_id = auth.uid() and b.blocked_id = theirs.user_id)
           or (b.blocker_id = theirs.user_id and b.blocked_id = auth.uid())
      )
  ) then
    raise exception 'An active crew is required to post a story';
  end if;

  -- Never accept a client-supplied lifetime or created_at timestamp.
  new.created_at = now();
  new.expires_at = now() + interval '24 hours';
  return new;
end;
$story$;

drop trigger if exists stories_prepare on public.stories;
create trigger stories_prepare before insert on public.stories
for each row execute function public.prepare_story();
revoke all on function public.prepare_story() from public;

create or replace function public.validate_story_view()
returns trigger
language plpgsql security definer
set search_path = pg_catalog, public, pg_temp
as $story$
begin
  if auth.uid() is null or new.viewer_id <> auth.uid() then
    raise exception 'Authentication required';
  end if;
  if not public.can_view_story(new.story_id) or exists (
    select 1 from public.stories s
    where s.id = new.story_id and s.author_id = auth.uid()
  ) then
    raise exception 'Story view is not allowed';
  end if;
  new.viewed_at = now();
  return new;
end;
$story$;
drop trigger if exists story_views_validate on public.story_views;
create trigger story_views_validate before insert or update on public.story_views
for each row execute function public.validate_story_view();
revoke all on function public.validate_story_view() from public;

create or replace function public.validate_story_reaction()
returns trigger
language plpgsql security definer
set search_path = pg_catalog, public, pg_temp
as $story$
begin
  if auth.uid() is null or new.user_id <> auth.uid() then
    raise exception 'Authentication required';
  end if;
  if not public.can_view_story(new.story_id) or exists (
    select 1 from public.stories s
    where s.id = new.story_id and s.author_id = auth.uid()
  ) then
    raise exception 'Story reaction is not allowed';
  end if;
  new.created_at = now();
  return new;
end;
$story$;
drop trigger if exists story_reactions_validate on public.story_reactions;
create trigger story_reactions_validate before insert or update on public.story_reactions
for each row execute function public.validate_story_reaction();
revoke all on function public.validate_story_reaction() from public;

alter table public.stories enable row level security;
alter table public.story_views enable row level security;
alter table public.story_reactions enable row level security;

drop policy if exists "crew can read unexpired stories" on public.stories;
create policy "crew can read unexpired stories"
on public.stories for select to authenticated
using (public.can_view_story(id));

drop policy if exists "members can publish own stories" on public.stories;
create policy "members can publish own stories"
on public.stories for insert to authenticated
with check (
  author_id = auth.uid()
  and storage_path = auth.uid()::text || '/' || id::text || '.jpg'
);

drop policy if exists "viewers and authors can read story views" on public.story_views;
create policy "viewers and authors can read unblocked story views"
on public.story_views for select to authenticated
using (
  (
    viewer_id = auth.uid()
    or exists (
      select 1 from public.stories s
      where s.id = story_views.story_id and s.author_id = auth.uid()
    )
  )
  and public.can_view_story(story_id)
  and not public.is_blocked_between(auth.uid(), story_views.viewer_id)
);

drop policy if exists "member can record story view" on public.story_views;
create policy "member can record story view"
on public.story_views for insert to authenticated
with check (
  viewer_id = auth.uid()
  and public.can_view_story(story_id)
  and not exists (
    select 1 from public.stories s
    where s.id = story_views.story_id and s.author_id = auth.uid()
  )
);

drop policy if exists "crew can read story reactions" on public.story_reactions;
create policy "crew can read unblocked story reactions"
on public.story_reactions for select to authenticated
using (
  public.can_view_story(story_id)
  and not public.is_blocked_between(auth.uid(), story_reactions.user_id)
);

drop policy if exists "member can add story reaction" on public.story_reactions;
create policy "member can add story reaction"
on public.story_reactions for insert to authenticated
with check (
  user_id = auth.uid()
  and public.can_view_story(story_id)
  and not exists (
    select 1 from public.stories s
    where s.id = story_reactions.story_id and s.author_id = auth.uid()
  )
);

drop policy if exists "member can update own story reaction" on public.story_reactions;
create policy "member can update own story reaction"
on public.story_reactions for update to authenticated
using (user_id = auth.uid() and public.can_view_story(story_id))
with check (
  user_id = auth.uid()
  and public.can_view_story(story_id)
  and not exists (
    select 1 from public.stories s
    where s.id = story_reactions.story_id and s.author_id = auth.uid()
  )
);

drop policy if exists "member can remove own story reaction" on public.story_reactions;
create policy "member can remove own story reaction"
on public.story_reactions for delete to authenticated
using (user_id = auth.uid());

-- The private bucket is readable only when the matching story row is readable.
drop policy if exists "crew can read authorized story media" on storage.objects;
create policy "crew can read authorized story media"
on storage.objects for select to authenticated
using (
  bucket_id = 'crew-stories'
  and exists (
    select 1 from public.stories s
    where s.storage_path = storage.objects.name
      and public.can_view_story(s.id)
  )
);

drop policy if exists "members can upload own story media" on storage.objects;
create policy "members can upload own story media"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'crew-stories'
  and split_part(name,'/',1) = auth.uid()::text
  and array_length(string_to_array(name,'/'),1) = 2
  and split_part(name,'/',2) ~ '^[0-9a-fA-F-]{36}\.jpg$'
);

-- Explicit PostgREST table privileges. These grants only make the operations
-- available to the authenticated role; row-level security above still filters
-- every read and validates every write.
grant select, insert, update on public.challenges to authenticated;
grant select on public.challenge_members to authenticated;
grant select, insert on public.checkins to authenticated;
grant select, insert on public.kudos to authenticated;
grant select, insert on public.reports to authenticated;
grant select, insert, delete on public.user_blocks to authenticated;

-- Private Story metadata and view/reaction permissions.
grant select,insert on public.stories to authenticated;
grant select,insert on public.story_views to authenticated;
grant select,insert,update,delete on public.story_reactions to authenticated;

-- Storage API upload and signed-media reads; deletion is service-role only.
grant select, insert on storage.objects to authenticated;

-- One-way block relationships are applied in both directions in the cheer feed.
drop policy if exists "members can read crew kudos" on public.kudos;
create policy "members can read crew kudos"
on public.kudos for select to authenticated
using (
  public.is_active_member(challenge_id)
  and not public.is_blocked_between(auth.uid(), kudos.to_user_id)
  and not public.is_blocked_between(auth.uid(), kudos.from_user_id)
);


-- Enumerate expired Story rows for a trusted Edge Function.
-- The Edge Function must remove their objects through the Storage API first,
-- then call finalize_expired_story_cleanup. Never delete storage.objects with SQL.
create or replace function public.list_expired_stories_for_cleanup()
returns table(story_id uuid, storage_path text)
language sql stable security definer
set search_path = pg_catalog, public, pg_temp
as $story$
  select s.id, s.storage_path
  from public.stories s
  where s.expires_at <= now()
  order by s.expires_at
  limit 1000;
$story$;

revoke all on function public.list_expired_stories_for_cleanup() from public, anon, authenticated;
grant execute on function public.list_expired_stories_for_cleanup() to service_role;

-- Called only after Storage API removal has succeeded for every listed path.
create or replace function public.finalize_expired_story_cleanup(p_story_ids uuid[])
returns integer
language plpgsql security definer
set search_path = pg_catalog, public, pg_temp
as $story$
declare
  removed_count integer;
begin
  if p_story_ids is null or cardinality(p_story_ids) = 0 then
    return 0;
  end if;

  delete from public.stories
  where id = any(p_story_ids)
    and expires_at <= now();

  get diagnostics removed_count = row_count;
  return removed_count;
end;
$story$;

revoke all on function public.finalize_expired_story_cleanup(uuid[]) from public, anon, authenticated;
grant execute on function public.finalize_expired_story_cleanup(uuid[]) to service_role;


-- ============================================================================
-- SECTION 2: supabase/migrations/20261213_story_community_feed.sql
-- ============================================================================

-- CheckInCrew Stories: realtime publication support.
-- Story visibility is not global. A Story is scoped to an active private
-- challenge chosen by its author; membership, expiry, and bidirectional
-- block checks are enforced by the subsequent private-scope migration/RLS.
-- This migration intentionally does not auto-join users to a shared challenge.

begin;

alter table public.challenges
  add column if not exists is_community boolean not null default false;

create unique index if not exists challenges_single_story_community
  on public.challenges(is_community)
  where is_community = true;

-- Enable change notifications when the Supabase Realtime publication exists.
do $publication$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin alter publication supabase_realtime add table public.stories;
    exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.story_views;
    exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.story_reactions;
    exception when duplicate_object then null; end;
  end if;
end;
$publication$;

commit;


-- ============================================================================
-- SECTION 3: supabase/migrations/20261213_challenge_lifecycle.sql
-- ============================================================================

-- CheckInCrew challenge lifecycle rules.
-- Apply after supabase/schema.sql.
begin;

drop policy if exists "member can submit today's own checkin" on public.checkins;
create policy "member can submit today's own checkin"
on public.checkins for insert to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.profiles p where p.id = auth.uid()
      and checkins.timezone = p.timezone
      and checkins.local_date = (now() at time zone p.timezone)::date
  )
  and exists (
    select 1
    from public.challenge_members cm
    join public.challenges c on c.id = cm.challenge_id
    where cm.challenge_id = checkins.challenge_id
      and cm.user_id = auth.uid()
      and cm.left_at is null
      and c.status = 'active'
      and checkins.local_date >= c.starts_on
      and checkins.local_date < c.starts_on + c.duration_days
  )
);

create or replace function public.complete_expired_challenges()
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $lifecycle$
declare
  completed_count integer;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  update public.challenges c
  set status = 'completed', updated_at = now()
  where c.status = 'active'
    and c.is_community = false
    and (now() at time zone coalesce(
      (select p.timezone from public.profiles p where p.id = c.creator_id),
      'UTC'
    ))::date > (c.starts_on + c.duration_days - 1);

  get diagnostics completed_count = row_count;
  return completed_count;
end;
$lifecycle$;

revoke all on function public.complete_expired_challenges() from public, anon;
grant execute on function public.complete_expired_challenges() to authenticated;

commit;


-- ============================================================================
-- SECTION 4: supabase/migrations/20261213_oauth_profile_names.sql
-- ============================================================================

-- CheckInCrew OAuth profile names
-- Apply this once in the existing Supabase project after deploying the OAuth UI.
-- Google and Facebook commonly provide full_name/name in user_metadata; Apple
-- may not provide a name during the web OAuth flow, so email remains the fallback.

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $profile$
declare
  profile_display_name text;
  profile_timezone text;
begin
  profile_display_name := coalesce(
    nullif(left(btrim(coalesce(
      new.raw_user_meta_data ->> 'display_name',
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name'
    )),32),''),
    nullif(left(split_part(coalesce(new.email,''),'@',1),32),''),
    'Crew member'
  );
  profile_timezone := coalesce(
    nullif(new.raw_user_meta_data ->> 'timezone',''),
    'UTC'
  );
  if not exists (
    select 1 from pg_catalog.pg_timezone_names tz
    where tz.name = profile_timezone
  ) then
    profile_timezone := 'UTC';
  end if;

  insert into public.profiles(id,display_name,username,bio,timezone)
  values (
    new.id,
    profile_display_name,
    'member_' || right(replace(new.id::text,'-',''),16),
    '',
    profile_timezone
  )
  on conflict (id) do nothing;

  return new;
end;
$profile$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;


-- ============================================================================
-- SECTION 5: supabase/migrations/20261213_account_deletion.sql
-- ============================================================================

-- Preserve active private challenges when their creator deletes their account.
-- The creator membership and authored personal data still cascade with the profile,
-- but other members can keep the challenge history and continue their crew.
begin;
alter table public.challenges
  drop constraint if exists challenges_creator_id_fkey;
alter table public.challenges
  alter column creator_id drop not null;
alter table public.challenges
  add constraint challenges_creator_id_fkey
  foreign key (creator_id) references public.profiles(id) on delete set null;
comment on column public.challenges.creator_id is
  'Nullable after the original creator deletes their account; surviving crew membership and challenge history are retained.';

-- Transfer ownership atomically during Auth deletion. Shared challenges pass
-- to the longest-standing active member who is not blocked with the departing
-- owner. Challenges with no eligible active member are closed.
create or replace function public.transfer_challenge_ownership_before_account_delete()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $ownership$
declare
  challenge_row record;
  successor_id uuid;
begin
  for challenge_row in
    select c.id, c.status
    from public.challenges c
    where c.creator_id = old.id
    order by c.created_at asc
    for update
  loop
    successor_id := null;

    select cm.user_id
      into successor_id
    from public.challenge_members cm
    where cm.challenge_id = challenge_row.id
      and cm.user_id <> old.id
      and cm.left_at is null
      and not exists (
        select 1
        from public.user_blocks b
        where (b.blocker_id = old.id and b.blocked_id = cm.user_id)
           or (b.blocker_id = cm.user_id and b.blocked_id = old.id)
      )
    order by cm.joined_at asc, cm.user_id asc
    limit 1
    for update;

    if successor_id is null then
      update public.challenges
      set creator_id = null,
          status = case when status = 'active' then 'ended' else status end,
          updated_at = now()
      where id = challenge_row.id;
    else
      update public.challenges
      set creator_id = successor_id,
          updated_at = now()
      where id = challenge_row.id;

      update public.challenge_members
      set role = 'member'
      where challenge_id = challenge_row.id
        and user_id = old.id
        and role = 'creator';

      update public.challenge_members
      set role = 'creator'
      where challenge_id = challenge_row.id
        and user_id = successor_id
        and left_at is null;
    end if;
  end loop;

  return old;
end;
$ownership$;

revoke all on function public.transfer_challenge_ownership_before_account_delete() from public, anon, authenticated;

drop trigger if exists on_auth_user_deleting on auth.users;
create trigger on_auth_user_deleting
before delete on auth.users
for each row execute function public.transfer_challenge_ownership_before_account_delete();

commit;


-- ============================================================================
-- SECTION 6: supabase/migrations/20261213_story_private_challenge_scopes.sql
-- ============================================================================

-- Restrict Stories to the private challenge/crew they belong to.
-- The earlier community-feed migration briefly created a shared internal
-- challenge to bootstrap discovery. This migration removes that global surface.
begin;

drop trigger if exists profiles_join_story_community on public.profiles;
drop function if exists public.ensure_story_community_membership();

-- Detach legacy global-community Stories first. With challenge_id NULL the
-- can_view_story function below allows only the author to read them.
update public.stories
set challenge_id = null
where challenge_id in (select id from public.challenges where is_community = true);

-- Remove the internal system challenge. It is not a user-created challenge.
delete from public.challenges where is_community = true;

create or replace function public.can_view_story(story_id_input uuid)
returns boolean
language sql stable security definer
set search_path = pg_catalog, public, pg_temp
as $story$
  select auth.uid() is not null and exists (
    select 1
    from public.stories s
    where s.id = story_id_input
      and s.expires_at > now()
      and (
        s.author_id = auth.uid()
        or (
          s.challenge_id is not null
          and not public.is_blocked_between(auth.uid(), s.author_id)
          and exists (
            select 1
            from public.challenge_members viewer
            join public.challenge_members author
              on author.challenge_id = viewer.challenge_id
            where viewer.challenge_id = s.challenge_id
              and viewer.user_id = auth.uid()
              and viewer.left_at is null
              and author.user_id = s.author_id
              and author.left_at is null
          )
        )
      )
  );
$story$;

revoke all on function public.can_view_story(uuid) from public;
grant execute on function public.can_view_story(uuid) to authenticated;

create or replace function public.prepare_story()
returns trigger
language plpgsql security definer
set search_path = pg_catalog, public, pg_temp
as $story$
declare
  recent_story_count integer;
begin
  if auth.uid() is null or new.author_id <> auth.uid() then
    raise exception 'Authentication required';
  end if;

  if new.challenge_id is null then
    raise exception 'Choose a private challenge to share this Story with';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 0));
  select count(*) into recent_story_count
  from public.stories
  where author_id = auth.uid()
    and created_at > now() - interval '24 hours';
  if recent_story_count >= 10 then
    raise exception 'Story limit reached for the last 24 hours';
  end if;

  if new.storage_path <> auth.uid()::text || '/' || new.id::text || '.jpg' then
    raise exception 'Story media path must belong to the author and story';
  end if;

  if not exists (
    select 1
    from storage.objects
    where bucket_id = 'crew-stories'
      and name = new.storage_path
  ) then
    raise exception 'The private story photo must be uploaded before publishing';
  end if;

  if not exists (
    select 1
    from public.challenge_members cm
    join public.challenges c on c.id = cm.challenge_id
    where cm.challenge_id = new.challenge_id
      and cm.user_id = auth.uid()
      and cm.left_at is null
      and c.status = 'active'
      and c.is_community = false
  ) then
    raise exception 'An active private challenge membership is required to post this Story';
  end if;

  new.created_at = now();
  new.expires_at = now() + interval '24 hours';
  return new;
end;
$story$;

drop policy if exists "members can publish own stories" on public.stories;
create policy "members can publish own stories"
on public.stories for insert to authenticated
with check (
  author_id = auth.uid()
  and challenge_id is not null
  and public.is_active_member(challenge_id)
  and storage_path = auth.uid()::text || '/' || id::text || '.jpg'
);

commit;


-- ============================================================================
-- SECTION 7: supabase/migrations/20261213_blocked_accounts_rpc.sql
-- ============================================================================

-- Give a user friendly name/handle for accounts they personally blocked.
-- This narrowly scoped SECURITY DEFINER RPC does not expose the general profile
-- directory or any other user's block list.
begin;

create or replace function public.list_my_blocked_accounts()
returns table (
  blocked_id uuid,
  display_name text,
  username text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = pg_catalog, public, auth, pg_temp
as $blocked$
  select b.blocked_id, p.display_name, p.username, b.created_at
  from public.user_blocks b
  join public.profiles p on p.id = b.blocked_id
  where auth.uid() is not null
    and b.blocker_id = auth.uid()
  order by b.created_at desc;
$blocked$;

revoke all on function public.list_my_blocked_accounts() from public, anon;
grant execute on function public.list_my_blocked_accounts() to authenticated;

commit;


-- Bootstrap complete. Create the private crew-stories bucket and deploy the
-- Edge Functions as described in supabase/README.md before testing Story media
-- or account deletion in a live project.
