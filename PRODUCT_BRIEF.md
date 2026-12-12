# CheckInCrew — Product Brief v1

**Tagline:** Show up. Level up. Together.  
**Product:** Global social challenge and daily-progress app  
**First release:** Installable PWA (mobile-first, responsive on desktop)  
**Initial language:** English default, with Ukrainian available in the current browser preview. Additional locales, including Swedish, can be added after translation review. User-generated challenge titles and descriptions remain in the language entered by their authors.  
**Business model:** Free core product, with non-intrusive ads and optional Premium later

## 1. Product promise

CheckInCrew helps friends build consistency together through short, friendly daily challenges. A user creates a challenge, invites friends with a link, checks in once per day, and sees the group's progress, streaks, and leaderboard.

## 2. Target users

- Friends who want to motivate one another.
- People building small habits or routines.
- Small groups, couples, classmates, and remote teams.

## 3. Core user journey

1. Sign up and create a simple profile.
2. Create a private challenge or join one through an invite link.
3. Choose a challenge title, daily goal, duration, and start date.
4. Check in once per local calendar day when the goal is completed.
5. See personal progress, group progress, streaks, and leaderboard.
6. Finish the challenge and view a shareable results card.

## 4. MVP scope

### Included in the first usable release

- Email/password registration and sign-in.
- User profile: display name, username, avatar, timezone.
- Create, edit (before start), and end a challenge.
- Private challenges with invite links.
- Fixed challenge durations: 7, 14, 21, or 30 days.
- One manual check-in per participant per local calendar day.
- Streak counter and completed-day count.
- Group progress and leaderboard.
- Basic achievement milestones.
- Responsive mobile-first interface and installable PWA manifest.
- Dedicated Settings screen with an in-app language selector; persist the selected locale on the device and later sync it to the signed-in user profile.
- Basic safety controls: leave challenge, report challenge, block user, and simple admin review path.

### Deliberately postponed

- Public challenge discovery and public social feed.
- In-app chat and direct messages.
- AI coaching or AI-generated challenges.
- Automatic step, workout, or health-data integrations.
- Photo/video proof requirements.
- Payments, ads, and Premium billing until retention is validated.
- Native iOS/Android store apps.

## 5. Initial challenge rules

- A challenge is private by default and joinable through an invite link.
- The creator selects one of the supported durations: 7, 14, 21, or 30 days.
- Every participant confirms completion manually; the app does not claim to verify the activity.
- A participant may submit one check-in per local calendar day.
- Streaks count consecutive local calendar days with a check-in. Missing a day resets the current streak.
- Leaderboard order: total completed check-ins first, current streak second. Ties remain ties.
- Each participant's timezone is stored on their profile and used for their daily check-in window. The interface must clearly show the user's next reset time.
- No backdated check-ins in the MVP.

## 6. Core screens

1. Welcome / sign in.
2. Home dashboard: active challenges and today's check-ins.
3. Create challenge.
4. Join challenge from invite link.
5. Challenge detail: goal, members, progress, leaderboard.
6. Daily check-in confirmation.
7. Profile and achievements.
8. Settings (language, privacy, notification preferences), report/block flows.

## 7. Visual direction

- Use the approved CheckInCrew transparent logo illustration as the brand mascot/hero artwork.
- Brand mood: energetic, friendly, youthful, encouraging.
- Initial palette: deep violet, electric purple, blue, warm yellow, white, and neutral dark text.
- UI should remain clean and readable; use the cartoon illustration as an accent, not as decoration on every screen.
- English-first copy with short, clear labels.

## 8. Proposed technical foundation

- Current browser preview: semantic HTML, modular CSS, and vanilla JavaScript; localStorage is used only for demo state.
- PWA: web app manifest and service worker for app-shell caching.
- Current hosting: Cloudflare Workers Static Assets.
- Production backend: Supabase Auth + PostgreSQL + Realtime, with row-level security and server-side invitation/check-in enforcement.
- Native app direction: React Native + Expo (or another native client) once the product rules and shared backend are stable.
- Source control: private GitHub repository.

The stack is selected to keep the first version simple and inexpensive. Free tiers have limits and are suitable for prototyping and early validation, not a promise of permanently free production hosting.

## 9. Development sequence

1. Lock this product brief and rules.
2. Create the visual design system and screen wireframes.
3. Build the responsive frontend prototype using demo data.
4. Create Supabase schema, authentication, and access policies.
5. Implement challenge creation, invite links, check-ins, streaks, and leaderboard.
6. Add PWA install support, error states, accessibility, and safety tools.
7. Test on iPhone, Android, and desktop with a small private beta.
8. Review retention and user feedback before adding monetization or public discovery.

## 10. Success criteria for the first beta

- A new user can understand the product without a tutorial.
- A user can create a challenge and invite another person in under two minutes.
- An invited user can join and submit a check-in without help.
- Check-ins and leaderboard values remain correct across refreshes and devices.
- Timezone boundaries and duplicate check-ins are handled correctly.
- Users can leave a challenge and report abusive content.
- The experience is usable on small phone screens and with keyboard navigation.


