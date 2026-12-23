// 1nc0gn30.si — vanilla JS, zero deps.
// 60fps Volumetric 360° Character Turntable, Dual-Reality Switcher, Live U+2800 Braille Synth & 88-Tool Ecosystem.
(() => {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) document.documentElement.classList.add('reduced');

  // ---- 0. Dual-Reality Switcher (Obsidian Gold <-> Editorial Vellum) ----
  function initReality() {
    try {
      const q = new URLSearchParams(location.search).get('theme');
      if (q === 'vellum' || q === 'light') return 'vellum';
      if (q === 'obsidian' || q === 'dark') return 'obsidian';
      const saved = localStorage.getItem('1nc0gn30-reality');
      if (saved === 'vellum' || saved === 'obsidian') return saved;
    } catch {
      // ignore
    }
    return 'obsidian';
  }

  let currentReality = initReality();
  function applyReality(mode) {
    currentReality = mode === 'vellum' ? 'vellum' : 'obsidian';
    document.documentElement.setAttribute('data-reality', currentReality);
    const glyph = document.getElementById('realityGlyph');
    if (glyph) glyph.textContent = currentReality === 'vellum' ? '☀' : '◐';
    try {
      localStorage.setItem('1nc0gn30-reality', currentReality);
    } catch {
      // ignore
    }
  }
  applyReality(currentReality);

  const realityBtn = document.getElementById('realityBtn');
  if (realityBtn) {
    realityBtn.addEventListener('click', () => {
      applyReality(currentReality === 'obsidian' ? 'vellum' : 'obsidian');
    });
  }

  // ---- Rolling Telemetry Counters ----
  document.querySelectorAll('.t-num[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10) || 0;
    if (reduced || !target) {
      el.textContent = String(target);
      return;
    }
    const start = performance.now();
    const dur = 850;
    function step(now) {
      const p = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * ease));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });

  const Engine = window.BrailleBayerEngine || null;
  const BAYER = Engine ? Engine.BAYER_4X4 : [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const BIT = Engine ? Engine.BRAILLE_BITS : [[0x01, 0x08], [0x02, 0x10], [0x04, 0x20], [0x40, 0x80]];
  const ASCII_CHARS = ' .:-=+*#%@⣿';

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return fallbackCopy(text);
  }

  function fallbackCopy(text) {
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        if (ok) resolve();
        else reject(new Error('copy failed'));
      } catch (err) {
        reject(err);
      }
    });
  }

  const mouse = { x: 0.5, y: 0.5, vx: 0, vy: 0 };
  addEventListener('pointermove', e => {
    const nx = e.clientX / innerWidth;
    const ny = e.clientY / innerHeight;
    mouse.vx = nx - mouse.x;
    mouse.vy = ny - mouse.y;
    mouse.x = nx;
    mouse.y = ny;
  }, { passive: true });

  // ---- 1. Background 3D Perspective Braille Lattice ----
  function pack(buf, cols, rows) {
    let out = '';
    for (let r = 0; r < rows; r++) {
      let line = '';
      for (let c = 0; c < cols; c++) {
        let b = 0;
        for (let dy = 0; dy < 4; dy++) {
          for (let dx = 0; dx < 2; dx++) {
            if (buf[(r * 4 + dy) * cols * 2 + c * 2 + dx]) b |= BIT[dy][dx];
          }
        }
        line += b ? String.fromCharCode(0x2800 + b) : ' ';
      }
      out += line + '\n';
    }
    return out;
  }

  function cellSize(el) {
    const s = document.createElement('span');
    s.textContent = '⣿'.repeat(20);
    el.appendChild(s);
    const r = s.getBoundingClientRect();
    s.remove();
    return { w: r.width / 20 || 7, h: parseFloat(getComputedStyle(el).lineHeight) || 12 };
  }

  const lat = document.getElementById('lattice');
  let L = null;
  function setupLattice() {
    if (!lat) return;
    const cs = cellSize(lat), rect = lat.getBoundingClientRect();
    const cols = Math.max(10, Math.ceil(rect.width / cs.w));
    const rows = Math.max(10, Math.ceil(rect.height / cs.h));
    L = { cols, rows, W: cols * 2, H: rows * 4, buf: new Uint8Array(cols * 2 * rows * 4) };
  }

  const P = [], E = [], N = 3;
  for (let i = 0; i <= N; i++)
    for (let j = 0; j <= N; j++)
      for (let k = 0; k <= N; k++)
        P.push([i / N * 2 - 1, j / N * 2 - 1, k / N * 2 - 1]);
  const id = (i, j, k) => (i * (N + 1) + j) * (N + 1) + k;
  for (let i = 0; i <= N; i++)
    for (let j = 0; j <= N; j++)
      for (let k = 0; k <= N; k++) {
        if (i < N) E.push([id(i, j, k), id(i + 1, j, k)]);
        if (j < N) E.push([id(i, j, k), id(i, j + 1, k)]);
        if (k < N) E.push([id(i, j, k), id(i, j, k + 1)]);
      }

  let turntableYaw = 0;

  function drawLattice(t) {
    if (!L) return;
    const { W, H, buf } = L;
    buf.fill(0);
    const ay = t * 0.00022 + (mouse.x - 0.5) * 1.1 + turntableYaw * 0.35;
    const ax = 0.48 + (mouse.y - 0.5) * 0.7 + Math.sin(t * 0.0002) * 0.18;
    const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    const sc = Math.min(W, H) * 0.42, ox = W * 0.72, oy = H * 0.5;
    const pr = P.map(([x, y, z]) => {
      let X = x * cy - z * sy, Z = x * sy + z * cy, Y = y * cx - Z * sx;
      Z = y * sx + Z * cx;
      const f = 2.6 / (3.2 + Z);
      return [ox + X * sc * f, oy + Y * sc * f, (1.6 - Z) / 3.2];
    });
    for (const [a, b] of E) {
      const A = pr[a], B = pr[b], n = Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]));
      for (let s = 0; s <= n; s++) {
        const u = s / (n || 1), x = (A[0] + (B[0] - A[0]) * u) | 0, y = (A[1] + (B[1] - A[1]) * u) | 0;
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const I = A[2] + (B[2] - A[2]) * u;
        if (I > BAYER[(y & 3) * 4 + (x & 3)] * 0.9) buf[y * W + x] = 1;
      }
    }
    lat.textContent = pack(buf, L.cols, L.rows);
  }

  // ---- 2. 60fps Volumetric 1nc0gn30 Character Engine ----
  const canvas = document.getElementById('charCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const CW = 920, CH = 860;
  const CELL_W = 6, CELL_H = 9;
  const GCOLS = Math.floor(CW / CELL_W);
  const GROWS = Math.floor(CH / CELL_H);

  let heroDpr = 1;
  function setupHeroCanvasDpr() {
    if (!canvas || !ctx) return;
    heroDpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(CW * heroDpr);
    const targetH = Math.round(CH * heroDpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(heroDpr, 0, 0, heroDpr, 0, 0);
  }
  setupHeroCanvasDpr();

  const POSE_NAMES = ['hero', 'idle', 'front', 'three-quarter', 'side', 'back', 'walk', 'type', 'dissolve'];

  const SEQUENCES = {
    auto: [
      { pose: 'hero', flip: false, hold: 2300, deg: 15, tag: 'HERO · SENTINEL' },
      { pose: 'type', flip: false, hold: 2400, deg: 35, tag: 'TYPE · LIVE CODE STREAM' },
      { pose: 'walk', flip: false, hold: 2000, deg: 65, tag: 'WALK · VECTOR STRIDE' },
      { pose: 'dissolve', flip: false, hold: 2200, deg: 90, tag: 'DISSOLVE · PARTICLE WAKE' },
      { pose: 'front', flip: false, hold: 950, deg: 0, tag: 'TURN 000° · FRONT' },
      { pose: 'three-quarter', flip: false, hold: 900, deg: 45, tag: 'TURN 045° · 3/4 R' },
      { pose: 'side', flip: false, hold: 900, deg: 90, tag: 'TURN 090° · PROFILE R' },
      { pose: 'back', flip: false, hold: 950, deg: 180, tag: 'TURN 180° · REAR' },
      { pose: 'side', flip: true, hold: 900, deg: 270, tag: 'TURN 270° · PROFILE L' },
      { pose: 'three-quarter', flip: true, hold: 900, deg: 315, tag: 'TURN 315° · 3/4 L' },
      { pose: 'idle', flip: false, hold: 2000, deg: 0, tag: 'IDLE · HOODED FOCUS' }
    ],
    spin: [
      { pose: 'front', flip: false, hold: 780, deg: 0, tag: '360° RIG · 000° FRONT' },
      { pose: 'three-quarter', flip: false, hold: 780, deg: 45, tag: '360° RIG · 045° 3/4 R' },
      { pose: 'side', flip: false, hold: 780, deg: 90, tag: '360° RIG · 090° PROFILE R' },
      { pose: 'three-quarter', flip: false, hold: 780, deg: 135, tag: '360° RIG · 135° REAR R' },
      { pose: 'back', flip: false, hold: 780, deg: 180, tag: '360° RIG · 180° BACK' },
      { pose: 'three-quarter', flip: true, hold: 780, deg: 225, tag: '360° RIG · 225° REAR L' },
      { pose: 'side', flip: true, hold: 780, deg: 270, tag: '360° RIG · 270° PROFILE L' },
      { pose: 'three-quarter', flip: true, hold: 780, deg: 315, tag: '360° RIG · 315° 3/4 L' }
    ],
    action: [
      { pose: 'idle', flip: false, hold: 1700, deg: 0, tag: 'ACTION · 01 IDLE' },
      { pose: 'walk', flip: false, hold: 1800, deg: 45, tag: 'ACTION · 02 STRIDE' },
      { pose: 'type', flip: false, hold: 2200, deg: 60, tag: 'ACTION · 03 HACK / TYPE' },
      { pose: 'dissolve', flip: false, hold: 2100, deg: 90, tag: 'ACTION · 04 PHASE SHIFT' },
      { pose: 'hero', flip: false, hold: 2000, deg: 15, tag: 'ACTION · 05 SENTINEL' }
    ]
  };

  let activeFx = 'hybrid';
  let activeSeq = 'auto';
  let seqIndex = 0;
  let seqSwitchTime = performance.now();
  const TRANSITION_MS = 620;

  const AMBIENT_PARTICLES = Array.from({ length: 110 }, (_, i) => ({
    x: Math.random() * CW,
    y: Math.random() * (CH - 120) + 40,
    vx: 0.6 + Math.random() * 2.2,
    vy: (Math.random() - 0.5) * 0.7,
    size: Math.random() > 0.35 ? 2.5 : 4,
    glyph: '⣿⠿⠇⠋01/>_#*'[i % 11],
    tone: i % 5 === 0 ? 2 : i % 2 === 0 ? 1 : 0,
    phase: Math.random() * Math.PI * 2
  }));

  const poseBank = new Map();
  const scratchOff = document.createElement('canvas');
  scratchOff.width = CW;
  scratchOff.height = CH;
  const sctx = scratchOff.getContext('2d');

  function buildPoseEntry(name, img) {
    const off = document.createElement('canvas');
    off.width = CW;
    off.height = CH;
    const octx = off.getContext('2d', { willReadFrequently: true });
    octx.imageSmoothingEnabled = false;

    const maxH = name === 'dissolve' ? 540 : 640;
    const maxW = name === 'dissolve' ? 760 : 580;
    const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
    const dw = Math.round(img.naturalWidth * scale);
    const dh = Math.round(img.naturalHeight * scale);
    const dx = name === 'dissolve' ? Math.round((CW - dw) * 0.44) : Math.round((CW - dw) * 0.40);
    const dy = Math.round((CH - dh) * 0.44);

    octx.drawImage(img, dx, dy, dw, dh);
    const raw = octx.getImageData(0, 0, CW, CH);
    const d = raw.data;

    const ditherOff = document.createElement('canvas');
    ditherOff.width = CW;
    ditherOff.height = CH;
    const dctx = ditherOff.getContext('2d');
    const dImg = dctx.createImageData(CW, CH);
    const dd = dImg.data;

    const rimOff = document.createElement('canvas');
    rimOff.width = CW;
    rimOff.height = CH;
    const rctx = rimOff.getContext('2d');
    const rImg = rctx.createImageData(CW, CH);
    const rd = rImg.data;

    const PIX = 3;
    for (let y = 1; y < CH - 1; y++) {
      for (let x = 1; x < CW - 1; x++) {
        const i = (y * CW + x) * 4;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
        if (lum < 0.042) {
          d[i + 3] = 0;
          continue;
        }
        d[i + 3] = Math.min(255, Math.round(lum * 1450));

        const iL = (y * CW + (x - 1)) * 4;
        const iR = (y * CW + (x + 1)) * 4;
        const iU = ((y - 1) * CW + x) * 4;
        const iD = ((y + 1) * CW + x) * 4;
        const gx = ((d[iR] - d[iL]) + (d[iR + 1] - d[iL + 1])) / 510;
        const gy = ((d[iD] - d[iU]) + (d[iD + 1] - d[iU + 1])) / 510;
        const edgeMag = Math.hypot(gx, gy);
        if (edgeMag > 0.12) {
          rd[i] = 245;
          rd[i + 1] = 205;
          rd[i + 2] = 95;
          rd[i + 3] = Math.min(255, Math.round(edgeMag * 520));
        }

        const bx = ((x / PIX) | 0) & 3;
        const by = ((y / PIX) | 0) & 3;
        const thr = BAYER[by * 4 + bx];
        const v = lum * 2.3 + (thr - 0.5) * 0.32;
        if (v < 0.15) {
          dd[i + 3] = 0;
        } else if (v < 0.42) {
          dd[i] = 138; dd[i + 1] = 101; dd[i + 2] = 20; dd[i + 3] = 255;
        } else if (v < 0.78) {
          dd[i] = 245; dd[i + 1] = 184; dd[i + 2] = 46; dd[i + 3] = 255;
        } else {
          dd[i] = 242; dd[i + 1] = 234; dd[i + 2] = 214; dd[i + 3] = 255;
        }
      }
    }
    octx.putImageData(raw, 0, 0);
    dctx.putImageData(dImg, 0, 0);
    rctx.putImageData(rImg, 0, 0);

    const brailleOff = document.createElement('canvas');
    brailleOff.width = CW;
    brailleOff.height = CH;
    const bctx = brailleOff.getContext('2d');
    const DOT_STEP = 3;
    for (let y = 0; y < CH; y += DOT_STEP) {
      for (let x = 0; x < CW; x += DOT_STEP) {
        const i = (y * CW + x) * 4;
        if (d[i + 3] < 20) continue;
        const lum = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
        const thr = BAYER[((y / DOT_STEP) & 3) * 4 + ((x / DOT_STEP) & 3)];
        const v = lum * 2.85 + (rd[i + 3] / 255) * 0.45;
        if (v <= thr * 0.72 + 0.04) continue;
        bctx.fillStyle = v > 0.92 ? '#f2ead6' : v > 0.40 ? '#f5b82e' : '#8a6514';
        bctx.fillRect(x, y, 2.2, 2.2);
      }
    }

    const asciiOff = document.createElement('canvas');
    asciiOff.width = CW;
    asciiOff.height = CH;
    const actx = asciiOff.getContext('2d');
    actx.font = 'bold 9px ui-monospace, "JetBrains Mono", monospace';

    const cells = [];
    const voxels = [];
    for (let gr = 0; gr < GROWS; gr++) {
      for (let gc = 0; gc < GCOLS; gc++) {
        let bits = 0, lumSum = 0, goldSum = 0, edgeSum = 0;
        for (let sy = 0; sy < 4; sy++) {
          for (let sx = 0; sx < 2; sx++) {
            const px = gc * CELL_W + sx * 3 + 1;
            const py = gr * CELL_H + sy * 2 + 1;
            if (px >= CW || py >= CH) continue;
            const idx = (py * CW + px) * 4;
            if (d[idx + 3] < 20) continue;
            const r = d[idx], g = d[idx + 1], b = d[idx + 2];
            const lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
            lumSum += lum;
            goldSum += (r - b) / 255;
            edgeSum += rd[idx + 3] / 255;
            if (Math.min(1, lum * 3.1) > BAYER[((gr * 4 + sy) & 3) * 4 + ((gc * 2 + sx) & 3)] + 0.07) {
              bits |= BIT[sy][sx];
            }
          }
        }
        if (bits > 0 || lumSum > 0.16) {
          const avgLum = lumSum / 8;
          const ch = String.fromCharCode(0x2800 + (bits || 0x24));
          const asciiIdx = Math.min(ASCII_CHARS.length - 1, Math.max(1, Math.floor((avgLum * 2.7 + edgeSum * 0.15) * (ASCII_CHARS.length - 1))));
          const asciiCh = edgeSum > 1.8 ? '/\\|='[(gc + gr) & 3] : ASCII_CHARS[asciiIdx];
          const tone = (avgLum > 0.38 || edgeSum > 2.1) ? 2 : (avgLum > 0.15 || goldSum > 0.42 ? 1 : 0);
          const color = tone === 2 ? '#f2ead6' : tone === 1 ? '#f5b82e' : '#8a6514';

          actx.fillStyle = color;
          actx.fillText(asciiCh, gc * CELL_W, gr * CELL_H);

          const cellObj = {
            gc, gr,
            x: gc * CELL_W,
            y: gr * CELL_H,
            nx: (gc * CELL_W - dx) / Math.max(1, dw),
            ny: (gr * CELL_H - dy) / Math.max(1, dh),
            ch, asciiCh, tone,
            lum: avgLum,
            edge: edgeSum > 1.2,
            seed: ((gc * 73 + gr * 151) & 255) / 255
          };
          voxels.push(cellObj);
          if ((gc + gr) % 2 === 0 || edgeSum > 1.3) {
            cells.push(cellObj);
          }
        }
      }
    }

    return { off, rimOff, ditherOff, brailleOff, asciiOff, dx, dy, dw, dh, cells, voxels };
  }

  POSE_NAMES.forEach(name => {
    const im = new Image();
    im.onload = () => {
      poseBank.set(name, buildPoseEntry(name, im));
      if (reduced) updateStage(performance.now());
    };
    im.src = `/assets/${name}.jpg`;
  });

  function drawPedestal(t, deg) {
    if (!ctx) return;
    const cx = CW * 0.46;
    const cy = CH * 0.84;
    const rx = 268;
    const ry = 56;
    const rot = (deg * Math.PI) / 180 + t * 0.00055 + turntableYaw;

    ctx.save();
    for (const ringY of [CH * 0.34, CH * 0.56]) {
      ctx.strokeStyle = 'rgba(138, 101, 20, 0.22)';
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 10]);
      ctx.beginPath();
      ctx.ellipse(cx, ringY, rx * 0.92, 34, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const floorGlow = ctx.createRadialGradient(cx, cy, 12, cx, cy, rx * 1.18);
    floorGlow.addColorStop(0, 'rgba(245, 184, 46, 0.26)');
    floorGlow.addColorStop(0.55, 'rgba(138, 101, 20, 0.09)');
    floorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = floorGlow;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 1.18, ry * 1.38, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2 + rot;
      const sinA = Math.sin(a), cosA = Math.cos(a);
      const depthAlpha = 0.24 + (sinA + 1) * 0.36;
      const isMajor = i % 3 === 0;
      const r0 = isMajor ? 0.88 : 0.94;
      const r1 = isMajor ? 1.05 : 1.0;

      ctx.strokeStyle = isMajor ? `rgba(245, 184, 46, ${depthAlpha})` : `rgba(138, 101, 20, ${depthAlpha})`;
      ctx.lineWidth = isMajor ? 2.2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + cosA * rx * r0, cy + sinA * ry * r0);
      ctx.lineTo(cx + cosA * rx * r1, cy + sinA * ry * r1);
      ctx.stroke();

      if (i % 9 === 0) {
        const degLabel = `${(i * 10) % 360}°`;
        ctx.font = 'bold 12px ui-monospace, "JetBrains Mono", monospace';
        ctx.fillStyle = `rgba(242, 234, 214, ${depthAlpha * 0.95})`;
        ctx.fillText(degLabel, cx + cosA * rx * 1.13 - 14, cy + sinA * ry * 1.18 + 4);
      }
    }

    ctx.strokeStyle = 'rgba(245, 184, 46, 0.38)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([10, 7]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.72, ry * 0.72, 0, -rot * 0.8, -rot * 0.8 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = 'rgba(245, 184, 46, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawFrontOrbitalHUD(t, deg, u, labelText, progressRatio) {
    if (!ctx) return;
    const cx = CW * 0.46;
    const cy = CH * 0.84;
    const rx = 268;
    const ry = 56;
    const rot = (deg * Math.PI) / 180 + t * 0.00055 + turntableYaw;

    ctx.save();
    const ringY = CH * 0.56;
    ctx.strokeStyle = 'rgba(245, 184, 46, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 14]);
    ctx.beginPath();
    ctx.ellipse(cx, ringY, rx * 0.92, 34, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.setLineDash([]);

    const orbAngle = (t * 0.0012 + rot) % (Math.PI * 2);
    if (Math.sin(orbAngle) > 0) {
      const ox = cx + Math.cos(orbAngle) * rx * 0.92;
      const oy = ringY + Math.sin(orbAngle) * 34;
      ctx.fillStyle = '#f2ead6';
      ctx.fillRect(ox - 3, oy - 3, 6, 6);
      ctx.font = 'bold 11px ui-monospace, "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(245, 184, 46, 0.85)';
      ctx.fillText(`AZ:${String(((Math.round(deg) % 360) + 360) % 360).padStart(3, '0')}°`, ox + 8, oy + 4);
    }

    if (u < 1.0 || activeSeq === 'spin') {
      const scanPhase = u < 1.0 ? u : ((t * 0.0008) % 1);
      const scanX = cx - 210 + scanPhase * 420;
      const scanAlpha = u < 1.0 ? Math.sin(u * Math.PI) * 0.55 : 0.22;
      const grad = ctx.createLinearGradient(scanX - 24, 0, scanX + 24, 0);
      grad.addColorStop(0, 'rgba(245, 184, 46, 0)');
      grad.addColorStop(0.5, `rgba(242, 234, 214, ${scanAlpha})`);
      grad.addColorStop(1, 'rgba(245, 184, 46, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(scanX - 24, CH * 0.12, 48, CH * 0.72);
    }

    ctx.strokeStyle = '#f2ead6';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, Math.PI * 0.15, Math.PI * (0.15 + 0.7 * Math.min(1, progressRatio || 0)));
    ctx.stroke();

    ctx.font = 'bold 15px ui-monospace, "JetBrains Mono", monospace';
    const degStr = String(((Math.round(deg) % 360) + 360) % 360).padStart(3, '0') + '°';
    const pillText = `⣿ ${degStr} · ${labelText || 'SENTINEL'} · FX:${activeFx.toUpperCase()}`;
    const tw = ctx.measureText(pillText).width + 28;
    const px = cx - tw / 2;
    const py = cy + ry + 14;
    ctx.fillStyle = 'rgba(5, 4, 1, 0.94)';
    ctx.fillRect(px, py, tw, 28);
    ctx.strokeStyle = '#f5b82e';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(px, py, tw, 28);
    ctx.fillStyle = '#f2ead6';
    ctx.fillText(pillText, px + 14, py + 19);

    ctx.restore();
  }

  function renderCharacterFrame(curEntry, curStep, prevEntry, prevStep, u, t) {
    if (!curEntry || !ctx) return;
    const bobY = Math.sin(t * 0.0035) * 4.5;
    const spinSwayX = Math.sin(t * 0.0028) * (activeSeq === 'spin' ? 14 : 7);
    const tiltX = (mouse.x - 0.5) * 18 + spinSwayX;
    const tiltY = (mouse.y - 0.5) * 10;
    const isMorphing = prevEntry && u < 1.0;

    ctx.font = '11px ui-monospace, "JetBrains Mono", monospace';
    for (let i = 0; i < AMBIENT_PARTICLES.length; i++) {
      const p = AMBIENT_PARTICLES[i];
      p.x += p.vx;
      p.y += p.vy + Math.sin(t * 0.002 + p.phase) * 0.25;
      if (p.x > CW - 20) {
        p.x = 120 + Math.random() * 240;
        p.y = 110 + Math.random() * (CH - 240);
      }
      const alpha = 0.22 + 0.25 * Math.sin(t * 0.004 + p.phase);
      ctx.fillStyle = p.tone === 2
        ? `rgba(242, 234, 214, ${alpha})`
        : p.tone === 1
          ? `rgba(245, 184, 46, ${alpha})`
          : `rgba(138, 101, 20, ${alpha})`;
      if (activeFx === 'ascii' || activeFx === 'braille') {
        ctx.fillText(p.glyph, p.x, p.y);
      } else {
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
    }

    if (isMorphing) {
      const ease = u * u * (3 - 2 * u);
      const vortexAmp = Math.sin(u * Math.PI);
      const srcCells = prevEntry.cells;
      const dstCells = curEntry.cells;
      const count = Math.min(srcCells.length, dstCells.length);

      drawSinglePoseShader(curEntry, curStep.flip, ease, t, bobY, tiltX, tiltY, vortexAmp * 0.55);
      drawSinglePoseShader(prevEntry, prevStep.flip, (1 - ease) * 0.65, t, bobY, tiltX, tiltY, vortexAmp * 0.85);

      ctx.save();
      ctx.font = 'bold 13px ui-monospace, "JetBrains Mono", monospace';
      for (let i = 0; i < count; i++) {
        const a = srcCells[i];
        const b = dstCells[i];
        const ax = (prevStep.flip ? CW - a.x - CELL_W : a.x) + tiltX * 0.5;
        const ay = a.y + bobY + tiltY * 0.5;
        const bx = (curStep.flip ? CW - b.x - CELL_W : b.x) + tiltX * 0.5;
        const by = b.y + bobY + tiltY * 0.5;

        const angle = vortexAmp * Math.PI * (0.95 + a.seed * 1.1) * (i % 2 === 0 ? 1 : -1);
        const midX = ax + (bx - ax) * ease + Math.sin(angle) * (55 + a.seed * 115) * vortexAmp;
        const midY = ay + (by - ay) * ease + Math.cos(angle) * 28 * vortexAmp;

        ctx.fillStyle = b.tone === 2 ? '#f2ead6' : b.tone === 1 ? '#f5b82e' : '#8a6514';
        if (activeFx === 'ascii') {
          ctx.fillText(b.asciiCh, midX, midY);
        } else if (activeFx === 'braille' || (activeFx === 'hybrid' && i % 2 === 0)) {
          ctx.fillText(b.ch, midX, midY);
        } else {
          ctx.fillRect(midX | 0, midY | 0, 4, 4);
        }
      }

      const waveY = curEntry.dy + curEntry.dh * ease;
      const waveGrad = ctx.createLinearGradient(0, waveY - 32, 0, waveY + 32);
      waveGrad.addColorStop(0, 'rgba(245, 184, 46, 0)');
      waveGrad.addColorStop(0.5, `rgba(242, 234, 214, ${vortexAmp * 0.55})`);
      waveGrad.addColorStop(1, 'rgba(245, 184, 46, 0)');
      ctx.fillStyle = waveGrad;
      ctx.fillRect(curEntry.dx - 50, waveY - 32, curEntry.dw + 180, 64);
      ctx.restore();
    } else {
      drawSinglePoseShader(curEntry, curStep.flip, 1.0, t, bobY, tiltX, tiltY, 0);
    }

    if (curStep.pose === 'type') {
      ctx.save();
      ctx.font = 'bold 13px ui-monospace, "JetBrains Mono", monospace';
      const CODE_TOKENS = ['0x28FF', 'λ.exec()', 'zoth://', 'U+2800', '[OK]', '>>_', 'sha256', 'toram'];
      for (let k = 0; k < 14; k++) {
        const life = ((t * 0.0009 + k * 0.17) % 1);
        const lx = CW * 0.34 + Math.sin(t * 0.003 + k * 1.7) * 55 + k * 6;
        const ly = CH * 0.46 - life * 175 + bobY;
        ctx.fillStyle = `rgba(242, 234, 214, ${(1 - life) * 0.9})`;
        ctx.fillText(CODE_TOKENS[k % CODE_TOKENS.length], lx, ly);
      }
      ctx.restore();
    }
  }

  function drawSinglePoseShader(entry, flip, alpha, t, bobY, tiltX, tiltY, extraTurbulence) {
    ctx.save();
    ctx.globalAlpha = alpha;

    if (activeFx === 'hybrid') {
      const dissolveFront = 0.58 + 0.14 * Math.sin(t * 0.0018) - extraTurbulence * 0.35;

      sctx.clearRect(0, 0, CW, CH);
      sctx.save();
      if (flip) {
        sctx.translate(CW, 0);
        sctx.scale(-1, 1);
      }
      sctx.drawImage(entry.off, tiltX * 0.5, bobY + tiltY * 0.5);

      const rimPulse = 0.55 + 0.45 * Math.sin(t * 0.004 + mouse.x * 4);
      sctx.globalAlpha = rimPulse;
      sctx.drawImage(entry.rimOff, tiltX * 0.62, bobY + tiltY * 0.62);
      sctx.globalAlpha = 1.0;

      sctx.globalCompositeOperation = 'destination-in';
      const gradX0 = entry.dx + entry.dw * (dissolveFront - 0.12);
      const gradX1 = entry.dx + entry.dw * (dissolveFront + 0.24);
      const g = sctx.createLinearGradient(gradX0, 0, gradX1, 0);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, CW, CH);
      sctx.restore();

      ctx.drawImage(scratchOff, 0, 0);

      ctx.font = 'bold 13px ui-monospace, "JetBrains Mono", monospace';
      for (let i = 0; i < entry.cells.length; i++) {
        const c = entry.cells[i];
        const nx = flip ? 1 - c.nx : c.nx;
        if (nx < dissolveFront - 0.16 && !c.edge && extraTurbulence < 0.1) continue;

        const k = Math.max(0, nx - (dissolveFront - 0.1)) + extraTurbulence * 0.65;
        if (c.seed < k * 0.38) continue;

        const baseX = flip ? CW - c.x - CELL_W : c.x;
        const curlX = k * (52 + c.seed * 145) + Math.sin(t * 0.0045 + c.gr * 0.28 + c.seed * 6) * (4 + k * 10);
        const curlY = bobY + Math.cos(t * 0.0035 + c.gc * 0.2 + c.seed * 9) * k * 18;

        ctx.fillStyle = c.tone === 2 ? '#f2ead6' : c.tone === 1 ? '#f5b82e' : '#8a6514';
        if (i % 4 === 0 && k > 0.15) {
          ctx.fillRect((baseX + curlX + tiltX * 0.5) | 0, (c.y + curlY + tiltY * 0.5) | 0, 3.5, 3.5);
        } else {
          ctx.fillText(c.ch, baseX + curlX + tiltX * 0.5, c.y + curlY + tiltY * 0.5);
        }
      }
    } else if (activeFx === 'braille') {
      ctx.save();
      if (flip) {
        ctx.translate(CW, 0);
        ctx.scale(-1, 1);
      }
      ctx.shadowColor = 'rgba(245, 184, 46, 0.5)';
      ctx.shadowBlur = 6;
      ctx.drawImage(entry.brailleOff, tiltX * 0.5, bobY + tiltY * 0.5);
      ctx.restore();

      ctx.font = 'bold 12px ui-monospace, "JetBrains Mono", monospace';
      for (let i = 0; i < entry.cells.length; i++) {
        const c = entry.cells[i];
        const nx = flip ? 1 - c.nx : c.nx;
        if (nx < 0.56 && !c.edge && extraTurbulence < 0.1) continue;
        const k = Math.max(0, nx - 0.56) + extraTurbulence * 0.6;
        if (c.seed < k * 0.34) continue;
        const baseX = flip ? CW - c.x - CELL_W : c.x;
        const dx = k * (48 + c.seed * 125) + Math.sin(t * 0.004 + c.gr * 0.25) * 5;
        const dy = bobY + Math.sin(t * 0.003 + c.seed * 10) * k * 14;
        ctx.fillStyle = c.tone === 2 ? '#f2ead6' : c.tone === 1 ? '#f5b82e' : '#8a6514';
        ctx.fillText(c.ch, baseX + dx + tiltX * 0.5, c.y + dy + tiltY * 0.5);
      }
    } else if (activeFx === 'dither') {
      ctx.save();
      if (flip) {
        ctx.translate(CW, 0);
        ctx.scale(-1, 1);
      }
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(entry.ditherOff, tiltX * 0.5, bobY + tiltY * 0.5);
      ctx.restore();

      for (let i = 0; i < entry.cells.length; i++) {
        const c = entry.cells[i];
        const nx = flip ? 1 - c.nx : c.nx;
        if (nx < 0.58 && extraTurbulence < 0.1) continue;
        const k = Math.max(0, nx - 0.58) + extraTurbulence * 0.6;
        const baseX = flip ? CW - c.x - CELL_W : c.x;
        const vx = baseX + k * (45 + c.seed * 130) + (((t * 0.07 + c.seed * 40) | 0) % 28);
        const vy = c.y + bobY + Math.sin(t * 0.003 + c.seed * 8) * k * 12;
        ctx.fillStyle = c.tone === 2 ? '#f2ead6' : c.tone === 1 ? '#f5b82e' : '#8a6514';
        ctx.fillRect(vx | 0, vy | 0, 4.5, 4.5);
      }
    } else if (activeFx === 'ascii') {
      ctx.save();
      if (flip) {
        ctx.translate(CW, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(entry.asciiOff, tiltX * 0.5, bobY + tiltY * 0.5);
      ctx.restore();

      ctx.font = 'bold 11px ui-monospace, "JetBrains Mono", monospace';
      for (let i = 0; i < entry.cells.length; i++) {
        const c = entry.cells[i];
        const nx = flip ? 1 - c.nx : c.nx;
        if (nx < 0.55 && extraTurbulence < 0.1) continue;
        const k = Math.max(0, nx - 0.55) + extraTurbulence * 0.6;
        const baseX = flip ? CW - c.x - CELL_W : c.x;
        const dx = k * (46 + c.seed * 120) + (((t * 0.05 + c.seed * 30) | 0) % 20);
        const dy = bobY + Math.sin(t * 0.003 + c.seed * 9) * k * 12;
        const glyph = '01/>_#*@%λ'[(i + ((t * 0.009) | 0)) % 10];
        ctx.fillStyle = c.tone === 2 ? '#f2ead6' : c.tone === 1 ? '#f5b82e' : '#8a6514';
        ctx.fillText(glyph, baseX + dx + tiltX * 0.5, c.y + dy + tiltY * 0.5);
      }
    } else if (activeFx === 'lattice') {
      const yaw = Math.sin(t * 0.0022) * 0.42 + (mouse.x - 0.5) * 0.85 + turntableYaw * 0.6;
      const pitch = (mouse.y - 0.5) * 0.45;
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      const cx = CW * 0.46, cy = CH * 0.46 + bobY;

      ctx.lineWidth = 1;
      const vox = entry.voxels;
      for (let i = 0; i < vox.length; i++) {
        const c = vox[i];
        const bx = (flip ? CW - c.x - CELL_W : c.x) - cx;
        const by = c.y - CH * 0.46;
        const bz = (c.lum - 0.22) * 165 + (c.edge ? 26 : 0) + Math.sin(t * 0.004 + c.gr * 0.18) * 10;

        const rx = bx * cosY - bz * sinY;
        const rz = bx * sinY + bz * cosY;
        const fov = 620 / (620 + rz);
        const px = cx + rx * fov;
        const py = cy + (by + rz * pitch * 0.35) * fov;

        if (c.gr % 3 === 0 && i + 1 < vox.length && vox[i + 1].gr === c.gr && Math.abs(vox[i + 1].gc - c.gc) <= 2) {
          ctx.strokeStyle = 'rgba(245, 184, 46, 0.25)';
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + CELL_W * fov * cosY, py);
          ctx.stroke();
        }

        ctx.fillStyle = c.tone === 2 ? '#f2ead6' : c.tone === 1 ? '#f5b82e' : '#8a6514';
        const sz = (c.edge ? 3.4 : 2.5) * fov;
        ctx.fillRect(px - sz * 0.5, py - sz * 0.5, sz, sz);
      }
    }

    ctx.restore();
  }

  let isPaused = false;
  let manualPrevStep = null;
  let manualCurStep = null;
  let lastSyncedPoseKey = '';

  const poseChips = Array.from(document.querySelectorAll('.pose-chip[data-goto-pose]'));
  function syncPoseChipHighlight(step) {
    if (!step) return;
    const key = `${step.pose}:${step.flip ? 1 : 0}`;
    if (key === lastSyncedPoseKey) return;
    lastSyncedPoseKey = key;
    poseChips.forEach(chip => {
      const match = chip.dataset.gotoPose === step.pose && (chip.dataset.gotoFlip === '1') === !!step.flip;
      chip.classList.toggle('active', match);
    });
  }

  function updateStage(t) {
    if (!ctx) return;
    ctx.setTransform(heroDpr, 0, 0, heroDpr, 0, 0);
    ctx.clearRect(0, 0, CW, CH);

    const seq = SEQUENCES[activeSeq] || SEQUENCES.auto;
    const step = manualCurStep || seq[seqIndex % seq.length];
    const elapsed = t - seqSwitchTime;

    if (!isDragging && !isPaused && !manualCurStep && seq.length > 1 && elapsed >= step.hold) {
      seqIndex = (seqIndex + 1) % seq.length;
      seqSwitchTime = t;
    } else if (manualCurStep && !isPaused && elapsed >= 2600) {
      manualCurStep = null;
      manualPrevStep = null;
      seqSwitchTime = t;
    }

    const curStep = manualCurStep || seq[seqIndex % seq.length];
    const prevStep = manualPrevStep || seq[(seqIndex - 1 + seq.length) % seq.length];
    const curEntry = poseBank.get(curStep.pose);
    const prevEntry = poseBank.get(prevStep.pose);

    syncPoseChipHighlight(curStep);

    const curElapsed = t - seqSwitchTime;
    const u = Math.min(1, curElapsed / TRANSITION_MS);
    const progressRatio = curStep.hold ? (curElapsed / curStep.hold) : u;
    const interpDeg = prevStep && u < 1
      ? prevStep.deg + (curStep.deg - prevStep.deg) * u
      : curStep.deg;

    drawPedestal(t, interpDeg);
    if (curEntry) {
      renderCharacterFrame(curEntry, curStep, prevEntry, prevStep, u, t);
    }
    drawFrontOrbitalHUD(t, interpDeg, u, curStep.tag, progressRatio);
  }

  // ---- 3. Interactive Drag-to-Spin 360° Turntable ----
  const spriteStage = document.getElementById('spriteStage');
  let isDragging = false;
  let dragStartX = 0;
  let dragAccumX = 0;

  if (spriteStage) {
    spriteStage.addEventListener('pointerdown', e => {
      isDragging = true;
      dragStartX = e.clientX;
      dragAccumX = 0;
      spriteStage.setPointerCapture(e.pointerId);
    });

    spriteStage.addEventListener('pointermove', e => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      dragStartX = e.clientX;
      dragAccumX += Math.abs(dx);
      turntableYaw += dx * 0.008;

      if (Math.abs(dx) > 4 && Math.abs(turntableYaw) > 0.16) {
        manualCurStep = null;
        manualPrevStep = null;
        const seq = SEQUENCES[activeSeq] || SEQUENCES.auto;
        seqIndex = (seqIndex + (dx > 0 ? 1 : seq.length - 1)) % seq.length;
        seqSwitchTime = performance.now();
        turntableYaw = 0;
      }
    });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      if (dragAccumX < 8) {
        manualCurStep = null;
        manualPrevStep = null;
        const seq = SEQUENCES[activeSeq] || SEQUENCES.auto;
        seqIndex = (seqIndex + 1) % seq.length;
        seqSwitchTime = performance.now();
      }
    };
    spriteStage.addEventListener('pointerup', endDrag);
    spriteStage.addEventListener('pointercancel', endDrag);
  }

  document.querySelectorAll('[data-fx]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-fx]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFx = btn.dataset.fx;
      seqSwitchTime = performance.now();
      if (reduced) updateStage(seqSwitchTime);
    });
  });

  document.querySelectorAll('[data-seq]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-seq]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeSeq = btn.dataset.seq;
      manualCurStep = null;
      manualPrevStep = null;
      seqIndex = 0;
      seqSwitchTime = performance.now();
      if (reduced) updateStage(seqSwitchTime);
    });
  });

  poseChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const seq = SEQUENCES[activeSeq] || SEQUENCES.auto;
      manualPrevStep = manualCurStep || seq[seqIndex % seq.length];
      const pose = chip.dataset.gotoPose;
      const flip = chip.dataset.gotoFlip === '1';
      const deg = Number(chip.dataset.gotoDeg || 0);
      manualCurStep = {
        pose,
        flip,
        deg,
        hold: 2600,
        tag: chip.textContent.trim().toUpperCase()
      };
      seqSwitchTime = performance.now();
      syncPoseChipHighlight(manualCurStep);
      if (reduced) updateStage(seqSwitchTime);
    });
  });

  const pauseLoopBtn = document.getElementById('pauseLoopBtn');
  if (pauseLoopBtn) {
    pauseLoopBtn.addEventListener('click', () => {
      isPaused = !isPaused;
      pauseLoopBtn.textContent = isPaused ? '▶' : '⏸';
      pauseLoopBtn.classList.toggle('active', isPaused);
    });
  }

  // ---- 4. Ecosystem Project Filter & Quickstart Command Switcher ----
  const projCards = Array.from(document.querySelectorAll('#projectsGrid > .card'));
  document.querySelectorAll('[data-proj-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-proj-filter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.projFilter;
      projCards.forEach(card => {
        const match = cat === 'all' || card.dataset.pcat === cat;
        card.hidden = !match;
      });
    });
  });

  const qsCode = document.getElementById('qsCode');
  const qsCopyBtn = document.getElementById('qsCopyBtn');
  const qsNote = document.getElementById('qsNote');
  document.querySelectorAll('.qs-tab[data-qs-cmd]').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.qs-tab[data-qs-cmd]').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const cmd = tab.dataset.qsCmd;
      if (qsCode) qsCode.textContent = '$ ' + cmd;
      if (qsCopyBtn) {
        qsCopyBtn.dataset.copy = cmd;
        qsCopyBtn.textContent = 'copy cmd';
      }
      if (qsNote) qsNote.textContent = tab.dataset.qsNote || '';
    });
  });

  // ---- 5. Genuine In-Browser U+2800 Braille & Ordered Bayer 4x4/8x8 Character Lab ----
  const synthInput = document.getElementById('synthInput');
  const synthFileInput = document.getElementById('synthFileInput');
  const synthUploadBtn = document.getElementById('synthUploadBtn');
  const synthOutput = document.getElementById('synthOutput');
  const synthOutputWrap = document.getElementById('synthOutputWrap');
  const synthStats = document.getElementById('synthStats');
  const synthSourceBadge = document.getElementById('synthSourceBadge');
  const synthWaveToggle = document.getElementById('synthWaveToggle');
  const synthInvertToggle = document.getElementById('synthInvertToggle');
  const synthColsInput = document.getElementById('synthCols');
  const synthColsVal = document.getElementById('synthColsVal');
  const synthThresholdInput = document.getElementById('synthThreshold');
  const synthThresholdVal = document.getElementById('synthThresholdVal');
  const synthContrastInput = document.getElementById('synthContrast');
  const synthContrastVal = document.getElementById('synthContrastVal');

  let synthSource = 'text'; // 'text' | 'sentinel' | 'torus' | 'rings' | 'cymatic' | 'upload'
  let synthMode = 'braille'; // 'braille' | 'bayer4' | 'bayer8' | 'ascii'
  let synthMatrix = 'bayer4'; // 'bayer4' | 'bayer8' | 'threshold'
  let synthWave = true;
  let synthInvert = false;
  let synthCols = synthColsInput ? Number(synthColsInput.value) || 58 : 58;
  let synthThreshold = synthThresholdInput ? Number(synthThresholdInput.value) || 0.5 : 0.5;
  let synthContrast = synthContrastInput ? Number(synthContrastInput.value) || 1.15 : 1.15;
  let uploadedImage = null;
  let uploadedImageName = '';
  let sentinelImage = null;

  const sentinelPreload = new Image();
  sentinelPreload.onload = () => {
    sentinelImage = sentinelPreload;
    if (synthSource === 'sentinel') renderSynth();
  };
  sentinelPreload.src = '/assets/hero.jpg';

  const synthCanvas = document.createElement('canvas');
  const synthCtx = synthCanvas.getContext('2d', { willReadFrequently: true });

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function updateSynthBadges() {
    if (synthColsVal) synthColsVal.textContent = String(synthCols);
    if (synthThresholdVal) synthThresholdVal.textContent = synthThreshold.toFixed(2);
    if (synthContrastVal) synthContrastVal.textContent = synthContrast.toFixed(2);
    if (synthSourceBadge) {
      if (synthSource === 'upload' && uploadedImageName) {
        synthSourceBadge.textContent = 'IMG: ' + uploadedImageName;
      } else if (synthSource === 'text') {
        synthSourceBadge.textContent = 'SOURCE: TEXT';
      } else {
        synthSourceBadge.textContent = 'PRESET: ' + synthSource.toUpperCase();
      }
    }
  }

  function drawImageAspectFit(img, pw, ph) {
    synthCanvas.width = pw;
    synthCanvas.height = ph;
    synthCtx.fillStyle = '#000';
    synthCtx.fillRect(0, 0, pw, ph);
    const scale = Math.min(pw / Math.max(1, img.naturalWidth), ph / Math.max(1, img.naturalHeight));
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    synthCtx.drawImage(img, (pw - dw) * 0.5, (ph - dh) * 0.5, dw, dh);
    return synthCtx.getImageData(0, 0, pw, ph).data;
  }

  function renderSynth() {
    if (!synthInput || !synthOutput || !synthCtx || !Engine) return;
    const t0 = performance.now();
    updateSynthBadges();

    const cols = Math.max(28, Math.min(92, synthCols));
    let rows = 14;
    let pw = cols * 2;
    let ph = rows * 4;
    let rgba;

    if (synthSource === 'text') {
      const text = (synthInput.value || '1NC0GN30').toUpperCase().slice(0, 24);
      rows = Math.max(11, Math.min(18, Math.round(cols * 0.24)));
      pw = cols * 2;
      ph = rows * 4;
      synthCanvas.width = pw;
      synthCanvas.height = ph;
      synthCtx.fillStyle = '#000';
      synthCtx.fillRect(0, 0, pw, ph);
      synthCtx.fillStyle = '#fff';
      synthCtx.textAlign = 'center';
      synthCtx.textBaseline = 'middle';
      const fontSize = Math.max(16, Math.min(Math.floor(ph * 0.80), Math.floor((pw * 0.94) / Math.max(3.5, text.length * 0.64))));
      synthCtx.font = `900 ${fontSize}px "Syne", "Space Grotesk", sans-serif`;
      synthCtx.fillText(text, pw / 2, ph / 2 + 1);
      rgba = synthCtx.getImageData(0, 0, pw, ph).data;
    } else if (synthSource === 'upload' && uploadedImage) {
      const aspect = uploadedImage.naturalHeight / Math.max(1, uploadedImage.naturalWidth);
      rows = Math.max(10, Math.min(34, Math.round(cols * aspect * 0.52)));
      pw = cols * 2;
      ph = rows * 4;
      rgba = drawImageAspectFit(uploadedImage, pw, ph);
    } else if (synthSource === 'sentinel' && sentinelImage) {
      const aspect = sentinelImage.naturalHeight / Math.max(1, sentinelImage.naturalWidth);
      rows = Math.max(12, Math.min(30, Math.round(cols * aspect * 0.52)));
      pw = cols * 2;
      ph = rows * 4;
      rgba = drawImageAspectFit(sentinelImage, pw, ph);
    } else {
      rows = Math.max(12, Math.min(28, Math.round(cols * 0.42)));
      pw = cols * 2;
      ph = rows * 4;
      const presetKey = synthSource === 'rings' || synthSource === 'cymatic' ? synthSource : 'torus';
      rgba = Engine.generateProceduralRGBA(presetKey, pw, ph);
    }

    const opts = {
      matrix: synthMode === 'bayer8' ? 'bayer8' : synthMode === 'bayer4' ? 'bayer4' : synthMatrix,
      threshold: synthThreshold,
      contrast: synthContrast,
      invert: synthInvert,
      waveField: synthWave,
      blankChar: 'braille'
    };

    let result;
    if (synthMode === 'braille') {
      result = Engine.rasterizeToBraille(rgba, pw, ph, opts);
    } else if (synthMode === 'bayer4' || synthMode === 'bayer8') {
      result = Engine.rasterizeToBayerBlocks(rgba, pw, ph, opts);
    } else {
      result = Engine.rasterizeToEdgeAscii(rgba, pw, ph, opts);
    }

    synthOutput.textContent = result.text;
    const fitPx = cols > 76 ? 8.5 : cols > 64 ? 10.5 : 12.5;
    synthOutput.style.fontSize = `${fitPx}px`;
    synthOutput.style.lineHeight = `${Math.round(fitPx * 1.14)}px`;

    const elapsedMs = (performance.now() - t0).toFixed(1);
    if (synthStats) {
      const matLabel = synthMode === 'ascii' ? 'SOBEL' : opts.matrix.toUpperCase();
      synthStats.textContent = `CELLS: ${result.cols}×${result.rows} (${result.pixelWidth}×${result.pixelHeight} SUB-PX) · ${synthMode.toUpperCase()} · ${matLabel} · ${elapsedMs}ms`;
    }
  }

  function loadLocalImageFile(file) {
    if (!file || !file.type || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        uploadedImage = img;
        uploadedImageName = file.name.slice(0, 22);
        synthSource = 'upload';
        synthWave = false;
        if (synthWaveToggle) {
          synthWaveToggle.setAttribute('aria-pressed', 'false');
          synthWaveToggle.textContent = '≈ Wave: OFF';
          synthWaveToggle.classList.remove('active');
        }
        document.querySelectorAll('[data-synth-preset],[data-synth-source]').forEach(b => b.classList.remove('active'));
        renderSynth();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  if (synthInput) {
    synthInput.addEventListener('input', () => {
      synthSource = 'text';
      document.querySelectorAll('[data-synth-source]').forEach(b => b.classList.remove('active'));
      renderSynth();
    });

    document.querySelectorAll('[data-synth-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-synth-preset],[data-synth-source]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        synthSource = 'text';
        synthInput.value = btn.dataset.synthPreset;
        renderSynth();
      });
    });

    document.querySelectorAll('[data-synth-source]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-synth-preset],[data-synth-source]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        synthSource = btn.dataset.synthSource;
        synthWave = false;
        if (synthWaveToggle) {
          synthWaveToggle.setAttribute('aria-pressed', 'false');
          synthWaveToggle.textContent = '≈ Wave: OFF';
          synthWaveToggle.classList.remove('active');
        }
        renderSynth();
      });
    });

    if (synthUploadBtn && synthFileInput) {
      synthUploadBtn.addEventListener('click', () => synthFileInput.click());
      synthFileInput.addEventListener('change', () => {
        if (synthFileInput.files && synthFileInput.files[0]) {
          loadLocalImageFile(synthFileInput.files[0]);
        }
      });
    }

    if (synthOutputWrap) {
      ['dragenter', 'dragover'].forEach(evName => {
        synthOutputWrap.addEventListener(evName, e => {
          e.preventDefault();
          synthOutputWrap.classList.add('drag-active');
        });
      });
      ['dragleave', 'drop'].forEach(evName => {
        synthOutputWrap.addEventListener(evName, e => {
          e.preventDefault();
          synthOutputWrap.classList.remove('drag-active');
        });
      });
      synthOutputWrap.addEventListener('drop', e => {
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) loadLocalImageFile(file);
      });
    }

    document.querySelectorAll('[data-synth-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-synth-mode]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        synthMode = btn.dataset.synthMode;
        if (synthMode === 'bayer4' || synthMode === 'bayer8') {
          synthMatrix = synthMode;
          document.querySelectorAll('[data-synth-matrix]').forEach(m => m.classList.toggle('active', m.dataset.synthMatrix === synthMatrix));
        }
        renderSynth();
      });
    });

    document.querySelectorAll('[data-synth-matrix]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-synth-matrix]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        synthMatrix = btn.dataset.synthMatrix;
        renderSynth();
      });
    });

    if (synthInvertToggle) {
      synthInvertToggle.addEventListener('click', () => {
        synthInvert = !synthInvert;
        synthInvertToggle.setAttribute('aria-pressed', String(synthInvert));
        synthInvertToggle.classList.toggle('active', synthInvert);
        renderSynth();
      });
    }

    if (synthWaveToggle) {
      synthWaveToggle.addEventListener('click', () => {
        synthWave = !synthWave;
        synthWaveToggle.setAttribute('aria-pressed', String(synthWave));
        synthWaveToggle.textContent = `≈ Wave: ${synthWave ? 'ON' : 'OFF'}`;
        synthWaveToggle.classList.toggle('active', synthWave);
        renderSynth();
      });
    }

    if (synthColsInput) {
      synthColsInput.addEventListener('input', () => {
        synthCols = Number(synthColsInput.value) || 58;
        renderSynth();
      });
    }
    if (synthThresholdInput) {
      synthThresholdInput.addEventListener('input', () => {
        synthThreshold = Number(synthThresholdInput.value) || 0.5;
        renderSynth();
      });
    }
    if (synthContrastInput) {
      synthContrastInput.addEventListener('input', () => {
        synthContrast = Number(synthContrastInput.value) || 1.15;
        renderSynth();
      });
    }

    const copyBrailleBtn = document.getElementById('copyBrailleOutBtn');
    if (copyBrailleBtn) {
      copyBrailleBtn.addEventListener('click', () => {
        if (!synthOutput) return;
        copyText(synthOutput.textContent).then(() => {
          const orig = copyBrailleBtn.textContent;
          copyBrailleBtn.textContent = '✓ Copied!';
          setTimeout(() => { copyBrailleBtn.textContent = orig; }, 1500);
        }).catch(() => {});
      });
    }

    const dlTxtBtn = document.getElementById('downloadBrailleTxtBtn');
    if (dlTxtBtn) {
      dlTxtBtn.addEventListener('click', () => {
        if (!synthOutput) return;
        const blob = new Blob([synthOutput.textContent + '\n'], { type: 'text/plain;charset=utf-8' });
        triggerDownload(blob, `1nc0gn30-${synthMode}-${synthMatrix}.txt`);
      });
    }

    const dlSvgBtn = document.getElementById('downloadBrailleSvgBtn');
    if (dlSvgBtn) {
      dlSvgBtn.addEventListener('click', () => {
        if (!synthOutput || !Engine) return;
        const svg = Engine.buildSvgExport(synthOutput.textContent, {
          bg: currentReality === 'vellum' ? '#faf8f3' : '#050401',
          fg: currentReality === 'vellum' ? '#101828' : '#f5b82e'
        });
        triggerDownload(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `1nc0gn30-${synthMode}-${synthMatrix}.svg`);
      });
    }

    const dlPngBtn = document.getElementById('downloadBraillePngBtn');
    if (dlPngBtn) {
      dlPngBtn.addEventListener('click', () => {
        if (!synthOutput) return;
        const lines = synthOutput.textContent.split('\n');
        const maxCols = lines.reduce((m, s) => Math.max(m, s.length), 1);
        const scale = 2;
        const fontSize = 14;
        const lineH = 17;
        const pad = 24;
        const outCanvas = document.createElement('canvas');
        const octx = outCanvas.getContext('2d');
        octx.font = `600 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;
        const charW = octx.measureText('⣿').width || 8.4;
        const logicalW = Math.max(320, Math.ceil(maxCols * charW + pad * 2));
        const logicalH = Math.max(120, Math.ceil(lines.length * lineH + pad * 2));
        outCanvas.width = logicalW * scale;
        outCanvas.height = logicalH * scale;
        octx.scale(scale, scale);
        octx.fillStyle = currentReality === 'vellum' ? '#faf8f3' : '#050401';
        octx.fillRect(0, 0, logicalW, logicalH);
        octx.fillStyle = currentReality === 'vellum' ? '#101828' : '#f5b82e';
        octx.font = `600 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;
        octx.textBaseline = 'top';
        lines.forEach((line, idx) => {
          octx.fillText(line, pad, pad + idx * lineH);
        });
        outCanvas.toBlob(blob => {
          if (blob) triggerDownload(blob, `1nc0gn30-${synthMode}-${synthMatrix}.png`);
        }, 'image/png');
      });
    }

    renderSynth();
  }

  // ---- 6. Searchable 40-Tool Picker (Featured Workstations from 88-Tool Zoth Studio v2) ----
  const TOOLS_BY_CAT = {
    popular: [
      ['Zoth ASCII Magic', 'image / video → braille & ascii', 'Convert images, video, or 3D models into sub-pixel Unicode Braille and 24-bit ANSI/HTML/SVG.', 'zoth-ascii-magic', 'zoth-ascii-magic'],
      ['JWT Inspector Guard', 'auth & crypto', 'Decode JWTs client-side, verify signatures, test HS256 weak secrets, and inspect DPoP claims.', 'jwt-inspector-guard', 'jwt-inspector-guard'],
      ['MCP Lens', 'mcp debugger', 'Inspect Model Context Protocol JSON-RPC traffic, validate tool schemas, and measure token weight.', 'mcp-lens', 'mcp-lens'],
      ['YARA-X & Sigma Forge', 'threat rules', 'Write and test YARA-X & Sigma detection rules with a byte-offset entropy radar and ATT&CK mapping.', 'yara-sigma-forge', 'yara-sigma-forge'],
      ['Nexus 3D Scene Studio', 'webgl & stl/obj', 'Generate mathematical 3D meshes, 4D tesseracts, and parametric surfaces with OBJ/STL export.', 'nexus-3d-scene-studio', 'nexus-3d-scene-studio'],
      ['Agent Prompt Firewall', 'llm defense', 'Test system prompts against prompt injection, jailbreaks, and PII leakage in the browser.', 'agent-prompt-firewall', 'agent-prompt-firewall'],
      ['Regex Droid', 'ast & redos check', 'Build regular expressions visually with railroad diagrams, multi-language codegen, and ReDoS checks.', 'regex-droid-builder', 'regex-droid-builder'],
      ['AudioCipher Stego', 'audio steganography', 'Hide encrypted payloads in WAV PCM LSB audio, decode DTMF tones, and synthesize Morse.', 'audiocipher-stego-engine', 'audiocipher-stego-engine']
    ],
    security: [
      ['Web Security Guard', 'headers & csp', 'Audit HTTP security headers, build strict CSP Level 3 policies, and compute SHA-384 SRI hashes.', 'web-security-guard', 'web-security-guard'],
      ['Payload Entropy Studio', 'binary analysis', 'Visualize 32-byte sliding-window Shannon entropy to spot packed, encrypted, or obfuscated sections.', 'payload-entropy-studio', 'payload-entropy-studio'],
      ['EnvGuard Secrets Vault', 'aes-256-gcm', 'Encrypt .env files in-browser with Argon2id + AES-256-GCM and split keys with Shamir quorum.', 'envguard-secrets-vault', 'envguard-secrets-vault'],
      ['Domain Intel OSINT Scout', 'dns & ct logs', 'Check Certificate Transparency logs, DoH DNS records, and SPF/DMARC posture for any domain.', 'osint-scout-skill', 'osint-scout-skill'],
      ['Agent Egress Sentinel', 'network policy', 'Design outbound firewall rules, SSRF guards, and TLS SNI allowlists for autonomous agents.', 'agent-egress-sentinel', 'agent-egress-sentinel'],
      ['Agent Capsule Jail', 'sandbox policy', 'Generate seccomp syscall filters, cgroup quotas, and sandbox profiles for local AI agents.', 'agent-capsule-jail', 'agent-capsule-jail'],
      ['Agent Policy Auditor', 'least privilege', 'Audit MCP tool permissions and generate least-privilege capability manifests.', 'agent-policy-auditor', 'agent-policy-auditor'],
      ['SubSweep Lead Scanner', 'passive recon', 'Run passive DNS discovery and tech-stack fingerprinting in the browser with zero cloud storage.', 'subsweep-lead-scanner', 'subsweep-lead-scanner']
    ],
    ai: [
      ['Vector Search Studio', 'hnsw + bm25', 'Run HNSW skip-graph vector search, IVF clustering, and BM25 + RRF hybrid ranking in your browser.', 'vector-search-engine', 'vector-search-engine'],
      ['PromptMaster Studio', 'prompt linter', 'Lint, structure, and compare prompts across Claude, GPT, and Gemini with token cost breakdowns.', 'promptmaster-studio', 'promptmaster-studio'],
      ['DeepSearch Agent', 'cited research', 'Run multi-source research workflows with inline citations and consensus matrices.', 'deepsearch-research-agent', 'deepsearch-research-agent'],
      ['Agent Flight Recorder', 'trace forensics', 'Scrub through hash-chained agent execution logs, tool calls, and memory state changes.', 'agent-flight-recorder', 'agent-flight-recorder'],
      ['Agent Budget Sentinel', 'token circuit breaker', 'Simulate multi-agent token spend and set hard circuit-breaker limits to stop runaway loops.', 'agent-budget-sentinel', 'agent-budget-sentinel'],
      ['Agent Mock Twin', 'offline ci mock', 'Replay deterministic LLM and OpenAPI tool responses offline so CI tests cost $0 in tokens.', 'agent-mock-twin', 'agent-mock-twin'],
      ['Agent Gods Eye', 'dag topology', 'Visualize multi-agent DAG dependencies, message bottlenecks, and cyclic deadlocks.', 'agent-gods-eye', 'agent-gods-eye'],
      ['WebMCP Protocol Suite', 'json-rpc 2.0', 'Test MCP server tool calls, prompts, and resources directly from a browser workbench.', 'webmcp-protocol-inspector', 'webmcp-protocol-inspector']
    ],
    creative: [
      ['Datamosh Glitch Studio', 'h.264 & crt fx', 'Corrupt video I-frames, apply chromatic aberration and Bayer dither, and export glitch clips.', 'datamosh-glitch-studio', 'datamosh-glitch-studio'],
      ['Cyber Turtle Studio', 'l-systems & g-code', 'Generate L-system fractals and vector turtle plots with SVG and CNC G-code export.', 'cyber-turtle-studio', 'cyber-turtle-studio'],
      ['UFO Sacred Geometry', 'parametric cad', 'Synthesize cymatic patterns and Metatron geometry with clean SVG, DXF, and OBJ exports.', 'ufo-sacred-geometry', 'ufo-sacred-geometry'],
      ['Reality Shader Forge', 'glsl & kde themes', 'Customize 60fps WebGL shaders and export matching KDE Plasma .colors, Alacritty, and CSS themes.', 'reality-shader-forge', 'reality-shader-forge'],
      ['Badge3D Coin Forge', '3d relief stl', 'Turn 2D SVG/PNG logos into watertight 3D relief coins and medallions ready for 3D printing.', 'badge3d-coin-generator', 'badge3d-coin-generator'],
      ['Vision Gesture Control', '21-joint hand track', 'Track 3D hand joints via webcam in the browser for touchless drawing and MIDI/MCP triggers.', 'vision-gesture-control', 'vision-gesture-control'],
      ['Zoth Scene Foundry', 'bayer pixel scenes', 'Browse and customize 1,000 deterministic ASCII and Bayer-dithered pixel-art scenes.', 'zoth-scene-foundry', 'zoth-scene-foundry'],
      ['Digital Asset Forge', '300 dpi print packs', 'Resize and package artwork into 300 DPI multi-ratio print ZIPs (2:3, 3:4, 4:5, ISO) in-browser.', 'digital-asset-forge', 'digital-asset-forge']
    ],
    dev: [
      ['Schema Illustrator', 'sql / prisma / ts', 'Draw database ER diagrams and transpile between SQL DDL, Prisma, TypeScript, Pydantic, and GraphQL.', 'schema-illustrator-studio', 'schema-illustrator-studio'],
      ['CronRhythm Studio', 'cron transpiler', 'Parse cron expressions, view a 24×7 run heatmap, and convert between systemd, K8s, and GitHub Actions.', 'cron-rhythm-studio', 'cron-rhythm-studio'],
      ['Polyglot Scaffolder', '13 frameworks', 'Convert UI components across React, Vue, Svelte, Astro, and Solid and download a ready ZIP.', 'polyglot-framework-exporter', 'polyglot-framework-exporter'],
      ['AEO Graph Engine', 'schema.org json-ld', 'Build and validate Schema.org @graph JSON-LD for WebApplication, FAQPage, and LocalBusiness.', 'aeo-graph-engine', 'aeo-graph-engine'],
      ['Robots.txt Auditor', 'rfc 9309 & ai bots', 'Test robots.txt rules against Googlebot, GPTBot, ClaudeBot, and PerplexityBot.', 'robots-txt-auditor', 'robots-txt-auditor'],
      ['CWV Speed Engine', 'core web vitals', 'Analyze DOM layout shifts, render-blocking assets, and generate optimized resource hints.', 'cwv-speed-engine', 'cwv-speed-engine'],
      ['PWA Manifest Studio', 'service worker zip', 'Generate manifest.json, offline ServiceWorker scripts, and app icon bundles in one click.', 'pwa-manifest-builder', 'pwa-manifest-builder'],
      ['Zoth WebGen', 'local site foundry', 'Scaffold static sites locally and deploy straight to Netlify from the command line or browser.', 'zoth-webgen', 'zoth-webgen']
    ]
  };

  const ALL_TOOLS = Object.values(TOOLS_BY_CAT).flat();
  const toolGrid = document.getElementById('toolGrid');
  const toolSearch = document.getElementById('toolSearch');
  const toolSearchClear = document.getElementById('toolSearchClear');
  const toolCountBadge = document.getElementById('toolCountBadge');
  let activeToolCat = 'popular';
  let activeToolQuery = '';

  function renderTools() {
    if (!toolGrid) return;
    const q = activeToolQuery.trim().toLowerCase();
    const baseList = q
      ? ALL_TOOLS
      : (activeToolCat === 'all' ? ALL_TOOLS : (TOOLS_BY_CAT[activeToolCat] || TOOLS_BY_CAT.popular));

    const list = q
      ? baseList.filter(([name, tag, desc, id]) =>
          name.toLowerCase().includes(q) ||
          tag.toLowerCase().includes(q) ||
          desc.toLowerCase().includes(q) ||
          id.toLowerCase().includes(q)
        )
      : baseList;

    if (toolSearchClear) toolSearchClear.hidden = !q;
    if (toolCountBadge) {
      toolCountBadge.textContent = q
        ? `${list.length} match${list.length === 1 ? '' : 'es'} / 40`
        : `showing ${list.length} / 40`;
    }

    if (!list.length) {
      toolGrid.innerHTML = `
        <div class="tool-empty">
          <p>No featured workstation matched "<strong>${q.replace(/[<>&"]/g, '')}</strong>" — search all 88 tools directly in Zoth Studio v2.</p>
          <div class="tool-empty-actions">
            <button type="button" class="chip" id="resetToolSearchBtn">reset filter</button>
            <a class="btn ghost-gold" href="https://zoth.tech">Open All 88 Tools →</a>
          </div>
        </div>
      `;
      const resetBtn = document.getElementById('resetToolSearchBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          activeToolQuery = '';
          if (toolSearch) toolSearch.value = '';
          renderTools();
        });
      }
      return;
    }

    const NULLAI_TOOL_REPOS = new Set([
    'aeo-graph-engine',
    'agent-budget-sentinel',
    'agent-capsule-jail',
    'agent-egress-sentinel',
    'agent-flight-recorder',
    'agent-gods-eye',
    'agent-mock-twin',
    'agent-policy-auditor',
    'agent-prompt-firewall',
    'audiocipher-stego-engine',
    'badge3d-coin-generator',
    'cron-rhythm-studio',
    'cwv-speed-engine',
    'cyber-turtle-studio',
    'datamosh-glitch-studio',
    'deepsearch-research-agent',
    'digital-asset-forge',
    'envguard-secrets-vault',
    'jwt-inspector-guard',
    'mcp-lens',
    'nexus-3d-scene-studio',
    'osint-scout-skill',
    'payload-entropy-studio',
    'polyglot-framework-exporter',
    'promptmaster-studio',
    'pwa-manifest-builder',
    'reality-shader-forge',
    'regex-droid-builder',
    'robots-txt-auditor',
    'schema-illustrator-studio',
    'subsweep-lead-scanner',
    'ufo-sacred-geometry',
    'vector-search-engine',
    'vision-gesture-control',
    'web-security-guard',
    'webmcp-protocol-inspector',
    'yara-sigma-forge',
    'zoth-webgen'
  ]);
  function toolRepoUrl(repo) {
    return `https://github.com/${NULLAI_TOOL_REPOS.has(repo) ? 'NullAITech' : '1nc0gn30'}/${repo}`;
  }

  toolGrid.innerHTML = list.map(([name, tag, desc, id, repo]) => `
      <article class="tool-item">
        <div>
          <div class="tool-top">
            <h3>${name}</h3>
            <span class="tool-tag">${tag}</span>
          </div>
          <p>${desc}</p>
        </div>
        <div class="tool-foot">
          <a href="https://zoth.tech/tools/${id}">Open Studio →</a>
          <div class="tool-foot-meta">
            <button type="button" class="tool-copy-btn" data-tool-copy="https://zoth.tech/tools/${id}" title="Copy direct tool URL">copy url</button>
            <a class="repo-link" href="${toolRepoUrl(repo)}">github ↗</a>
          </div>
        </div>
      </article>
    `).join('');

    toolGrid.querySelectorAll('.tool-copy-btn[data-tool-copy]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!navigator.clipboard) return;
        navigator.clipboard.writeText(btn.dataset.toolCopy).then(() => {
          const orig = btn.textContent;
          btn.textContent = '✓ copied';
          setTimeout(() => { btn.textContent = orig; }, 1400);
        }).catch(() => {});
      });
    });
  }

  document.querySelectorAll('.cat-tabs [data-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cat-tabs [data-cat]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeToolCat = btn.dataset.cat;
      if (activeToolQuery) {
        activeToolQuery = '';
        if (toolSearch) toolSearch.value = '';
      }
      renderTools();
    });
  });

  if (toolSearch) {
    toolSearch.addEventListener('input', () => {
      activeToolQuery = toolSearch.value;
      renderTools();
    });
  }
  if (toolSearchClear) {
    toolSearchClear.addEventListener('click', () => {
      activeToolQuery = '';
      if (toolSearch) {
        toolSearch.value = '';
        toolSearch.focus();
      }
      renderTools();
    });
  }

  const dlg = document.getElementById('term'), out = document.getElementById('termOut'), inp = document.getElementById('termIn');
  const reelDialog = document.getElementById('reelDialog'), reelPlayer = document.getElementById('reelPlayer');

  addEventListener('keydown', e => {
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && (!dlg || !dlg.open) && toolSearch) {
      e.preventDefault();
      toolSearch.focus();
    }
  });
  renderTools();

  document.querySelectorAll('.copy-cmd[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      copyText(btn.dataset.copy).then(() => {
        const orig = btn.textContent;
        btn.textContent = '✓ copied';
        setTimeout(() => { btn.textContent = orig; }, 1600);
      }).catch(() => {});
    });
  });

  // ---- 7. Showreel Theater Modal ----
  const openShowreelBtn = document.getElementById('openShowreelBtn');
  const reelCloseBtn = document.getElementById('reelCloseBtn');
  if (openShowreelBtn && reelDialog) {
    openShowreelBtn.addEventListener('click', () => {
      reelDialog.showModal();
      if (reelPlayer) reelPlayer.play().catch(() => {});
    });
  }
  if (reelCloseBtn && reelDialog) {
    reelCloseBtn.addEventListener('click', () => {
      if (reelPlayer) reelPlayer.pause();
      reelDialog.close();
    });
  }
  if (reelDialog) {
    reelDialog.addEventListener('click', e => {
      if (e.target === reelDialog) {
        if (reelPlayer) reelPlayer.pause();
        reelDialog.close();
      }
    });
  }

  // ---- 8. 60fps Master Loop (Single-frame static mode under prefers-reduced-motion) ----
  let visible = true, lastLat = 0;
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; });

  function frame(t) {
    if (visible && scrollY < innerHeight * 1.25) {
      updateStage(t);
      if (t - lastLat > 36) {
        lastLat = t;
        drawLattice(t);
      }
    }
    if (!reduced) {
      requestAnimationFrame(frame);
    }
  }

  setupLattice();
  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      setupHeroCanvasDpr();
      setupLattice();
      if (reduced) {
        drawLattice(0);
        updateStage(performance.now());
      }
    }, 150);
  });
  if (reduced) {
    drawLattice(0);
    updateStage(performance.now());
  } else {
    requestAnimationFrame(frame);
  }

  // ---- 9. Solana Tip Copy & Interactive Sovereign Shell ----
  const copySolBtn = document.getElementById('copySolBtn');
  if (copySolBtn) {
    copySolBtn.addEventListener('click', () => {
      const addr = copySolBtn.dataset.sol;
      copyText(addr).then(() => {
        const orig = copySolBtn.innerHTML;
        copySolBtn.innerHTML = '<span>✓ Copied Solana Address!</span><span class="link-arrow">OK</span>';
        setTimeout(() => { copySolBtn.innerHTML = orig; }, 1700);
      }).catch(() => {});
    });
  }

  const say = s => {
    if (!out) return;
    out.textContent += s + '\n';
    out.scrollTop = out.scrollHeight;
  };

  const NEOFETCH = [
    '  ⣀⣤⣶⣿⣿⣿⣿⣶⣤⣀      1nc0gn30@nullai.tech',
    ' ⣾⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷     ────────────────────────────────────────────',
    ' ⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿     OS:      ZothOS v3.4.0 (Debian 13 KDE 6 · 445 CLI · 146 tests)',
    ' ⢿⣿⣿⡿⠋⠀⠀⠙⢿⣿⣿⡿     Lite:    ZothOS-Lite v1.3.0 (Dual-Boot Sandbox · 56 Models · toram)',
    '  ⠻⣿⣷⣤⣀⣀⣤⣾⣿⠟      Studio:  Zoth Studio v2 (88 Tools: 43 Web + 45 CLI · 184 routes)',
    '    ⠉⠛⠿⠿⠿⠛⠉        Bots:    Zoth AutoBot v4.2.0 (:8192 · 18 MCP) · Bot OS v2.1.0 (:8190)',
    '                    Agents:  Zoth Civilization v3.0.0 (23 Pantheon · 13 APIs · 157 tests)',
    '                    Mesh:    ZothNet v1.3.0 (3/5-Hop Sphinx 1,280B · Vaelor L1 · 15 MCP)',
    '                    XR/VPS:  Zoth Spatial Desk v3.0.0 (16 Quest 3S VR apps · Stream v10.0)',
    '                    GitHub:  143 repos (1nc0gn30) + 72 repos (NullAITech)',
    '                    Access:  100% Free · Zero Paywalls · Zero Telemetry'
  ].join('\n');

  const CMD = {
    help: () => 'cmds: neofetch whoami ls apk game fx <hybrid|braille|dither|ascii|lattice> loop <auto|spin|action> theme zoth autobot zothos lite civ zothnet spatial hermes fieldkit links tip clear exit',
    neofetch: () => NEOFETCH,
    whoami: () => '1nc0gn30 (@1nc0gn30) · Neal Frazier Tech · NullAI Platform (143 + 72 public GitHub repos).',
    apk: () => {
      window.location.href = '/world-of-zoth.apk';
      return 'downloading world-of-zoth.apk (2.1MB)...';
    },
    game: () => {
      window.location.href = '/game.html';
      return 'launching world-of-zoth v2.0 in browser...';
    },
    ls: () => 'world-of-zoth.apk  zoth-studio-v2/ (88 tools, 86 unique repos, 45 workstations, 184 routes)  zoth-autobot-v4.2.0/ (:8192, 18 MCP)  zoth-bot-os-v2.1.0/ (:8190)  zothos-v3.4.0/ (444 CLI, 146 tests)  zothos-lite-v1.3.0/ (56 models)  zothnet-v1.3.0/ (3/5-hop sphinx, 15 MCP)  zoth-civilization-v3.0.0/ (23 pantheon, 157 tests)  zoth-vr-desk-v3.0.0/ (16 quest 3s apps, vps stream v10.0)  hermes-zoth/  fieldkit/',
    fx: arg => {
      if (['hybrid', 'braille', 'dither', 'ascii', 'lattice'].includes(arg)) {
        activeFx = arg;
        document.querySelectorAll('[data-fx]').forEach(b => b.classList.toggle('active', b.dataset.fx === arg));
        return 'fx switched to ' + arg;
      }
      return 'usage: fx <hybrid|braille|dither|ascii|lattice>';
    },
    loop: arg => {
      if (SEQUENCES[arg]) {
        activeSeq = arg;
        seqIndex = 0;
        seqSwitchTime = performance.now();
        document.querySelectorAll('[data-seq]').forEach(b => b.classList.toggle('active', b.dataset.seq === arg));
        return 'motion switched to ' + arg;
      }
      return 'usage: loop <auto|spin|action>';
    },
    theme: () => {
      const next = currentReality === 'obsidian' ? 'vellum' : 'obsidian';
      applyReality(next);
      return 'reality switched to ' + next;
    },
    zoth: () => 'zoth studio v2: 88 free tools (43 in-browser/webgpu + 44 cli/daemon/hybrid, 86 unique repos, 45 workstations, 184 routes) · autobot v4.2.0 (:8192, 18 mcp) · bot os v2.1.0 (:8190) -> https://zoth.tech',
    autobot: () => 'zoth autobot v4.2.0 (:8192) + zoth bot os v2.1.0 (:8190): native agy/hermes/muse auto-routing, bot fleet studio, workspace auto-harvest, corpus backfill, single-bot export/import/clone, 60fps showreel, /showcase & 18 mcp tools -> https://zoth.tech/tools/zoth-autobot',
    zothos: () => 'zothos v3.4.0 (zothos-3.4-amd64.iso): debian 13 · kde plasma 6 · 444 chroot cli binaries · 146 tests · zoth-vps v2.6 · zoth-sandbox · zothnet-tor-mode -> https://zoth.tech/os',
    lite: () => 'zothos-lite v1.3.0: dual-boot sandbox & zothnet privacy edition · volatile ram ed25519/x25519 .zoth rotation · 3/5-hop sphinx + chaff toggle · 56 curated models across 8 providers -> https://zoth.tech/lite',
    civ: () => 'zoth civilization v3.0.0: 23 pantheon agents · 22-key sanctuary · 13 civic/pantheon analytics apis · 6 standalone civic dashboards · 157 tests -> https://zoth-civilization.netlify.app',
    zothnet: () => 'zothnet v1.3.0: 3/5-hop sphinx 1,280b mixnet (x25519 + ed25519 + chacha20-poly1305 per-hop aead subkeys) · 60d pinned guard · stream isolation · obfs4/tls1.3-mimic/quic-noise · chaff · zero-js shield · loopback socks5 · vaelor l1 dag · 15 mcp tools -> https://zoth.tech/net',
    spatial: () => 'zoth spatial desk v3.0.0: 60fps 1080p va-api/nvenc webcodecs · 25-joint webxr hands · touchable 3d keyboard · quest 3/3s apk + 16 quest 3s vr apps + 24/7 vps studio stream v10.0 -> https://github.com/NullAITech/zoth-vr-desk',
    hermes: () => 'hermes-zoth: git clone https://github.com/1nc0gn30/hermes-zoth && cd hermes-zoth && ./install.sh',
    fieldkit: () => 'fieldkit: physical ai & smart-glasses standard coined by 1nc0gn30 -> /fieldkit.html',
    nullai: () => 'https://nullai.tech · NullAI Platform · 143 (1nc0gn30) + 72 (NullAITech) public GitHub repos.',
    links: () => 'x.com/1nc0gn30 · github.com/1nc0gn30 (143) · github.com/NullAITech (72) · nullai.tech · zoth.tech · zoth.tech/os · zoth.tech/lite · zoth.tech/net',
    tip: () => 'stripe: https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X · sol: GG2eQbVh8ut1BK6j1A2tz7pSySdLpD38BgyEhGcxdXoK',
    sudo: () => 'nice try.',
    clear: () => { if (out) out.textContent = ''; return null; },
    exit: () => { if (dlg) dlg.close(); return null; }
  };

  function runCommand(raw) {
    const v = (raw || '').trim().toLowerCase();
    if (!v) return;
    say('$ ' + v);
    const parts = v.split(/\s+/);
    const f = CMD[parts[0]];
    const r = f ? f(parts[1]) : 'command not found: ' + v + ' (try help)';
    if (r) say(r);
  }

  function openTerm() {
    if (!dlg || dlg.open) return;
    out.textContent = NEOFETCH + '\n\nType "help" or click any command chip above.\n';
    dlg.showModal();
    if (inp) inp.focus();
  }

  const termBtn = document.getElementById('termBtn');
  const termCloseBtn = document.getElementById('termCloseBtn');
  if (termBtn) termBtn.addEventListener('click', openTerm);
  if (termCloseBtn && dlg) termCloseBtn.addEventListener('click', () => dlg.close());
  if (dlg) {
    dlg.addEventListener('click', e => {
      if (e.target === dlg) dlg.close();
    });
  }
  document.querySelectorAll('[data-term-run]').forEach(chip => {
    chip.addEventListener('click', () => {
      runCommand(chip.dataset.termRun);
    });
  });

  addEventListener('keydown', e => {
    if (e.key === '`' && document.activeElement !== inp) {
      e.preventDefault();
      openTerm();
    }
  });

  // ---- Dynamic Braille Scramble on Nav Tabs ----
  const BRAILLE_CHARS = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏⠋⠙▦⬡⠿⠾⠽⠻';
  document.querySelectorAll('.nav-tab').forEach(tab => {
    const glyphEl = tab.querySelector('.tab-glyph');
    const labelEl = tab.querySelector('.tab-label');
    if (!labelEl) return;
    const origGlyph = glyphEl ? glyphEl.textContent : '';
    const origText = tab.getAttribute('data-txt') || labelEl.textContent;
    let scrambleInterval = null;

    tab.addEventListener('mouseenter', () => {
      if (reduced) return;
      let step = 0;
      clearInterval(scrambleInterval);
      scrambleInterval = setInterval(() => {
        step++;
        if (glyphEl) {
          glyphEl.textContent = BRAILLE_CHARS[Math.floor(Math.random() * BRAILLE_CHARS.length)];
        }
        if (origText) {
          labelEl.textContent = origText.split('').map((ch, idx) => {
            if (idx < step / 2) return origText[idx];
            return BRAILLE_CHARS[Math.floor(Math.random() * BRAILLE_CHARS.length)];
          }).join('');
        }
        if (step > 12) {
          clearInterval(scrambleInterval);
          if (glyphEl) glyphEl.textContent = origGlyph;
          labelEl.textContent = origText;
        }
      }, 32);
    });

    tab.addEventListener('mouseleave', () => {
      clearInterval(scrambleInterval);
      if (glyphEl) glyphEl.textContent = origGlyph;
      labelEl.textContent = origText;
    });
  });

  const termForm = document.getElementById('termForm');
  if (termForm) {
    termForm.addEventListener('submit', e => {
      e.preventDefault();
      const v = inp.value;
      inp.value = '';
      runCommand(v);
    });
  }
})();
