# CheckInCrew — Product Blueprint v2.0

**Product promise:** Show up. Level up. Together.  
**Product type:** Social habit and challenge companion  
**Current delivery:** Mobile-first browser preview / PWA shell  
**Release model:** Free core experience; validate retention before considering monetization

## 1. Product decision

CheckInCrew is not a generic habit tracker and should not become a noisy social network. Its primary job is to help a small group of people keep one simple promise, one day at a time.

The product loop is:

1. Discover or create one clear daily challenge.
2. Join privately or invite a small crew.
3. Complete the daily action in real life.
4. Submit one honest check-in for the local calendar day.
5. See personal and group progress.
6. Encourage a teammate and return tomorrow.

Every screen should make this loop easier. Features that do not strengthen it stay secondary.

## 2. Audience and product principles

### Primary audiences
- Friends who want to build a routine together.
- People who want gentle accountability rather than pressure.
- Couples, classmates, remote teams, and small private groups.

### Product principles
- **Small and repeatable:** one clear daily action, not an overwhelming task list.
- **Private by default:** a challenge is not publicly discoverable in the first release.
- **Encouraging, not punitive:** no shame copy, public failure labels, or streak-loss pressure.
- **Honest progress:** check-ins are self-reported; the app never claims to verify a walk, workout, reading session, or other activity.
- **People first:** celebrate participation and support, not only leaderboard rank.
- **Clear states:** every action has a visible result, confirmation, undo path where safe, and empty/error state.
- **Accessible motion and touch:** usable with reduced motion, keyboard navigation, VoiceOver, and comfortable touch targets.

## 3. Information architecture

### Five primary destinations
1. **Today** — personal overview, next action, active challenges, weekly rhythm, crew pulse.
2. **Explore** — challenge search, categories, sorting, challenge details, join.
3. **Create** — a guided form for a private challenge.
4. **Crew** — member list, gentle leaderboard, kudos, and lightweight games.
5. **Profile** — identity, achievements, activity, and personal stats.

Settings, notifications, help, installation instructions, and account controls are secondary surfaces reached from the header or profile. The bottom tab bar is reserved for navigation, never for a one-off action.

### Screen anatomy

**Today**
- Greeting and local date.
- A single hero statement and one high-value CTA.
- A horizontal Stories rail immediately below the greeting, with a create affordance, seen/unseen rings, 24-hour expiry and full-screen playback. Each Story belongs to one active private challenge and is visible only to that crew.
- Four derived stats: active streak, weekly check-ins, active challenges, crew position.
- Active challenge cards with status, progress, daily CTA, and details.
- Weekly activity chart.
- Crew pulse and encouragement.
- Empty state when a user has no active challenges.

**Explore**
- Search field with keyboard shortcut on desktop.
- Category filters: Activity, Learning, Wellness, Lifestyle, Creativity.
- Sort: Popular, Shortest, Longest.
- Cards with a task-matched image, goal summary, duration, participants, and Details / Join actions.
- Search empty state and reset filters action.

**Create**
- Challenge name (required, max 48 characters).
- One concrete daily action (required, max 140 characters).
- Optional description (max 180 characters).
- Category and duration (7, 14, 21, or 30 days).
- Private visibility is fixed as the MVP default.
- Live visual preview that reflects the category.
- Clear explanation that the challenge begins private and can be shared by invitation.

**Challenge details**
- Category, title, action, duration, progress, and member count.
- Who is participating.
- Primary state-dependent action: Join, Check in today, or Checked in.
- Share, leave, end (creator only), and report actions.
- Plain statement that check-ins are self-reported.

**Check-in**
- Identify the challenge and daily action.
- Optional short note.
- Confirm check-in.
- On success, update progress, streak, weekly count, activity, and Today.
- If already checked in today, show a calm duplicate-state message.

**Crew**
- Member identities and simple activity status.
- Leaderboard ordered by completed check-ins, then current streak; ties remain ties.
- Kud os / encouragement action, never a public dislike or negative score.
- Memory Match and Focus Sprint are lightweight optional breaks, not core completion mechanics.
- Clear notice that sample members and scores in this browser preview are illustrative.

**Profile**
- Display name, username, optional bio.
- Stats and achievements.
- Recent activity and challenge history.
- Preview status clearly distinguished from a verified, signed-in account.

**Settings**
- Appearance: Midnight, Aurora, Daylight.
- Language: English default and Ukrainian preview locale.
- Reduce motion.
- Reminder preferences.
- Profile visibility preference.
- Install instructions, help, and reset local preview data.
- Any setting that only saves locally must be labelled as a preview preference, not server-enforced privacy or live push notification.

## 4. Challenge lifecycle

### States
- **Draft:** creator is still configuring the challenge; not visible to other users.
- **Active:** the challenge has started and members may check in.
- **Completed:** end date has passed.
- **Ended:** creator intentionally ended the challenge early.
- **Left:** a member has left; their historical check-ins remain in the challenge record but they cannot submit new ones.

