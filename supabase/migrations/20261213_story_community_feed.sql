-- CheckInCrew Stories: shared authenticated community feed.
-- Apply after supabase/schema.sql. Every registered profile joins one internal
-- community challenge so real accounts can discover one another's Stories.
-- Story rows and media remain private to authenticated community members and
-- are still filtered by RLS, expiry, and bidirectional block checks.

begin;

alter table public.challenges
  add column if not exists is_community boolean not null default false;

create unique index if not exists challenges_single_story_community
  on public.challenges(is_community)
  where is_community = true;

create or replace function public.ensure_story_community_membership()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $community$
declare
  community_challenge_id uuid;
begin
  -- Serialize first-user creation and concurrent account provisioning.
  perform pg_advisory_xact_lock(hashtextextended('checkincrew:stories-community', 0));

  select id
    into community_challenge_id
  from public.challenges
  where is_community = true and status = 'active'
  limit 1;

  if community_challenge_id is null then
    insert into public.challenges (
      creator_id, title, daily_action, description, category,
      duration_days, starts_on, visibility, status, is_community
    )
    values (
      new.id,
      'CheckInCrew Community',
      'Share a small moment and encourage your community.',
      'The shared CheckInCrew space for Stories and encouragement.',
      'Lifestyle',
      30,
      current_date,
      'private',
      'active',
      true
    )
    returning id into community_challenge_id;
    -- The existing challenges_add_creator trigger adds the first member.
  else
    insert into public.challenge_members(challenge_id, user_id, role)
    values (community_challenge_id, new.id, 'member')
    on conflict (challenge_id, user_id) do update
      set left_at = null;
  end if;

  return new;
end;
$community$;

revoke all on function public.ensure_story_community_membership() from public, anon, authenticated;

drop trigger if exists profiles_join_story_community on public.profiles;
create trigger profiles_join_story_community
after insert on public.profiles
for each row execute function public.ensure_story_community_membership();

-- Backfill profiles that already existed before this migration.
do $community$
declare
  first_user_id uuid;
  community_challenge_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('checkincrew:stories-community', 0));

  select id into first_user_id
  from public.profiles
  order by created_at asc
  limit 1;

  if first_user_id is not null then
    select id into community_challenge_id
    from public.challenges
    where is_community = true and status = 'active'
    limit 1;

    if community_challenge_id is null then
      insert into public.challenges (
        creator_id, title, daily_action, description, category,
        duration_days, starts_on, visibility, status, is_community
      )
      values (
        first_user_id,
        'CheckInCrew Community',
        'Share a small moment and encourage your community.',
        'The shared CheckInCrew space for Stories and encouragement.',
        'Lifestyle',
        30,
        current_date,
        'private',
        'active',
        true
      )
      returning id into community_challenge_id;
    end if;

    insert into public.challenge_members(challenge_id, user_id, role)
    select
      community_challenge_id,
      p.id,
      case when p.id = first_user_id then 'creator' else 'member' end
    from public.profiles p
    on conflict (challenge_id, user_id) do update
      set left_at = null;
  end if;
end;
$community$;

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
