# CheckInCrew — Native app foundation

**Decision date:** 2026-12-13
**Target:** iPhone / iOS first; Android intentionally deferred
**Architecture:** Expo SDK 58 stable + React Native 0.88 + Expo Router

## Why native

The browser preview is useful for product validation but is not the final store deliverable. Apple Guideline 4.2 expects meaningful functionality beyond a repackaged website. The native client must provide real platform behaviour, accessibility, and reliable offline/online handling—not just display the PWA inside a WebView.

## Version baseline

Use the stable Expo SDK 58 line, not canary or beta:
- Expo SDK ~58.1.3.
- React Native 0.88.2.
- React 19.3.0.
- Expo Router ~58.1.0.
- TypeScript ~6.0.3.
- Node.js 22.13 or later for the SDK toolchain.

SDK 58 is the current stable Expo release as of this decision and targets iOS 27. Re-check the Expo compatibility table when dependencies are installed and before release.

## App structure

Create a separate apps/mobile application. The current delivery target is iOS only. Keep the existing root PWA and its local preview intact. Android is deferred until the iPhone beta is stable.

Suggested structure:
- app/_layout.tsx
- app/(tabs)/_layout.tsx
- app/(tabs)/today.tsx
- app/(tabs)/explore.tsx
- app/(tabs)/create.tsx
- app/(tabs)/crew.tsx
- app/(tabs)/profile.tsx
- app/challenge/[id].tsx
- app/settings/index.tsx
- app/settings/privacy.tsx
- app/settings/account-deletion.tsx
- src/components, src/design, src/features, src/lib, src/services, src/types
- assets, app.config.ts, eas.json, package.json

## Navigation and product loop

Keep the five approved destinations in this order:
1. Today — the next useful action and active challenge progress.
2. Explore — curated private challenge templates and search.
3. Create — one clear daily action, category, duration, and crew privacy.
4. Crew — active members, encouragement, and shared progress.
5. Profile — identity, achievements, preferences, support, privacy, and account deletion.

Challenge details, notifications, settings, and account deletion are secondary routes. Do not overload the bottom tab bar.

## Design translation

Port design tokens from the approved CheckInCrew design system into native values. Do not embed the browser stylesheet or reuse web DOM. Preserve the purple visual identity, logo, spacing scale, typography hierarchy, calm cards, and restrained motion.

Native requirements:
- Safe-area-aware layouts and keyboard avoidance.
- Dynamic Type and accessible VoiceOver labels/order.
- High contrast and clear focus/pressed/disabled/loading/error states.
- Reduced Motion support; no essential information conveyed only by animation.
- Haptics only for meaningful completion/confirmation.
- Native share sheet and deep links for invitations.
- Permission prompts only after the user understands the benefit.
- Push notifications are opt-in and must have useful in-app equivalents.

## Data and security boundary

The mobile app must never contain a Supabase service-role key. It uses the public anon key with user sessions; PostgreSQL RLS and server-side RPCs are the authorization boundary.

Do not connect the client until the schema has been applied to a disposable database and the RLS test matrix passes. The browser preview localStorage data is not production data and should not be silently migrated.

Required services:
- Authentication and profile provisioning.
- Private challenge creation and server-verified invite redemption.
- Membership lifecycle.
- One check-in per challenge/member/local day using the trusted profile time zone.
- Kudos, blocks, and report submission.
- Moderator-only review operations outside the ordinary client.
- Export and account deletion.

## Build and release pipeline

1. Install dependencies with the SDK-aware npx expo install command.
2. Run Expo dependency validation and expo-doctor.
3. Type-check and lint.
4. Unit-test date/time-zone and challenge lifecycle rules.
5. Integration-test Supabase RLS and RPCs with multiple identities.
6. Build an iOS development client with EAS.
7. Test on physical iPhones, including offline, reconnect, permission denial, reduced motion, and accessibility settings.
8. TestFlight internal and external beta.
9. Prepare accurate App Store metadata, privacy disclosures, support URL, privacy URL, reviewer access, and screenshots.

## Decisions intentionally not guessed

- Confirm the final reverse-DNS bundle identifier before creating the first signed production app record.
- Configure Supabase project URL/anon key through environment configuration; never commit secrets.
- Confirm the production support contact and legal entity before publishing legal pages.
- Do not claim push notifications, realtime sync, or cross-device features until they are operational.

## Official references

- Expo SDK 58 release: https://expo.dev/changelog/sdk-58
- Expo SDK compatibility table: https://docs.expo.dev/versions/latest/
- Expo Router: https://docs.expo.dev/versions/latest/sdk/router/
- Apple App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/