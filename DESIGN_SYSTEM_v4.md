# CheckInCrew Design System v4.0

## Product principles
- Make small wins feel rewarding without shaming users for missed days.
- Keep the interface social, energetic, and friendly.
- Use readable hierarchy and strong visual imagery, not empty gradient blocks.
- Every interaction should have a clear state: idle, hover, pressed, selected, disabled, success, or error.

## Brand
- Product: CheckInCrew
- Tagline: Show up. Level up. Together.
- Primary visual: purple CC friends logo, dark cosmic atmosphere, photo-led challenge cards.

## Themes
1. Midnight — signature violet.
2. Aurora — cool teal.
3. Sunset — warm coral.
4. Sakura — soft rose.
5. Ocean — deep blue.
6. Forest — emerald green.
7. Daylight — bright neutral palette.

Theme tokens include `--accent`, `--accent-strong`, `--accent-rgb`, `--accent-soft`, and `--accent-glow`. All primary actions, focus states, progress, and selected states should use these tokens.

## Typography and spacing
- Primary type: system UI / Inter fallback.
- Desktop H1: 38–56px; body: 14px; section heading: 20px.
- Mobile H1: 32–42px; body: 12px.
- Standard radii: 12px controls, 18–23px cards, 25px hero/modal.
- Buttons have a minimum 44px height; navigation targets remain comfortably tappable.

## Iconography
- One SVG outline family with 2.15px strokes and rounded caps/joins.
- Main navigation icons use a 36px color-tinted tile; mobile uses 30px tiles.
- Category/achievement emoji are reserved for expressive content, not system navigation.
- Icon-only controls must have accessible names and tooltips/labels.

## Image direction
- Four custom backgrounds: Solo mountain, Crew run, Duel arena, Focus desk.
- Images are used as contextual card art with dark gradient overlays to preserve text contrast.
- Avoid using busy imagery behind long copy or form fields.
- Explore and active challenge cards use the same image-overlay language.

## Motion language
- Page enter: 300–340ms, subtle vertical fade.
- Cards: 3–4px lift, mild image zoom, border glow.
- Buttons: subtle press scale and restrained highlight sweep.
- Success: brief check-in pop and small confetti burst.
- Memory: card flip and match-pop.
- Reduced-motion preference disables all decorative animation and smooth scrolling.

## Screens audited
- Home: hero, stats, active challenges, leaderboard, activity.
- Explore: search, category filters, image cards, details modal, demo join.
- Play: Solo, Crew, Duel, Focus, mini-games, roadmap cards.
- Create: form, category, duration, icon selection, live preview.
- Profile: identity and local profile editor, personal stats, achievements, weekly rhythm, recent activity, completed challenge history.
- Settings: language, theme gallery, motion, notification preferences, privacy, about/help.
- Global chrome: sidebar/mobile nav, top bar, profile menu, notifications, invite modal, toast, focus styles.

## Responsive behavior
- Desktop: full sidebar; 4-column mode grid where space allows; 3-column explore grid.
- Tablet: 2-column mode grid; condensed settings gallery.
- Mobile: bottom navigation, stacked gameplay and content, two-column stats, single-column explore cards on narrow screens.

## Current boundaries
The prototype has local demo interactions only. Real accounts, live multiplayer, server validation, notifications, moderation and cross-device preferences require backend implementation.
