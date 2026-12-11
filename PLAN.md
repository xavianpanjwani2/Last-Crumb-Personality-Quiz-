# PLAN / STATE (source of truth for any session resuming this project)

Goal: "Which Crumb Are You?" quiz for Last Crumb, live on Vercel by 6:00 AM ET Dec 3 2026.
Live URL (expected): https://last-crumb-which-crumb.vercel.app  (Vercel team team_vLHMmo6inYVHYUFD8lfmkgYw, project prj_a58QbM4XZIe2C0LN6AXcio4QOt3b, SSO off)
Branch: claude/magical-wozniak-a3o5yh (push only here; no force-push). Commit trailer: Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>

## Hard limits
- ElevenLabs hard stop 40,000 credits total (26,751 used at 11:50PM + ~5,820 cookies). Check account_get_usage. No overage.
- Only this repo + the one Vercel project. No other Vercel projects/domains/DNS, no email/calendar/Drive/Notion/Slack writes, no public posting, no secrets in repo, no unvetted downloaded skills.
- No data collection in quiz. Liquid Death art/partnership excluded. No deck stats/team names/strategy copy.
- Layout rule: visuals never overlap headline text unless deliberate; consistent spacing. Fail QA on any overlap.

## Spec (PRD summary)
Next.js 15 App Router, mobile-first, desktop presentation split layout. Case-file style (black grain, taped polaroids, red Xx, gold mono labels, heavy white sans headline + serif italic).
Screens: Landing (Case file, "The final clue is the first bite", Open the case file) -> Q1-Q6 (Clue n of 6, progress, Back) -> optional follow-up after Q3 (removable) -> analyzing beat -> CASE CLOSED result (personality + matched cookie photo/notes/why) -> store CTA + offer placeholder, share card (downloadable), copy link, retake, hidden demo reset (long-press logo).
Personalities: First Bite, Connoisseur, Showstopper, Host. Winner = top score; ties by Q6 then Q1. Cookie by Q1 answer per grid in content.ts.
Cookie grid (Q1: Familiar / Never tried / Dramatic / Share):
 First Bite: Netflix And Crunch / Donkey Kong / Not Today Mr. Muffin Man / Netflix And Crunch
 Connoisseur: The O.G. / Maca Damn Ia / The Madonna / The O.G.
 Showstopper: Everything But The Candles / What The Velvet / The Floor Is Lava / Everything But The Candles
 Host: When Life Gives You Lemons / The James Dean / S'mores Sans Campfire / S'mores Sans Campfire
Events (local only): quiz_started, question_answered, quiz_completed, result_viewed, result_shared, result_link_copied, store_cta_clicked, offer_redeemed, quiz_restarted.
Sound: off by default, toggle; all flows work without it.

