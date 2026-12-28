/* Veyra-Dots · Chapter II — Director's Cut (v2-cut4)
 * Driven directly by window.VEYRA_CUT4_PLAN (compiled & audited by Axkern motion_director.js).
 * 30.0 s · 128 BPM (64 beats) · 60 fps · 16:9 + 9:16 · EN / ES
 *
 * Signature cinematic upgrades:
 *  - Act 1 (Hook): OLED reticle spark -> shockwave -> rapid 5-world PNG morph -> VEYRA-DOTS slam
 *  - Act 2 (Icons): True pseudo-3D perspective cylindrical icon carousel (z-sorted, specular floor)
 *    morphing across ALL 8 real 256×256 PNG packs with diagonal parallax speed ribbons
 *  - Act 3 (Glass V1->V2): Side-by-side split tension -> scanning laser convergence into full V2 hero
 *    (strictly inside safe stageBand; headerBand ALWAYS rendered last on top)
 *  - Act 4 (Glass Themes): Tilted prism stage with floating caustic light orbs, traveling 135° sheen,
 *    and sequential Dark / Crystal / Light spotlighting
 *  - Act 5 (Nothing OS): Stark OLED #000000, breathing dot halftone, surgical red LED, telemetry scanlines
 *  - Act 6 (One UI): Galaxy Blue wave wipe -> Split Blocks formation with soft floor reflection
 *  - Act 7 (Scale): Radial depth vortex of real PNGs + rolling dot-matrix 672 / 220 / 5 shockwave counters
 *  - Act 8 (CTA): Orbiting 5-brand dots converging into studio dark wordmark + GitHub pill
 */
