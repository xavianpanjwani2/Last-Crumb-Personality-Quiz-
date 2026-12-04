# THE XX ROUTE — Last Crumb foldable campaign map

Original Last Crumb artifact. Not an MTA map: no MTA logo, type, colors, geometry or station names.
Built from the approved assets only: Last Crumb wordmark, double-X mark, smiley mark (`assets/`),
brand fonts Neue Montreal + Schotis (`brand/fonts`), brand palette (`src/data.mjs`).

## Run
```bash
cd map
NODE_PATH=$(npm root -g) node build.mjs   # writes out/*.html, *.png, *.pdf
NODE_PATH=$(npm root -g) node qa.mjs      # fold / margin / copy / branding checks
```

## Where to edit
`src/data.mjs` is the single source for station copy, coordinates, route paths, colors and panel
sizes. `src/art.mjs` holds the components (cover, back, index panels, how-to, glance, map layer,
skyline, guides). All type is live SVG text. Raster is used only for approved assets, the engraved
skyline art (AI-generated illustration, no text/logos in it) and a grain tile.

## Format
Six-panel accordion. Each panel 4.25 × 8.5 in. Open sheet 25.5 × 8.5 in, plus 0.125 in bleed
(25.75 × 8.75 in at export). Folds at x = 4.25, 8.5, 12.75, 17.0, 21.25 in.
Nothing important within 0.25 in of a fold or edge (checked by `qa.mjs`).

### Panel order
Inside (left → right): 1 How to read + legend · 2–5 map · 6 route at a glance + closing line.
Outside, with the sheet flipped left ↔ right: Back cover · 5 · 4 · 3 · 2 · Front cover.
Outside panels 5–2 carry the seven-stop index over the engraved skyline.

Fold: accordion (alternate valley / mountain). With the outside face up, the front cover sits on the
right-hand end; folding it in leaves the cover on top and the back cover underneath.

## Outputs (`out/`)
- `cover-reference.png` high-res cover (300 dpi) · `cover-folded-mockup.png` folded mockup
- `outside-spread.png` · `inside-open-map.png` (150 dpi previews)
- `outside-fold-guides.png` · `inside-fold-guides.png` fold-guide overlays (panel numbers, bleed, safe zones)
- `print-outside.pdf` · `print-inside.pdf` print-ready, guides hidden, 25.75 × 8.75 in with bleed
- `fold-test-50pct.pdf` tabloid 17 × 11 in sheet printed at 50 % for the hand-fold test

## PDF-safety note
The skyline is pre-blended into one flat image (`python3 -I tools/composite-skyline.py`) and the coastlines are baked vector paths, so the print PDFs use no SVG masks or filters and render the same in Acrobat, Preview and Chrome. Re-run the composite script if you swap the skyline art.

## Open items
- QR on the back panel points at the live quiz prototype. Dossier says to label it a placeholder until the URL is approved (it is labelled).
- Skyline art is upscaled to 2560 px wide (about 150 dpi across two panels). Fine for a first print; upscale again for large format.
- Icons (water tower, bridge, cookie) are AI-generated engravings (no text/logos), cut out with a luminance mask.
- Paper fold test and 100 % print preview are for a person with a printer; see `fold-test-50pct.pdf`.
