# Parah OS — Intelligence

A prototype **competitive-intelligence & review-mining workspace** for [Parah Group](https://www.parahgroup.com/), built as a client-facing demo for **Salt & Stone**.

It demonstrates the product vision: an always-on layer that, per client, **scans** competitors, **mines** customer reviews, **detects** patterns, **generates** ICE-ranked CRO test ideas, and tracks **what was launched and what it returned** — every recommendation traced to its source.

> **Status:** Prototype workspace using sample Salt & Stone category intelligence. Real, sourced facts where available (pricing, products, reviews, the Advent acquisition); revenue/projection figures are illustrative. Automation scope pending — the "live scan" loop is simulated in this build.

## What's here

```
index.html        ← the deliverable: a single, fully self-contained file
build/            ← source + tooling to regenerate index.html
  index.html        editable source (Tailwind via CDN, vanilla JS)
  tailwind.config.js
  input.css
  assemble.mjs      compiles Tailwind to static CSS + inlines fonts (base64)
  prerender.mjs     bakes JS-rendered content to static HTML (no-JS resilient)
  package.json
```

`index.html` at the repo root is **100% self-contained** — no internet, no build step, no dependencies. Open it in any browser (desktop recommended). It works offline and inside no-JS previews (email/Drive), and is mobile-responsive.

## Highlights

- **Mission Control home** — portfolio signals, how-it-works pipeline, focus areas
- **Salt & Stone workspace** — Executive Snapshot (with projected impact + analyst POV), "What changed since last scan", Customer Voice (sentiment + themes + verbatim), Competitive Intelligence (positioning map, strength heatmap, hero-product & PDP teardown), CRO Action Queue (ICE ranking, funnel coverage, evidence trails), Test History (track record), Reports & Briefs (client call brief + print-to-PDF deliverables)
- **Brand**: monochrome base + Parah electric blue `#2f6bff`; Inter + JetBrains Mono

## Rebuilding

The root `index.html` is generated from `build/index.html`:

```bash
cd build
npm install
npx tailwindcss -c tailwind.config.js -i input.css -o out.css --minify
node assemble.mjs      # → build/final.html (self-contained)
node prerender.mjs     # → build/prerendered.html (pre-rendered + progressive enhancement)
cp prerendered.html ../index.html
```

Edit `build/index.html` (where Tailwind classes resolve at runtime via the CDN), then re-run the three steps so the static styles/content stay in sync.

---

Parah · Conversion Intelligence · prototype
