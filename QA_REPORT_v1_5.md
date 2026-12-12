# CheckInCrew QA Report — v1.5 Real Photo Edition

## Static checks
- Five locales and seven themes remain in the prototype.
- Six app pages and the existing interaction IDs are retained.
- 23 unique Pexels CDN photo IDs are used across 23 image placements.
- No references remain to the removed generated `assets/backgrounds/*.webp` images.
- Explore category badges now use custom SVG art.
- Memory Match uses six SVG icon faces and a CC back; no arbitrary Unicode game glyphs remain in the memory deck.
- Pexels source/photographer inventory is provided in `PHOTO_CREDITS.md`.

## External network limitation
The code execution environment could not resolve external image hosts, so the actual Pexels image transfers could not be visually confirmed from this container. The image URLs were grounded through Pexels search/page results. The prototype loads them remotely and therefore requires internet. For a production release, download and self-host optimized images, then run screenshot and mobile crop checks on a connected staging deployment.

## Still a prototype, not production backend
- Authentication and user profiles are local-demo state.
- Online matchmaking, real-time multiplayer, persistent user data and server-side ranking are not connected.
