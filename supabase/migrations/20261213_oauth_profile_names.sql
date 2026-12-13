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