### MVP challenge rules
- New challenges are private by default.
- Supported durations: 7, 14, 21, and 30 calendar days.
- Start date is the creator's current local date in the MVP.
- One manual check-in per member, per challenge, per local calendar day.
- No backdated check-ins.
- Check-ins are self-reported and are not proof of completion.
- Streaks count consecutive local calendar dates with a check-in. Missing a calendar day breaks the current streak.
- Every member's timezone is stored on their profile and used for their daily check-in window.
- The interface must show the relevant local date and avoid ambiguous midnight behaviour.
- Creator may edit an active challenge only before its first member check-in; after progress begins, goal and duration are locked.
- Members can leave at any time. The creator can end the challenge.
- No public challenge discovery, chat, check-in photo proof, automatic health integrations, or payment mechanics in the MVP. Optional 24-hour Stories are shared to one selected private challenge; they never verify a check-in.

### Leaderboard
1. Total completed check-ins, descending.
2. Current streak, descending.
3. If both values tie, retain a tie; do not invent a hidden tiebreaker.

Rank is secondary. The Today screen should not shame a user for a lower position.

## 5. Data and interaction states

Every data-driven screen must support:
- Initial loading.
- Populated state.
- Empty state.
- Error state with a retry or recovery path.
- Offline state.
- Signed-out state when backend auth is introduced.
- Permission-denied state for private challenges.
- Duplicate check-in state.
- Challenge ended / full / unavailable state.

All destructive actions require confirmation: leave challenge, end challenge, report, block, delete account, reset preview. Successful actions update the visible interface immediately and persist the result.

## 6. Current browser-preview boundary

The current web preview is a local interactive prototype:
- Profile, challenge membership, check-ins, preferences, and activity are stored in browser localStorage.
- They do not sync across devices and do not create real accounts.
- Crew members and leaderboard data are illustrative.
- Invite/share actions share a preview URL and message; they do not yet create a secure, redeemable server invitation.
- Stories, Story views, photo blobs, reports, privacy preferences, and Crew Cheers in the browser preview remain local except for the separately configured Supabase Story flow. Native/backend Stories are scoped to one private challenge and use private Storage; do not describe them as a global public community feed.
- Browser reminders are not scheduled push notifications.
- Pexels photography loads from its CDN and therefore needs a network connection.
- PWA shell caching can keep the interface available offline, but offline submissions are not uploaded or reconciled with a server.

The UI must continue to communicate these limits until the backend exists.

## 7. Recommended production architecture

### Browser MVP
- Semantic HTML, modular CSS, and small JavaScript modules for the first interactive validation.
- PWA manifest and service worker for install metadata and app-shell caching.
- Cloudflare Workers Static Assets for hosting.
- Keep the data adapter separate from UI rendering so local preview data can be replaced by an API.

### Shared production backend
- Supabase Auth for accounts and sessions.
- PostgreSQL for profiles, challenges, memberships, check-ins, kudos, reports, and notifications.
- Row Level Security on every user-owned or crew-owned table.
- Unique database constraint on (challenge_id, user_id, local_date) to enforce one check-in per day.
- Realtime for crew progress and notification updates only after authorization policies are tested.
- Server-side invitation redemption; never rely on a front-end-only invite code.
- Server-side moderation workflow for reports and user blocks.

The proposed schema is in `supabase/schema.sql`.

### Native distribution
- Keep the web preview as the product-validation surface.
- After the product rules and backend stabilise, create an iOS/Android client using a shared TypeScript product layer and native platform UI (for example, React Native with Expo). Do not assume a website wrapped in a WebView is automatically a store-ready native app.
- App Store requirements must be designed in from the beginning: privacy policy, data disclosures, account deletion if account creation exists, reporting/blocking for user-generated content, moderation, accessibility, and review-ready demo access.

## 8. Success metrics for private beta

Activation:
- New user creates or joins a challenge.
- New user submits the first check-in.
- A second crew member joins the same challenge.

Engagement:
- D1 and D7 return rate.
- Check-ins per active member per week.
- Percentage of active challenges with at least two members.
- Challenge completion rate.

Quality and safety:
- Duplicate check-in attempts rejected server-side.
- No unauthorised reads of private challenges or profiles.
- Every report has a review state and owner.
- No critical mobile layout, accessibility, or offline-state defects.

Avoid optimising for raw daily opens before users have a reason to return.

## 9. Release gates

**Gate A — Browser preview:** coherent screens, local interactions, mobile QA, PWA shell, accurate preview messaging.

**Gate B — Private beta:** Supabase auth, RLS, real invite links, synchronised check-ins, timezone tests, report/block review workflow, database backups.

**Gate C — Public launch:** load/security tests, privacy policy, terms, support contact, localisation review, analytics consent decisions, content moderation operations.

**Gate D — App Store:** native UI, device testing, TestFlight, app metadata and screenshots, privacy details, account deletion, App Review submission, and live support/moderation process.
