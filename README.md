# 1nc0gn30.si

Static personal hub for `1nc0gn30` (`@1nc0gn30`, Neal Frazier Tech / NullAI Platform) and client-side Unicode `U+2800` Braille & Ordered Bayer 4x4/8x8 dither character lab with a zero-dependency JavaScript engine.

## What It Does

- **Unicode Braille & Bayer Dither Lab (`dither-engine.js`)**: Shared zero-dependency UMD module performing `U+2800` 2x4 sub-pixel bitmask packing (`0x01`–`0x80`), Ordered Bayer 4x4 (`0..15`) and 8x8 (`0..63`) dithering, flat threshold cuts, and Sobel gradient Edge ASCII.
- **Client-Side Sources & Controls**: Supports local image uploads (`FileReader` + drag-and-drop), a built-in Sentinel portrait, procedural 3D Torus, Fresnel Rings, Cymatic, and custom Text Banner inputs with live Columns (`28–92`), Threshold (`0.15–0.85`), Contrast (`0.60–2.40`), Invert, and Wave Field controls.
- **Multi-Format Client Exports**: Copies Unicode Braille output to clipboard and exports `.TXT`, vector `.SVG`, and 2x HiDPI `.PNG` directly in the browser.
- **HiDPI 360° Character Rig**: Interactive drag-to-orbit and helical vortex morph canvas (`devicePixelRatio` up to `2x`, respecting `prefers-reduced-motion`) across 5 shaders (`Hybrid`, `U+2800 Braille`, `Bayer 4x4 Dither`, `Edge ASCII`, `3D Voxel Lattice`).
- **Dual Theme System**: Instant switching between Obsidian Gold CRT (`#040301` / `#f5b82e`) and Editorial Alabaster Vellum (`#faf8f3` / `#9a6f0b`) across `/`, `/fieldkit.html`, and `/credits.html`.
- **Interactive Shell & Ecosystem Directory**: Press `` ` `` for the in-browser shell (`neofetch`, `ls`, `zoth`, `autobot`, `zothos`, `lite`, `zothnet`, `civ`, `spatial`, `fieldkit`) or `/` to filter 40 featured Zoth Studio v2 workstations.

## Ecosystem Ground Truth (2026-12-14)

- **GitHub Ecosystem**: **143 public repositories** on [`github.com/1nc0gn30`](https://github.com/1nc0gn30) + **72 public repositories** on [`github.com/NullAITech`](https://github.com/NullAITech).
- **Zoth Studio v2 ([`zoth.nullai.tech`](https://zoth.nullai.tech))**: **87 free open-access tools** (**43 in-browser/WebGPU** + **44 local CLI/daemon/hybrid**, **85 unique GitHub repos**, **45 workstations**, **178 prerendered routes**), including **Zoth AutoBot v4.2.0** (`:8192`, native AGY/multi-profile Hermes/Meta Muse Code auto-routing, Bot Fleet Studio with Workspace Auto-Harvest & single-bot export/import/clone, corpus backfill, 60fps showreel, `/showcase`, 18 stdio MCP tools) and **Zoth Bot OS v2.1.0** (`:8190`).
- **ZothOS v3.4.0 ([`zothos.nullai.tech`](https://zothos.nullai.tech))**: `zothos-3.4-amd64.iso`, Debian 13 + KDE Plasma 6, **`444` chroot CLI binaries**, **`146` automated tests**, `zoth-vps v2.6`, `zoth-sandbox`, `zothnet-tor-mode`.
- **ZothOS-Lite v1.3.0 ([`zothos-lite.nullai.tech`](https://zothos-lite.nullai.tech))**: Dual-Boot Sandbox & ZothNet Privacy Edition — volatile RAM Ed25519/X25519 `.zoth` rotation, 3/5-hop Sphinx + chaff toggle, **56 curated models across 8 providers**.
- **ZothNet v1.3.0 ([`zothnet.nullai.tech`](https://zothnet.nullai.tech))**: 3-hop/5-hop Sphinx 1,280B multi-circuit mixnet on **X25519 + Ed25519 + ChaCha20-Poly1305** with domain-separated per-hop AEAD subkeys, 60-day pinned entry guard, stream isolation, ChaCha-OBFS4 / TLS 1.3 Mimic / QUIC-Noise pluggable transports, chaff, Security Shield Zero-JS, loopback SOCKS5 proxy, Vaelor L1 DAG, and 15 MCP tools.
- **Zoth Civilization v3.0.0 ([`zoth-civilization.netlify.app`](https://zoth-civilization.netlify.app))**: 23 Pantheon Agents, 22-Key Sanctuary, 13 read-only civic/Pantheon analytics APIs, 6 standalone civic dashboards, **157 tests**.
- **Zoth Spatial Desk v3.0.0 ([`github.com/1nc0gn30/zoth-vr-desk`](https://github.com/1nc0gn30/zoth-vr-desk))**: 60fps 1080p VA-API/NVENC WebCodecs, 25-joint WebXR hands, touchable 3D keyboard, Quest 3/3S APK + **16 Meta Quest 3S VR apps** + **24/7 Sovereign VPS Studio Stream (`v10.0`)**.

## Tech Stack & Structure

- **Languages**: Static HTML5, CSS, and zero-dependency vanilla JavaScript (UMD `dither-engine.js`)
- **Testing**: Node.js built-in test runner (`node --test`)
- **Hosting**: Static root publish (`.`) configured via `netlify.toml` and `_redirects`

| Path | Role |
| :--- | :--- |
| `index.html` | Primary hub, Schema.org `@graph` JSON-LD, 360° sentinel rig, Bento ecosystem grid, Braille/Bayer lab, and 40-tool picker |
| `dither-engine.js` | Shared UMD Unicode `U+2800` Braille, Bayer 4x4/8x8, and Sobel Edge ASCII engine |
| `main.js` | Canvas shaders, theme switcher, Bento/tool filtering, client exports, and interactive shell |
| `llms.txt` / `llms-full.txt` | AI crawler corpus reflecting verified 2026-12-14 ground truth |
| `fieldkit.html` | FieldKit interactive Physical AI spec page (`/fieldkit`) |
| `game.html` | World of Zoth interactive 3D lattice cyber-RPG (`/game`) |
| `credits.html` | Attribution and engineering colophon (`/credits`) |
| `sitemap.xml` / `robots.txt` | Canonical sitemap (`2026-12-14`) and crawler directives |
| `assets/` | Braille character boards, lattice/sprite JSON frames, dithered sprites, and media |
| `netlify.toml` | Static publish config (`.`), APK MIME headers, security headers, and route rewrites |
| `tests/dither-engine.test.mjs` | Deterministic dither/Braille engine and production guardrail assertions |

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
