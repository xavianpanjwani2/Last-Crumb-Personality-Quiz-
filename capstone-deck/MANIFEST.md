# Capstone rebuild — slides 3–6: asset / source manifest

Deliverables (in `out/`): `LastCrumb_Capstone_Slides_3-6.pptx` (editable, 4 slides, native click builds, speaker notes) and `LastCrumb_Capstone_Slides_3-6.pdf` (static preview; shows every build in its final state).

## External images
None. No images were downloaded from the web, so there are no external URLs or licenses to record.

## Images used (all already in the deck / project brand kit)
| Slide | Object | Source |
|---|---|---|
| 3 | `slide03_cookie_hero` | `public/cookies/og.webp` (Last Crumb OG cookie, 1536 px transparent cutout), recolored/shadowed, bleeds off right edge |
| 6 | `slide06_tasting_image` | Fabrik DUMBO tasting photo already embedded in the current deck's slide 6 (table shot), cropped, brightness −12% |
| 4 | `slide04_williamsburg_storefront`, `slide04_manhattan_bag_icon` (assets/slide04_manhattan_bag_outline.png) | Storefront: `brand/photos/last-crumb-storefront.png`, cropped (a rendered mock-up, not a photo). Bag icon: white outline shopping bag drawn in PIL with the real circle face mark `brand/site/images/mark-face.svg` rasterized in the middle (illustrative). No web images used. |
| 5 | `slide05_storefront_scene` | AI-generated: ElevenLabs gpt-image-2.5-sunburst flat illustration (brand palette on black), cropped; full original `assets/src-slide05-scene-elevenlabs-full.png`. Window copy in the image was written by the model. No web images. |

Gap: there is no competitor-store observation photography in the deck or project. Slide 6's right panel is an editable 17-tile contact sheet (`slide06_ethnography_store_01…17`) with "17 stores · 7 brands". Drop real store photos over the tiles when available.

## Facts and numbers (copied from the current deck / brief)
Williamsburg +15% foot traffic vs. 2026; Manhattan 40 → 120 average daily shoppers per store, Q1 to Q4 2027; survey 400 respondents; focus group 5 participants, September 17; 50+ attendees, two sessions, Fabrik DUMBO, November 3; 7 brands, 17 stores. Nothing invented. Connective wording (not facts): slide 5 captions "Reading the category" and "Direct observation in New York stores"; slide 4 closing line; slide 3 chip words VISIT / TRY / RETURN come from the brief.

## Fonts
Neue Montreal (headings/body, bold), IBM Plex Mono (labels), Lora Italic (serif accent), as in the current deck. Install them on the machine that opens the PPTX; Neue Montreal is licensed and lives in `brand/fonts/`.

## Slides outside 3–6
Not touched: slides 1–2 and 7+ were not opened or modified. This file contains only the four rebuilt slides — paste them over the old 3–6.

## Builds (click order)
- 3: existing state → Williamsburg→Manhattan → new challenge → visit/try/return
- 4: objective 1 → 2 → 3 → bridge + Williamsburg → Manhattan → closing line
- 5: shared foundation → Gilded Apple extension → "went closer" connector
- 6: tasting → store ethnography → closing statement
Rebuild with `python3 build.py`.
