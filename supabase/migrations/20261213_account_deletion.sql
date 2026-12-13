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
