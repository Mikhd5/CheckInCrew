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
