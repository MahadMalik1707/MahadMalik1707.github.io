# Portfolio site: working notes for Claude

Static site on GitHub Pages (no framework). Pages are **generated**: edit `tools/build.py`, then run
`python3 tools/build.py .` from the repo root. Never hand-edit the generated `*.html` files.
Bump `V = "..."` in `tools/build.py` whenever CSS/JS changes so browsers load the new files.

## Standing rule: every schematic gets interactive hotspots
Whenever a new AutoCAD (or other) schematic is added to the site, make it interactive like the
optical link and motor control drawings:

1. Render the drawing area of the PDF to a PNG (`pdftoppm -r 300` with a crop to the drawing area) in `assets/`,
   and keep the full PDF in `assets/` for the "Open the full title-blocked PDF" link.
2. In `tools/build.py`, use `<figure class="schem reveal" data-schem="KEY">` containing
   `<div class="schem-stage">` (the `<img>` plus one `<button class="hs" data-part="TAG">` per component, positioned with
   left/top/width/height in **%** of the image; add `class="hs rail"` for supply/return rails) and an empty `<div class="schem-panel">`.
   Give each component button an `<i></i>` child (the pulsing marker) and an `aria-label`.
3. Add `SCHEMATICS.KEY` to `schematic.js`: for each tag, `name`, `part` (part/catalog number), `job` (what it does in this
   circuit) and `pins` as `[pin, wire number, connects to]`. Rails take `rail: true` and an optional `label`.
   Only state what the drawing, BOM or the owner's code/notes show; don't invent pin numbers or values.
4. Tag BOM rows with `<tr data-tag="TAG">` inside an element with `data-bom="KEY"` so the row and the drawing highlight together.
5. Load `schematic.js` on that page (the page's scripts entry in `tools/build.py`).
6. Check alignment by screenshotting with `.hs{border-color:red}` added, then hover a part and check the panel.

## Other conventions
- Don't show the laser pin number or a knob-press reset for the optical link (owner's request).
- Measured data must be labelled as measured; simulations, estimates and models must say so on the page.
- The owner's phone number must not appear anywhere on the site, including the resume PDF.
- Publish to `main` (the live site) only after the owner says "push it"; otherwise push to the `redesign` preview branch.
