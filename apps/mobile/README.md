# CheckInCrew Native App

React Native + Expo Router foundation for the native iOS-first client.

## Run on Windows and preview on iPhone

1. Install Node.js 22.13+ and Git on Windows.
2. Open a terminal in `apps/mobile`.
3. Run `npm install`.
4. Install **Expo Go** from the App Store on the iPhone.
5. Run `npx expo start` and scan the QR code with the iPhone camera (both devices should be on the same network).

This runs the React Native app inside Expo Go. It is not a standalone signed CheckInCrew installation.

## Current native screens

- First launch: language and appearance selection.
- Authentication: sign-in / create-account layout, password visibility, recovery entry point, Google, Apple and Facebook buttons.
- Main app: Today, Explore, Create, Crew and Profile tabs.

## Honest integration status

The onboarding and authentication screens are native UI only. Email/password, password recovery and social sign-in actions intentionally explain that Supabase Auth is not connected yet; they do not fake a successful login. Preferences are currently passed into the auth screen for preview and are not yet persisted. The five main tabs remain a visual/product foundation with some local-only interactions; challenges, Stories, check-ins, crew membership, moderation, push notifications and account lifecycle still need implementation and backend integration.

## iOS build profiles

- `development-simulator`: unsigned iOS Simulator development build; no Apple Developer membership required.
- `preview-simulator`: unsigned iOS Simulator preview build; no Apple Developer membership required.

A standalone development build for a physical iPhone requires Apple signing credentials. EAS device builds require Apple Developer Program membership. A free Personal Team profile can be provisioned for seven days through Xcode on macOS, but this repository does not assume access to a Mac.

## Architecture rules

- Keep the existing root PWA unchanged.
- Use native React Native components; do not embed the PWA in a WebView.
- Use Supabase public client credentials only. Never ship a service-role key.
- Connect the native app only after backend RLS/RPC tests pass against the actual Supabase project.
- Never present sample/demo values as live users or synced data.