## Design system v2.0
- Visual direction: premium, friendly, playful social productivity; dark-first interface.
- Core palettes: Midnight (default) and Aurora (cool blue/teal accent variation).
- Components: consistent rounded cards, layered surfaces, outlined inputs, gradient primary actions, quiet secondary actions, clear focus states, and subtle hover/press feedback.
- Motion: short page transitions, gentle logo float, progress animation, check-in confirmation, menu/modal entrance. Respect the user's reduced-motion preference and system reduced-motion setting.
- Navigation: persistent desktop sidebar; five-item mobile bottom navigation; settings shortcut remains in the mobile top bar.
- Menus: notification popover, account popover, invite modal, settings section index.
- Settings sections: language and region, appearance, notifications, privacy and visibility, about and help. Demo preferences are stored locally only.
- Accessibility: visible keyboard focus, semantic buttons, aria labels for menus and controls, responsive touch targets, and reduced-motion support.

## Prototype v1.4 scope
This build is a front-end design prototype. Notification preferences, profile visibility, seven appearance themes, five interface languages, and reduced-motion choices are local demo settings. Explore detail and demo-join actions are local only. No real notification delivery, authentication, user accounts, shared data, or server-side privacy enforcement is active yet.


## Play modes and engagement roadmap

### Modes in product concept
1. Solo Journey — personal streaks and goals.
2. Crew Mode — shared challenges and group encouragement.
3. 1v1 Duel — friendly head-to-head mini-games and challenge duels.
4. Focus Room — timed co-working sessions (2–8 people in a later online release).

### Prototype mini-games
- Memory Match Duel: local playable matching game against a clearly identified demo rival.
- Quick Quiz Duel: three-question mini quiz; demo opponent score is illustrative only.
- Focus Sprint: one-minute demo timer; production preset can later offer 15/25/45-minute sessions.

### Future engagement ideas
- Crew Relay: teammates pass a daily task baton.
- Co-op Boss: the group fills a shared progress meter through check-ins.
- Weekly League: opt-in friendly divisions with seasonal resets.
- Mini Tournaments: small brackets, private by default.
- Kudos and reactions: celebrate a check-in without public comparison.
- Recovery tokens: limited grace mechanics to reduce all-or-nothing streak anxiety.
- Personal season recap: progress story, not only rank.

### Product guardrails
- No pay-to-win mechanics. Premium may offer cosmetics, advanced stats, more private crews, and additional customization, but not unfair gameplay advantages.
- Do not use punitive streak loss messaging. Encourage rest and restarting.
- All online duels, friend invites, live rooms, leaderboards, and social feed require authenticated backend state and moderation controls; current prototype is local-only.
- The demo opponent in mini-games is not a real user.

## Supported interface languages
English, Ukrainian, Swedish, Spanish, and German are included in the prototype language selector. Translation coverage is strongest for primary navigation, key screens, settings, and Play; remaining copy should be professionally reviewed before public launch.


## v1.4 design and experience decisions
- Seven selectable themes: Midnight, Aurora, Sunset, Sakura, Ocean, Forest, Daylight.
- Five interface languages: English, Ukrainian, Swedish, Spanish, German.
- Image-led backgrounds are used for game modes, active challenges, Explore cards, and selected supporting blocks.
- SVG icon system uses stronger 2.15px strokes, colored icon surfaces, and larger touch targets.
- Explore cards expose a details modal and a local demo join interaction.
- Responsive and reduced-motion behavior is part of the design definition, not an afterthought.

- Profile editor supports local demo updates to display name, username and short bio.
- Profile dashboard includes weekly rhythm, recent activity and completed challenge history.


## Photo Edition v1.5
- Real stock photography only for thematic card and page backgrounds; no AI-generated photo backgrounds.
- No repeat imagery between Home, Explore, Play, game cards, upcoming items, Profile and Create preview.
- Replace emoji/Unicode memory symbols with original dual-tone SVG icons.
- Pexels CDN image references in prototype; production must self-host optimised WebP/AVIF assets and retain image-rights checks.


## Real Photo Edition v1.5
- Thematic backgrounds use unique real photography rather than generated artwork.
- 23 unique Pexels images are assigned across Home, Explore, Play, game panels, roadmap, Profile and Create.
- Photo credits and CDN source details are tracked in `PHOTO_CREDITS.md`.
- Game icons are custom dual-tone SVG, including Memory Match card faces and branded backs.
- Production requirement: self-host optimized AVIF/WebP files and complete visual regression tests on the deployed environment.


## Product Blueprint v2.0 — December 2026

The product is organised around five primary destinations: Today, Explore, Create, Crew, and Profile. Settings, notifications, help, installation and account actions are secondary surfaces. The five-tab mobile navigation is intentionally limited to top-level destinations; Create is a primary destination because challenge creation is a key product action.

The main daily loop is: discover or create a clear daily challenge → join or invite a private crew → complete the action in real life → submit one honest check-in for the member's local day → view personal and group progress → encourage a teammate → return tomorrow.

The current browser preview is local and illustrative. The next backend release must implement Supabase Auth, private challenge membership, invite redemption, RLS, duplicate check-in prevention with a unique database constraint, timezone-aware day calculations, reports and blocks. Public discovery, messaging, user-uploaded photos, automatic health integrations and monetisation remain postponed until retention and safety operations are validated.

See the complete product rules, page anatomy, state handling, safety requirements and success metrics in `docs/PRODUCT_BLUEPRINT_V2.md` and `docs/USER_FLOWS_V2.md`.
