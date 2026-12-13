# CheckInCrew Native App

React Native + Expo Router client. This is a real native screen implementation, not a WebView wrapper.

## Run on Windows and preview on iPhone

1. Install Node.js 22.13+.
2. Download the `feat/native-expo-foundation` branch ZIP and extract it.
3. Open a terminal in the extracted `apps/mobile` folder and run `npm install`.
4. Run `npx expo start` and scan the QR code in Expo Go on the iPhone.
5. Keep the computer and iPhone on the same Wi-Fi. If the QR code cannot connect, stop the server and run `npx expo start --tunnel`.

You do not need to edit source files, add environment variables, or run `expo install --fix` for the supplied Supabase project defaults. The dependency versions are pinned and checked in CI.

The native client uses the same public Supabase URL and Publishable key as the web app. Local `.env` values named `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` can override them for another environment. These are client keys, not secrets. Never put a Supabase service-role key in the application.

This runs React Native inside Expo Go. It is not a standalone signed CheckInCrew installation.

## User journey implemented in the native client

- First launch: a focused welcome screen with sign-in, create-account, and explore-first paths.
- Session restore: returning users with an active session go directly to Today.
- Authentication: email/password sign-in, sign-up with display name and timezone, password recovery/update, and Google, Apple, Facebook OAuth entry points.
- Today: real active challenges from Supabase, daily check-in status, and a Stories rail.
- Explore: curated challenge ideas, search, category filters, and prefilled challenge creation.
- Create: validated private challenge form saved to Supabase.
- Crew: active members, invite-code sharing and redemption, daily Cheers, report and block actions.
- Stories: camera/library photo capture, image resizing, private Storage upload, signed-media feed scoped to a selected active private challenge, 24-hour expiry display, view records, reactions, report/block and Story deletion.
- Profile: account details, profile editing, privacy/block management with readable blocked-account names, sign-out and account deletion entry point.

The Explore catalogue is deliberately editorial and curated; it is not presented as a live popularity ranking. The product keeps private challenges as the default. No sample user scores or fabricated live activity are shown.

## Supabase setup required before full integration tests

The app points to the same Supabase project as the browser version. The native screens do not create or apply database schema automatically.

Apply the SQL in this order in Supabase SQL Editor:
1. `supabase/schema.sql`
2. `supabase/migrations/20261213_story_community_feed.sql` (adds the `is_community` compatibility column; it no longer creates a shared feed)
3. `supabase/migrations/20261213_challenge_lifecycle.sql`
4. `supabase/migrations/20261213_oauth_profile_names.sql`
5. `supabase/migrations/20261213_account_deletion.sql`
6. `supabase/migrations/20261213_story_private_challenge_scopes.sql`
7. `supabase/migrations/20261213_blocked_accounts_rpc.sql`

Create the private Storage bucket:
- Name: `crew-stories`
- Public: Off
- Maximum file size: 5 MB
- Allowed MIME type: `image/jpeg`

Deploy the Edge Functions:
```bash
supabase functions deploy delete-story
supabase functions deploy delete-account
supabase functions deploy cleanup-expired-stories
```

Set `APP_ORIGINS` to the production web origin and any approved web origins before deployment. Keep `SUPABASE_SERVICE_ROLE_KEY` only in the Edge Runtime. Do not copy it into app configuration.

## Native authentication redirect URLs

The standalone app scheme is `checkincrew://callback`. Add it to Supabase Authentication → URL Configuration → Redirect URLs, alongside the existing web callback.

Email/password sign-in can be tested once the backend is configured. OAuth and email-confirmation callbacks should be validated in a development build with the custom scheme. Expo Go uses a temporary `exp://` URL and does not behave like the standalone app callback. Each Google, Apple, and Facebook provider also needs its own credentials enabled in Supabase.

## Integration boundaries

The following still require configuration and real-device or live-project testing:
- Apply the SQL migrations and verify every RLS policy against the actual Supabase project.
- Create the private Stories bucket and deploy all three Edge Functions.
- Configure social-provider credentials and test each provider callback.
- Test Story upload/view/delete with two real accounts in the same private challenge, another account outside that challenge, and a blocked account.
- Test account deletion, including ownership transfer to an eligible active member, automatic closure of solo challenges, and preservation of shared history.
- Test timezone/DST boundaries and duplicate check-ins on multiple devices.
- Confirm expired challenges become completed after their final creator-local calendar day; the native Today/detail screens call `complete_expired_challenges` as a safe lifecycle maintenance operation.
- Add native push notifications, offline retry/reconciliation, and a complete account export workflow.
- Complete VoiceOver, Dynamic Type, reduced-motion, small-screen and network-failure QA.

The latest GitHub Actions quality gate has passed the production dependency audit, Expo package compatibility check, TypeScript, Expo Doctor, iOS JavaScript bundle export, and Deno type-check for all three Edge Functions. A physical iPhone run and live Supabase integration tests are still outstanding.

## iOS distribution

Expo Go is the no-cost preview route; it is not a standalone signed CheckInCrew installation. A physical-device TestFlight/App Store build requires Apple signing and the corresponding Apple Developer setup. The current branch is a development foundation, not an App Store-ready release.
