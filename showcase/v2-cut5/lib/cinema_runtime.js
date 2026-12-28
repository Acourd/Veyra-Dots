/* Axkern Cinema Runtime v1.1 — Zero-Dep Dual UMD (Browser window.AxkernCinema + Node CommonJS).
 * Hardened after local independent audit (NaN guards, try/finally save/restore, positive loop steps, ?? defaults).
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
    const bg = opts.bg || '#08090d';
    const key = opts.keyColor || '#dce4f2';
    const rim = opts.rimColor || '#75a8ff';
    const gridStep = isFinite(opts.gridStep) && opts.gridStep > 0 ? opts.gridStep : 96;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    glow(ctx, W * 0.32 + 80 * sin(t * 0.58), -H * 0.06, W * 0.62, key, opts.keyAlpha ?? 0.11, 0.8);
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
    const strands = opts.strands ?? 64;
    if (!(W > 0 && H > 0 && strands > 0)) return;
    const Y = opts.cy ?? H / 2;
    const strength = opts.strength ?? 1;
    const colors = opts.colors || ['#3e82ff', '#7c6ff7', '#38bdf8', '#a5b4fc', '#f472b6'];
    const ph = t * (opts.speed ?? 2.0);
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
    const y0 = opts.y ?? H * 0.5;
    const amp = opts.amp ?? 180;
    const alpha = opts.alpha ?? 1;
    const pulseX = opts.pulse ?? 0.5;
    const focus = opts.focus ?? 0.8;
    const count = opts.strands ?? 37;
    if (count <= 0) return;
    const tint = opts.color || '#dce8ff';
    const accent = opts.accent || '#38bdf8';
    const bend = (u, v) => {
      const p = 6.5 * u - t * 1.1;
      const k = 1 - focus * exp(-((u - 0.5) ** 2) * 38);
      return k * amp * (0.4 * sin(5.6 * u + t * 0.85) + v * (0.64 * cos(p) + 0.3 * sin(p * 1.7 + v)) + 0.18 * sin(p + v * 2));
    };
    layer(ctx, 0, y0, 1, alpha, () => {
      const px = W * pulseX;
      glow(ctx, px, bend(pulseX, 0), W * 0.28, accent, 0.16, 0.5);
      ctx.strokeStyle = ramp(ctx, px - W * 0.45, 0, px + W * 0.45, 0, [hexRgba(tint, 0.18), hexRgba(tint, 0.46), '#ffffff', hexRgba(accent, 0.65), hexRgba(tint, 0.14)]);
      const baseA = ctx.globalAlpha;
      const half = Math.floor(count / 2);
      for (let n = -half; n <= half; n++) {
        const v = n / max(1, half);
        ctx.globalAlpha = baseA * (n === 0 ? 1 : 0.15 + 0.38 * pow(0.5 + 0.5 * cos(n * 0.6 + t * 1.8), 3));
        ctx.lineWidth = n === 0 ? 2.8 : 1.15;
        ctx.beginPath();
        for (let i = 0; i <= 96; i++) {
          const u = i / 96, pxI = W * u, pyI = bend(u, v);
          if (i === 0) ctx.moveTo(pxI, pyI); else ctx.lineTo(pxI, pyI);
        }
        ctx.stroke();
        if (n % 4 === 0) {
          const u = ((t * (0.24 + 0.06 * sin(n)) + n * 0.382) % 1 + 1) % 1;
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
    const x = -sw / 2, y = -sh / 2;
    glow(ctx, 0, sh * 0.42, sw * 0.62, opts.glowColor || '#dce4f2', opts.glowAlpha ?? 0.12, 0.36);
    const depth = max(0, opts.depth ?? 8);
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
      const lx = mix(-sw, sw, shine);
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

  return {
    clamp, phase, mix, smooth, ss, settle, travel, spring,
    hexRgba, ramp, layer, rrect, glow,
    drawVoidBackdrop, createEditorialPaper, drawPaperDrift,
    drawFiberField, drawThreadBundle,
    drawSmokedGlass,
    drawMetallicText, drawMaskedRise, drawTag,
    drawDiagonalWipe, drawVignette
  };
});
