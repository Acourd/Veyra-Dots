/* Axkern Cinema Runtime v1.2 — Zero-Dep Dual UMD (Browser window.AxkernCinema + Node CommonJS).
 * Includes Astra-extracted primitives: void/editorial paper worlds, fiber/thread fields,
 * extruded smoked glass, metallic masked rise, diagonal chevron wipes, vector cursor ripples,
 * sequential non-overlapping swaps, concentric tick rings, dot-matrix type & procedural film grain.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AxkernCinema = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const { sin, cos, exp, pow, min, max, PI } = Math;
  const isFinite = Number.isFinite;

  // ------------------------------------------------------------------ time curves
  const clamp = (x, a = 0, b = 1) => (isFinite(x) ? min(b, max(a, x)) : a);
  function phase(t, a, b) {
    if (!isFinite(t) || !isFinite(a) || !isFinite(b)) return 0;
    if (b <= a) return t >= b ? 1 : 0;
    return clamp((t - a) / (b - a));
  }
  const mix = (a, b, p) => a + (b - a) * p;
  const smooth = u => u * u * (3 - 2 * u);
  const ss = (t, a, b) => smooth(phase(t, a, b));
  const settle = (t, a, b) => 1 - pow(1 - phase(t, a, b), 4);
  const travel = (t, a, b) => {
    const p = phase(t, a, b);
    return p < 0.5 ? 8 * pow(p, 4) : 1 - 8 * pow(1 - p, 4);
  };
  const spring = (p, d = 6.2, f = 12.5) => {
    if (!isFinite(p) || p <= 0) return 0;
    if (p >= 1) return 1;
    return 1 - exp(-d * p) * cos(f * p);
  };

  // ------------------------------------------------------------------ color & context helpers
  function hexRgba(hex, a = 1) {
    const alpha = clamp(a, 0, 1);
    const h = String(hex || '').replace('#', '').trim();
    let r = 0, g = 0, b = 0;
    if (/^[0-9a-f]{3}$/i.test(h)) {
      r = parseInt(h[0] + h[0], 16); g = parseInt(h[1] + h[1], 16); b = parseInt(h[2] + h[2], 16);
    } else if (/^[0-9a-f]{6}$/i.test(h)) {
      r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16);
    } else if (/^[0-9a-f]{8}$/i.test(h)) {
      r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16);
      return `rgba(${r},${g},${b},${+(alpha * (parseInt(h.slice(6, 8), 16) / 255)).toFixed(4)})`;
    }
    return `rgba(${r},${g},${b},${alpha})`;
  }
  function ramp(ctx, x1, y1, x2, y2, colors) {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    const n = max(1, colors.length - 1);
    colors.forEach((v, i) => g.addColorStop(i / n, v));
    return g;
  }
  function layer(ctx, x, y, s, alpha, fn, angle = 0) {
    if (!(alpha > 0.001 && s > 0.001)) return;
    ctx.save();
    try {
      ctx.globalAlpha *= clamp(alpha);
      ctx.translate(x, y);
      if (angle) ctx.rotate(angle);
      if (s !== 1) ctx.scale(s, s);
      fn();
    } finally {
      ctx.restore();
    }
  }
  function rrect(ctx, x, y, w, h, r, fill, stroke, lw = 1.5) {
    const sw = max(0, w), sh = max(0, h);
    if (sw <= 0 || sh <= 0) return;
    ctx.beginPath();
    ctx.roundRect(x, y, sw, sh, max(0, min(r, min(sw, sh) / 2)));
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke && lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function glow(ctx, x, y, r, hex, alpha = 1, yRatio = 1) {
    if (!(alpha > 0.001 && r > 0)) return;
    layer(ctx, x, y, 1, 1, () => {
      if (yRatio !== 1) ctx.scale(1, yRatio);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, hexRgba(hex, alpha));
      g.addColorStop(0.38, hexRgba(hex, alpha * 0.32));
      g.addColorStop(1, hexRgba(hex, 0));
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
    });
  }

  // ------------------------------------------------------------------ dual worlds (Void / Editorial Paper)
  function drawVoidBackdrop(ctx, W, H, t, opts = {}) {
    if (!(W > 0 && H > 0)) return;
    const safeT = isFinite(t) ? t : 0;
    const bg = opts.bg || '#08090d';
    const key = opts.keyColor || '#dce4f2';
    const rim = opts.rimColor || '#75a8ff';
    const gridStep = isFinite(opts.gridStep) && opts.gridStep > 0 ? opts.gridStep : 96;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    glow(ctx, W * 0.32 + 80 * sin(safeT * 0.58), -H * 0.06, W * 0.62, key, opts.keyAlpha ?? 0.11, 0.8);
    glow(ctx, W * 0.96, H * 0.8, W * 0.52, rim, opts.rimAlpha ?? 0.09, 0.9);
    if (opts.grid !== false) {
      ctx.beginPath();
      const X = W / 2, Y = H / 2;
      for (let x = X % gridStep; x < W; x += gridStep) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (let y = Y % gridStep; y < H; y += gridStep) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.strokeStyle = hexRgba('#dce4f2', opts.gridAlpha ?? 0.04);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function createEditorialPaper(canvasFactory, W, H, stops) {
    const off = canvasFactory(W, H), p = off.getContext('2d');
    const colors = stops || ['#faf9ff', '#ebe7ff', '#c9d9ff', '#eef2ff'];
    p.fillStyle = ramp(p, W * 0.3, 0, W * 0.7, H, colors);
    p.fillRect(0, 0, W, H);
    p.strokeStyle = 'rgba(255,255,255,0.44)';
    p.lineWidth = 1.6;
    for (let i = -42; i < 62; i++) {
      p.beginPath();
      p.moveTo(-180, H * 0.62 + i * 18);
      p.bezierCurveTo(W * 0.5, H * 0.88 + i * 6, W * 0.56, H * 0.05 + i * 8, W + 180, H * 0.32 + i * 24);
      p.stroke();
    }
    return off;
  }

  function drawPaperDrift(ctx, paper, W, H, t) {
    if (!paper || !(W > 0 && H > 0)) return;
    const d = sin(t * 1.15) * 0.025 + 0.03;
    ctx.drawImage(paper, -W * d, -H * 0.02, W * 1.07, H * 1.07);
  }

  // ------------------------------------------------------------------ living motion motifs
  function drawFiberField(ctx, W, H, t, opts = {}) {
    const rawStrands = opts.strands ?? 64;
    const strands = isFinite(rawStrands) ? Math.min(256, Math.floor(rawStrands)) : 64;
    if (!(W > 0 && H > 0 && strands > 0)) return;
    const safeT = isFinite(t) ? t : 0;
    const Y = opts.cy ?? H / 2;
    const strength = opts.strength ?? 1;
    const colors = opts.colors || ['#3e82ff', '#7c6ff7', '#38bdf8', '#a5b4fc', '#f472b6'];
    const ph = safeT * (opts.speed ?? 2.0);
    const ampScale = opts.ampScale ?? 1;
    ctx.save();
    try {
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = ramp(ctx, 0, 0, W, 0, colors);
      for (let i = 0; i < strands; i++) {
        const f = i / max(1, strands - 1);
        ctx.globalAlpha = (i % 8 === 0 ? 0.48 : 0.17) * strength;
        ctx.lineWidth = i % 8 === 0 ? 2.6 : 1.25;
        ctx.beginPath();
        for (let x = -8; x <= W + 12; x += 12) {
          const u = x / W, w = u * 6 + ph;
          const a = 128 * cos(w - 3 * f) + 152 * sin(w * 0.71 + f * 3.8) + 78 * cos(2 * w + f * 2.1);
          const y = Y + ampScale * a + 120 * (f - 0.5) + cos(u * 10 - ph) * 24;
          if (x <= -8) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } finally {
      ctx.restore();
    }
    if (opts.centerDarken !== false) {
      glow(ctx, W / 2, Y, min(W, H) * 0.62, opts.darkenColor || '#070914', 0.88);
    }
  }

  function drawThreadBundle(ctx, W, H, t, opts = {}) {
    if (!(W > 0 && H > 0)) return;
    const safeT = isFinite(t) ? t : 0;
    const y0 = opts.y ?? H * 0.5;
    const amp = opts.amp ?? 180;
    const alpha = opts.alpha ?? 1;
    const pulseX = opts.pulse ?? 0.5;
    const focus = opts.focus ?? 0.8;
    const rawCount = opts.strands ?? 37;
    const count = isFinite(rawCount) ? Math.min(201, Math.floor(rawCount)) : 37;
    if (count <= 0) return;
    const tint = opts.color || '#dce8ff';
    const accent = opts.accent || '#38bdf8';
    const bend = (u, v) => {
      const p = 6.5 * u - safeT * 1.1;
      const k = 1 - focus * exp(-((u - 0.5) ** 2) * 38);
      return k * amp * (0.4 * sin(5.6 * u + safeT * 0.85) + v * (0.64 * cos(p) + 0.3 * sin(p * 1.7 + v)) + 0.18 * sin(p + v * 2));
    };
    layer(ctx, 0, y0, 1, alpha, () => {
      const px = W * pulseX;
      glow(ctx, px, bend(pulseX, 0), W * 0.28, accent, 0.16, 0.5);
      ctx.strokeStyle = ramp(ctx, px - W * 0.45, 0, px + W * 0.45, 0, [hexRgba(tint, 0.18), hexRgba(tint, 0.46), '#ffffff', hexRgba(accent, 0.65), hexRgba(tint, 0.14)]);
      const baseA = ctx.globalAlpha;
      const half = Math.floor(count / 2);
      for (let n = -half; n <= half; n++) {
        const v = n / max(1, half);
        ctx.globalAlpha = baseA * (n === 0 ? 1 : 0.15 + 0.38 * pow(0.5 + 0.5 * cos(n * 0.6 + safeT * 1.8), 3));
        ctx.lineWidth = n === 0 ? 2.8 : 1.15;
        ctx.beginPath();
        for (let i = 0; i <= 96; i++) {
          const u = i / 96, pxI = W * u, pyI = bend(u, v);
          if (i === 0) ctx.moveTo(pxI, pyI); else ctx.lineTo(pxI, pyI);
        }
        ctx.stroke();
        if (n % 4 === 0) {
          const u = ((safeT * (0.24 + 0.06 * sin(n)) + n * 0.382) % 1 + 1) % 1;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(u * W, bend(u, v), 1.8 + cos(n) * 0.8, 0, PI * 2); ctx.fill();
        }
      }
      ctx.globalAlpha = baseA;
      const py = bend(pulseX, 0);
      glow(ctx, px, py, 98, accent, 0.62, 0.72);
      glow(ctx, px, py, 240, '#ffffff', 0.45, 0.03);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(px, py, 6, 0, PI * 2); ctx.fill();
    });
  }

  // ------------------------------------------------------------------ physical smoked glass & panels
  function drawSmokedGlass(ctx, w, h, r, shine = 0, opts = {}) {
    const sw = max(0, w), sh = max(0, h);
    if (sw <= 0 || sh <= 0) return;
    const sr = max(0, min(r, min(sw, sh) / 2));
    const safeShine = isFinite(shine) ? clamp(shine, -2, 2) : 0;
    const x = -sw / 2, y = -sh / 2;
    glow(ctx, 0, sh * 0.42, sw * 0.62, opts.glowColor || '#dce4f2', opts.glowAlpha ?? 0.12, 0.36);
    const rawDepth = opts.depth ?? 8;
    const depth = isFinite(rawDepth) ? min(64, max(0, Math.floor(rawDepth))) : 8;
    for (let i = depth; i >= 0; i -= 2) {
      rrect(ctx, x, y + i, sw, sh, sr, '#090a0d', ramp(ctx, x, 0, -x, 0, ['#555864', '#131419', '#3a3d46', '#111216']), 1.4);
    }
    const bodyColors = opts.bodyColors || ['#43464f', '#212329', '#0e1014'];
    const rimColors = opts.rimColors || ['#f5f6fa', '#5d606c', '#23262e', '#9aa0b0'];
    rrect(ctx, x, y, sw, sh, sr, ramp(ctx, x, y * 0.8, sw * 0.2, -y, bodyColors), ramp(ctx, x, y, -x, -y, rimColors), opts.rimWidth || 2);
    rrect(ctx, x + 4, y + 4, sw - 8, sh - 8, max(0, sr - 4), null, 'rgba(255,255,255,0.1)', 1);
    ctx.save();
    try {
      ctx.beginPath(); ctx.roundRect(x, y, sw, sh, sr); ctx.clip();
      const lx = mix(-sw, sw, safeShine);
      ctx.fillStyle = ramp(ctx, lx - sw * 0.28, 0, lx + sw * 0.22, sh * 0.25, ['rgba(255,255,255,0)', 'rgba(255,255,255,0.14)', 'rgba(255,255,255,0)']);
      ctx.fillRect(x, y, sw, sh);
    } finally {
      ctx.restore();
    }
  }

  // ------------------------------------------------------------------ metallic editorial typography
  function drawMetallicText(ctx, str, x, y, size, opts = {}) {
    const family = opts.font || '"Segoe UI Variable Display","Segoe UI",system-ui,sans-serif';
    const weight = opts.weight || 700;
    const tracking = opts.tracking ?? -0.048;
    const fill = opts.color || ramp(ctx, 0, y - size * 0.37, 0, y + size * 0.48, opts.gradient || ['#ffffff', '#e6e9f2', '#9ea5b4']);
    ctx.save();
    try {
      ctx.font = `${weight} ${size}px ${family}`;
      if (ctx.letterSpacing !== undefined) ctx.letterSpacing = `${size * tracking}px`;
      ctx.textAlign = opts.align || 'center';
      ctx.textBaseline = opts.baseline || 'alphabetic';
      ctx.fillStyle = fill;
      ctx.fillText(str, x, y + (opts.baselineOffset ?? size * 0.33), opts.maxW);
    } finally {
      ctx.restore();
    }
  }

  function drawMaskedRise(ctx, lines, cx, cy, size, t, start, opts = {}) {
    const arr = Array.isArray(lines) ? lines : [lines];
    const alpha = opts.alpha ?? 1;
    const dur = opts.duration ?? 0.72;
    const stag = opts.stagger ?? 0.085;
    const lh = opts.lineHeight ?? 1.07;
    const halfW = max(1, opts.clipHalfW ?? 1200);
    arr.forEach((str, i) => {
      const p = settle(t, start + i * stag, start + dur + i * stag);
      const ly = cy + (i - (arr.length - 1) / 2) * size * lh;
      layer(ctx, cx, ly, 1, alpha * clamp(p * 2.2), () => {
        ctx.beginPath(); ctx.rect(-halfW, -size * 0.68, halfW * 2, size * 1.38); ctx.clip();
        drawMetallicText(ctx, str, 0, (1 - p) * size * 1.24, size, { ...opts, maxW: opts.maxW });
      });
    });
  }

  function drawTag(ctx, str, x, y, color, size = 24, align = 'center', tracking = 0.095) {
    drawMetallicText(ctx, str, x, y, size, { font: '"Cascadia Mono",Consolas,monospace', weight: 600, tracking, color, align, baselineOffset: 0 });
  }

  // ------------------------------------------------------------------ transitions & feedback
  function drawDiagonalWipe(ctx, W, H, p, colors) {
    if (!(p > 0 && p < 1 && W > 0 && H > 0)) return;
    const cols = colors || ['#38bdf8', '#f0f7ff'];
    const x = W * 1.15 - p * (W * 1.8 + H * 0.52);
    const h = H * 1.35, w = W * 0.28, Y = H / 2;
    cols.forEach((col, j) => {
      const cx = x + j * w;
      ctx.beginPath();
      ctx.moveTo(cx, Y);
      ctx.lineTo(cx + h * 0.36, Y - h / 2);
      ctx.lineTo(cx + h * 0.36 + w, Y - h / 2);
      ctx.lineTo(cx + w, Y);
      ctx.lineTo(cx + h * 0.36 + w, Y + h / 2);
      ctx.lineTo(cx + h * 0.36, Y + h / 2);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
    });
  }

  function drawVignette(ctx, W, H, strength = 0.38) {
    if (!(W > 0 && H > 0)) return;
    const s = clamp(strength, 0, 1);
    const g = ctx.createRadialGradient(W / 2, H / 2, min(W, H) * 0.34, W / 2, H / 2, Math.hypot(W, H) * 0.56);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${s})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // ------------------------------------------------------------------ Astra v1.2 cinema primitives
  const DOT_MAP = {
    A:'01110,10001,10001,11111,10001,10001,10001', B:'11110,10001,10001,11110,10001,10001,11110', C:'01110,10001,10000,10000,10000,10001,01110',
    D:'11110,10001,10001,10001,10001,10001,11110', E:'11111,10000,10000,11110,10000,10000,11111', F:'11111,10000,10000,11110,10000,10000,10000',
    G:'01110,10001,10000,10111,10001,10001,01110', H:'10001,10001,10001,11111,10001,10001,10001', I:'11111,00100,00100,00100,00100,00100,11111',
    J:'00111,00010,00010,00010,10010,10010,01100', K:'10001,10010,10100,11000,10100,10010,10001', L:'10000,10000,10000,10000,10000,10000,11111',
    M:'10001,11011,10101,10101,10001,10001,10001', N:'10001,11001,10101,10011,10001,10001,10001', O:'01110,10001,10001,10001,10001,10001,01110',
    P:'11110,10001,10001,11110,10000,10000,10000', Q:'01110,10001,10001,10001,10101,10010,01101', R:'11110,10001,10001,11110,10100,10010,10001',
    S:'01111,10000,10000,01110,00001,00001,11110', T:'11111,00100,00100,00100,00100,00100,00100', U:'10001,10001,10001,10001,10001,10001,01110',
    V:'10001,10001,10001,10001,10001,01010,00100', W:'10001,10001,10001,10101,10101,11011,10001', X:'10001,01010,00100,00100,00100,01010,10001',
    Y:'10001,10001,01010,00100,00100,00100,00100', Z:'11111,00001,00010,00100,01000,10000,11111', '-':'00000,00000,00000,11111,00000,00000,00000',
    ' ':'000,000,000,000,000,000,000', '.':'000,000,000,000,000,010,010', '&':'01100,10010,10100,01000,10101,10010,01101',
    '0':'01110,10001,10011,10101,11001,10001,01110', '1':'00100,01100,00100,00100,00100,00100,01110', '2':'01110,10001,00001,00110,01000,10000,11111',
    '3':'01110,10001,00001,00110,00001,10001,01110', '4':'00010,00110,01010,10010,11111,00010,00010', '5':'11111,10000,11110,00001,00001,10001,01110',
    '6':'00110,01000,10000,11110,10001,10001,01110', '7':'11111,00001,00010,00100,01000,01000,01000', '8':'01110,10001,10001,01110,10001,10001,01110',
    '9':'01110,10001,10001,01111,00001,00010,01100'
  };
  const DOT_GRID = {}; Object.keys(DOT_MAP).forEach(k => { DOT_GRID[k] = DOT_MAP[k].split(','); });

  function drawDotMatrix(ctx, str, cx, cy, targetW, color = '#ffffff', rev = 1, alpha = 1, accentChar = null) {
    if (str === null || str === undefined || String(str) === '' || !(targetW > 0) || !(alpha > 0.001)) return;
    const chars = String(str).toUpperCase().split('');
    const acc = accentChar === null || accentChar === undefined ? null : String(accentChar).toUpperCase();
    const cols = chars.reduce((s, ch) => s + (DOT_GRID[ch] ? DOT_GRID[ch][0].length : 3) + 1, -1);
    if (cols <= 0) return;
    const step = targetW / cols, r = step * 0.41;
    const x0 = cx - (cols * step) / 2 + step / 2, y0 = cy - (7 * step) / 2 + step / 2;
    layer(ctx, 0, 0, 1, alpha, () => {
      let col = 0;
      chars.forEach(ch => {
        const g = DOT_GRID[ch]; if (!g) { col += 4; return; }
        ctx.fillStyle = acc && ch === acc ? '#D71921' : color;
        for (let ry = 0; ry < 7; ry++) for (let c = 0; c < g[ry].length; c++) if (g[ry][c] === '1') {
          const s = ss(rev, ((col + c + ry * 0.45) / (cols + 5)) * 0.48, ((col + c + ry * 0.45) / (cols + 5)) * 0.48 + 0.22);
          if (s > 0.02) { ctx.beginPath(); ctx.arc(x0 + (col + c) * step, y0 + ry * step, r * s, 0, PI * 2); ctx.fill(); }
        }
        col += g[0].length + 1;
      });
    });
  }

  function drawVectorCursor(ctx, x, y, t, clickAt, opts = {}) {
    const o = opts || {};
    const enter = max(0.05, o.enter ?? 0.65), exit = max(0.05, o.exit ?? 0.35);
    const p = phase(t, clickAt, clickAt + 0.5);
    const approach = settle(t, clickAt - enter, clickAt - 0.03);
    const fade = ss(t, clickAt - enter, clickAt - enter + min(0.24, enter * 0.5)) * (1 - ss(t, clickAt + 0.16, clickAt + 0.16 + exit));
    if (!(fade > 0.001)) return;
    const ringColor = o.color || '#dce8ff';
    if (p > 0) {
      glow(ctx, x, y, 160, ringColor, (1 - p) * 0.48);
      layer(ctx, x, y, 1, 1 - p, () => {
        ctx.beginPath(); ctx.arc(0, 0, 12 + 104 * settle(p, 0, 1), 0, PI * 2);
        ctx.lineWidth = 3.5 * (1 - p); ctx.strokeStyle = hexRgba(ringColor, 1); ctx.stroke();
      });
    }
    const dx = (o.offsetX ?? 190) * (1 - approach), dy = (o.offsetY ?? 155) * (1 - approach);
    const squash = 1 - 0.2 * sin(PI * phase(t, clickAt - 0.06, clickAt + 0.12));
    layer(ctx, x + dx, y + dy, (o.scale ?? 0.92) * squash, fade, () => {
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(14, 62); ctx.lineTo(27, 43); ctx.lineTo(42, 66);
      ctx.lineTo(54, 59); ctx.lineTo(39, 36); ctx.lineTo(62, 32); ctx.closePath();
      ctx.lineJoin = 'round'; ctx.lineWidth = 4.5; ctx.strokeStyle = '#090a0e'; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fill();
    });
  }

  function drawSequentialSwap(ctx, oldFn, newFn, t, outStart, outEnd, inStart, inEnd, clipBox) {
    const outP = ss(t, outStart, outEnd), inP = ss(t, inStart, inEnd);
    const run = (fn, p, a) => {
      if (typeof fn !== 'function' || !(a > 0.001)) return;
      ctx.save();
      try {
        if (clipBox) { ctx.beginPath(); ctx.rect(clipBox.x, clipBox.y, clipBox.w, clipBox.h); ctx.clip(); }
        ctx.globalAlpha *= clamp(a);
        fn(p);
      } finally { ctx.restore(); }
    };
    if (outP < 1) run(oldFn, outP, 1 - outP);
    if (inP > 0) run(newFn, inP, inP);
  }

  function drawConcentricRings(ctx, cx, cy, t, opts = {}) {
    const o = opts || {};
    const radii = (Array.isArray(o.radii) ? o.radii : [170, 250, 340]).filter(r => isFinite(r) && r > 0);
    if (!radii.length) return;
    const col = o.color || '#7dd3fc';
    const alpha = o.alpha ?? 0.35;
    const tiltY = isFinite(o.tiltY) && Math.abs(o.tiltY) > 1e-4 ? o.tiltY : 0.28;
    const ticks = isFinite(o.ticks) && o.ticks > 0 ? Math.min(360, Math.floor(o.ticks)) : 0;
    const safeT = isFinite(t) ? t : 0;
    layer(ctx, cx, cy, 1, alpha, () => {
      ctx.scale(1, tiltY);
      radii.forEach((r, idx) => {
        ctx.beginPath(); ctx.arc(0, 0, r, 0, PI * 2);
        ctx.strokeStyle = hexRgba(col, idx === 1 ? 0.65 : 0.28);
        ctx.lineWidth = idx === 1 ? 2.6 : 1.3; ctx.stroke();
      });
      if (ticks > 0) {
        const outer = radii[radii.length - 1];
        ctx.strokeStyle = hexRgba(col, 0.34); ctx.lineWidth = 1.6;
        for (let i = 0; i < ticks; i++) {
          const a = (i / ticks) * PI * 2 + safeT * 0.12;
          const len = i % 6 === 0 ? 18 : 8;
          ctx.beginPath();
          ctx.moveTo(cos(a) * (outer - len), sin(a) * (outer - len));
          ctx.lineTo(cos(a) * outer, sin(a) * outer);
          ctx.stroke();
        }
      }
      const sweep = safeT * 1.4, rMid = radii[min(1, radii.length - 1)];
      glow(ctx, cos(sweep) * rMid, sin(sweep) * rMid, 95, '#ffffff', 0.55);
    });
  }

  function createGrainTile(canvasFactory, size = 128, seed = 9137) {
    const safeSize = isFinite(size) ? Math.min(512, Math.max(16, Math.floor(size))) : 128;
    const off = canvasFactory(safeSize, safeSize), g = off.getContext('2d');
    const img = g.createImageData(safeSize, safeSize), d = img.data;
    let s = seed >>> 0;
    for (let i = 0; i < d.length; i += 4) {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      const v = (s >>> 24) & 255;
      d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 28;
    }
    g.putImageData(img, 0, 0);
    return off;
  }

  function drawFilmGrain(ctx, grainTile, W, H, t, alpha = 0.22) {
    if (!grainTile || !(W > 0 && H > 0) || !(alpha > 0.001)) return;
    const pat = ctx.createPattern(grainTile, 'repeat');
    if (!pat) return;
    const frame = isFinite(t) ? Math.floor(max(0, t) * 24) % 7 : 0;
    layer(ctx, 0, 0, 1, alpha, () => {
      ctx.translate(frame * 17, frame * 23);
      ctx.fillStyle = pat;
      ctx.fillRect(-frame * 17, -frame * 23, W + frame * 17, H + frame * 23);
    });
  }

  // Isometric stacked slab + levitating glass prism hero (inspired by Aether v5 geometry)
  function drawIsoPrism(ctx, cx, cy, size, t, opts = {}) {
    const o = opts && typeof opts === 'object' ? opts : {};
    const sz = isFinite(size) && size > 0 ? Math.min(800, size) : 120;
    const safeT = isFinite(t) ? t : 0;
    const accent = o.accent || '#7c6ff7';
    const rim = o.rim || '#e0e7ff';
    const layers = isFinite(o.layers) ? Math.min(5, Math.max(1, Math.floor(o.layers))) : 3;
    const isoDiamond = (w, h, yOff, fill, stroke, lw = 1.4) => {
      ctx.beginPath();
      ctx.moveTo(0, yOff - h);
      ctx.lineTo(w, yOff);
      ctx.lineTo(0, yOff + h);
      ctx.lineTo(-w, yOff);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    };
    layer(ctx, cx, cy, 1, o.alpha ?? 1, () => {
      glow(ctx, 0, sz * 0.25, sz * 1.45, accent, 0.22, 0.55);
      // Stacked extruded base slabs
      for (let i = layers - 1; i >= 0; i--) {
        const yBase = sz * 0.48 + i * sz * 0.16;
        const w = sz * (0.92 - i * 0.04), h = w * 0.48, d = sz * 0.09;
        // Left & right slab faces
        ctx.beginPath();
        ctx.moveTo(-w, yBase); ctx.lineTo(0, yBase + h); ctx.lineTo(0, yBase + h + d); ctx.lineTo(-w, yBase + d); ctx.closePath();
        ctx.fillStyle = '#0e1018'; ctx.fill(); ctx.strokeStyle = hexRgba(accent, 0.35); ctx.lineWidth = 1.2; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(w, yBase); ctx.lineTo(0, yBase + h); ctx.lineTo(0, yBase + h + d); ctx.lineTo(w, yBase + d); ctx.closePath();
        ctx.fillStyle = '#171a26'; ctx.fill(); ctx.strokeStyle = hexRgba(rim, 0.28); ctx.lineWidth = 1.2; ctx.stroke();
        isoDiamond(w, h, yBase, ramp(ctx, -w, yBase - h, w, yBase + h, ['#25293c', '#121520', '#1f2336']), hexRgba(rim, i === 0 ? 0.52 : 0.22), 1.4);
      }
      // Levitating translucent cube prism
      const bob = sin(safeT * 2.1) * sz * 0.06;
      const cw = sz * 0.44, ch = cw * 0.5, cyP = -sz * 0.22 + bob;
      const cd = cw * 0.88;
      glow(ctx, 0, cyP + cd * 0.5, sz * 0.85, accent, 0.34, 0.72);
      ctx.beginPath();
      ctx.moveTo(-cw, cyP); ctx.lineTo(0, cyP + ch); ctx.lineTo(0, cyP + ch + cd); ctx.lineTo(-cw, cyP + cd); ctx.closePath();
      ctx.fillStyle = ramp(ctx, -cw, cyP, 0, cyP + cd, [hexRgba(accent, 0.52), hexRgba('#1e1b4b', 0.82)]); ctx.fill();
      ctx.strokeStyle = hexRgba(rim, 0.72); ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cw, cyP); ctx.lineTo(0, cyP + ch); ctx.lineTo(0, cyP + ch + cd); ctx.lineTo(cw, cyP + cd); ctx.closePath();
      ctx.fillStyle = ramp(ctx, 0, cyP, cw, cyP + cd, [hexRgba(rim, 0.34), hexRgba(accent, 0.42)]); ctx.fill();
      ctx.strokeStyle = hexRgba(rim, 0.82); ctx.lineWidth = 2; ctx.stroke();
      isoDiamond(cw, ch, cyP, ramp(ctx, -cw, cyP - ch, cw, cyP + ch, ['#ffffff', hexRgba(rim, 0.8), hexRgba(accent, 0.65)]), '#ffffff', 2.2);
    });
  }

  // Floating smoked-glass pill row (inspired by Lossy v3 multi-chip reveal)
  function drawGlassPillRow(ctx, labels, cx, cy, t, opts = {}) {
    if (!Array.isArray(labels) || !labels.length || !isFinite(cx) || !isFinite(cy)) return;
    const o = opts && typeof opts === 'object' ? opts : {};
    const items = labels
      .filter(x => x !== null && x !== undefined && (typeof x === 'string' || typeof x === 'number'))
      .map(x => String(x).trim().slice(0, 20))
      .filter(Boolean)
      .slice(0, 6);
    if (!items.length) return;
    const safeT = isFinite(t) ? t : 0;
    const baseAlpha = o.alpha ?? 1;
    if (!(baseAlpha > 0.001)) return;
    const pillW = isFinite(o.pillW) && o.pillW > 0 ? Math.min(420, o.pillW) : 230;
    const pillH = isFinite(o.pillH) && o.pillH > 0 ? Math.min(140, o.pillH) : 82;
    const gap = isFinite(o.gap) && o.gap >= 0 ? Math.min(160, o.gap) : 34;
    const waveAmp = isFinite(o.waveAmp) ? Math.min(80, Math.max(0, o.waveAmp)) : 26;
    const accent = o.accent || '#38bdf8';
    const fontSize = isFinite(o.fontSize) && o.fontSize > 0 ? Math.min(72, Math.max(10, o.fontSize)) : Math.round(pillH * 0.34);
    const totalW = items.length * pillW + (items.length - 1) * gap;
    const startX = cx - totalW / 2 + pillW / 2;
    items.forEach((txt, i) => {
      const k = settle(safeT, i * 0.10, 0.58 + i * 0.10);
      const a = k * baseAlpha;
      if (!(a > 0.001)) return;
      const bob = sin(safeT * 1.9 + i * 1.35) * waveAmp * 0.45;
      const offsetAlt = (i % 2 === 0 ? -1 : 1) * waveAmp * 0.65;
      const px = startX + i * (pillW + gap);
      const py = cy + offsetAlt + bob + (1 - k) * 48;
      layer(ctx, px, py, 0.8 + 0.2 * k, a, () => {
        drawSmokedGlass(ctx, pillW, pillH, pillH / 2, phase(safeT, i * 0.18, i * 0.18 + 1.15), {
          depth: 6,
          glowColor: accent,
          glowAlpha: 0.16
        });
        drawMetallicText(ctx, txt, 0, -1, fontSize, { weight: 600, tracking: -0.02, maxW: pillW - 36 });
      });
    });
  }

  return {
    clamp, phase, mix, smooth, ss, settle, travel, spring,
    hexRgba, ramp, layer, rrect, glow,
    drawVoidBackdrop, createEditorialPaper, drawPaperDrift,
    drawFiberField, drawThreadBundle,
    drawSmokedGlass, drawIsoPrism, drawGlassPillRow,
    drawMetallicText, drawMaskedRise, drawTag,
    drawDiagonalWipe, drawVignette,
    drawDotMatrix, drawVectorCursor, drawSequentialSwap, drawConcentricRings,
    createGrainTile, drawFilmGrain
  };
});
