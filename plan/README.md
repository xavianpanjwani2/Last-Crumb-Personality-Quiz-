# Last Crumb 2027 plan visuals

`index.html` is a single-file prototype (open it in a browser). It has the Investment and Measurement visuals, a toggle, hover/tap reveals, and a presentation mode (button, or add `#investment&present` / `#measurement&present` to the URL; Esc exits, arrow keys switch).

- `exports/` holds the 16:9 PNGs (3840 x 2160) and vector PDFs (1920 x 1080) for each visual.
- `export.mjs` regenerates the exports and `qa.mjs` runs the layout and contrast checks (`NODE_PATH=$(npm root -g) node qa.mjs`).
- Fonts: Neue Montreal (brand), falling back to Helvetica Neue / Arial. No letter-spacing or global uppercase.
- Editing copy: all text is plain HTML in `index.html`. Bar widths are proportional to the $2M ceiling.