## Assets already in repo
- public/cookies/*.webp : 12 core cookies, 1536px RGBA (og, birthday, madonna, lemon, lava, macadamia, james-dean, velvet, muffin, netflix, smores, donkey)
- brand/deck/: case-bg-street-cookie.jpg, paper-cream-torn.jpg, case-bg-detective.jpg
- brand/tokens.css, brand/fonts/, brand/site/images/, brand/photos/
Flavor names: O.G.=Chocolate Chip; Everything But The Candles=Birthday Cake; Madonna=Peanut Butter; When Life Gives You Lemons=Lemon Bar; Floor Is Lava=Chocolate Lava; Maca Damn Ia=Salted Caramel Macadamia; James Dean=Cookies & Cream Milkshake; What The Velvet=Red Velvet; Not Today Mr. Muffin Man=Blueberry Muffin; Netflix And Crunch=Cinnamon Toast Crunch; S'mores Sans Campfire=S'mores; Donkey Kong=Banana Cream Pie.

## Timeline (ET) and status  (update status lines as you go)
- [ ] 12:30AM Phase1 finish: Goldbelly cookies (optional), SFX/music (optional, cap 3,000 credits), first Vercel deploy
- [x] 12:30-2:00 scaffold /quiz, content.ts, scoring tests (DONE 12:20AM, 7 tests pass, build passes)
- [ ] 2:00-3:30 all screens, motion, share card, sound toggle
- [ ] 3:30-4:30 Playwright QA at 360x640, 390x844, 768x1024, 1440x900; fix
- [ ] 4:30 feature freeze
- [x] production deploy live (aabc242) and QA passed on prod
- [ ] re-deploy to production after any later commit, public/qr.png, HANDOFF.md
- [ ] 5:40 live-link check; redeploy last good build if broken

## FAIL-SAFE (plan B)
If primary session is not progressing, a backup fresh session reads this file + git log and continues. Priority order if time is short:
1. A working, deployed /quiz (landing + 6 Qs + result + retake) beats every extra. Cut: music, SFX, follow-up, Goldbelly cookies, share-card polish.
2. Never leave the live URL broken. Last good build must stay live.
3. If Vercel project is not Git-linked, deploy with create_deployment (files) or gitSource.
4. Write HANDOFF.md with live link and what is missing.

## Vercel link status (verified 12:05AM)
- Project last-crumb-which-crumb IS linked to github xavianpanjwani2/Last-Crumb-Personality-Quiz-. Every push deploys automatically (no connector needed).
- Production branch is `main`; we only push claude/magical-wozniak-a3o5yh, so pushes create PREVIEW deployments (public, SSO off). Preview URL pattern: last-crumb-which-crumb-git-<branch>-xavianpanjwani1-8361s-projects.vercel.app
- LIVE (done 12:40 AM ET): production deployment dpl_EPdyFrUiYj5n5icxkMU4tYCALXTa (commit aabc242) serves https://last-crumb-which-crumb.vercel.app/quiz, HTTP 200, no login, e2e QA ALL PASSED against it.
- To ship a newer build: push to the work branch, wait for READY preview, then Vercel create_deployment with requestBody {name, project, target:"production", deploymentId:<preview id>} (request_promote only accepts production-target deployments). Rollback = same call with dpl_EPdyFrUiYj5n5icxkMU4tYCALXTa.
- Latest deployment is ERROR only because the repo has no Next.js app yet. It should go green once /quiz app (package.json, app/) is pushed.

## Mystery pass (12:55 AM ET)
- New synthesized sound design (drone bed + minor-key bells + knock/paper/tension/reveal cues), fog/lamp/dust atmosphere, develop-in headlines, dealt answers with strike-through beat, silhouette scan then developed cookie on result, new share card.
- Result CTA links to https://lastcrumb.goldbelly.com/the-core-collection-12-pack (all 12 flavors; no per-flavor pages exist). Add deep links in SHOP_URL in lib/content.ts.

## Case-file revision (Dec 3) — dossier follow-up
Source: master follow-up dossier + 9 reference stills (now in `public/reference/*.webp`, full + `-sm`).
Done (static, 0 credits): intro (`components/Cinematic.tsx` Intro, still crossfade, skippable, ~2.3s mobile / 3.6s desktop,
first visit per session only), final reveal (Reveal, ~1.7–2s, "EVIDENCE VERIFIED" -> seal pulse -> flap -> "CASE CLOSED"),
three-cookie result (`TRIO` / `trioFor` / `TRIO_COPY` in `lib/content.ts`; primary result unchanged), store CTA primary and
Goldbelly secondary, fog/lamp/dust/backdrop-blur removed, X-stamp touch answers, 14–18px gutters + safe-area, soft sound
(`lib/sound.ts`: tap/paper/open/seal/shutter only, off by default, no ambience). QA (`qa/qa.js`) passes at 320/360/375/390/414/768/1440.
Cinematic contract: base CSS = end state; failsafe timer always finishes; tap/Esc/Enter/Space skips; reduced motion = 0.9–1s static.
Video plan (ElevenLabs, Veo 3.1 Fast, 4s, 1080p, audio off ~2,424 credits/clip): intro 16:9 + 9:16, reveal 16:9 + 9:16,
envelope->Exhibit A 16:9. Start/end frames = the reference stills. Credit cap raised to 60,000 total (32,571 used at start of this phase).
Videos are an enhancement only: stills stay as poster/fallback.

### Video phase (done Dec 3)
3 clips generated with Veo 3.1 Fast, 4s, 1080p, silent, start+end frames = reference stills (ElevenLabs flow 1nQSuugTb3sYwwDBMhqG):
intro (crumpled -> landed), reveal (sealed -> open card), transition (open card -> Exhibit A on NY plate). 3 x 2,424 = 7,272 credits
(account ~39,840 used of the 60,000 cap, 131,000 plan limit). Encoded to `public/video/{intro,reveal,transition}-{md,sm}-v1.mp4` (1.7MB total).
Wiring: `components/Cinematic.tsx` plays clips only if ready within ~0.7–0.9s (not reduced-motion, not save-data); otherwise the still timeline.
Reveal clip is prefetched after clue 3. Mobile uses the same 16:9 clips in the 128vw frame (no separate 9:16 generated); transition clip is desktop-only.
To refresh a clip: re-encode to a new `-v2` name, update `clipSrc` (cache is immutable).
Known: reveal clip has a brief red drip/odd flap edge mid-open (visible only at 1x; clip plays 2.5x).

### iPhone fix (Dec 3, after device test)
Cause: iOS Safari ignores `preload` and never fires `canplay` until `play()` runs, so the video was gated forever and the still fallback ran; the
abbreviated "tail" path also fired on rejected autoplay. Now: call `play()` immediately, trust only the `playing` event (1.5s intro / 1.2s reveal window),
else run the FULL still timeline. Intro plays on every fresh load (not on retake/resume/share link). Reveal clip is cache-warmed with fetch() after clue 3.
`/quiz?debug=1` shows which path ran on-screen. iPhone layout pass: smaller landing hero, bottom padding for Safari's floating bar, logo box removed
(mix-blend-mode: lighten), cine frame 114vw so the open-card seal isn't clipped. QA covers 320–430 + autoplay-rejection fallback.
