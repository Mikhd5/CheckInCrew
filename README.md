# CheckInCrew

**Show up. Level up. Together.**

CheckInCrew is a mobile-first social challenge and daily-progress companion. Its core loop is simple: choose one small challenge, bring your people along, check in honestly, and celebrate consistent effort.

## Current release: browser product preview

The repository now contains a modular browser preview:
- `index.html` — semantic app shell and screen structure.
- `styles.css` — responsive visual system, six complete colour palettes, desktop sidebar, iOS-style mobile tab bar, accessible states.
- `app.js` — local preview state for challenges/check-ins plus authenticated Supabase Stories: private JPEG uploads, community feed, per-story reactions, view records, real-time updates with polling fallback, 24-hour expiry, and server-side deletion.
- `manifest.webmanifest` and `sw.js` — PWA metadata and app-shell caching.
- `wrangler.jsonc` — Cloudflare Workers Static Assets configuration.
- `privacy.html` and `terms.html` — notices describing the current browser preview.

The browser preview keeps demo challenges, check-ins, settings, and sample crew scores in localStorage. Sample check-ins are excluded from personal progress, streaks and weekly goals. The Today screen includes a weekly mission based on distinct real active days, with a personal 3–7 day goal. Explore includes ten curated challenges with Ukrainian and English content. Unauthenticated visitors see two clearly labelled sample Stories. After a user signs in and the Supabase setup steps are complete, Stories use the private `crew-stories` Storage bucket and the `stories`, `story_views`, and `story_reactions` tables. Story photos are shared with signed-in CheckInCrew community members, expire from the feed after 24 hours, and use server-side deletion and cleanup functions. The community feed is internal to authenticated accounts, not available to anonymous visitors and not private to a single challenge. Challenges, check-ins, Crew Cheers, and most profile activity are still local preview interactions. The account menu includes email/password sign-in, sign-up, password recovery and sign-out, plus Google, Facebook and Apple OAuth entry points; each social provider still requires separate credentials in Supabase. Sample crew members and scores remain illustrative.

## Product documentation

- [Product Blueprint v2](docs/PRODUCT_BLUEPRINT_V2.md)
- [Core User Flows v2](docs/USER_FLOWS_V2.md)
- [Browser-to-App-Store Roadmap](docs/APP_STORE_ROADMAP_V2.md)
- [App Store Readiness Audit (2026-12-13)](docs/APP_STORE_READINESS_AUDIT_2026-12-13.md)
- [Native App Foundation](docs/NATIVE_APP_FOUNDATION.md)
- [iOS TestFlight Plan](docs/IOS_TESTFLIGHT_PLAN.md)
- [Native iPhone app workspace](apps/mobile/README.md)
- [Supabase schema](supabase/schema.sql) and [Stories community migration](supabase/migrations/20261213_story_community_feed.sql) — private media, authenticated community visibility, expiry, views, reactions, and cleanup.

## Quality gates

A dependency-free Node.js smoke suite checks JavaScript syntax, static event bindings, navigation targets, PWA shell caching, reduced-motion support, and preview/legal-page consistency. GitHub Actions also applies the Supabase schema to a disposable PostgreSQL 17 database and exercises private challenge access, invite redemption, trusted local-date check-ins, duplicate prevention, direct-membership denial, kudos, blocking, and leaving a crew. These are development guardrails, not a substitute for testing against the real Supabase project.

## Run locally

Serve the repository root with any static HTTP server. Do not open `index.html` directly from the file system, because the service worker and install metadata require an HTTP(S) origin.

## Deployment

The current preview is configured for Cloudflare Workers Static Assets. A Wrangler deployment uses the root directory as its asset directory and SPA fallback behaviour. Internal product docs and the future Supabase schema are excluded from the deployed asset set.

## Next production gates

1. Connect the Supabase Auth and PostgreSQL design to a real project with row-level security.
2. Secure invitation redemption and real-time crew sync.
3. Server-side one-check-in-per-member-per-local-day enforcement.
4. Moderation workflow, block/report, privacy and account deletion.
5. Native iPhone client (`apps/mobile`), physical-device QA, TestFlight, and App Store review. The native foundation is being built on the `native/ios-foundation` branch.

The project is intentionally validating its core loop before adding monetisation or public social discovery.

## Brand

CheckInCrew — **Show up. Level up. Together.**


## Supabase production setup

The schema, Auth profile-provisioning trigger and Edge Functions for Stories and Crew privacy are prepared in this repository. The browser now includes a Supabase Auth client and account menu, but live sign-in remains disabled until `supabase-config.js` is filled with the project's URL and Publishable key and the schema is applied.

See [Supabase setup and Stories operations](supabase/README.md) for private bucket provisioning, schema installation, function deployment, secure secrets, and the hourly expiry-cleanup schedule.
