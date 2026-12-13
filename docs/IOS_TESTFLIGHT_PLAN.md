# CheckInCrew — iOS native beta plan

**Status:** Native foundation branch created; UI prototype only.  
**Target:** iPhone first, distributed privately through TestFlight.

## Confirmed decisions
- iOS first.
- Native React Native client, not a WebView wrapper.
- Expo SDK 58 / React Native 0.88 / Expo Router.
- Separate app workspace at `apps/mobile`; preserve the browser preview.
- Initial bundle identifier proposal: `com.checkincrew.app` (must be checked for availability before registering).
- Apple Developer Program membership is not yet active.

## Milestones
1. Native foundation: app config, EAS profiles, five-tab native navigation, first-pass screen components and design tokens.
2. Brand and design parity: bring in the approved transparent CheckInCrew logo and refine the screens against the approved mobile reference.
3. Data architecture: audit Supabase schema, RLS and Edge Functions; build a typed data layer. Do not expose a service-role key.
4. Authentication: email/password, recovery, session persistence, then Google / Apple / Facebook providers after provider setup.
5. Product loop: challenges, membership, check-ins, Stories, reactions, views and secure deletion.
6. Device QA: physical iPhone, safe areas, keyboard, offline/reconnect, VoiceOver, Dynamic Type, Reduce Motion and permission-denial states.
7. TestFlight: EAS iOS build, App Store Connect record, internal beta, external beta review, invite testers.

## Important boundaries
- Current native screens contain sample UI data only. They are not connected to production accounts, challenges or Stories.
- Do not silently import browser localStorage preview data.
- Supabase mobile client may use only the public publishable/anon key with authenticated user sessions and enforced RLS.
- Do not claim push notifications, realtime updates, camera upload or account deletion until each is implemented and tested.
- Do not register the bundle ID or create the App Store Connect app record until the account owner confirms the final identifier.

## Local development (from repository root)
```bash
cd apps/mobile
npm install
npx expo install --fix
npx expo-doctor
npm run typecheck
npx expo start
```

For a physical iPhone during development, install a development build (not a web preview) using EAS after signing in to Expo and configuring Apple credentials. TestFlight distribution requires Apple Developer Program membership.

## Apple membership
Apple lists the Developer Program at USD 99 per membership year, with local-currency pricing where available. Enrollment can be completed through the Apple Developer website or app. Do not share Apple Account passwords or two-factor codes in chat.

## Official references
- Expo SDK 58: https://expo.dev/changelog/sdk-58
- Expo SDK 58 Router reference: https://docs.expo.dev/versions/v58.0.0/sdk/router/
- EAS Build: https://docs.expo.dev/build/introduction/
- EAS iOS credentials: https://docs.expo.dev/app-signing/app-credentials/
- Apple Developer Program: https://developer.apple.com/programs/
- TestFlight: https://developer.apple.com/testflight/
