# Supabase setup for CheckInCrew

This folder contains the Supabase schema, security policies, and operational setup. The browser has Supabase Auth for email/password, recovery, sign-out, and OAuth entry points. After the public client config, schema, ordered migrations, private Storage bucket, and Edge Functions are configured, authenticated users can publish and view real Stories inside selected private challenges. Photos use private Storage; metadata, views, and reactions use Postgres/RLS. The native app also stores challenges, check-ins, profile data and Cheers in Supabase. Social providers still require separate credentials; see [Social sign-in setup](OAUTH_SETUP.md).

## 1. Create the private Story bucket

In the Supabase Dashboard, open **Storage → New bucket** and create:

| Setting | Value |
|---|---|
| Name | `crew-stories` |
| Public | **Off** (private) |
| Maximum file size | 5 MB |
| Allowed MIME types | `image/jpeg` |

Do not create or delete Storage objects by editing `storage.buckets` or `storage.objects` with SQL. Use the Supabase Storage API for file operations. The schema deliberately contains Storage RLS policies but does not insert a bucket row.

## 2. Apply the database schema

Review `schema.sql`, then apply it to a new Supabase project using the Dashboard SQL Editor or a controlled database migration workflow.

For a new, empty CheckInCrew Supabase project, the easiest route is to paste `setup-new-project.sql` into the Dashboard SQL Editor once. This combined script contains the base schema and all seven required migration sections in the correct order. Do not use the combined script on a project where any of these schema/migration steps have already been applied; use the individual ordered migrations below for an existing or partially configured project.

The schema creates private Stories, views, reactions, crew/block-aware visibility rules, a global one-Cheer-per-recipient-per-local-day constraint, a ten-Story rolling 24-hour server limit, and privileged cleanup RPCs. For bidirectional block checks, policies use `public.is_blocked_between(user_a, user_b)`, a narrowly scoped `SECURITY DEFINER` helper: it only answers for pairs that include `auth.uid()` and does not expose the global block list. Keep the `user_blocks` table itself private to the blocker.

Before enabling the Stories flow, the project must also have:
- Supabase Auth configured and email/account recovery flows tested.
- The `on_auth_user_created` trigger provisioning `public.profiles` from Auth metadata, with collision-resistant usernames and a validated time zone.
- The migration `20261213_story_community_feed.sql` applied. It enables Realtime publication support only; it does not auto-join users to a global Story community.
- The migration `20261213_story_private_challenge_scopes.sql` applied. It restricts Story visibility to the author's selected active private challenge, applies bidirectional block checks, and removes any legacy global community challenge. Legacy Stories tied to that old community are detached and become owner-only, preserving their private photos.
- RLS tests using two signed-in accounts, a blocked account, and an anonymous visitor.

After `schema.sql`, apply these migrations in order: `20261213_story_community_feed.sql` (adds the `is_community` compatibility column without auto-joining users), `20261213_challenge_lifecycle.sql`, `20261213_oauth_profile_names.sql`, `20261213_account_deletion.sql`, then `20261213_story_private_challenge_scopes.sql`, and finally `20261213_blocked_accounts_rpc.sql`. The last migration adds a narrowly scoped `list_my_blocked_accounts()` RPC so the native Privacy & Safety screen can display names without exposing the global profiles directory or other users' block lists. The challenge lifecycle migration bounds check-ins to the challenge date window and adds `complete_expired_challenges()`, which marks challenges completed after their final day using the creator profile timezone (UTC fallback if the creator account was deleted). The native Today and challenge-detail screens call this function before loading active challenges. The account-deletion migration changes the challenge creator foreign key to `ON DELETE SET NULL`, preserving shared challenge history when the original creator deletes their account. Add the Project URL and Publishable key to `supabase-config.js` for the browser. The native app uses the same public values and a local `.env` override if needed. Add both `https://checkincrew.mcivinskij.workers.dev/` and `checkincrew://callback` under Supabase Authentication → URL Configuration → Redirect URLs (and any approved Expo Go callback URL used during development). Enable the Email provider. Native challenge creation, invite redemption, check-ins, profile editing and Cheers use the shared database when these migrations are present; Stories require the private bucket and Edge Functions below.

## 3. Production Story upload/read/delete sequence

The browser app now follows this authenticated upload/read/delete sequence:

1. Verify the signed-in user and obtain their profile ID.
2. Resize the selected image to JPEG (the preview already does this), keeping the upload below the 5 MB bucket limit.
3. Generate a UUID for the Story and upload the image to the private bucket at `<auth.uid()>/<story-uuid>.jpg` using the user's Supabase client and `upsert: false`.
4. Insert the matching row into `public.stories`. The trigger verifies that the uploaded object exists, the path belongs to the caller, the author is an active member of the selected private challenge, and the server-set expiry is 24 hours.
5. On metadata insert failure, remove the just-uploaded object through `supabase.storage.from('crew-stories').remove([path])` so no orphaned upload is left behind.
6. Read only rows allowed by the Stories RLS policy, then fetch each photo with the signed-in user's JWT via `download(path)`, or create a short-lived signed URL from the user's authenticated client. Do not make the bucket public.
7. Record a view in `public.story_views`; handle the duplicate key as an already-seen event.
8. Delete the author's Story through the `delete-story` Edge Function. It verifies the caller, removes the real object through the Storage API, and only then deletes the database row.

The upload transaction used by the browser client follows this pattern:

```ts
const storyId = crypto.randomUUID();
const path = `${user.id}/${storyId}.jpg`;

const { error: uploadError } = await supabase.storage
  .from("crew-stories")
  .upload(path, jpegBlob, {
    contentType: "image/jpeg",
    cacheControl: "300",
    upsert: false,
  });

if (uploadError) throw uploadError;

const { error: insertError } = await supabase.from("stories").insert({
  id: storyId,
  author_id: user.id,
  challenge_id: challengeId,
  storage_path: path,
  caption,
});

if (insertError) {
  await supabase.storage.from("crew-stories").remove([path]);
  throw insertError;
}
```

