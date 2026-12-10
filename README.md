# 1nc0gn30.si

Static personal site and browser-based Unicode Braille and Bayer dither character lab with a zero-dependency JS engine.

## What It Does

- **Unicode Braille & Bayer Dither Lab (`dither-engine.js`)**: Shared zero-dependency UMD module performing `U+2800` 2x4 sub-pixel bitmask packing (`0x01`–`0x80`), Ordered Bayer 4x4 (`0..15`) and 8x8 (`0..63`) dithering, flat threshold cuts, and Sobel gradient Edge ASCII.
- **Client-Side Sources & Controls**: Supports local image uploads (`FileReader` + drag-and-drop), a built-in Sentinel portrait, procedural 3D Torus, Fresnel Rings, Cymatic, and custom Text Banner inputs with live Columns (`28–92`), Threshold (`0.15–0.85`), Contrast (`0.60–2.40`), Invert, and Wave Field controls.
- **Multi-Format Client Exports**: Copies Unicode Braille output to clipboard and exports `.TXT`, vector `.SVG`, and 2x HiDPI `.PNG` directly in the browser.
- **HiDPI 360° Character Rig**: Interactive drag-to-orbit and helical vortex morph canvas (`devicePixelRatio` up to `2x`, respecting `prefers-reduced-motion`) across 5 shaders (`Hybrid`, `U+2800 Braille`, `Bayer 4x4 Dither`, `Edge ASCII`, `3D Voxel Lattice`).
- **Dual Theme System**: Instant switching between Obsidian Gold CRT (`#040301` / `#f5b82e`) and Editorial Alabaster Vellum (`#faf8f3` / `#9a6f0b`) across `/`, `/fieldkit.html`, and `/credits.html`.

## Tech Stack & Structure

- **Languages**: Static HTML5, CSS, and zero-dependency vanilla JavaScript (UMD `dither-engine.js`)
- **Testing**: Node.js built-in test runner (`node --test`)
- **Hosting**: Static root publish (`.`) configured via `netlify.toml` and `_redirects`

| Path | Role |
| :--- | :--- |
| `dither-engine.js` | Shared UMD Unicode `U+2800` Braille, Bayer 4x4/8x8, and Sobel Edge ASCII engine |
| `fieldkit.html` | FieldKit interactive tools page (`/fieldkit`) |
| `game.html` | World of Zoth interactive page (`/game`) |
| `credits.html` | Attribution and credits page (`/credits`) |
| `404.html` | Custom static fallback page |
| `assets/` | Braille character boards, lattice/sprite JSON frames, dithered sprites, and media |
| `netlify.toml` | Static publish config (`.`), APK MIME headers, security headers, and route rewrites |
| `package.json` | Package metadata (`v4.1.0`) and `node --test` script |

## Quickstart

This is a static HTML/JS site with no build step. Serve the repository root locally or open `index.html` in a browser:

```bash
git clone https://github.com/1nc0gn30/1nc0gn30.si.git
cd 1nc0gn30.si

# Serve locally on http://127.0.0.1:8000
python3 -m http.server 8000 --bind 127.0.0.1
```

Run the Node.js test suite:

```bash
npm test
```

---

Engineered by Neal Frazier Tech ([@1nc0gn30](https://github.com/1nc0gn30)) • [NullAI Platform](https://nullai.tech)
