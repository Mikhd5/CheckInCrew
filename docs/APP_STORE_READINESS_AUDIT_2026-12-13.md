# CheckInCrew — App Store readiness audit

**Audit date:** 2026-12-13  
**Current state:** mobile-first browser preview / PWA shell  
**Decision:** not ready for App Store submission. This is an engineering audit, not a guarantee of Apple approval.

## Executive summary

The product direction is coherent: a small private crew chooses a daily challenge, completes a real-world action, checks in honestly, sees shared progress, and returns. The five destinations are Today, Explore, Create, Crew, and Profile.

The repository README correctly states that this is currently a local browser preview. Demo state is stored in localStorage; crew members and scores are illustrative; real accounts, shared backend state, secure invitations, cross-device sync, server-side moderation, and push notifications are not active. Keep these limitations visible until production services exist.

## P0 release blockers

### 1. Real shared product and security
- Configure Supabase Auth and PostgreSQL; add account creation, sign-in, session restore, verification/recovery, sign-out, and profile provisioning.
- Put a data-access layer between UI and backend.
- Test Row Level Security for owner, active member, former member, unrelated user, and moderator on every table.
- Redeem invitations server-side; never trust a client-only invite code or client-inserted membership.
- Enforce one check-in per challenge/member/local date on the server.
- Validate IANA time zones; test daylight-saving transitions, date boundaries, travel, duplicate requests, and offline retries.
- Add backups, restore drills, rate limits, abuse protection, and monitoring before public beta.