The `delete-story` function is intentionally the only supported user-facing Story deletion route. Do not grant direct authenticated DELETE access to `public.stories`, because that would bypass physical media removal. The `delete-account` function validates the current user's bearer token and explicit confirmation, removes every Story photo through the Storage API, removes Story rows, and then deletes the Auth user. The account-deletion migration transfers each shared challenge to the longest-standing active member who is not blocked with the departing creator; challenges with no eligible member are closed. This ownership handoff runs in a BEFORE DELETE trigger inside the Auth deletion transaction, while personal membership, check-ins, and profile-linked data cascade with the profile. Deploy this function only after applying `20261213_account_deletion.sql`.

## 4. Deploy the Edge Functions

Install and authenticate the Supabase CLI, link the project, then deploy:

```bash
supabase login
supabase link --project-ref <project-ref>
openssl rand -hex 32
supabase secrets set CRON_SECRET=<the-generated-random-value> APP_ORIGINS=https://checkincrew.mcivinskij.workers.dev
supabase functions deploy delete-story
supabase functions deploy delete-account
supabase functions deploy cleanup-expired-stories
```

The Edge Runtime supplies the project's URL and server keys. `SUPABASE_SERVICE_ROLE_KEY` must stay inside the Edge Runtime and must never be embedded in the web app, PWA, native app, or public repository.

Both functions have gateway JWT verification disabled in `config.toml` to allow their handlers to own authentication:
- `delete-story` validates the user's bearer token with `auth.getUser()` and checks Story ownership before deleting.
- `cleanup-expired-stories` requires `Authorization: Bearer <CRON_SECRET>` and uses the service-role key only server-side.

Set `APP_ORIGINS` to a comma-separated allowlist of the production web app and approved native development origins before public launch. The wildcard CORS fallback is for development only. Add rate limits and monitoring for both endpoints.

## 5. Schedule 24-hour cleanup

Story visibility stops at `expires_at` even before the physical photo is removed. To reclaim storage, run the cleanup Edge Function hourly using Supabase Cron. Enable the `pg_cron`, `pg_net`, and Vault extensions from the Dashboard first.

Store the function URL, a publishable/anon API key, and the **same** cron secret in Vault; never place the service-role key in the scheduled request:

```sql
select vault.create_secret('https://<project-ref>.supabase.co', 'checkincrew_supabase_url');
select vault.create_secret('<publishable-or-anon-key>', 'checkincrew_supabase_apikey');
select vault.create_secret('<same-value-as-CRON_SECRET>', 'checkincrew_story_cron_secret');

select cron.schedule(
  'checkincrew-expired-stories-hourly',
  '0 * * * *',
  $job$
  select net.http_post(
    url := (select decrypted_secret
            from vault.decrypted_secrets
            where name = 'checkincrew_supabase_url')
           || '/functions/v1/cleanup-expired-stories',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', (select decrypted_secret
                 from vault.decrypted_secrets
                 where name = 'checkincrew_supabase_apikey'),
      'Authorization', 'Bearer ' || (select decrypted_secret
                                     from vault.decrypted_secrets
                                     where name = 'checkincrew_story_cron_secret')
    ),
    body := '{}'::jsonb
  );
  $job$
);
```

Review scheduled executions in `cron.job_run_details`. Alert on failed invocations and on repeated cleanup failures. The function processes up to 1,000 expired objects per invocation; hourly runs can safely retry after partial success.

## 6. Verify before enabling production Stories

Run the repository QA workflow, then repeat RLS and media checks in a real test project with at least two signed-in users and one unrelated account:

- A crew member can read an unexpired Story and its private photo.
- A former member and an unrelated account cannot read it.
- Either side of a block relationship loses access to the other's Story and Cheer content, including Stories attached to a shared challenge.
- A member cannot publish more than ten Stories in a rolling 24-hour period, including concurrent requests.
- A user cannot send the same person more than one Cheer per sender-local-day across different challenges.
- Story deletion removes the physical photo via Storage API before deleting metadata.
- Expired Stories disappear from queries at 24 hours and the scheduled job eventually removes both the file and relational row.
- A failed upload/metadata insert and a retried delete do not create orphaned files or dangling metadata.

## Important boundary

The Stories client is connected in the repository, but it becomes live only after the SQL schema and both migrations are applied, the private `crew-stories` bucket is created, and the `delete-story` and `cleanup-expired-stories` Edge Functions are deployed. The hourly cleanup Cron must also be configured. Until those setup steps are complete, a client upload or feed query may return a Supabase configuration error. The rest of the product's challenge/check-in data remains local preview behavior.


## Native client workflow

The native iOS-first client lives in `apps/mobile` and uses the same Supabase project as the browser app. It uses only the Publishable/anon client key and relies on RLS for user access. It never uses the service-role key.

Native app setup and current integration boundaries are documented in [apps/mobile/README.md](../apps/mobile/README.md). For a real phone test, configure the `checkincrew://callback` redirect in Supabase Auth. OAuth providers still require their own provider credentials, and Expo Go uses a temporary development callback URL.

The native and browser clients use the private `crew-stories` bucket for photos. They resize Story images to JPEG before upload, create signed URLs for viewing, record views/reactions through RLS-protected tables, and call `delete-story` for deletion. Every new Story must reference an active private challenge where its author is a member. The clients fetch Stories only through RLS, so users outside that challenge cannot see the Story or its media. If the migrations, bucket, or Edge Functions are missing, the clients surface the backend error rather than showing fake content.
