# CheckInCrew Native App

React Native + Expo Router foundation for the native iOS-first client.

## Run on Windows and preview on iPhone

1. Install Node.js 22.13+ and Git on Windows.
2. Open a terminal in `apps/mobile`.
3. Run `npm install`.
4. Install **Expo Go** from the App Store on the iPhone.
5. Run `npx expo start` and scan the QR code with the iPhone camera (both devices should be on the same network).

This runs the React Native app inside Expo Go. It is not a standalone signed CheckInCrew installation.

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

## Current status

Foundation only. Screens are native and intentionally label preview/sample content. Authentication, real challenge persistence, crew membership, check-ins, push notifications, and account lifecycle are not connected yet.
