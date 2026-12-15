# Miami Night Out — p5.js Stage Engine (Stage 1)

Modular p5.js stage engine recreating the 3 blueprint scenes (`CLUB`, `BEACH`, `ROOFTOP`), deterministic beat clock, 10-move IK stick-figure crew, bar-slot critters, cameo slots, and progressive looseness—with clean hooks for Stage 2 (live CDJ comms) and Stage 3 (preproduction Image + JSON worlds).

## File Layout

- `index.html` — App shell loading p5.js and stage modules.
- `manifest.json` — Shallow scene/world template (`CLUB`, `BEACH`, `ROOFTOP`), normalized zones, palettes, critters, cameo slots, and `trackCueMaps` schema.
- `clock.js` — Deterministic master clock (`bpm`, `beatPhase`, `beatInBar`, `totalBars`), Beat 1 snap, `manualOverride` gate, and CDJ timeout fallback.
- `manifest.js` — Shallow JSON validation, safe partial merge, image+JSON world hot-swap, and cue lookup.
- `dancers.js` — 2D IK solver, 10 moves, `PATTERN` / `UNISON HOUSE` / `SWAP`, `triggerRandomDance()`, progressive `looseness` (`0.0–1.0`), and `cameoSlots`.
- `stageRenderer.js` — Procedural renderers for `CLUB`, `BEACH`, and `ROOFTOP` (plus Stage 3 `mode: "image"` backdrop rendering) and bar-slot critters (`BIRD`, `FISH`, `CRAB`, `DRONE`, `OWL`).
- `uiControls.js` — Responsive pill HUD for Mac & iPad touch/mouse.
- `sketch.js` — p5 lifecycle wiring and `window.StageAPI` entrypoint.

## Running Locally on macOS

```bash
cd /Users/domhome/.gemini/antigravity/scratch/miami-night-out
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser. (Opening `index.html` directly also works using the embedded default manifest.)

## Stage 3 Image + JSON World Drop-In Format

Pair an AI-generated backdrop image with a shallow JSON payload via `manifest.json` or `StageAPI.ingestPayload(...)`:

```json
{
  "worldId": "MIAMI_PALMS",
  "label": "MIAMI PALMS",
  "mode": "image",
  "imageRef": "assets/miami_palms.png",
  "floorYFrac": 0.80,
  "horizonYFrac": 0.54,
  "palette": {
    "bg": [10, 8, 22],
    "primary": [0, 240, 255],
    "accent": [255, 195, 35],
    "dancerStyle": "neon"
  },
  "critters": ["BIRD", "DRONE", "NONE"],
  "cameoSlots": [
    { "id": "cameo-left", "xFrac": 0.11, "yFrac": 0.80, "scale": 0.72 }
  ]
}
```
