# Which Crumb Are You? — Handoff

**Live:** https://last-crumb-which-crumb.vercel.app/quiz (no login). QR: `public/qr.png` (adds `?src=qr`).
Repo branch: `claude/magical-wozniak-a3o5yh`. Vercel project `last-crumb-which-crumb`, Git-linked; production branch is `main`.

## Built
Landing, 6 questions, optional follow-up after Q3, analyzing, 4 results (First Bite, Connoisseur, Showstopper, Host) each with a matched real cookie, share card (PNG), copy link, store CTA, offer placeholder, retake, hidden demo reset (long-press logo 900 ms), desktop presentation layout, reduced-motion support, local-only analytics events, optional synthesized sounds (off by default). Shareable results via `?r=<personality>&c=<cookie>`.
All copy/mappings live in `lib/content.ts`. Tests: `npm test` (scoring), `qa/qa.js` (Playwright, 4 viewports).

## Caveats / decide
- **Q4 answer mapping is a judgment call** (trying it first → First Bite, surprise factor → Showstopper). Change in `lib/content.ts`.
- Offer text and store CTA (lastcrumb.com) are placeholders. No offers invented.
- Deck fonts (Neue Montreal / Schotis) not used; free substitutes (Inter Tight, Source Serif 4, IBM Plex Mono).
- Liquid Death deck art intentionally excluded. No hero video (real photos animated instead).
- No music generated; sounds are synthesized in-browser. Naughty List / Death by Chocolate cookies not added.
- Cookie photos upscaled 2x with ElevenLabs Topaz (about 32,600 of the 40,000 credit cap used).
- I could not read Claude `/usage` from inside the session; check it yourself.
- Deploy flow: see PLAN.md (create_deployment with target production).

## Dec 3 revision (case-file dossier)
- New: skippable envelope intro (first visit per session), envelope reveal replacing the old analyzing screen, three-cookie result (edit `TRIO` in `lib/content.ts`), store-locator CTA primary / Goldbelly secondary, soft off-by-default sound, no fog.
- Videos live in `public/video` (AI-generated, silent). Stills in `public/reference` are the fallback/poster. QA: `qa/qa.js`.

## v2 hardening (code pass)
- Entry animations (`rise`, `tabslide`) now start at opacity .45, so controls never look unavailable mid-transition.
- Copy link: reports real clipboard result; falls back to share sheet, then a prompt with the URL, then an honest toast.
- `COOKIES[*].status` added; `lib/content.test.ts` fails if any recommended cookie lacks name/flavor/image file/current-menu status.
- `qa/v2.js`: iPhone 14, SE-size, Pixel 7 (Chromium emulation) + landscape; keyboard-only journey, focus, 44px targets, overflow, trio hierarchy, sound off by default.
- NOT done: real iPhone Safari / real Android Chrome / WebKit runs (unavailable here), Lighthouse, new Veo 3.1 arrival/opening clips (budget decision pending). Do not claim "works on every iPhone" until a real-device pass.

## v2 video (Arrival + Opening, Veo 3.1 full, 1080p, silent)
- Frames: gpt-image-2.5 edits of landing-sealed (empty surface, blank-card end frame), 16:9 + native 9:16. Clips: Arrival (empty surface -> landed envelope), Opening (landed envelope -> flap lifts, blank card rises), each 4 s, 16:9 and 9:16.
- Site files: public/video/{arrival,open}-{md,p}-v2.mp4 (H.264 Main, no audio, faststart). Posters/stills: public/reference/{surface,sealed-p,card,card-p,surface-p}.webp (+ landing-sealed).
- Intro: NY plate fades in -> Arrival (1.3x) -> 0.2 s hold -> Opening (1.6x) -> crossfade to homepage. Reveal: landed still -> Opening (2.8x) -> CASE CLOSED stamp -> result (~2 s). Skip always works; failures fall back to the still timeline.
- Rejected takes (kept out): Opening 16:9 take 1 and 2 had the wax seal riding up with the flap / a seal-shaped blob on the flap. Take 3 is clean.
- Credits spent this pass: ~33k (images ~4k, 5 video generations incl. 2 rejected Opening takes). Not yet done: second variation of Arrival (accepted on first take after inspection).

## v3 (iPhone + polish)
- Portrait fallback image sequence (`public/seq/*-p/00..47.webp`, canvas player in `components/Cinematic.tsx`) runs when video autoplay is refused (iOS Low Power Mode). Fails over to the still timeline.
- "Case closed" is now an SVG ink stamp (`Stamp`), multiplied into the card, with slam + frame thump and a heavy `stamp` sound cue.
- Result page trimmed: no micro-label rows, no "why fit"/framing/offer placeholder. Mono labels now use the brand sans. Polaroid caption centered and larger.
- Debug: open `/quiz?debug=1` to see video / sequence / still and "video wanted".
