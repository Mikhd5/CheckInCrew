# Changelog

## 2.13.0 — consistent block privacy
- Hide blocked people from the home Crew avatar stack, visible member counts, challenge detail rosters and team achievements.
- Keep the block rule consistent across Stories, Cheers, shared progress and member lists.

## 2.11.0 — Stories preview polish
- Seed two clearly labelled sample Crew Stories for a first-run preview, with bilingual captions and demo labels.
- Show the owner reaction counts and view count without allowing self-reactions.
- Keep sample content distinct from real user content in the viewer and legal notices.

## v2.10.0 — Story reactions and share-after-check-in
- Hardened bidirectional block privacy in PostgreSQL RLS: a SECURITY DEFINER helper checks only pairs involving the authenticated user, so blocked users cannot recover Crew, check-in, Cheer, Story-view or reaction rows through a hidden block-table policy.
- Added one selectable reaction per viewer per Story (heart, fire, muscle, clap), with local reaction counts and an accessible selected state.
- Reactions are removed when a Story expires, is deleted, or its author is blocked; they use the same reaction vocabulary as the prepared Supabase schema.
- Added a direct “Share this moment” action after a successful check-in, opening the camera/library Story composer with the completed challenge preselected.
- Kept the one-Cheer-per-person-per-day rule separate from per-Story reactions.
- Extended smoke checks for Story reactions, privacy cleanup, and the check-in-to-Story path.
- Bumped the PWA asset and service-worker cache versions to 2.10.0.

## v1.4 — Visual refresh and personalization
- Replaced flat gradient-only blocks with four thematic image backgrounds: mountain, crew run, duel arena, focus desk.
- Applied image overlays to Home, Explore, Play, Profile and challenge surfaces for stronger visual depth and readable text.
- Refined icon size, stroke weight, color containers, card hierarchy, typography and button states.
- Added seven selectable color themes with visual previews.
- Improved Profile with weekly rhythm, recent activity and challenge history.
- Added Explore challenge details modal and local demo join.
- Improved desktop, tablet and mobile breakpoints; verified no horizontal overflow at 360, 390, 430, 768, 1024 and 1514 px across all six pages.
- Confirmed the primary navigation, theme picker, language selector, Explore details, demo join, Create form, Check-in, Memory Match and Focus Sprint interactions.
- Kept the app as a front-end prototype; backend services and real multiplayer are not connected.

## v1.5 — Photo Edition
- Replaced AI-generated background art with distinct, real Pexels stock photographs across Home, Explore, Play, Profile, Create and upcoming modes.
- Added photo overlays tuned for readability, hover crop movement and image preloads for the first screen.
- Replaced decorative Unicode memory symbols with six custom dual-tone SVG icons and branded CC card backs.
- Rebuilt the game feature illustration and Quick Quiz / Focus icons as consistent vector artwork.
- Added a photo credits and licensing reference file.
- Removed unused generated background files from the build.

## v1.5 — Real Photo Edition
- Replaced generated-looking background art with 23 distinct real stock photographs sourced from Pexels.
- Applied different image treatments for Home challenge cards, Explore categories, Play modes, game panels, roadmap panels, Profile and Create preview.
- Replaced Explore emoji tiles with custom category SVG illustrations.
- Replaced Memory Match Unicode symbols with six bespoke SVG faces and branded CC backs.
- Reworked game feature artwork, Quick Quiz and Focus Sprint icons.
- Added Pexels photo inventory, photographer credits and production asset notes.
- Removed unused generated background images from the package.


## v2.1 — Mobile navigation and contextual imagery
- Replaced the mobile bottom dock with a full-width, safe-area-aware tab bar anchored to the viewport edge.
- Rebuilt the five mobile navigation icons as one consistent SVG icon family with short labels and a restrained active state.
- Removed the oversized active-tab block and unnecessary per-tab colour tiles.
- Kept five primary destinations on mobile: Home, Explore, Play, Create and Profile. Settings remains available from the top bar.
- Matched challenge photos to the actual goals: reading, walking/running steps, hydration, a phone-free morning, creativity and vocabulary learning.
- Made the Create Challenge preview photography respond to the selected category.
- Replaced unrelated Profile and Focus Sprint imagery with task-appropriate photos.
- Added explicit reduced-motion handling and a single Web Animations API transition path for page changes.
- Updated PHOTO_CREDITS.md with new Pexels sources and photographer credits.


## v2.2 — Product architecture and browser preview rebuild
- Replaced the oversized single-file prototype with a semantic app shell, separate stylesheet, and application logic modules.
- Reorganised the product into five top-level areas: Today, Explore, Create, Crew, and Profile.
- Added a clearer first-visit introduction, task-focused Today dashboard, active challenge cards, weekly check-in chart, crew pulse, and empty states.
- Added complete local demo flows for explore/search/filter/sort, challenge details, joining, creating, check-in confirmation, leaving/ending, share preview, challenge reporting, member kudos, member blocking, profile editing, settings, Memory Match and Focus Sprint.
- Added a PWA manifest, Apple web app metadata, app-shell service worker, offline shell fallback, and Cloudflare Workers Static Assets configuration.
- Added Privacy and Terms pages that explicitly describe the local-only browser preview and third-party Pexels image requests.
- Added product blueprint, detailed user flows, App Store roadmap, and an initial Supabase/PostgreSQL schema with RLS and secure RPCs as future production artifacts.
- Added a backup branch before the product rebuild.
- Kept the browser preview honest: no real account, shared database, live invite, push notification, or cross-device sync is claimed.