(function () {
  "use strict";
  const PLAN = window.VEYRA_CUT4_PLAN;
  const BPM = PLAN.audio.bpm, B = 60 / BPM, DURATION = PLAN.durationSec;
  const ACTS = PLAN.acts;
  const canvas = document.getElementById("stage"), ctx = canvas.getContext("2d");
  const vizCanvas = document.getElementById("viz"), vctx = vizCanvas.getContext("2d");
  const $ = id => document.getElementById(id);
  const stageWrap = $("stageWrap"), btnPlay = $("btnPlay"), btnRestart = $("btnRestart"), btnAspect = $("btnAspect"),
    btnLang = $("btnLang"), btnSound = $("btnSound"), btnExport = $("btnExport"), scrubber = $("scrubber"),
    timeLbl = $("timeLbl"), statusEl = $("status"), chapterBar = $("chapterBar"), auditBadge = $("auditBadge");
  const Q = new URLSearchParams(location.search);

  auditBadge.textContent = `AXKERN ${PLAN.audit.score}/100`;
  scrubber.max = String(Math.round(DURATION * 1000));

  let lang = (Q.get("lang") || "en").toUpperCase() === "ES" ? "ES" : "EN";
  let aspect = Q.get("aspect") === "9x16" ? "9:16" : "16:9";
  let playing = Q.get("paused") !== "1", soundOn = Q.get("nosound") !== "1";
  let t = Math.max(0, Math.min(DURATION - 0.001, parseFloat(Q.get("t") || "0") || 0));
  let lastTs = performance.now();

  // ------------------------------------------------------------------ assets
  const D = window.VEYRA_IMPROVED, A2 = window.VEYRA_V2_ASSETS || {};
  const imgs = {}, iconImgs = {}, captures = {}, pending = [];
  function loadImg(target, key, src) {
    if (!src) return;
    pending.push(new Promise(res => { const im = new Image(); im.onload = () => { target[key] = im; res(); }; im.onerror = res; im.src = src; }));
  }
  ["glassCrystal", "glassIce", "nothingOled"].forEach(k => loadImg(imgs, k, A2[k]));

  const PACKS = [
    { key: "oneui",        label: "ONE UI · VIBRANT",      fam: "oneui",   bg: "#091022", fg: "#F8FAFC", acc: "#3E82FF" },
    { key: "oneuiDark",    label: "ONE UI · DARK",         fam: "oneui",   bg: "#05070D", fg: "#F8FAFC", acc: "#60A5FA" },
    { key: "m3",           label: "MATERIAL YOU · PASTEL", fam: "m3",      bg: "#19120B", fg: "#FEF3C7", acc: "#F59E0B" },
    { key: "macos",        label: "macOS · SEQUOIA",       fam: "macos",   bg: "#161022", fg: "#FFFFFF", acc: "#EC4899" },
    { key: "nothing",      label: "NOTHING · MONO",        fam: "nothing", bg: "#040405", fg: "#FFFFFF", acc: "#D71921" },
    { key: "nothingChalk", label: "NOTHING · CHALK",       fam: "nothing", bg: "#ECEAE3", fg: "#141416", acc: "#D71921", light: true },
    { key: "glass",        label: "GLASS · FROSTED",       fam: "glass",   bg: "#081226", fg: "#F0F9FF", acc: "#38BDF8" },
    { key: "glassLight",   label: "GLASS · FROSTED LIGHT", fam: "glass",   bg: "#DCE8F6", fg: "#0F172A", acc: "#0284C7", light: true }
  ];
  PACKS.forEach(p => { iconImgs[p.key] = {}; Object.entries(D.icons[p.key]).forEach(([a, uri]) => loadImg(iconImgs[p.key], a, uri)); });
  const APPS = D.apps;
  const ready = Promise.all(pending).then(() => { window.__ready = true; });

  // ------------------------------------------------------------------ math & helpers
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const spring = (p, d = 6.2, f = 12.5) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-d * p) * Math.cos(f * p));
  function bez(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = u => ((ax * u + bx) * u + cx) * u, sy = u => ((ay * u + by) * u + cy) * u, dx = u => (3 * ax * u + 2 * bx) * u + cx;
    return x => { if (x <= 0) return 0; if (x >= 1) return 1; let u = x; for (let i = 0; i < 6; i++) { const d = dx(u); if (Math.abs(d) < 1e-6) break; u -= (sx(u) - x) / d; } return sy(clamp(u)); };
  }
  const eSnap = bez(0.2, 0.95, 0.25, 1), eGlass = bez(0.22, 1, 0.36, 1), eOne = bez(0.05, 0.7, 0.1, 1), eMac = bez(0.16, 1, 0.3, 1);
  const SEG = '"Segoe UI Variable Display","Segoe UI",system-ui,sans-serif',
    LIGHT = '"Segoe UI Variable Display Light","Segoe UI Light","Segoe UI",sans-serif',
    MONO = '"Cascadia Mono",Consolas,monospace';
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.max(0, r)); };
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };
  const pulse = (sec, k = 1) => Math.exp(-(((sec / B) % 1 + 1) % 1) * 5.2) * k;

  function txt(s, x, y, o = {}) {
    let size = o.size || 24;
    ctx.save(); ctx.globalAlpha *= (o.alpha == null ? 1 : o.alpha);
    ctx.textAlign = o.align || "center"; ctx.textBaseline = o.base || "alphabetic";
    ctx.fillStyle = o.color || "#fff";
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = (o.ls || 0) + "px";
    for (let i = 0; i < 14; i++) {
      ctx.font = `${o.weight || 700} ${size}px ${o.font || SEG}`;
      if (!o.maxW || ctx.measureText(s).width <= o.maxW) break;
      size *= 0.92;
    }
    if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.blur || 24; }
    ctx.fillText(s, x, y); ctx.restore();
  }
  function cover(im, x, y, w, h, r, zoom) {
    if (!im) return;
    ctx.save(); if (r > 0) rr(x, y, w, h, r); else { ctx.beginPath(); ctx.rect(x, y, w, h); } ctx.clip();
    const ir = im.width / im.height, br = w / h; let dw, dh;
    if (ir > br) { dh = h * (zoom || 1); dw = dh * ir; } else { dw = w * (zoom || 1); dh = dw / ir; }
    ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); ctx.restore();
  }
  function bgGrad(W, H, a, b) {
    if (!b) { ctx.fillStyle = a; ctx.fillRect(0, 0, W, H); return; }
    const g = ctx.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, a); g.addColorStop(1, b);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function bloom(W, H, cx, cy, r, col) {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function vignette(W, H, amt = 0.45) {
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.34, W / 2, H / 2, Math.hypot(W, H) * 0.56);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${amt})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function safeChip(W, H, text, light) {
    const isV = H > W, y = isV ? H * 0.94 : H * 0.942;
    let s = isV ? 21 : 19; ctx.save(); ctx.font = `700 ${s}px ${MONO}`;
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "1px";
    while (ctx.measureText(text).width > W * 0.88 && s > 12) { s -= 1; ctx.font = `700 ${s}px ${MONO}`; }
    const pw = ctx.measureText(text).width + 38, ph = s + 20;
    rr(W / 2 - pw / 2, y - ph / 2, pw, ph, ph / 2);
    ctx.fillStyle = light ? "rgba(255,255,255,.8)" : "rgba(0,0,0,.64)"; ctx.fill();
    ctx.strokeStyle = light ? "rgba(15,23,42,.22)" : "rgba(255,255,255,.22)"; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = light ? "#0F172A" : "#E2E8F0"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, W / 2, y + 1); ctx.restore();
  }
  // Safe top band from Axkern motion_director.js — ALWAYS drawn last so nothing ever occludes a title
  function headerBand(W, H, kicker, title, o = {}) {
    const isV = H > W, hEnd = H * (isV ? 0.165 : 0.185);
    const sg = ctx.createLinearGradient(0, 0, 0, hEnd);
    sg.addColorStop(0, o.light ? "rgba(236,234,227,.92)" : "rgba(3,6,14,.9)"); sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, hEnd);
    if (kicker) txt(kicker, W / 2, H * (isV ? 0.056 : 0.068), { size: isV ? 20 : 18, weight: 700, font: MONO, ls: 4.5, color: o.acc || "#7DD3FC", alpha: o.alpha, maxW: W * 0.9 });
    if (title) txt(title, W / 2, H * (isV ? 0.11 : 0.132), { size: o.size || (isV ? 42 : 52), weight: o.weight || 300, font: o.font || LIGHT, ls: o.ls == null ? (isV ? 6 : 12) : o.ls, color: o.color || "#F0F9FF", alpha: o.alpha, maxW: W * 0.92, glow: o.glow });
  }

  // ------------------------------------------------------------------ dot-matrix font (0–9 + A–Z)
  const DOT = {
    A: "01110,10001,10001,11111,10001,10001,10001", B: "11110,10001,10001,11110,10001,10001,11110", C: "01110,10001,10000,10000,10000,10001,01110",
    D: "11110,10001,10001,10001,10001,10001,11110", E: "11111,10000,10000,11110,10000,10000,11111", F: "11111,10000,10000,11110,10000,10000,10000",
    G: "01110,10001,10000,10111,10001,10001,01110", H: "10001,10001,10001,11111,10001,10001,10001", I: "11111,00100,00100,00100,00100,00100,11111",
    K: "10001,10010,10100,11000,10100,10010,10001", L: "10000,10000,10000,10000,10000,10000,11111", M: "10001,11011,10101,10101,10001,10001,10001",
    N: "10001,11001,10101,10011,10001,10001,10001", O: "01110,10001,10001,10001,10001,10001,01110", P: "11110,10001,10001,11110,10000,10000,10000",
    R: "11110,10001,10001,11110,10100,10010,10001", S: "01111,10000,10000,01110,00001,00001,11110", T: "11111,00100,00100,00100,00100,00100,00100",
    U: "10001,10001,10001,10001,10001,10001,01110", V: "10001,10001,10001,10001,10001,01010,00100", W: "10001,10001,10001,10101,10101,11011,10001",
    X: "10001,01010,00100,00100,00100,01010,10001", Y: "10001,10001,01010,00100,00100,00100,00100", "-": "00000,00000,00000,11111,00000,00000,00000",
    " ": "000,000,000,000,000,000,000", "&": "01100,10010,10100,01000,10101,10010,01101", ".": "000,000,000,000,000,010,010",
    "0": "01110,10001,10011,10101,11001,10001,01110", "1": "00100,01100,00100,00100,00100,00100,01110", "2": "01110,10001,00001,00110,01000,10000,11111",
    "3": "01110,10001,00001,00110,00001,10001,01110", "4": "00010,00110,01010,10010,11111,00010,00010", "5": "11111,10000,11110,00001,00001,10001,01110",
    "6": "00110,01000,10000,11110,10001,10001,01110", "7": "11111,00001,00010,00100,01000,01000,01000", "8": "01110,10001,10001,01110,10001,10001,01110",
    "9": "01110,10001,10001,01111,00001,00010,01100"
  };
  const DOTG = {}; Object.keys(DOT).forEach(k => { DOTG[k] = DOT[k].split(","); });
  const dotCols = s => s.toUpperCase().split("").reduce((n, ch) => n + (DOTG[ch] ? DOTG[ch][0].length : 3) + 1, -1);
  function dotMatrix(str, cx, cy, targetW, color, rev, alpha, accCh) {
    const chars = str.toUpperCase().split(""), cols = dotCols(str), step = targetW / cols, r = step * 0.41;
    const x0 = cx - (cols * step) / 2 + step / 2, y0 = cy - (7 * step) / 2 + step / 2;
    ctx.save(); ctx.globalAlpha *= (alpha == null ? 1 : alpha);
    let col = 0;
    chars.forEach(ch => {
      const g = DOTG[ch]; if (!g) { col += 4; return; }
      ctx.fillStyle = accCh && ch === accCh ? "#D71921" : color;
      for (let ry = 0; ry < 7; ry++) for (let c = 0; c < g[ry].length; c++) if (g[ry][c] === "1") {
        const s = eSnap(clamp((rev - ((col + c + ry * 0.5) / (cols + 5)) * 0.44) / 0.22));
        if (s > 0.02) { ctx.beginPath(); ctx.arc(x0 + (col + c) * step, y0 + ry * step, r * s, 0, 6.2832); ctx.fill(); }
      }
      col += g[0].length + 1;
    });
    ctx.restore();
  }

  // ------------------------------------------------------------------ copy
  const COPY = {
    EN: {
      acts: ["HOOK", "3D ICONS", "V1→V2", "PRISM", "NOTHING", "ONE UI", "SCALE", "CTA"],
      hookLine: "ONE DESKTOP. FIVE IDENTITIES.", hookSub: "CHAPTER II · WIDGETS & ICONS",
      iconKicker: "3D PERSPECTIVE MORPH · 0{n}/08", iconSub: "672 REAL PNGs · 256×256 + MULTI-RES ICO",
      glassKicker: "BEFORE → NOW · REBUILT FROM ZERO", glassTitle: "GLASS · LIQUID PRISM",
      v1: "BEFORE · V1", v2: "NOW · V2",
      ch: { "glass-battery": "PILL → BATTERY CELL", "glass-ram": "CAPSULE → VERTICAL TANK", "glass-weather": "CARD → PRISM COLUMN" },
      themeKicker: "ThemeMode = Dark / Crystal / Light", themeTitle: "GLASS · LIQUID PRISM",
      themes: ["SMOKED GLASS", "LIQUID CRYSTAL", "FROSTED ICE"],
      nothingKicker: "OLED BLACK · SURGICAL RED", nothingTitle: "NOTHING",
      oneKicker: "WHITE + GALAXY BLUE", oneTitle: "ONE UI · SPLIT BLOCKS",
      statsHead: "BUILT AS A SYSTEM", stats: ["ICONS", "WIDGETS", "SUITES"],
      endSub: "Free & Open Source Rainmeter Suites · Windows 11", cta: "github.com/Acourd/Veyra-Dots",
      cSrc: "SOURCE RENDER · NOT A DESKTOP CAPTURE", cCap: "REAL DESKTOP CAPTURE", cPng: "REAL PNG ICONS · "
    },
    ES: {
      acts: ["GANCHO", "ÍCONOS 3D", "V1→V2", "PRISMA", "NOTHING", "ONE UI", "ESCALA", "FINAL"],
      hookLine: "UN ESCRITORIO. CINCO IDENTIDADES.", hookSub: "CAPÍTULO II · WIDGETS E ÍCONOS",
      iconKicker: "CARRUSEL 3D · 0{n}/08", iconSub: "672 PNGs REALES · 256×256 + ICO MULTI-RES",
      glassKicker: "ANTES → AHORA · RECONSTRUIDO", glassTitle: "GLASS · LIQUID PRISM",
      v1: "ANTES · V1", v2: "AHORA · V2",
      ch: { "glass-battery": "PÍLDORA → CELDA DE BATERÍA", "glass-ram": "CÁPSULA → TANQUE VERTICAL", "glass-weather": "TARJETA → COLUMNA PRISMA" },
      themeKicker: "ThemeMode = Dark / Crystal / Light", themeTitle: "GLASS · LIQUID PRISM",
      themes: ["VIDRIO AHUMADO", "CRISTAL LÍQUIDO", "HIELO ESCARCHADO"],
      nothingKicker: "NEGRO OLED · ROJO QUIRÚRGICO", nothingTitle: "NOTHING",
      oneKicker: "BLANCO + AZUL GALAXY", oneTitle: "ONE UI · BLOQUES DIVIDIDOS",
      statsHead: "HECHO COMO SISTEMA", stats: ["ÍCONOS", "WIDGETS", "SUITES"],
      endSub: "Suites Rainmeter gratuitas y de código abierto · Windows 11", cta: "github.com/Acourd/Veyra-Dots",
      cSrc: "RENDER DESDE CÓDIGO · NO ES CAPTURA DE ESCRITORIO", cCap: "CAPTURA REAL DE ESCRITORIO", cPng: "ÍCONOS PNG REALES · "
    }
  };

  // Build chapter jump buttons directly from Axkern compiled plan
  const chapBtns = ACTS.map((a, i) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "chap";
    b.addEventListener("click", () => { t = a.timing.startSec + 0.02; if (audioCtx && soundOn) restartAudio(t); });
    chapterBar.appendChild(b); return b;
  });
  const syncChapLabels = () => chapBtns.forEach((b, i) => { b.textContent = `${i + 1} · ${COPY[lang].acts[i]} (${ACTS[i].timing.startSec.toFixed(1)}s)`; });

  const WSPEC = (id, mode, which) => { const w = D.widgets[id]; const m = w.modes[mode] || w.modes[Object.keys(w.modes)[0]]; return m[which]; };
  const drawW = (spec, cx, cy, sc, a) => { if (spec) VeyraWidgets.drawWidget(ctx, spec, cx - (spec.w * sc) / 2, cy - (spec.h * sc) / 2, sc, a == null ? 1 : a); };

  // ------------------------------------------------------------------ ACT 1: HOOK (0.0 – 3.75s)
  function sHook(W, H, lt, dur) {
    const isV = H > W, c = COPY[lang];
    if (lt < 4 * B) {
      const idx = Math.min(4, Math.floor(lt / (B * 0.8))), loc = (lt / (B * 0.8)) - Math.floor(lt / (B * 0.8));
      const pIdx = [0, 2, 3, 4, 6][idx], P = PACKS[pIdx], p = Math.exp(-loc * 4.5);
      bgGrad(W, H, P.bg); bloom(W, H, W / 2, H * 0.45, W * 0.62, hexA(P.acc, 0.28 + p * 0.16));
      // Expanding precision shockwave ring on each world swap
      ctx.save(); ctx.strokeStyle = hexA(P.acc, (1 - loc) * 0.55); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(W / 2, H * 0.44, lerp(110, isV ? 420 : 540, eGlass(loc)), 0, 6.2832); ctx.stroke();
      ctx.restore();
      // Precision crosshair ticks
      ctx.save(); ctx.strokeStyle = hexA(P.fg, 0.16); ctx.lineWidth = 1.5;
      const rr0 = isV ? 220 : 250;
      [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.moveTo(W / 2 + dx * rr0, H * 0.44 + dy * rr0); ctx.lineTo(W / 2 + dx * (rr0 + 28), H * 0.44 + dy * (rr0 + 28)); ctx.stroke(); });
      ctx.restore();
      const hero = ["chrome", "spotify", "chatgpt", "gemini", "figma"][idx], im = iconImgs[P.key][hero];
      const sz = Math.round((isV ? 256 : 256) * lerp(0.96, 1.07, p));
      if (im) { ctx.save(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 48; ctx.shadowOffsetY = 22; ctx.drawImage(im, W / 2 - sz / 2, H * 0.44 - sz / 2, sz, sz); ctx.restore(); }
      txt(P.label, W / 2, H * (isV ? 0.66 : 0.72), { size: isV ? 42 : 48, weight: 800, color: P.fg, ls: 3, maxW: W * 0.9 });
      txt(c.hookLine, W / 2, H * (isV ? 0.74 : 0.80), { size: isV ? 26 : 28, weight: 700, font: MONO, ls: 4, color: P.acc, maxW: W * 0.9 });
      safeChip(W, H, c.cPng + D.iconSrc[P.key].replace(/^themes\//, "").replace(/\/png$/, ""), P.light);
    } else {
      const l = lt - 4 * B, out = 1 - eSnap(clamp((lt - (dur - 0.25)) / 0.25)), pop = spring(clamp(l / 0.38), 5.6, 13);
      bgGrad(W, H, "#040507"); bloom(W, H, W / 2, H * 0.46, W * 0.56, "rgba(215,25,33,0.18)");
      ctx.save(); ctx.globalAlpha = out;
      // Breathing dot field
      ctx.fillStyle = "rgba(255,255,255,0.06)"; const gs = isV ? 56 : 64;
      for (let y = gs / 2; y < H; y += gs) for (let x = gs / 2; x < W; x += gs) { ctx.beginPath(); ctx.arc(x, y, 2, 0, 6.2832); ctx.fill(); }
      // Shockwave ring behind wordmark
      ctx.strokeStyle = `rgba(215,25,33,${Math.max(0, 0.45 - l * 0.4)})`; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(W / 2, H * 0.43, lerp(60, W * 0.45, eGlass(clamp(l / 0.9))), 0, 6.2832); ctx.stroke();
      ctx.save(); ctx.translate(W / 2, H * 0.43); ctx.scale(lerp(1.16, 1, pop), lerp(1.16, 1, pop));
      dotMatrix("VEYRA-DOTS", 0, 0, isV ? W * 0.9 : W * 0.74, "#FFFFFF", eSnap(clamp(l / 0.7)), 1, "-");
      ctx.restore();
      const rw = (isV ? W * 0.56 : W * 0.34) * eSnap(clamp((l - 0.16) / 0.36));
      rr(W / 2 - rw / 2, H * (isV ? 0.545 : 0.575), rw, 6, 3); ctx.fillStyle = "#D71921"; ctx.fill();
      txt(c.hookSub, W / 2, H * (isV ? 0.61 : 0.66), { size: isV ? 26 : 28, weight: 700, font: MONO, ls: 5, color: "#E2E8F0", alpha: eGlass(clamp((l - 0.25) / 0.35)), maxW: W * 0.9 });
      txt(c.hookLine, W / 2, H * (isV ? 0.67 : 0.73), { size: isV ? 32 : 40, weight: 300, font: LIGHT, ls: 6, color: "#94A3B8", alpha: eGlass(clamp((l - 0.4) / 0.35)), maxW: W * 0.9 });
      ctx.restore();
    }
    vignette(W, H, 0.35);
  }

  // ------------------------------------------------------------------ ACT 2: PSEUDO-3D CYLINDRICAL ICON CAROUSEL (3.75 – 9.375s)
  function sIcons3D(W, H, lt, dur) {
    const isV = H > W, c = COPY[lang], slot = dur / PACKS.length;
    const k = Math.min(PACKS.length - 1, Math.floor(lt / slot)), loc = lt - k * slot;
    const P = PACKS[k], Pp = PACKS[Math.max(0, k - 1)];
    const mix = k === 0 ? 1 : eMac(clamp(loc / 0.22));
    bgGrad(W, H, Pp.bg); ctx.save(); ctx.globalAlpha = mix; bgGrad(W, H, P.bg); ctx.restore();
    bloom(W, H, W / 2, H * 0.52, W * 0.58, P.light ? "rgba(255,255,255,0.5)" : hexA(P.acc, 0.24));

    // Specular floor glow line
    const floorY = H * (isV ? 0.66 : 0.70);
    const fg = ctx.createLinearGradient(0, floorY - 12, 0, floorY + 90);
    fg.addColorStop(0, P.light ? "rgba(15,23,42,0.08)" : hexA(P.acc, 0.16)); fg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = fg; ctx.fillRect(0, floorY, W, 90);

    // True z-sorted pseudo-3D cylindrical carousel of real 256×256 PNGs
    const ring = ["chrome", "spotify", "chatgpt", "gemini", "claude", "vscode", "github", "discord", "figma", "notion", "steam", "youtube"];
    const rx = isV ? W * 0.38 : W * 0.37, ry = isV ? 60 : 54, cy = H * (isV ? 0.49 : 0.50);
    const rot = lt * 1.15;
    const items = ring.map((app, i) => {
      const a = (i / ring.length) * Math.PI * 2 + rot;
      const z = Math.cos(a), x = Math.sin(a) * rx, y = cy + z * ry;
      const depth = (z + 1) / 2; // 0 = far, 1 = front hero
      return { app, x: W / 2 + x, y, z, depth };
    }).sort((a, b) => a.z - b.z);

    const bp = pulse(ACTS[1].timing.startSec + lt, 1);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    items.forEach(it => {
      const im = iconImgs[P.key][it.app]; if (!im) return;
      const sz = Math.round(lerp(isV ? 96 : 104, isV ? 236 : 248, Math.pow(it.depth, 1.35)) * (it.depth > 0.9 ? 1 + bp * 0.03 : 1));
      const al = lerp(0.22, 1.0, Math.pow(it.depth, 1.1));
      ctx.save(); ctx.globalAlpha = al;
      // Soft floor reflection for front icons
      if (it.depth > 0.65) {
        ctx.save(); ctx.globalAlpha = (it.depth - 0.65) * 0.4; ctx.translate(it.x, floorY + (floorY - (it.y + sz * 0.3)) * 0.12); ctx.scale(1, -0.32);
        ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz); ctx.restore();
      }
      ctx.shadowColor = P.light ? "rgba(15,23,42,.24)" : "rgba(0,0,0,.6)"; ctx.shadowBlur = it.depth * 42; ctx.shadowOffsetY = it.depth * 18;
      ctx.drawImage(im, it.x - sz / 2, it.y - sz / 2, sz, sz);
      ctx.restore();
    });

    // Pack stepper bar
    const barY = H * (isV ? 0.77 : 0.80), tw = PACKS.length * 42;
    PACKS.forEach((_, i) => { rr(W / 2 - tw / 2 + i * 42, barY, 34, 7, 3.5); ctx.fillStyle = i === k ? P.acc : i < k ? hexA(P.acc, 0.4) : (P.light ? "rgba(15,23,42,.18)" : "rgba(255,255,255,.2)"); ctx.fill(); });
    txt(c.iconSub, W / 2, H * (isV ? 0.825 : 0.865), { size: isV ? 22 : 22, weight: 700, font: MONO, ls: 3, color: P.light ? "#334155" : "#CBD5E1", maxW: W * 0.92 });

    headerBand(W, H, c.iconKicker.replace("{n}", k + 1), null, { acc: P.acc, light: P.light });
    if (P.fam === "nothing") dotMatrix(P.label.replace(" · ", " "), W / 2, H * (isV ? 0.128 : 0.15), isV ? W * 0.72 : W * 0.44, P.fg, 1, 1);
    else if (P.fam === "glass") txt(P.label.replace(/ /g, "  "), W / 2, H * (isV ? 0.14 : 0.16), { size: isV ? 40 : 50, weight: 300, font: LIGHT, ls: 6, color: P.fg, maxW: W * 0.92 });
    else txt(P.label, W / 2, H * (isV ? 0.14 : 0.16), { size: isV ? 46 : 56, weight: P.fam === "m3" ? 900 : 700, color: P.fg, maxW: W * 0.92 });
    safeChip(W, H, c.cPng + D.iconSrc[P.key].replace(/^themes\//, "").replace(/\/png$/, ""), P.light);
  }

  // ------------------------------------------------------------------ ACT 3: GLASS V1 -> V2 CONVERGENCE (9.375 – 15.0s)
  const PAIRS = ["glass-battery", "glass-ram", "glass-weather"];
  function sGlassV2(W, H, lt, dur) {
    const isV = H > W, c = COPY[lang], slot = dur / 3;
    const k = Math.min(2, Math.floor(lt / slot)), l = lt - k * slot, id = PAIRS[k];
    bgGrad(W, H, "#050A14"); cover(imgs.glassCrystal, 0, 0, W, H, 0, 1.08);
    ctx.fillStyle = "rgba(4,9,20,0.52)"; ctx.fillRect(0, 0, W, H);
    bloom(W, H, W / 2, H * 0.52, W * 0.55, "rgba(56,189,248,0.16)");

    const v1 = WSPEC(id, "Dark", "before"), v2 = WSPEC(id, "Dark", "after");
    const mw = Math.max(v1.w, v2.w), mh = Math.max(v1.h, v2.h);
    const sc = Math.min((isV ? 0.78 : 0.56) * W / mw, (isV ? 0.36 : 0.46) * H / mh, 5.6);
    const cx = W / 2, cy = H * (isV ? 0.50 : 0.52), pad = 30;
    const bw = mw * sc + pad * 2, bh = mh * sc + pad * 2, bx = cx - bw / 2, by = cy - bh / 2;
    const enter = spring(clamp(l / 0.36), 6.2, 11.5);
    const p = eGlass(clamp((l - 0.45) / 0.55));
    const lineX = lerp(bx, bx + bw, p);

    // Subtle glass stage frame (strictly inside stageBand, never touching header!)
    ctx.save(); ctx.translate(cx, cy); ctx.scale(lerp(0.92, 1, enter), lerp(0.92, 1, enter)); ctx.translate(-cx, -cy);
    drawW(v1, cx, cy, sc);
    if (p > 0.002) {
      ctx.save(); ctx.beginPath(); ctx.rect(bx, by, Math.max(0, lineX - bx), bh); ctx.clip();
      rr(bx, by, bw, bh, 32); ctx.fillStyle = "rgba(5,11,24,0.88)"; ctx.fill();
      drawW(v2, cx, cy, sc); ctx.restore();
      if (p < 0.998) {
        ctx.save(); ctx.shadowColor = "#38BDF8"; ctx.shadowBlur = 28;
        ctx.fillStyle = "#BAE6FD"; ctx.fillRect(lineX - 2, by - 4, 4, bh + 8); ctx.restore();
      }
    }
    ctx.restore();

    const is2 = p > 0.5, ty = cy + bh / 2 + (isV ? 54 : 46);
    txt(is2 ? c.v2 : c.v1, W / 2, ty, { size: isV ? 34 : 34, weight: 800, ls: 4, color: is2 ? "#7DD3FC" : "#94A3B8" });
    txt(c.ch[id], W / 2, ty + (isV ? 42 : 40), { size: isV ? 23 : 24, weight: 700, font: MONO, ls: 2, color: "#E2E8F0", maxW: W * 0.92 });
    for (let i = 0; i < 3; i++) { rr(W / 2 - 66 + i * 46, H * (isV ? 0.175 : 0.185), 36, 6, 3); ctx.fillStyle = i === k ? "#38BDF8" : "rgba(255,255,255,.22)"; ctx.fill(); }

    headerBand(W, H, c.glassKicker, c.glassTitle, { acc: "#38BDF8" });
    safeChip(W, H, c.cSrc);
  }

  // ------------------------------------------------------------------ ACT 4: PRISM THEMES (15.0 – 19.6875s)
  function sPrismThemes(W, H, lt, dur) {
    const isV = H > W, c = COPY[lang], cap = captures.glass;
    bgGrad(W, H, "#040812", "#0B162C");
    // Floating caustic refraction orbs
    bloom(W, H, W * (0.25 + Math.sin(lt * 0.7) * 0.12), H * 0.48, W * 0.42, "rgba(56,189,248,0.16)");
    bloom(W, H, W * (0.75 + Math.cos(lt * 0.6) * 0.1), H * 0.56, W * 0.38, "rgba(99,102,241,0.14)");

    const modes = ["Dark", "Crystal", "Light"];
    const active = Math.min(2, Math.floor((lt / dur) * 3));
    const top = H * (isV ? 0.17 : 0.21), bot = H * (isV ? 0.875 : 0.87);
    const gap = isV ? 16 : 24, pw = isV ? W - 64 : (W - 96 - gap * 2) / 3, ph = isV ? (bot - top - gap * 2) / 3 : bot - top;

    modes.forEach((m, i) => {
      const p = eGlass(clamp((lt - i * 0.22) / 0.5)); if (p <= 0) return;
      const isAct = i === active;
      const x = isV ? 32 : 48 + i * (pw + gap), y = (isV ? top + i * (ph + gap) : top) + (1 - p) * 38;
      ctx.save(); ctx.globalAlpha = p;
      rr(x, y, pw, ph, 30); ctx.save(); ctx.clip();
      if (m === "Light") { cover(imgs.glassIce, x, y, pw, ph, 0, 1.2); ctx.fillStyle = "rgba(236,244,254,.24)"; ctx.fillRect(x, y, pw, ph); }
      else { cover(imgs.glassCrystal, x, y, pw, ph, 0, 1.2); ctx.fillStyle = m === "Crystal" ? "rgba(22,70,148,.38)" : "rgba(2,6,14,.5)"; ctx.fillRect(x, y, pw, ph); }
      if (cap) cover(cap, x, y, pw, ph, 0, 1.0);
      else {
        const wsp = WSPEC("glass-weather", m, "after");
        const sc = Math.min((pw * 0.62) / wsp.w, (ph * 0.66) / wsp.h) * (isAct ? 1.04 : 0.98);
        drawW(wsp, x + pw / 2, y + ph * 0.44 + Math.sin(lt * 2 + i) * 4, sc);
      }
      // 135° traveling specular sheen
      const sx = x + ((lt * 380 + i * 160) % (pw + 260)) - 130;
      const sw = ctx.createLinearGradient(sx - 90, y, sx + 90, y + ph);
      sw.addColorStop(0, "rgba(255,255,255,0)"); sw.addColorStop(0.5, "rgba(255,255,255,0.18)"); sw.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = sw; ctx.fillRect(x, y, pw, ph);
      // Label pill
      const lw = Math.min(pw * 0.86, 290), lh = 42, ly = y + ph - (isV ? 52 : 60);
      rr(x + (pw - lw) / 2, ly, lw, lh, lh / 2);
      ctx.fillStyle = isAct ? "rgba(14,165,233,0.9)" : "rgba(5,9,18,0.72)"; ctx.fill();
      txt(c.themes[i], x + pw / 2, ly + lh / 2 + 1, { size: isV ? 19 : 20, weight: 700, font: MONO, ls: 2, color: "#FFFFFF", base: "middle", maxW: lw * 0.9 });
      ctx.restore();
      rr(x, y, pw, ph, 30); ctx.strokeStyle = isAct ? "#7DD3FC" : "rgba(255,255,255,.28)"; ctx.lineWidth = isAct ? 3.5 : 1.5; ctx.stroke();
      ctx.restore();
    });

    headerBand(W, H, c.themeKicker, c.themeTitle, { acc: "#7DD3FC" });
    safeChip(W, H, cap ? c.cCap : c.cSrc + " · ThemeMode = Dark / Crystal / Light");
  }

  // ------------------------------------------------------------------ ACT 5: NOTHING OLED (19.6875 – 22.5s)
  function sNothing(W, H, lt) {
    const isV = H > W, c = COPY[lang], cap = captures.nothing, bp = pulse(ACTS[4].timing.startSec + lt, 1);
    bgGrad(W, H, "#000000");
    // Breathing monochrome dot matrix
    const gs = 54;
    for (let y = gs / 2; y < H; y += gs) for (let x = gs / 2; x < W; x += gs) {
      const d = Math.hypot(x - W / 2, y - H * 0.55) / (W * 0.55);
      ctx.fillStyle = `rgba(255,255,255,${0.04 + (1 - clamp(d)) * 0.08})`;
      ctx.beginPath(); ctx.arc(x, y, 2, 0, 6.2832); ctx.fill();
    }
    // Pulsing surgical red LED + subtle scanline
    ctx.fillStyle = "#D71921"; ctx.beginPath(); ctx.arc(W / 2, H * (isV ? 0.25 : 0.285), 9 + bp * 5, 0, 6.2832); ctx.fill();
    const scanY = H * 0.2 + ((lt * 320) % (H * 0.65));
    ctx.fillStyle = "rgba(215,25,33,0.06)"; ctx.fillRect(0, scanY, W, 3);

    if (cap) cover(cap, W * 0.08, H * 0.31, W * 0.84, H * 0.53, 26, 1);
    else {
      const specs = ["nothing-ram", "nothing-weather"].map(id => WSPEC(id, "Dark", "after"));
      const gap = 56, sc = isV ? 2.6 : Math.min((W * 0.78 - gap) / (specs[0].w + specs[1].w), (H * 0.44) / specs[1].h, 3.8);
      if (isV) specs.forEach((s, i) => { const p = spring(clamp((lt - 0.12 - i * 0.16) / 0.42), 6.5, 13); drawW(s, W / 2, H * (i ? 0.67 : 0.44) + (1 - p) * 32, sc * (i ? 0.9 : 1), clamp(p * 2)); });
      else {
        const w0 = specs[0].w * sc, w1 = specs[1].w * sc, x0 = (W - (w0 + w1 + gap)) / 2;
        [[specs[0], x0 + w0 / 2], [specs[1], x0 + w0 + gap + w1 / 2]].forEach(([s, cx], i) => {
          const p = spring(clamp((lt - 0.12 - i * 0.16) / 0.42), 6.5, 13);
          drawW(s, cx, H * 0.58 + (1 - p) * 36, sc, clamp(p * 2));
        });
      }
    }
    headerBand(W, H, c.nothingKicker, null, { acc: "#D71921" });
    dotMatrix(c.nothingTitle, W / 2, H * (isV ? 0.14 : 0.17), isV ? W * 0.62 : W * 0.34, "#FFFFFF", eSnap(clamp(lt / 0.5)), 1);
    safeChip(W, H, cap ? c.cCap : c.cSrc);
  }

  // ------------------------------------------------------------------ ACT 6: ONE UI SPLIT BLOCKS (22.5 – 25.3125s)
  function sOneUI(W, H, lt) {
    const isV = H > W, c = COPY[lang], cap = captures.oneui, wipe = eOne(clamp(lt / 0.3));
    bgGrad(W, H, "#050A18", "#0F2654"); bloom(W, H, W * 0.5, H * 0.56, W * 0.58, "rgba(30,116,253,0.32)");
    ctx.save(); ctx.beginPath(); ctx.rect(0, H * 0.17, W * wipe, H * 0.72); ctx.clip();
    if (cap) cover(cap, W * 0.06, H * 0.27, W * 0.88, H * 0.56, 30, 1);
    else {
      const specs = ["oneui-clock", "oneui-battery", "oneui-ram"].map(id => WSPEC(id, "Dark", "after"));
      if (isV) specs.forEach((s, i) => { const p = eOne(clamp((lt - 0.1 - i * 0.12) / 0.4)); drawW(s, W / 2 + (1 - p) * 140, H * (0.35 + i * 0.185), 2.7, p); });
      else {
        const gap = 52, sc = Math.min((W * 0.88) / (specs.reduce((a, s) => a + s.w, 0) + gap * 2), 2.35);
        const tot = specs.reduce((a, s) => a + s.w * sc, 0) + gap * 2; let x = (W - tot) / 2;
        specs.forEach((s, i) => {
          const p = eOne(clamp((lt - 0.1 - i * 0.12) / 0.4)), cy = H * 0.56 + (1 - p) * 52;
          drawW(s, x + (s.w * sc) / 2, cy, sc, p);
          x += s.w * sc + gap;
        });
      }
    }
    ctx.restore();
    headerBand(W, H, c.oneKicker, c.oneTitle, { acc: "#93C5FD", font: SEG, weight: 800, ls: 0, size: isV ? 46 : 58 });
    safeChip(W, H, cap ? c.cCap : c.cSrc);
  }

  // ------------------------------------------------------------------ ACT 7: SCALE VORTEX (25.3125 – 28.125s)
  function sScale(W, H, lt) {
    const isV = H > W, c = COPY[lang];
    bgGrad(W, H, "#04060B");
    // Radial perspective PNG icon field
    const count = 24;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + lt * 0.24;
      const dist = ((i * 97 + lt * 190) % (Math.max(W, H) * 0.62)) + 140;
      const pk = PACKS[i % PACKS.length].key, app = APPS[i % APPS.length], im = iconImgs[pk][app];
      if (!im) continue;
      const sz = lerp(42, 130, dist / (W * 0.65));
      ctx.globalAlpha = clamp((dist - 140) / 180) * 0.26;
      ctx.drawImage(im, W / 2 + Math.cos(ang) * dist - sz / 2, H * 0.54 + Math.sin(ang) * dist * 0.66 - sz / 2, sz, sz);
    }
    ctx.restore();
    bloom(W, H, W / 2, H * 0.54, W * 0.55, "rgba(62,130,255,0.22)");
    headerBand(W, H, "0 DLLs · MIT LICENSE", c.statsHead, { acc: "#7DD3FC", font: SEG, weight: 900, ls: 2, size: isV ? 46 : 58 });
    const vals = [672, 220, 5], cols3 = ["#38BDF8", "#3E82FF", "#D71921"];
    vals.forEach((v, i) => {
      const p = eOne(clamp((lt - 0.08 - i * 0.28) / 0.85)), shown = String(Math.round(v * p)).padStart(String(v).length, " ");
      const cx = isV ? W / 2 : W * (0.2 + i * 0.3), cy = isV ? H * (0.34 + i * 0.2) : H * 0.56, al = clamp((lt - i * 0.28) / 0.2);
      const totalW = (isV ? W * 0.48 : W * 0.24) * (String(v).length / 3), slotW = totalW / String(v).length;
      shown.split("").forEach((chr, j) => { if (chr !== " ") dotMatrix(chr, cx - totalW / 2 + slotW * (j + 0.5), cy - 14, slotW * 0.8, "#FFFFFF", 1, al); });
      rr(cx - (isV ? 130 : 108), cy + (isV ? 110 : 106), isV ? 260 : 216, 6, 3); ctx.fillStyle = cols3[i]; ctx.globalAlpha = al; ctx.fill(); ctx.globalAlpha = 1;
      txt(c.stats[i], cx, cy + (isV ? 168 : 160), { size: 32, weight: 800, font: MONO, ls: 6, color: "#E2E8F0", alpha: al });
    });
  }

  // ------------------------------------------------------------------ ACT 8: FINALE (28.125 – 30.0s)
  function sEnd(W, H, lt) {
    const isV = H > W, c = COPY[lang], p = eMac(clamp(lt / 0.45));
    bgGrad(W, H, "#04060B"); bloom(W, H, W / 2, H * 0.45, W * 0.55, "rgba(62,130,255,.22)"); bloom(W, H, W / 2, H * 0.5, W * 0.36, "rgba(215,25,33,.12)");
    ctx.save(); ctx.globalAlpha = p;
    txt("VEYRA-DOTS", W / 2, H * 0.44 + (1 - p) * 24, { size: isV ? 104 : 154, weight: 900, maxW: W * 0.92, glow: "rgba(62,130,255,.35)", blur: 36 });
    const spread = lerp(110, 44, eGlass(clamp(lt / 0.7)));
    ["#F59E0B", "#3E82FF", "#EC4899", "#D71921", "#38BDF8"].forEach((col, i) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(W / 2 + (i - 2) * spread, H * 0.51, 10, 0, 6.2832); ctx.fill(); });
    txt(c.endSub, W / 2, H * 0.6, { size: isV ? 28 : 31, weight: 500, color: "#CBD5E1", maxW: W * 0.9 });
    const bw = Math.min(W * 0.86, 650); rr(W / 2 - bw / 2, H * 0.655, bw, 68, 34);
    ctx.fillStyle = "rgba(255,255,255,.1)"; ctx.fill(); ctx.strokeStyle = "rgba(125,211,252,.45)"; ctx.lineWidth = 1.6; ctx.stroke();
    txt(c.cta, W / 2, H * 0.655 + 34, { size: isV ? 27 : 30, weight: 700, font: MONO, color: "#7DD3FC", base: "middle", maxW: bw * 0.92 });
    ctx.restore();
  }

  const HANDLERS = { hook: sHook, icons: sIcons3D, "glass-v2": sGlassV2, themes: sPrismThemes, nothing: sNothing, oneui: sOneUI, scale: sScale, cta: sEnd };
  function render(sec) {
    const W = canvas.width, H = canvas.height; sec = clamp(sec, 0, DURATION - 1e-4);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.shadowColor = "transparent"; ctx.shadowBlur = 0;
    let idx = 0; while (idx < ACTS.length - 1 && sec >= ACTS[idx + 1].timing.startSec) idx++;
    chapBtns.forEach((b, i) => b.classList.toggle("active", i === idx));
    const act = ACTS[idx];
    HANDLERS[act.id](W, H, sec - act.timing.startSec, act.timing.durationSec);
  }

  // ------------------------------------------------------------------ WebAudio 128 BPM (driven by Axkern cue sheet)
  function buildAudio(ac, bus, t0, from) {
    const noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = noise.getChannelData(0);
    let seed = 4242; for (let i = 0; i < d.length; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; d[i] = (seed / 4294967296) * 2 - 1; }
    const env = (g, w, a, pk, dur) => { g.gain.setValueAtTime(0.0001, w); g.gain.exponentialRampToValueAtTime(pk, w + a); g.gain.exponentialRampToValueAtTime(0.0001, w + dur); };
    const osc = (type, f, w, dur, pk, f2) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, w); if (f2) o.frequency.exponentialRampToValueAtTime(f2, w + dur * 0.8); env(g, w, 0.006, pk, dur); o.connect(g); g.connect(bus); o.start(w); o.stop(w + dur + 0.05); };
    const nz = (w, dur, type, f0, f1, q, pk, atk) => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f0, w); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, w + dur); env(g, w, atk || 0.004, pk, dur); s.connect(fl); fl.connect(g); g.connect(bus); s.start(w, (w * 5.7) % 1.5); s.stop(w + dur + 0.05); };

    for (const cue of PLAN.audio.cues) {
      if (cue.tSec < from - 1e-5) continue;
      const w = t0 + (cue.tSec - from);
      if (cue.voice === "kick") osc("sine", 136, w, 0.19, cue.gain, 42);
      else if (cue.voice === "hat") nz(w, 0.04, "highpass", 7800, 0, 0.7, cue.gain);
      else if (cue.voice === "clap") nz(w, 0.11, "bandpass", 1550, 0, 1.2, cue.gain);
      else if (cue.voice === "whoosh_riser") nz(w, cue.durationSec || 0.38, "bandpass", 280, 6800, 1.4, cue.gain, (cue.durationSec || 0.38) * 0.72);
      else if (cue.voice === "mechanical_click") { nz(w, 0.025, "bandpass", 3100, 0, 3.0, 0.22); osc("sine", 60, w, 0.22, 0.24); }
      else if (cue.voice === "harmonic_chord") [523.25, 783.99, 1046.5].forEach((f, i) => osc(i % 2 ? "triangle" : "sine", f, w, 1.5, 0.028));
      else if (cue.voice === "warm_pluck") osc("triangle", 440, w, 0.18, 0.14, 220);
      else if (cue.voice === "tactile_tap") { osc("sine", 440, w, 0.07, 0.12); osc("sine", 880, w, 0.06, 0.025); }
      else if (cue.voice === "sub_slam") { osc("sine", 55, w, 0.7, 0.32); [220, 329.63, 493.88].forEach(f => osc("triangle", f, w, 1.2, 0.024)); }
    }
    // Bass roots across bars
    const roots = [55, 43.65, 65.41, 49];
    for (let b = 4; b < PLAN.audio.durationSec / B - 4; b += 2) {
      const sec = b * B; if (sec < from) continue;
      osc("sine", roots[Math.floor(b / 4) % 4], t0 + (sec - from), B * 1.8, 0.14);
    }
  }

  let audioCtx = null, masterGain = null, mediaDest = null, analyser = null, bins = null, session = null;
  function ensureAudio() {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = audioCtx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
        masterGain = audioCtx.createGain(); masterGain.gain.value = soundOn ? 0.88 : 0;
        analyser = audioCtx.createAnalyser(); analyser.fftSize = 64; bins = new Uint8Array(analyser.frequencyBinCount);
        mediaDest = audioCtx.createMediaStreamDestination();
        comp.connect(masterGain); masterGain.connect(analyser); analyser.connect(audioCtx.destination); masterGain.connect(mediaDest);
        audioCtx._comp = comp;
      }
      if (audioCtx.state === "suspended" && playing) audioCtx.resume();
      return audioCtx;
    } catch { return null; }
  }
  function restartAudio(from) {
    if (!audioCtx) return;
    if (session) { try { session.disconnect(); } catch {} }
    session = audioCtx.createGain(); session.connect(audioCtx._comp);
    buildAudio(audioCtx, session, audioCtx.currentTime + 0.04, from);
  }
  const startAudioAt = from => { if (ensureAudio()) restartAudio(from); };

  function drawViz() {
    vctx.clearRect(0, 0, 64, 18);
    if (!analyser || !playing || !soundOn) return;
    analyser.getByteFrequencyData(bins);
    for (let i = 0; i < 16; i++) {
      const h = Math.max(2, (bins[i] / 255) * 16);
      vctx.fillStyle = i < 5 ? "#38bdf8" : i < 11 ? "#3e82ff" : "#d71921";
      vctx.fillRect(i * 4 + 1, 17 - h, 2.5, h);
    }
  }

  function applyAspect() { canvas.width = aspect === "16:9" ? 1920 : 1080; canvas.height = aspect === "16:9" ? 1080 : 1920; btnAspect.textContent = aspect; }
  function frame(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000); lastTs = now;
    if (playing) { t += dt; if (t >= DURATION) { t = 0; if (audioCtx) restartAudio(0); } scrubber.value = Math.round(t * 1000); }
    timeLbl.textContent = `${t.toFixed(1).padStart(4, "0")} / ${DURATION.toFixed(1)}s`;
    drawViz(); render(t); requestAnimationFrame(frame);
  }
  btnPlay.addEventListener("click", () => { playing = !playing; btnPlay.textContent = playing ? "Pause" : "Play"; if (!audioCtx && playing && soundOn) startAudioAt(t); else if (audioCtx) (playing ? audioCtx.resume() : audioCtx.suspend()); });
  btnRestart.addEventListener("click", () => { t = 0; playing = true; btnPlay.textContent = "Pause"; if (soundOn) startAudioAt(0); });
  btnLang.addEventListener("click", () => { lang = lang === "EN" ? "ES" : "EN"; btnLang.textContent = lang === "EN" ? "EN / ES" : "ES / EN"; syncChapLabels(); });
  btnSound.addEventListener("click", () => { soundOn = !soundOn; btnSound.textContent = soundOn ? "Sound: ON" : "Sound: OFF"; if (soundOn && !audioCtx) startAudioAt(t); if (masterGain) masterGain.gain.value = soundOn ? 0.88 : 0; });
  btnAspect.addEventListener("click", () => { aspect = aspect === "16:9" ? "9:16" : "16:9"; applyAspect(); });
  scrubber.addEventListener("input", () => { t = Number(scrubber.value) / 1000; if (audioCtx && soundOn) restartAudio(t); });
  document.addEventListener("pointerdown", () => { if (!audioCtx && soundOn && playing) { startAudioAt(t); statusEl.textContent = `Audio live (128 BPM · Axkern cue sheet: ${PLAN.audio.cueCount} cues).`; } }, { once: true });

  function assignCapture(slot, file) {
    const im = new Image(); im.onload = () => { captures[slot] = im; }; im.src = URL.createObjectURL(file);
    const inp = document.querySelector(`input[data-slot="${slot}"]`); if (inp) inp.parentElement.classList.add("loaded");
    statusEl.textContent = `Loaded real desktop capture [${slot}]: ${file.name}`;
  }
  document.querySelectorAll("input[data-slot]").forEach(i => i.addEventListener("change", e => { const f = e.target.files[0]; if (f) assignCapture(i.dataset.slot, f); }));
  stageWrap.addEventListener("dragover", e => { e.preventDefault(); stageWrap.classList.add("dragover"); });
  stageWrap.addEventListener("dragleave", () => stageWrap.classList.remove("dragover"));
  stageWrap.addEventListener("drop", e => {
    e.preventDefault(); stageWrap.classList.remove("dragover");
    Array.from(e.dataTransfer.files || []).filter(f => f.type.startsWith("image/")).forEach(f => {
      const n = f.name.toLowerCase(); assignCapture(/nothing|oled|chalk/.test(n) ? "nothing" : /one|galaxy|samsung/.test(n) ? "oneui" : "glass", f);
    });
  });

  btnExport.addEventListener("click", () => {
    try {
      const ac = ensureAudio(); if (!ac) throw new Error("WebAudio unavailable");
      const tracks = [...canvas.captureStream(60).getVideoTracks(), ...mediaDest.stream.getAudioTracks()];
      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus") ? "video/webm;codecs=vp9,opus" : "video/webm";
      const rec = new MediaRecorder(new MediaStream(tracks), { mimeType: mime, videoBitsPerSecond: 18e6 }), chunks = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(chunks, { type: "video/webm" }));
        a.download = `veyra-dots-chapter2-cut4-${aspect.replace(":", "x")}-${lang.toLowerCase()}.webm`; a.click();
        btnExport.classList.remove("recording"); btnExport.textContent = "Export 60fps + Audio (.webm)"; statusEl.textContent = `Exported (${mime}).`;
      };
      t = 0; playing = true; btnPlay.textContent = "Pause"; soundOn = true; masterGain.gain.value = 0.88; restartAudio(0);
      btnExport.classList.add("recording"); btnExport.textContent = "Recording 30s…"; statusEl.textContent = "Recording 60fps + 128 BPM audio — keep tab visible…";
      rec.start(); setTimeout(() => { if (rec.state === "recording") rec.stop(); }, DURATION * 1000 + 300);
    } catch (err) { statusEl.textContent = "Export error: " + err.message; }
  });

  applyAspect(); syncChapLabels();
  ready.then(() => {
    const sheet = Q.get("sheet");
    if (sheet) {
      const times = sheet.split(",").map(Number), cols = +(Q.get("cols") || 2), tw = 1800 / cols, th = tw * (aspect === "16:9" ? 9 / 16 : 16 / 9);
      const sc = document.createElement("canvas"); sc.id = "sheet"; sc.width = cols * tw; sc.height = Math.ceil(times.length / cols) * th; const sx = sc.getContext("2d");
      times.forEach((s, i) => { render(s); sx.drawImage(canvas, (i % cols) * tw, Math.floor(i / cols) * th, tw - 4, th - 4); sx.fillStyle = "#f0f"; sx.font = "16px Consolas"; sx.fillText(s.toFixed(2) + "s", (i % cols) * tw + 8, Math.floor(i / cols) * th + 20); });
      document.body.innerHTML = ""; document.body.appendChild(sc); sc.style.width = "100%"; window.__sheetDone = true; return;
    }
    lastTs = performance.now(); requestAnimationFrame(frame);
  });
})();
