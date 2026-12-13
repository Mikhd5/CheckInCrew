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
commit;