## v2.4.0 — Critical interaction fix
- Fixed a startup JavaScript exception in the language-rendering pass: a single-element query was incorrectly treated as a collection. This stopped initialisation before button and navigation handlers were registered.
- Registered the event handlers before the first content render so navigation remains usable even if a future content-rendering error occurs.
- Added safe migration defaults for older local demo records (preferences, blocked members, kudos, reports, and activity).
- Added an in-app error notice if content rendering fails instead of failing silently.
- Versioned the app.js and styles.css URLs and advanced the service-worker cache to reduce the chance of an old cached bundle being reused.

- Fixed offline cache matching for versioned app.js and styles.css URLs so query-string cache busting does not break the PWA app shell.
- Added a dependency-free Node.js smoke suite and GitHub Actions quality gate for syntax, static bindings, navigation, PWA caching, accessibility hooks, and preview legal notices.
- Hardened the initial Supabase schema artifact: membership helper checks only the authenticated caller, check-ins use the validated profile time zone, kudos validate both active members and blocks, and shared-profile visibility respects blocks. This schema remains unconnected and requires database integration tests before use.
- Expanded the automated QA smoke suite to guard Supabase schema invariants: caller-only membership checks, profile-derived local dates, validated time zones, and block-aware kudos.
- Defined the native application foundation on stable Expo SDK 58 / React Native 0.88 with a separate native app architecture, five-tab navigation, platform accessibility requirements, and release gates.
- Added PostgreSQL 17 CI validation that applies the schema and tests private challenge access, invitation redemption, profile-timezone check-ins, duplicate prevention, membership insert denial, kudos, blocking, and leave access revocation. The full workflow passed.


## v2.5 — Theme system and mobile visual polish
- Replaced the uneven settings glyph with a balanced, symmetrical vector icon.
- Expanded the appearance picker to six distinct palettes: Midnight, Aurora, Daylight, Rose, Ocean and Forest.
- Completed palette coverage for navigation, cards, buttons, dialogs, settings surfaces and accent colours so themes visibly affect the whole interface.
- Fixed the small-screen hero artwork overlap by removing the decorative mascot from the narrow layout.
- Increased mobile content clearance below the fixed tab bar and accounted for the iOS safe area.
- Standardised icon-button hit areas to 44×44 CSS pixels and improved focus-visible states.


## v2.5.1 — Rendering recovery and responsive profile fixes
- Fixed a fatal single-element selector misuse in theme preference rendering that prevented initial page content from mounting.
- Ensured all six themes survive reloads and remain selected in the appearance gallery.
- Restored the symmetrical settings gear icon.
- Reworked the mobile profile hero into a two-column layout so the status badge no longer compresses profile text.
- Improved footer legal-link spacing and increased the mobile scroll clearance below the fixed tab bar.
- Bumped the PWA shell and asset versions so existing installs fetch the corrected JavaScript and styles.
- Added regression checks for the theme picker selector and stored theme validation.


## v2.5.2 — Render resilience and final mobile fit
- Isolated each page render task so one component failure cannot blank the other app areas.
- Added an in-place, non-blocking status note for an individual component failure instead of leaving users with a persistent global overlay.
- Removed duplicate header rendering from the Today pipeline.
- Tightened the header spacing for compact phones.
- Expanded smoke coverage to verify every static button has an action, navigation target, event binding, or form submission.


## v2.5.3 — Error recovery polish
- Clear a component-level error note automatically once that render task succeeds again.
- Auto-dismiss the global startup fallback message so it cannot permanently cover controls.
- Bumped the PWA asset and cache versions for the final recovery changes.


## v2.6.0 — Weekly quest and richer challenge discovery
- Added a weekly quest card with a circular progress ring and a seven-day activity rhythm.
- Weekly progress counts distinct active days, so multiple check-ins on one day do not artificially inflate the weekly goal.
- Added a configurable weekly target of 3–7 active days, stored locally and retained across reloads.
- Expanded Explore from six to ten curated challenge templates, with new Activity, Learning, Wellness and Lifestyle ideas.
- Added clear “Popular” and “Just added” card labels, plus search across both English and Ukrainian challenge titles and descriptions.
- Localized template names, goals and descriptions for Ukrainian users in Explore, challenge details, Today cards and sharing.
- Synced browser theme colour and light/dark control scheme with the selected appearance.
- Added smoke-test coverage for the weekly quest, distinct-day logic, goal persistence, ten curated templates and visual card treatment.
- Bumped app assets and service-worker cache to 2.6.0.


## v2.7.0 — Honest progress, Crew Cheers and check-in celebrations
- Separated seeded preview activity from genuine user check-ins in streaks, challenge completion, weekly totals, charts and profile achievement totals.
- Kept sample history visibly marked as sample activity rather than letting it inflate personal progress.
- Added a Crew Cheers wall, with a daily one-cheer-per-person limit, visible sent state, local activity history and a clear device-only preview note.
- Added a polished check-in celebration sheet with streak, challenge progress and the next milestone.
- Added reduced-motion support for celebration animation.
- Improved Ukrainian localization in profile activity and the new Crew Cheers / celebration UI.
- Added QA coverage for sample-data exclusion, daily cheer limits, activity logging, celebration flows and Crew Cheers UI.
- Bumped the app assets and service-worker cache to 2.7.0.
