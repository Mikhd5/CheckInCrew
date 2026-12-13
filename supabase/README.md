# Supabase setup for CheckInCrew

This folder contains the database design and setup instructions. The browser now has Supabase Auth for email/password sign-in, sign-up, password recovery, local sign-out, and OAuth entry points for Google, Facebook and Apple. Social providers require separate provider credentials in Supabase; see [Social sign-in setup](OAUTH_SETUP.md). Auth becomes active after configuring `supabase-config.js` with the Project URL and Publishable key and applying `schema.sql`. The app currently syncs only account identity/profile fields. Challenges, check-ins, Stories, reactions, views and Crew Cheers remain in browser storage until their separate data adapters are completed.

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

The schema creates private Stories, views, reactions, crew/block-aware visibility rules, a global one-Cheer-per-recipient-per-local-day constraint, a ten-Story rolling 24-hour server limit, and privileged cleanup RPCs. For bidirectional block checks, policies use `public.is_blocked_between(user_a, user_b)`, a narrowly scoped `SECURITY DEFINER` helper: it only answers for pairs that include `auth.uid()` and does not expose the global block list. Keep the `user_blocks` table itself private to the blocker.

Before enabling the Stories flow, the project must also have:
- Supabase Auth configured and email/account recovery flows tested.
- The `on_auth_user_created` database trigger provisions `public.profiles` from Auth metadata, creates a collision-resistant default username, and validates the profile timezone through the existing trigger. Users can change their display name and username later through the owner-only profile update policy.
- A tested invitation/join flow that creates `public.challenge_members` records through the approved server-side functions.
- RLS tests using owner, active crew member, former member, unrelated user, and both sides of a block relationship.

Add the Project URL and Publishable key to `supabase-config.js` after applying the schema. Add both the current production origin and localhost development origin under Supabase Authentication → URL Configuration → Redirect URLs. Enable the Email provider. For the password reset flow, keep the same app URL in the allowlist. Challenge/check-in/Story data adapters remain a separate production step and are still local in the preview.

## 3. Production Story upload/read/delete sequence

A future authenticated client should use this order:

1. Verify the signed-in user and obtain their profile ID.
2. Resize the selected image to JPEG (the preview already does this), keeping the upload below the 5 MB bucket limit.
3. Generate a UUID for the Story and upload the image to the private bucket at `<auth.uid()>/<story-uuid>.jpg` using the user's Supabase client and `upsert: false`.
4. Insert the matching row into `public.stories`. The trigger verifies that the uploaded object exists, the path belongs to the caller, the user is in an eligible active crew/challenge, and the server-set expiry is 24 hours.
5. On metadata insert failure, remove the just-uploaded object through `supabase.storage.from('crew-stories').remove([path])` so no orphaned upload is left behind.
6. Read only rows allowed by the Stories RLS policy, then fetch each photo with the signed-in user's JWT via `download(path)`, or create a short-lived signed URL from the user's authenticated client. Do not make the bucket public.
7. Record a view in `public.story_views`; handle the duplicate key as an already-seen event.
8. Delete the author's Story through the `delete-story` Edge Function. It verifies the caller, removes the real object through the Storage API, and only then deletes the database row.

Example upload sequence (the actual UI/data adapter still needs to be connected):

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
  challenge_id: challengeId ?? null,
  storage_path: path,
  caption,
});

if (insertError) {
  await supabase.storage.from("crew-stories").remove([path]);
  throw insertError;
}
```

The `delete-story` function is intentionally the only supported user-facing deletion route. Do not grant direct authenticated DELETE access to `public.stories`, because that would bypass physical media removal.

## 4. Deploy the Edge Functions

Install and authenticate the Supabase CLI, link the project, then deploy:

```bash
supabase login
supabase link --project-ref <project-ref>
openssl rand -hex 32
supabase secrets set CRON_SECRET=<the-generated-random-value> APP_ORIGINS=https://<your-production-app-domain>
supabase functions deploy delete-story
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
- Either side of a block relationship loses access to the other's Story and Cheer content, including challenge-linked Stories.
- A member cannot publish more than ten Stories in a rolling 24-hour period, including concurrent requests.
- A user cannot send the same person more than one Cheer per sender-local-day across different challenges.
- Story deletion removes the physical photo via Storage API before deleting metadata.
- Expired Stories disappear from queries at 24 hours and the scheduled job eventually removes both the file and relational row.
- A failed upload/metadata insert and a retried delete do not create orphaned files or dangling metadata.

## Important boundary

Do not describe the current preview as a live social network. Until the project is configured, deployed, and connected to the client, the current Stories and Crew interactions remain local demo behaviour. The Edge Functions and SQL here are implementation groundwork, not evidence that Supabase is already active.
