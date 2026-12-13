# CheckInCrew

**Show up. Level up. Together.**

CheckInCrew is a mobile-first social challenge and daily-progress companion. Its core loop is simple: choose one small challenge, bring your people along, check in honestly, and celebrate consistent effort.

## Current release: browser product preview

The repository now contains a modular browser preview:
- `index.html` — semantic app shell and screen structure.
- `styles.css` — responsive visual system, six complete colour palettes, desktop sidebar, iOS-style mobile tab bar, accessible states.
- `app.js` — local demo state, challenge lifecycle, check-ins, ten curated bilingual challenge templates, a weekly quest based on real check-ins, Crew Cheers, grouped Instagram-style Stories with camera/library capture, IndexedDB photo storage, 24-hour local expiry and playback, per-story reactions, a check-in-to-Story shortcut, check-in celebrations, filtering, profile, crew, six visual themes, settings, and mini tools.
- `manifest.webmanifest` and `sw.js` — PWA metadata and app-shell caching.
- `wrangler.jsonc` — Cloudflare Workers Static Assets configuration.
- `privacy.html` and `terms.html` — notices describing the current browser preview.

The browser preview saves demo information in localStorage. Sample check-ins are excluded from personal progress, streaks and weekly goals. The Today screen includes a weekly mission based on distinct real active days, with a personal 3–7 day goal. Explore includes ten curated challenges with Ukrainian and English content. Two clearly labelled sample Crew Stories are included to preview the feed. Stories, their photos, view markers, reactions, Crew Cheers and check-in celebrations are local preview interactions and do not sync across devices. Story metadata is stored in localStorage and resized photo blobs in IndexedDB; neither is uploaded to a CheckInCrew server. The account menu now includes email/password sign-in, sign-up, password recovery and sign-out, plus Google, Facebook and Apple OAuth buttons. OAuth sign-in initiation is wired to Supabase; each provider still requires its own developer credentials to be enabled in the Supabase dashboard. Supabase Auth and profile provisioning are wired into the browser app, but only become active when `supabase-config.js` contains the project's URL and Publishable key and the SQL schema has been applied. Once Auth is connected, only account identity and the `profiles` record are synced; challenges, check-ins, Stories, Crew Cheers and other activity still remain local until their data adapters are connected. Sample crew members and scores are illustrative.

## Product documentation

- [Product Blueprint v2](docs/PRODUCT_BLUEPRINT_V2.md)
- [Core User Flows v2](docs/USER_FLOWS_V2.md)
- [Browser-to-App-Store Roadmap](docs/APP_STORE_ROADMAP_V2.md)
- [App Store Readiness Audit (2026-12-13)](docs/APP_STORE_READINESS_AUDIT_2026-12-13.md)
- [Native App Foundation](docs/NATIVE_APP_FOUNDATION.md)
- [Supabase schema](supabase/schema.sql) — includes private Stories, per-crew access policies, a private media bucket, 24-hour expiry and trusted media cleanup; design artifact only, not connected to the preview.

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
5. Native iOS/Android client, device QA, TestFlight, and App Store review.

The project is intentionally validating its core loop before adding monetisation or public social discovery.

## Brand

CheckInCrew — **Show up. Level up. Together.**


## Supabase production setup

The schema, Auth profile-provisioning trigger and Edge Functions for Stories and Crew privacy are prepared in this repository. The browser now includes a Supabase Auth client and account menu, but live sign-in remains disabled until `supabase-config.js` is filled with the project's URL and Publishable key and the schema is applied.

See [Supabase setup and Stories operations](supabase/README.md) for private bucket provisioning, schema installation, function deployment, secure secrets, and the hourly expiry-cleanup schedule.
