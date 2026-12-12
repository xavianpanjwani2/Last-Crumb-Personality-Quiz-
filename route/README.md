# THE XX ROUTE — 17×11 in Z-fold souvenir (handout)

Rebuilt from scratch for the capstone takeaway. Run: `PW_PATH=$(npm root -g)/playwright node build.mjs` (after `python3 tools/prep.py`).

## Files (out/)
- `xx-route-print.pdf` — **print file.** 2 pages, exactly 1224×792 pt (17×11 in landscape). No bleed / marks / guides. Has the QR.
- `xx-route-print-NO-QR.pdf` — identical, QR removed (fallback).
- `xx-route-proof.pdf` — proof only (A/B/C labels, magenta creases at 408/816 pt, cyan 0.25 in safe zone). Do not print for the run.
- `preview-page1-150dpi.jpg`, `preview-page2-150dpi.jpg` — flat previews.

## How it prints
- Page 1 = reverse spread (C-reverse FRONT COVER | B-reverse skyline reveal | A-reverse). Page 2 = map spread (A | B | C).
- Duplex: **flip side-to-side (short-edge binding)** so both sides are upright. Run ONE sheet first and confirm the cover is on the back of the map's C panel.
- Fold: accordion Z-fold at 5⅔ in and 11⅓ in. Closed front = cover; closed back = QR panel (map panel A).
- 11×17 paper, color, double-sided, 100 % / actual size (no "fit to page"). 32 lb smooth laser if offered.

## Type
Matches the capstone deck: Neue Montreal Bold (headlines; synthetic bold from the Medium brand file), IBM Plex Mono Bold (gold, wide-tracked labels + red stop numbers), Lora Italic (supporting lines), gold hairline rules, red "TAKE THE QUIZ" pill, and the deck's THE Xx FACTOR lockup on the back cover. Red is #d83927 throughout.

## Verified (digital)
- Both pages 1224×792 pt; fonts embedded (Neue Montreal, Schotis); one uniform scale per image, no stretching.
- All text ≥ 0.25 in from both creases and trim (`tools/safe.mjs`).
- QR (v4, 4-module quiet zone, 1.58 in incl. zone) decodes to `https://last-crumb-which-crumb.vercel.app/quiz` from the 300-dpi render and a 90-dpi downsample. Vector, never traced or enhanced.
- Effective resolution: skyline panorama ≈ 431 ppi (Topaz 2×, see below); cover landmark 300 ppi (native source); wordmark ≈ 480 ppi; bridge engraving ≈ 308 ppi; Xx and all map linework are vector.

## Xx mark
`assets/xx-mark.svg`, `assets/xx.json`: potrace vector of the red Xx isolated from the supplied *Double X* file (which is a raster inside an SVG). Shape overlap with the source mask 99.55 %. Fill `#d83927`. No generative model touched it.

## ElevenLabs
One enhancement: **Topaz Image Upscale v2, Standard V2, 2×** on `map/assets/skyline-1.png` (2560×1440 → 5120×2880), 242 credits (~$0.04). Compared against the original at print scale: same architecture, windows, cables; sharper hatching. Kept. Flow: AwxEVqdHlctMxPeBEMKT. Not used on QR, logos, text or assembled art. Original retained at `map/assets/skyline-1.png`.

## Still needs a human
- One physical proof on real stock: dark-detail legibility, toner cracking at the creases, which side faces out, phone scan of the printed QR on two phones.
- Canva: **pending.** This sandbox cannot upload to canva.com (network block), so no native Canva file was created. Editable source = `build.mjs` + `assets/`.
- Prices: no FedEx quote was obtained. Use the planning table (estimates, not quotes): 10 maps $30–42, 15 $44–61, 20 $57–80, 30 $84–118 (assumes $2.50–3.50 per double-sided color 11×17 sheet + one proof + NYC tax). Ask the store for the one-sheet price before running. No order or charge was made.
- The production quiz at that URL is still the earlier version until the new Xx Factor quiz is promoted.

## LETTER tri-fold version (8.5 x 11 in sheet)
`build-letter.mjs` -> `out/xx-route-letter-print.pdf` (2 pages, 792 x 612 pt = 11 x 8.5 in landscape), `-NO-QR`, `-proof`. Z-fold, three 3 2/3 in panels, creases at 264 / 528 pt. Re-laid out (not scaled) so body copy stays >= 13.5 px (~10 pt). Same copy, QRs, art. Duplex: flip on short edge. Printers leave an unprintable ~0.17-0.25 in edge on letter stock: ask for borderless/full-bleed or accept a thin white edge.
