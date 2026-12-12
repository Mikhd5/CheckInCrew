# CheckInCrew Design System v5.0 — Real Photo Edition

## Visual direction
- Use real editorial/lifestyle stock photography for challenge, category and game-mode panels; no AI-generated photo backgrounds.
- 23 distinct Pexels photo IDs are assigned to 23 separate visual placements across Home, Explore, Play, game cards, roadmap, Profile and Create. Avoid reusing a photo ID for another placement.
- Keep text readable using component-specific dark scrims, controlled crop positions and a consistent card radius/border system.
- Use remote Pexels CDN URLs in this preview only. Production must self-host responsive AVIF/WebP derivatives in `assets/photos/`.

## Icon direction
- Category art uses custom duotone SVG pictograms instead of emoji badges.
- Play mode icons use clear outline SVGs on restrained glass tiles.
- Quick Quiz and Focus Sprint use detailed dual-tone SVG icons.
- Memory Match uses a branded CC back and six unique SVG faces: book, spark, bolt, leaf, target and trophy.
- SVGs remain crisp at all resolutions and include accessible labels on interactive cards.

## Motion
- Image cards use subtle hover zoom on desktop and a small lift.
- Mode cards use a restrained image scale, not large parallax.
- Memory cards use a 3D flip, reveal icon and matching success feedback.
- Reduced-motion preferences are respected through the existing `body.reduce-motion` and `prefers-reduced-motion` rules.

## Photography policy
- Use real photography with natural light and plausible detail.
- Avoid generated/AI-looking scenes, repeated photos, obvious stock collage compositions and busy imagery behind long copy.
- Keep photos as decorative backgrounds; all essential challenge information remains real HTML text.
- See `PHOTO_CREDITS.md` for the source inventory and licence note.

## Production gate
The preview currently loads image files directly from Pexels CDN. Before public launch, self-host optimised images, test all images in deployed staging, confirm focal crops on mobile/desktop, and retain the licence/rights review. Do not imply endorsement by any identifiable person in a photo.
