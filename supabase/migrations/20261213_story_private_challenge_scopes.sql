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
