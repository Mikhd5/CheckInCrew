-- CheckInCrew v2 — initial Supabase/PostgreSQL schema
-- Apply only after creating a Supabase project and reviewing the policies with real test accounts.
-- The browser preview does not use this schema yet.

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

create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete restrict,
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
      and not exists (
        select 1 from public.user_blocks b
        where (b.blocker_id = auth.uid() and b.blocked_id = profile_id_input)
           or (b.blocker_id = profile_id_input and b.blocked_id = auth.uid())
      )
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

create policy "members can read members in their challenges"
on public.challenge_members for select to authenticated
using (user_id = auth.uid() or public.is_active_member(challenge_id));

-- Membership inserts are only allowed through join_challenge(invite_code).
-- Creator membership is inserted by the trigger above.

create policy "challenge members can read checkins"
on public.checkins for select to authenticated
using (public.is_active_member(challenge_id));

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
