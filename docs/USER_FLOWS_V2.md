# CheckInCrew — Core User Flows v2.0

This document defines the expected result of every primary action. The browser preview implements local versions of these flows; production flows require authenticated backend operations.

## 1. First visit

1. Load Today with a clear welcome dialog.
2. Explain the three steps: choose a challenge, bring a crew, celebrate check-ins.
3. Offer “Explore the preview” without requiring registration.
4. Keep a subtle “Preview” indicator visible.
5. Save the onboarding choice locally.
6. Provide Help and Install instructions in Settings.

**Production extension:** offer account creation and sign-in only when shared crew functionality is needed; do not gate basic browsing behind registration.

## 2. Explore and join

1. Open Explore from the tab bar.
2. Search or filter by category.
3. Open Details to inspect the daily action, duration, privacy, and participants.
4. Tap Join.
5. Show joined state and add the challenge to Today.
6. Open details or submit today's check-in.

**Error states:** already joined, challenge ended, invite invalid, permission denied, network unavailable.

## 3. Create a challenge

1. Open Create.
2. Enter a short title and one daily action.
3. Optionally add a description.
4. Choose category and duration.
5. Review the live preview.
6. Confirm private visibility.
7. Submit.
8. Add the challenge to Today and open its details.
9. Share an invitation.

**Validation:** title required and max 48 characters; action required and max 140 characters; description max 180; allowed durations 7, 14, 21, 30 days.

**Production extension:** the server creates the challenge and creator membership in one transaction, returns a unique invite token, and enforces privacy.

## 4. Daily check-in

1. From Today or Challenge Details, tap Check in.
2. Show the challenge title and daily action.
3. Let the member add an optional note.
4. Confirm.
5. Insert one check-in for the current local date.
6. Update challenge progress, streak, weekly totals, activity, and crew state.
7. Show clear success feedback.

**Rules:** no backdating; one check-in per challenge, member, and local day; duplicate submissions are rejected by the database unique constraint; the member's timezone controls the local date.

## 5. Challenge details and management

- Join: add current user as a member through a server-verified invite or public discovery (public discovery is out of MVP).
- Share: share the unique invitation URL using the platform share sheet or copy action.
- Leave: confirm; set membership left_at; retain historical check-ins.
- End: creator only; confirm; set challenge status to ended.
- Edit: creator only before first check-in; after progress begins, lock the goal/duration.
- Report: choose a reason, optional details, submit to a moderation queue.
- Block: stop future direct interactions and hide the blocked member's content according to the final moderation policy, including Stories linked to a shared challenge.

## 6. Crew

1. Open Crew.
2. Review active members and their recent activity.
3. Send positive kudos.
4. View the leaderboard.
5. Use optional Memory Match or Focus Sprint.
6. Invite another person.  
7. Review the sent Cheer history; each recipient can receive one Cheer from you per local day.

The preview uses sample crew members and scores; production must load only members the viewer is permitted to see.


## 7. Stories on Today

1. Open Stories from the Today rail. In the signed-in product, the feed contains only Stories shared to private challenges the viewer actively belongs to. The browser preview may show clearly labelled sample Stories.
2. Tap **Your story** and choose **Take a photo** or **Choose from library**.
3. Review the photo, add an optional caption, and select one active private challenge. A Story cannot be published without choosing a crew.
4. Publish; resize the photo before storing it and keep photo bytes outside the main app-state record. Allow up to 15 MB input and 10 posts per rolling 24-hour period in the preview.
5. View Stories full-screen with segmented progress, automatic advancement, and previous/next navigation.
6. Mark a Story as seen; distinguish unseen and seen rings.
7. Send a Cheer from a friend's Story using the same one-per-recipient-per-local-day rule as Crew.
8. Delete your own Story at any time. Expired Stories are removed from the feed after 24 hours.

**Preview boundary:** Stories, photos, views and Cheers are local to the current browser/device. The local preview stores photos in IndexedDB; it does not upload or synchronise them. The production schema defines private Storage, row-level policies tied to the selected private challenge, bidirectional block checks, a 24-hour expiry, and a trusted cleanup operation. These backend changes still need to be applied to the live Supabase project.

## 8. Profile and settings


Profile:
- Edit display name, username, and optional bio.
- View check-ins, streak, joined challenges, achievements, and recent activity.

Settings:
- Change theme and locale.
- Toggle reduced motion.
- Set reminder preferences.
- Set profile visibility preference.
- Open installation instructions and Help.
- Reset only local demo data in preview.

Production:
- Account security, privacy settings, export/delete account, notification permissions, and server-side enforcement must be added.
- Account deletion must be discoverable in-app wherever account creation is offered.

## 9. Focus Sprint and Memory Match

Focus Sprint:
- Choose 15, 25, or 45 minutes.
- Start, pause/resume, reset, and finish.
- Timer stops when the dialog is closed.
- The preview timer runs locally and is not a background notification.

Memory Match:
- 12 cards, six pairs.
- Open two cards; matching pairs stay revealed; non-matches close after a short delay.
- Track moves and matched pairs.
- Restart or close at any time.

## 10. Safety and moderation

- Challenges are private by default.
- A user can report a challenge and block another member in the production version.
- Reports create a server-side moderation record with status, reviewer, and timestamps.
- Moderation policy, appeal path, and response ownership must be defined before public discovery or open invitations.
- Avoid exposing email addresses, private notes, or exact location in crew surfaces.
