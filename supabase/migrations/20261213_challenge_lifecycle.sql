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
