# CheckInCrew iOS app

This is the native iPhone client. It is a React Native application built with Expo SDK 58 and Expo Router. It is **not** a WebView wrapper and does not embed the browser preview.

## Current status

The first native foundation is in place:
- Five native navigation destinations: Today, Explore, Create, Crew, Profile.
- Initial CheckInCrew dark-purple design tokens and reusable screen components.
- iOS app configuration and EAS build profiles.
- iPhone safe-area handling.

This first pass is a UI foundation only. Screen data is illustrative and there is no live authentication, challenge persistence, crew sync, Stories upload, or push notification integration yet. Those will be added only after the Supabase security model and app flows are verified.

## Requirements

- Node.js 22.13 or later.
- npm.
- Expo account for EAS cloud builds.
- Apple Developer Program membership for device distribution through TestFlight.

## Run

From this directory:

```bash
npm install
npx expo install --fix
npx expo-doctor
npm run typecheck
npx expo start
```

For the first physical-device beta, create an EAS development build. Expo Go is useful for early UI iteration, but it is not the final installable app package.

## Build profiles

- `development`: development client, internal distribution.
- `preview`: internal installable build.
- `production`: signed production build, later used for TestFlight submission.

Before the first signed build, confirm the reverse-DNS bundle identifier and create/link the EAS project. Do not commit Apple credentials, certificates, provisioning profiles, or Supabase service-role secrets.
