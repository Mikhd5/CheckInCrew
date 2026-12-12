# CheckInCrew — Browser to App Store Roadmap

## Phase 1 — Browser product preview (current)
Goal: show the product clearly and validate the core interaction loop without asking users to pay or create accounts.

Deliver:
- Mobile-first five-tab navigation.
- Today, Explore, Create, Crew, and Profile.
- Challenge details, join, leave/end, report-preview, and daily check-in flows.
- Local persistence, clear preview labels, empty states, and validation.
- PWA manifest and app-shell service worker.
- Cloudflare Workers Static Assets deployment.
- Phone, tablet, desktop, keyboard, and reduced-motion checks.

Limits:
- LocalStorage is not a user account or shared database.
- Preview invitations do not add another person to a shared crew.
- Sample members and scores are illustrative.
- Pexels photos need a network connection.

## Phase 2 — Shared beta backend
Recommended services:
- Supabase Auth and PostgreSQL.
- RLS for profiles, private challenges, members, and check-ins.
- Server-verified invite redemption.
- Unique constraint for one check-in per challenge/member/local date.
- Timezone-aware streak and challenge calculations.
- Realtime updates for authorised crew members.
- Server-side report and block workflow.
- Account export and deletion pathway.

Exit criteria:
- A challenge created on one device appears on a second device for invited members.
- A member can only read private challenge data after joining.
- Duplicate check-ins are rejected server-side.
- Timezone boundary tests pass for users in different regions.
- A report reaches a review queue; blocked users cannot continue unwanted interactions.

## Phase 3 — Native application foundation
Preferred direction: a native iOS/Android client (for example React Native + Expo) connected to the same backend and product rules. Use native navigation, native share sheets, appropriate haptics, and platform notification permissions. Keep the responsive web app as an accessible browser version.

Do not simply submit the current PWA as though it were a completed native client. The store build needs a compiled iOS app, device testing, native behaviour, and a complete review package.

## Phase 4 — TestFlight and App Store
Prepare:
- Apple Developer account and App Store Connect app record.
- Bundle identifier, signing, release build, app icon, and screenshots.
- TestFlight internal and external testing.
- Privacy policy URL, App Store privacy details, support URL, age rating, and accurate feature description.
- In-app account deletion if account creation is enabled.
- Reporting, blocking, moderation and contact details for social/user-generated content.
- Review notes and a working demo/reviewer account if sign-in is required.
- Accessibility review (VoiceOver, Dynamic Type, contrast, reduced motion).
- Crash, performance, and data-retention checks.

Apple's current review guidance requires an accessible privacy policy, clear data practices, and account deletion when the app supports account creation. See the references in the project notes and the official Apple links below.

## Phase 5 — Public launch and iteration
- Release gradually.
- Monitor activation, D1/D7 retention, check-in reliability, challenge completion, and reports.
- Improve based on observed behaviour, not feature count.
- Consider monetisation only after the free core loop demonstrates retention.
