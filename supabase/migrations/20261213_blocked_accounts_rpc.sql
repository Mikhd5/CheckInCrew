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
