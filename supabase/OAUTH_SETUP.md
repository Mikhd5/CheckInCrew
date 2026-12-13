# CheckInCrew social sign-in (Google, Facebook, Apple)

The browser UI now has working Supabase OAuth initiation for `google`, `facebook`, and `apple`. Each provider still needs its own OAuth application credentials configured in the provider's developer console and in Supabase. Provider secrets must never be placed in `supabase-config.js`, frontend JavaScript, GitHub source, or Cloudflare static assets.

## Shared Supabase callback

Use this exact callback URI in each provider's developer console:

`https://qouydegifykotqouszmn.supabase.co/auth/v1/callback`

This callback belongs to Supabase Auth. It is not the final app return URL.

The final browser return URL is:

`https://checkincrew.mcivinskij.workers.dev/`

The native iOS/Android app uses this custom-scheme return URL:

`checkincrew://callback`

Add both URLs under Supabase → Authentication → URL Configuration → Redirect URLs. The native app exchanges the returned PKCE code for a session. Expo Go uses a temporary `exp://` URL instead of the custom scheme, so OAuth and email-confirmation callbacks should be validated in a development build.

It must remain in Supabase → Authentication → URL Configuration → Redirect URLs. The current browser code passes the active app origin/path to `signInWithOAuth({ options: { redirectTo } })`; Supabase then returns the authenticated session to the app.

## 1. Google

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Choose or create a Google Cloud project and configure the OAuth consent screen / Google Auth Platform.
3. Create an OAuth client ID with application type **Web application**.
4. Add this app origin under **Authorized JavaScript origins**:
   `https://checkincrew.mcivinskij.workers.dev`
5. Add the shared Supabase callback above under **Authorized redirect URIs**.
6. Copy the Google **Client ID** and **Client Secret**.
7. In Supabase → Authentication → Sign In / Providers → Google, enable Google and paste both values. Save.

Google's OAuth consent configuration should link to the CheckInCrew Privacy and Terms pages. While the Google consent screen is in testing mode, add test accounts there.

## 2. Facebook

1. Open [Meta for Developers](https://developers.facebook.com/) and create an app for consumer authentication.
2. Add the **Facebook Login** product/use case and configure its web settings.
3. Add the shared Supabase callback above to **Valid OAuth Redirect URIs**.
4. Enable and request the `email` permission. Facebook must be allowed to return the user's email for a complete CheckInCrew profile.
5. Copy the Meta **App ID** and **App Secret**.
6. In Supabase → Authentication → Sign In / Providers → Facebook, enable Facebook and paste both values. Save.
7. Keep the Meta app in Development mode while testing with app roles/testers. Before public launch, complete Meta's review requirements and switch the app to Live mode.

## 3. Apple

Apple web sign-in needs an Apple Developer account and a Services ID. It is the most involved provider.

1. In [Apple Developer](https://developer.apple.com/account/), create or choose an App ID and enable **Sign in with Apple**.
2. Create a **Services ID** for the web app. Use it as the Apple client ID.
3. Configure the Services ID's Web Authentication settings:
   - **Domain:** `qouydegifykotqouszmn.supabase.co`
   - **Return URL:** `https://qouydegifykotqouszmn.supabase.co/auth/v1/callback`
4. In Certificates, Identifiers & Profiles → Keys, create a Sign in with Apple key and save the generated `.p8` file securely.
5. Record the Apple **Team ID**, **Key ID**, and **Services ID**.
6. Generate the Apple client-secret JWT using Supabase's Apple provider setup guidance/tool. Add the Services ID as the Client ID and the generated secret to Supabase → Authentication → Sign In / Providers → Apple. Save.
7. Register email sources for Apple's Private Email Relay if users may choose Hide My Email and the app needs to send them account-related messages.

Apple's web OAuth response may not include the user's full name. CheckInCrew therefore uses the provider's available name metadata when present, then falls back to the email name; the user can edit their profile later.

## Profile display names for social sign-ins

The initial project SQL schema created profile names from `display_name` or the email prefix. For social sign-ins, Google/Facebook often return `full_name` or `name`. After the OAuth UI is deployed, run this migration once in Supabase SQL Editor:

`supabase/migrations/20261213_oauth_profile_names.sql`

It updates the auth-user trigger to accept `display_name`, `full_name`, and `name` metadata keys. It does not change existing profiles.

## Test checklist

- Enable and test Google first; it is generally the quickest provider to configure.
- Confirm successful return to CheckInCrew and that Authentication → Users shows the new user.
- Confirm public.profiles gets one row for that user.
- Repeat with Facebook and Apple after their credentials and review requirements are configured.
- Do not test provider buttons until that provider has been enabled in Supabase with real credentials. The app will show a setup message if Supabase reports that a provider is disabled.
