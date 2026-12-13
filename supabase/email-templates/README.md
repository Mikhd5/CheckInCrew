# CheckInCrew authentication email templates

## Confirm sign-up

This is the branded HTML template for the Supabase **Confirm signup** email.

1. Open Supabase Dashboard → Authentication → Email Templates → Confirm signup.
2. Set the subject to: `Confirm your CheckInCrew email`.
3. Replace the template body with the complete contents of `confirm-signup.html`.
4. Save the template and send a fresh test sign-up email.

The template uses Supabase's `{{ .ConfirmationURL }}` variable for both the main button and fallback link. Keep that variable unchanged; it is the one-time confirmation link generated for each signup.

The logo image is served from the public CheckInCrew Cloudflare Workers static asset URL. The wordmark remains visible if an email client blocks remote images.

The email currently uses English copy to match the existing Supabase confirmation email and the product's current English-default auth flow.