### 2. Existing Supabase schema needs repair and verification
The current `supabase/schema.sql` is an unconnected initial artifact. Static inspection found and corrected a SQL syntax defect: three function bodies used a lone `# CheckInCrew — App Store readiness audit

**Audit date:** 2026-12-13  
**Current state:** mobile-first browser preview / PWA shell  
**Decision:** not ready for App Store submission. This is an engineering audit, not a guarantee of Apple approval.

## Executive summary

The product direction is coherent: a small private crew chooses a daily challenge, completes a real-world action, checks in honestly, sees shared progress, and returns. The five destinations are Today, Explore, Create, Crew, and Profile.

The repository README correctly states that this is currently a local browser preview. Demo state is stored in localStorage; crew members and scores are illustrative; real accounts, shared backend state, secure invitations, cross-device sync, server-side moderation, and push notifications are not active. Keep these limitations visible until production services exist.

## P0 release blockers

### 1. Real shared product and security
- Configure Supabase Auth and PostgreSQL; add account creation, sign-in, session restore, verification/recovery, sign-out, and profile provisioning.
- Put a data-access layer between UI and backend.
- Test Row Level Security for owner, active member, former member, unrelated user, and moderator on every table.
- Redeem invitations server-side; never trust a client-only invite code or client-inserted membership.
- Enforce one check-in per challenge/member/local date on the server.
- Validate IANA time zones; test daylight-saving transitions, date boundaries, travel, duplicate requests, and offline retries.
- Add backups, restore drills, rate limits, abuse protection, and monitoring before public beta.

### 2. Existing Supabase schema needs repair and verification
 delimiter instead of `$` — `is_active_member`, `shares_active_challenge`, and `end_challenge`. The delimiter correction is committed, but the schema has not been applied to a database or integration-tested.

The schema comments also leave open profile provisioning from `auth.users`, admin-only moderation access, account deletion, rate limits, email verification, timezone tests, and RLS integration tests.

Before applying it: run it against a disposable Supabase project, test policies with owner/member/non-member/admin identities, and review every SECURITY DEFINER function and grant. A successful parse is not proof of secure authorization.

Further security review items identified:
- `is_active_member(challenge_id_input, user_id_input)` is SECURITY DEFINER and executable by authenticated users; callers can supply another user's ID and probe membership booleans. Remove the arbitrary user parameter or constrain it to `auth.uid()`, then test function grants.
- The check-in policy compares `local_date` against the timezone supplied on the check-in row. It should derive/validate the timezone against the authenticated profile (and validate the IANA zone) rather than trust a per-request client value.
- Reports have reporter-only read access but no moderator/admin review policy or server-side review workflow. A real moderation service cannot operate from this policy set as written.
- Blocking currently records a relationship but the policies and application query layer must also enforce the block in profile visibility, invitations, membership interactions, and notifications.


### 3. Community safety
Real user-generated challenge/profile content requires:
- Filtering or rejecting objectionable content before publication where appropriate.
- Report flows for users and challenge content.
- Effective blocking that prevents unwanted interactions.
- A staffed moderation queue with response and escalation procedures.
- Published support contact, community standards, and complete service terms.
- An auditable moderation process.

Current report/block actions are local demo controls only; they do not protect a live service.

### 4. Privacy and account lifecycle
Before accounts or analytics go live:
- Publish a production privacy policy listing data categories, purposes, collection methods, processors, retention, deletion, and user choices.
- Complete App Store Connect privacy disclosures from actual SDK/network behaviour.
- Add discoverable in-app account deletion and delete associated data under a documented retention policy.
- Define data export and consent withdrawal where applicable.
- Publish a working support URL and privacy-policy URL.

The current Privacy Notice and Terms are correctly labelled for the browser preview and say production accounts and support are not active. Update them before public account-based release. Do not invent company, address, or support details.

### 5. Native iOS app, not a thin website wrapper
The current deliverable is HTML/CSS/JavaScript served as a PWA. The existing roadmap recommends a native client (for example React Native + Expo) connected to the same backend. The store target needs a compiled iOS app with native navigation, native share sheet, notification permission flow, deep links, secure session handling, safe areas, keyboard behaviour, VoiceOver, Dynamic Type, contrast, reduced motion, app icon, launch experience, bundle ID, signing, release configuration, and supported-device testing.

Keep the browser app as a useful web product and QA surface. Do not assume a website inside a WebView is automatically store-ready.

## P1 product quality
- Preserve calm, private-by-default, non-punitive product principles.
- Make Today’s primary action obvious and state-dependent.
- Support loading, populated, empty, error, offline, permission-denied, and retry states where relevant.
- Every action must provide feedback, persist correctly, and have safe recovery.
- Never let sample activity or fake counts look like live users.
- Make challenge lifecycle states explicit: draft, active, completed, ended, left.
- Test streaks, local dates, ties, creator/member permissions, and challenge limits.
- Give first-session value without forcing registration before the user understands the product.

## Native interaction and animation standard
- Short, consistent transitions; never delay a task.
- Respect Reduce Motion; never communicate essential information only through animation.
- Use haptics sparingly for meaningful success/confirmation, not every tap.
- Provide pressed, focused, disabled, loading, success, and error states.
- Test touch targets, text scaling, contrast, VoiceOver order, small iPhones, and accessibility settings.
- Prevent scroll traps, clipped dialogs, keyboard-covered fields, and bottom-nav overlap.
- Give charts text equivalents; never use colour as the only status cue.

## Verification gates

### Gate 1 — Browser preview
- [x] Add dependency-free Node.js smoke tests and GitHub Actions quality gate for syntax, static bindings, navigation, PWA cache, accessibility hooks, and schema security invariants.
- [x] Apply the schema to disposable PostgreSQL 17 in CI and pass RLS behaviour checks for private challenge reads, invite redemption, check-in timezone/date enforcement, duplicate prevention, direct membership denial, kudos, blocks, and leaving a challenge.
- [x] Exclude CI-only scripts and workflows from public static assets.
- [ ] Verify the fixed commit is live on Cloudflare.
- [x] Make the service worker ignore asset version query strings when matching cached app-shell resources.
- [ ] Exercise every button, menu, dialog, form, filter, tab, and secondary link on a real phone.
- [ ] Test iPhone viewports, safe areas, keyboard, offline/reconnect, cache update, and reduced motion.
- [ ] Confirm preview labels and legal pages accurately describe local-only behaviour.

### Gate 2 — Shared private beta
- [ ] Supabase Auth and profile provisioning.
- [x] RLS behaviour tests against a disposable PostgreSQL 17 instance for owner, active member, former member, and unrelated user.
- [ ] Repeat the RLS/RPC test matrix against the actual Supabase project, including moderator/admin identities.
- [ ] Secure invitation, membership, leave/end, and check-in operations.
- [ ] Timezone and daylight-saving test suite.
- [ ] Operational report/block/moderation and published support contact.
- [ ] Story photo moderation, upload abuse controls, scheduled 24-hour object cleanup, and private signed-media access in the live Supabase project.
- [ ] Account deletion/export and production privacy/terms.
- [ ] Backup and restore drill.

### Gate 3 — Native TestFlight
- [ ] Native iOS client connected to production backend.
- [ ] Unit, integration, end-to-end, accessibility, and device tests.
- [ ] Crash/performance checks.
- [ ] Sign-in/out, deletion, deep links, notifications, and share sheet tested.
- [ ] App Store Connect metadata, privacy details, age rating, screenshots, support URL, privacy URL, review notes.
- [ ] Working reviewer demo account or fully featured demo mode; backend enabled.

### Gate 4 — App Store submission
- [ ] Final build, no placeholders or broken links.
- [ ] All advertised features work.
- [ ] Moderation and support operations are staffed.
- [ ] Review notes explain the product and test path.
- [ ] Re-check current Apple guidelines immediately before submission.

## Work completed after this audit was opened

- Fixed the Service Worker cache lookup so versioned app.js/styles.css requests can reuse unversioned app-shell cache entries.
- Corrected the SQL dollar-quote syntax defects.
- Hardened the schema artifact for caller-only membership checks, trusted profile time zones, kudos recipient validation, and block-aware visibility.
- Added a dependency-free smoke suite and GitHub Actions workflow. The expanded run now passes: JavaScript syntax, product smoke assertions, schema application on PostgreSQL 17, database contract assertions, and RLS behaviour tests.
- Added QA issues for live Cloudflare/iPhone verification and backend integration/security.

These are repository-level changes plus disposable PostgreSQL validation. The schema has not been applied to the production Supabase project, and the live Cloudflare deployment has not been verified from the current environment.

## Immediate engineering sequence
1. Complete browser regression QA and verify the fixed Cloudflare deployment.
2. Repair and integration-test the Supabase schema before creating production data.
3. Implement auth, secure data adapter, and RLS; prove the core loop with multiple real test accounts.
4. Add moderation operations, support contact, production privacy/terms, export, and deletion.
5. Build the native iOS client and test through TestFlight.
6. Submit only when every gate has evidence.

## Apple references
- [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) — app completeness, minimum functionality, user-generated content, privacy, and design.
- [App Review: Avoiding common issues](https://developer.apple.com/app-store/review/) — device testing, functional links, privacy policy, reviewer access, and thin web wrappers.
- [Managing accounts — Apple HIG](https://developer.apple.com/design/human-interface-guidelines/managing-accounts) — discoverable account deletion when account creation is supported.

**Status:** not ready for App Store submission; ready for continued engineering against these gates. Apple makes the final review decision, so approval cannot be guaranteed by a checklist.
