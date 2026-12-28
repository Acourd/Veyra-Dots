/* Veyra-Dots · Chapter II — Cut 3 (Promotional Launch Trailer)
 * 30.0 s · 128 BPM (64 beats) · 16:9 + 9:16 · EN / ES
 *
 * Key upgrades over v2-improved (catalog feel):
 *  - Instant scroll-stopping Hook (half-beat icon morph flash -> VEYRA-DOTS slam).
 *  - Diagonal kinetic Icon Conveyor + Hero Morph through all 8 real 256px PNG packs.
 *  - Guaranteed header safe band (0–15% top) & footer chip band (90–98% bottom) on EVERY act;
 *    V1->V2 slash wipe is strictly clipped to the widget stage, NEVER covering «GLASS · LIQUID PRISM».
 *  - Intentional directional transitions (diagonal slash, shutter reveal, blue sweep) on the beat.
 *  - Clean single-focus composition (no screenshot clutter behind source-rendered widgets).
 *  - Full WebAudio 128 BPM mix with live analyser level meter + deterministic offline audit hook.
 */
(function () {
  "use strict";
  const BPM = 128, B = 60 / BPM, DURATION = 64 * B; // 30.0 s
  const canvas = document.getElementById("stage"), ctx = canvas.getContext("2d");
  const $ = id => document.getElementById(id);
  const stageWrap = $("stageWrap"), btnPlay = $("btnPlay"), btnRestart = $("btnRestart"), btnAspect = $("btnAspect"),
    btnLang = $("btnLang"), btnSound = $("btnSound"), btnExport = $("btnExport"), scrubber = $("scrubber"),
    timeLbl = $("timeLbl"), statusEl = $("status"), chapterBar = $("chapterBar"), audioMeter = $("audioMeter");
  const Q = new URLSearchParams(location.search);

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
    { key: "oneui",        short: "ONE UI",   label: "ONE UI · VIBRANT",      fam: "oneui",   bg: "#0B1020", fg: "#F8FAFC", acc: "#3E82FF" },
    { key: "oneuiDark",    short: "ONE UI D", label: "ONE UI · DARK",         fam: "oneui",   bg: "#05070C", fg: "#F8FAFC", acc: "#60A5FA" },
    { key: "m3",           short: "M3",       label: "MATERIAL YOU · PASTEL", fam: "m3",      bg: "#1A130D", fg: "#FEF3C7", acc: "#F59E0B" },
    { key: "macos",        short: "macOS",    label: "macOS · SEQUOIA",       fam: "macos",   bg: "#15101F", fg: "#FFFFFF", acc: "#EC4899" },
    { key: "nothing",      short: "NOTHING",  label: "NOTHING · MONO",        fam: "nothing", bg: "#050506", fg: "#FFFFFF", acc: "#D71921" },
    { key: "nothingChalk", short: "CHALK",    label: "NOTHING · CHALK",       fam: "nothing", bg: "#ECEAE3", fg: "#141416", acc: "#D71921", light: true },
    { key: "glass",        short: "GLASS",    label: "GLASS · FROSTED",       fam: "glass",   bg: "#091326", fg: "#F0F9FF", acc: "#38BDF8" },
    { key: "glassLight",   short: "ICE",      label: "GLASS · FROSTED LIGHT", fam: "glass",   bg: "#DCE8F6", fg: "#0F172A", acc: "#0284C7", light: true }
  ];
  PACKS.forEach(p => { iconImgs[p.key] = {}; Object.entries(D.icons[p.key]).forEach(([a, uri]) => loadImg(iconImgs[p.key], a, uri)); });
  const APPS = D.apps;
  const ready = Promise.all(pending).then(() => { window.__ready = true; });

  // ------------------------------------------------------------------ easing & drawing helpers
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const spring = (p, damp = 6.2, freq = 12.5) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-damp * p) * Math.cos(freq * p));
  function bez(p1x, p1y, p2x, p2y) {
    const cx = 3 * p1x, bx = 3 * (p2x - p1x) - cx, ax = 1 - cx - bx, cy = 3 * p1y, by = 3 * (p2y - p1y) - cy, ay = 1 - cy - by;
    const sx = u => ((ax * u + bx) * u + cx) * u, sy = u => ((ay * u + by) * u + cy) * u, dx = u => (3 * ax * u + 2 * bx) * u + cx;
    return x => { if (x <= 0) return 0; if (x >= 1) return 1; let u = x; for (let i = 0; i < 6; i++) { const d = dx(u); if (Math.abs(d) < 1e-6) break; u -= (sx(u) - x) / d; } return sy(clamp(u)); };
  }
  const easeNothing = bez(0.2, 0.95, 0.25, 1), easeGlass = bez(0.22, 1, 0.36, 1), easeOneUI = bez(0.05, 0.7, 0.1, 1), easeMac = bez(0.16, 1, 0.3, 1);
  const SEG = '"Segoe UI Variable Display","Segoe UI",system-ui,sans-serif',
    LIGHT = '"Segoe UI Variable Display Light","Segoe UI Light","Segoe UI",sans-serif',
    MONO = '"Cascadia Mono",Consolas,monospace';
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };

  // Beat pulse (subtle 0..1 decay on each quarter beat for kinetic energy without flashing)
  const beatPulse = (sec, mult = 1) => {
    const ph = ((sec / B) % 1 + 1) % 1;
    return Math.exp(-ph * 5.2) * mult;
  };

  function txt(s, x, y, o) {
    o = o || {}; let size = o.size || 24;
    ctx.save();
    ctx.globalAlpha *= (o.alpha == null ? 1 : o.alpha);
    ctx.textAlign = o.align || "center"; ctx.textBaseline = o.base || "alphabetic";
    ctx.fillStyle = o.color || "#fff";
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = (o.ls || 0) + "px";
    for (let i = 0; i < 14; i++) {
      ctx.font = `${o.weight || 700} ${size}px ${o.font || SEG}`;
      if (!o.maxW || ctx.measureText(s).width <= o.maxW) break;
      size *= 0.92;
    }
    ctx.fillText(s, x, y);
    ctx.restore();
  }
  function cover(im, x, y, w, h, r, zoom) {
    if (!im) return;
    ctx.save(); if (r > 0) rr(x, y, w, h, r); else { ctx.beginPath(); ctx.rect(x, y, w, h); } ctx.clip();
    const ir = im.width / im.height, br = w / h; let dw, dh;
    if (ir > br) { dh = h * (zoom || 1); dw = dh * ir; } else { dw = w * (zoom || 1); dh = dw / ir; }
    ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();
  }
  function fillBg(W, H, a, b) {
    if (!b) { ctx.fillStyle = a; ctx.fillRect(0, 0, W, H); return; }
    const g = ctx.createLinearGradient(0, 0, W * 0.45, H); g.addColorStop(0, a); g.addColorStop(1, b);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function glow(W, H, cx, cy, r, col) {
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function glassBackdrop(W, H, ice) {
    fillBg(W, H, ice ? "#DCE8F6" : "#060B15");
    cover(ice ? imgs.glassIce : imgs.glassCrystal, 0, 0, W, H, 0, 1.08);
    ctx.fillStyle = ice ? "rgba(235,244,254,0.22)" : "rgba(4,9,20,0.48)";
    ctx.fillRect(0, 0, W, H);
  }
  function chip(W, H, text, light) {
    const isV = H > W, size = isV ? 22 : 20, y = isV ? H * 0.945 : H * 0.942;
    ctx.save(); ctx.font = `700 ${size}px ${MONO}`; if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "1px";
    let s = size, tw = ctx.measureText(text).width; const maxW = W * 0.9;
    while (tw > maxW && s > 13) { s -= 1; ctx.font = `700 ${s}px ${MONO}`; tw = ctx.measureText(text).width; }
    const pw = tw + 40, ph = s + 22, x = (W - pw) / 2;
    rr(x, y - ph / 2, pw, ph, ph / 2);
    ctx.fillStyle = light ? "rgba(255,255,255,.78)" : "rgba(0,0,0,.62)"; ctx.fill();
    ctx.strokeStyle = light ? "rgba(15,23,42,.24)" : "rgba(255,255,255,.22)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = light ? "#0F172A" : "#E2E8F0"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, W / 2, y + 1);
    ctx.restore();
  }
  function headerBand(W, H, kicker, title, opts) {
    opts = opts || {}; const isV = H > W;
    // Soft protective top scrim so titles ALWAYS read cleanly over any backdrop
    const sg = ctx.createLinearGradient(0, 0, 0, H * (isV ? 0.16 : 0.19));
    sg.addColorStop(0, opts.light ? "rgba(236,234,227,0.9)" : "rgba(4,7,14,0.88)");
    sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H * (isV ? 0.16 : 0.19));
    if (kicker) txt(kicker, W / 2, H * (isV ? 0.055 : 0.068), { size: isV ? 21 : 19, weight: 700, font: MONO, ls: 4, color: opts.acc || "#7DD3FC", alpha: opts.alpha == null ? 1 : opts.alpha, maxW: W * 0.92 });
    if (title) txt(title, W / 2, H * (isV ? 0.108 : 0.13), { size: opts.size || (isV ? 42 : 50), weight: opts.weight || 300, font: opts.font || LIGHT, ls: opts.ls == null ? (isV ? 6 : 12) : opts.ls, color: opts.color || "#F0F9FF", alpha: opts.alpha == null ? 1 : opts.alpha, maxW: W * 0.92 });
  }

  // ------------------------------------------------------------------ dot-matrix font (complete 0–9 + letters)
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
  const dotCols = str => str.toUpperCase().split("").reduce((s, ch) => s + (DOTG[ch] ? DOTG[ch][0].length : 3) + 1, -1);
  function dotMatrix(str, cx, cy, targetW, color, rev, alpha, accentChar) {
    const chars = str.toUpperCase().split(""), cols = dotCols(str), step = targetW / cols, r = step * 0.4;
    const x0 = cx - (cols * step) / 2 + step / 2, y0 = cy - (7 * step) / 2 + step / 2;
    ctx.save(); ctx.globalAlpha *= alpha == null ? 1 : alpha;
    let col = 0;
    chars.forEach(ch => {
      const g = DOTG[ch]; if (!g) { col += 4; return; }
      ctx.fillStyle = accentChar && ch === accentChar ? "#D71921" : color;
      for (let ry = 0; ry < 7; ry++) for (let c = 0; c < g[ry].length; c++) if (g[ry][c] === "1") {
        const s = easeNothing(clamp((rev - ((col + c + ry * 0.5) / (cols + 5)) * 0.48) / 0.22));
        if (s > 0.02) { ctx.beginPath(); ctx.arc(x0 + (col + c) * step, y0 + ry * step, r * s, 0, 6.2832); ctx.fill(); }
      }
      col += g[0].length + 1;
    });
    ctx.restore();
  }

  // ------------------------------------------------------------------ copy
  const COPY = {
    EN: {
      acts: ["HOOK", "ICONS", "V1→V2", "THEMES", "SUITES", "SCALE", "CTA"],
      hookLine: "SAME DESKTOP. FIVE WORLDS.", hookSub: "CHAPTER II · WIDGETS & ICONS",
      iconKicker: "ONE APP · EIGHT REAL SKINS", iconSub: "672 ICONS · 256×256 PNG + ICO",
      glassKicker: "REBUILT FROM ZERO", glassTitle: "GLASS · LIQUID PRISM",
      v1: "BEFORE · V1", v2: "NOW · V2",
      ch: { "glass-battery": "PILL  →  BATTERY CELL", "glass-ram": "CAPSULE  →  VERTICAL TANK", "glass-weather": "CARD  →  PRISM COLUMN" },
      themeKicker: "ThemeMode = Dark / Crystal / Light", themeTitle: "GLASS · LIQUID PRISM",
      themes: ["SMOKED GLASS", "LIQUID CRYSTAL", "FROSTED ICE"],
      nothingKicker: "OLED BLACK · SURGICAL RED", nothingHead: "NOTHING",
      oneKicker: "WHITE + GALAXY BLUE", oneHead: "ONE UI · SPLIT BLOCKS",
      statsHead: "BUILT AS A SYSTEM", stats: ["ICONS", "WIDGETS", "SUITES"],
      endSub: "Free & open-source Rainmeter suites for Windows 11", cta: "github.com/Acourd/Veyra-Dots",
      cSrc: "SOURCE RENDER · NOT A DESKTOP CAPTURE", cCap: "REAL DESKTOP CAPTURE", cPng: "REAL PNG ICONS · "
    },
    ES: {
      acts: ["GANCHO", "ÍCONOS", "V1→V2", "TEMAS", "SUITES", "ESCALA", "FINAL"],
      hookLine: "MISMO ESCRITORIO. CINCO MUNDOS.", hookSub: "CAPÍTULO II · WIDGETS E ÍCONOS",
      iconKicker: "UNA APP · OCHO PIELES REALES", iconSub: "672 ÍCONOS · PNG 256×256 + ICO",
      glassKicker: "RECONSTRUIDO DESDE CERO", glassTitle: "GLASS · LIQUID PRISM",
      v1: "ANTES · V1", v2: "AHORA · V2",
      ch: { "glass-battery": "PÍLDORA  →  CELDA DE BATERÍA", "glass-ram": "CÁPSULA  →  TANQUE VERTICAL", "glass-weather": "TARJETA  →  COLUMNA PRISMA" },
      themeKicker: "ThemeMode = Dark / Crystal / Light", themeTitle: "GLASS · LIQUID PRISM",
      themes: ["VIDRIO AHUMADO", "CRISTAL LÍQUIDO", "HIELO ESCARCHADO"],
      nothingKicker: "NEGRO OLED · ROJO QUIRÚRGICO", nothingHead: "NOTHING",
      oneKicker: "BLANCO + AZUL GALAXY", oneHead: "ONE UI · BLOQUES DIVIDIDOS",
      statsHead: "HECHO COMO SISTEMA", stats: ["ÍCONOS", "WIDGETS", "SUITES"],
      endSub: "Suites Rainmeter gratuitas y de código abierto para Windows 11", cta: "github.com/Acourd/Veyra-Dots",
      cSrc: "RENDER DESDE CÓDIGO · NO ES CAPTURA DE ESCRITORIO", cCap: "CAPTURA REAL DE ESCRITORIO", cPng: "ÍCONOS PNG REALES · "
    }
  };

  // Beat-locked scenes (64 beats = 30.0 s)
  const SB = [0, 8, 20, 34, 44, 54, 60, 64].map(b => b * B);
  const SCN = ["hook", "icons", "glassPairs", "glassThemes", "suites", "stats", "end"];
  // Build chapter jump buttons
  const chapBtns = SCN.map((id, i) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "chap";
    b.addEventListener("click", () => { t = SB[i] + 0.02; if (audioCtx && soundOn) restartAudio(t); });
    chapterBar.appendChild(b); return b;
  });
  function syncChapLabels() { chapBtns.forEach((b, i) => { b.textContent = `${i + 1} · ${COPY[lang].acts[i]} (${SB[i].toFixed(1)}s)`; }); }

  // ------------------------------------------------------------------ widget helpers
  const WSPEC = (id, mode, which) => { const w = D.widgets[id]; const m = w.modes[mode] || w.modes[Object.keys(w.modes)[0]]; return m[which]; };
  const widgetScale = (spec, W, H, fw, fh, max) => Math.min((fw * W) / spec.w, (fh * H) / spec.h, max || 99);
  const drawW = (spec, cx, cy, sc, a) => { if (spec) VeyraWidgets.drawWidget(ctx, spec, cx - (spec.w * sc) / 2, cy - (spec.h * sc) / 2, sc, a == null ? 1 : a); };

  // ------------------------------------------------------------------ ACT 1: HOOK (0.0 – 3.75 s)
  function sHook(W, H, lt) {
    const isV = H > W, c = COPY[lang], dur = SB[1];
    const pFlash = lt / (B * 0.5); // half-beat rapid morph for first 4 beats
    if (lt < 4 * B) {
      // High-energy Reddit scroll-stopper: single hero app morphing across 8 real packs on every half-beat
      const k = Math.min(7, Math.floor(pFlash)), local = pFlash - Math.floor(pFlash);
      const P = PACKS[k], pulse = Math.exp(-local * 4.5);
      fillBg(W, H, P.bg);
      glow(W, H, W / 2, H * 0.48, W * 0.58, hexA(P.acc, 0.24 + pulse * 0.14));
      // Diagonal kinetic stripe
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-0.22);
      ctx.fillStyle = hexA(P.acc, 0.08); ctx.fillRect(-W, -H * 0.12, W * 2, H * 0.24);
      ctx.restore();
      // Giant crisp hero icon (real 256px PNG, scaled <= 260px on 1920 wide to keep sharpness)
      const hero = ["chatgpt", "chrome", "spotify", "gemini", "claude", "vscode", "discord", "figma"][k];
      const im = iconImgs[P.key][hero];
      const sz = Math.round((isV ? 270 : 256) * lerp(1.0, 1.09, pulse));
      if (im) {
        ctx.save(); ctx.shadowColor = P.light ? "rgba(15,23,42,.3)" : "rgba(0,0,0,.6)"; ctx.shadowBlur = 46; ctx.shadowOffsetY = 20;
        ctx.drawImage(im, W / 2 - sz / 2, H * 0.44 - sz / 2, sz, sz); ctx.restore();
      }
      txt(P.label, W / 2, H * (isV ? 0.65 : 0.72), { size: isV ? 42 : 48, weight: 800, color: P.fg, ls: 3, maxW: W * 0.9 });
      txt(c.hookLine, W / 2, H * (isV ? 0.73 : 0.80), { size: isV ? 28 : 30, weight: 600, font: MONO, ls: 4, color: P.acc, maxW: W * 0.9 });
      chip(W, H, c.cPng + D.iconSrc[P.key].replace(/^themes\//, "").replace(/\/png$/, ""), P.light);
    } else {
      // Slam into VEYRA-DOTS dot-matrix wordmark
      const l = lt - 4 * B, out = 1 - easeNothing(clamp((lt - (dur - 0.28)) / 0.28));
      const pop = spring(clamp(l / 0.42), 5.6, 13.0);
      fillBg(W, H, "#050608"); glow(W, H, W / 2, H * 0.48, W * 0.56, "rgba(215,25,33,0.16)");
      ctx.save(); ctx.globalAlpha = out;
      // subtle dot grid
      ctx.fillStyle = "rgba(255,255,255,0.065)"; const gs = isV ? 56 : 62;
      for (let y = gs / 2; y < H; y += gs) for (let x = gs / 2; x < W; x += gs) { ctx.beginPath(); ctx.arc(x, y, 2, 0, 6.2832); ctx.fill(); }
      ctx.save(); ctx.translate(W / 2, H * 0.43); ctx.scale(lerp(1.12, 1.0, pop), lerp(1.12, 1.0, pop));
      dotMatrix("VEYRA-DOTS", 0, 0, isV ? W * 0.9 : W * 0.74, "#FFFFFF", easeNothing(clamp(l / 0.75)), 1, "-");
      ctx.restore();
      const rw = (isV ? W * 0.56 : W * 0.34) * easeNothing(clamp((l - 0.2) / 0.4));
      rr(W / 2 - rw / 2, H * (isV ? 0.545 : 0.575), rw, 6, 3); ctx.fillStyle = "#D71921"; ctx.fill();
      txt(c.hookSub, W / 2, H * (isV ? 0.61 : 0.66), { size: isV ? 28 : 30, weight: 700, font: MONO, ls: 5, color: "#E2E8F0", alpha: easeGlass(clamp((l - 0.3) / 0.35)), maxW: W * 0.9 });
      txt(c.hookLine, W / 2, H * (isV ? 0.67 : 0.73), { size: isV ? 34 : 40, weight: 300, font: LIGHT, ls: 6, color: "#94A3B8", alpha: easeGlass(clamp((l - 0.48) / 0.35)), maxW: W * 0.9 });
      ctx.restore();
    }
  }

  // ------------------------------------------------------------------ ACT 2: KINETIC ICON CONVEYOR + HERO MORPH (3.75 – 9.375 s)
  function sIcons(W, H, lt) {
    const isV = H > W, c = COPY[lang], dur = SB[2] - SB[1], slot = dur / PACKS.length;
    const k = Math.min(PACKS.length - 1, Math.floor(lt / slot)), local = lt - k * slot;
    const P = PACKS[k], Pp = PACKS[Math.max(0, k - 1)];
    const bgMix = k === 0 ? 1 : easeMac(clamp(local / 0.22));
    fillBg(W, H, Pp.bg); ctx.save(); ctx.globalAlpha = bgMix; fillBg(W, H, P.bg); ctx.restore();
    glow(W, H, W / 2, H * 0.52, W * 0.6, P.light ? "rgba(255,255,255,0.45)" : hexA(P.acc, 0.20));

    // Background diagonal real-PNG ribbons (gives true trailer depth & motion)
    const ribbonApps = ["chrome", "spotify", "youtube", "vscode", "github", "discord", "figma", "steam", "notion", "whatsapp", "netflix", "reddit"];
    const speed = isV ? 160 : 210, szR = isV ? 112 : 120, gapR = 28;
    ctx.save();
    ctx.translate(W / 2, H / 2); ctx.rotate(-0.18);
    ctx.globalAlpha = P.light ? 0.16 : 0.22;
    [-1, 1].forEach((dir, ri) => {
      const y = ri === 0 ? -H * 0.31 : H * 0.31;
      const stride = szR + gapR, off = ((lt * speed * dir) % stride + stride) % stride;
      for (let i = -9; i <= 9; i++) {
        const idx = ((i + ri * 5) % ribbonApps.length + ribbonApps.length) % ribbonApps.length;
        const im = iconImgs[P.key][ribbonApps[idx]];
        if (im) ctx.drawImage(im, i * stride + off - szR / 2, y - szR / 2, szR, szR);
      }
    });
    ctx.restore();

    // Spotlight HERO Trio (same 3 daily apps morphing live across every real pack!)
    const trio = ["chrome", "chatgpt", "spotify"];
    const pop = spring(clamp(local / 0.38), 6.2, 13.0);
    const pulse = beatPulse(SB[1] + lt, 1);
    const gap = isV ? 250 : 310, cy = H * (isV ? 0.49 : 0.51);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    trio.forEach((appId, ti) => {
      const im = iconImgs[P.key][appId], imPrev = k > 0 ? iconImgs[Pp.key][appId] : null;
      const x = W / 2 + (ti - 1) * gap, y = cy + (ti === 1 ? -14 : 18);
      const base = isV ? (ti === 1 ? 236 : 182) : (ti === 1 ? 248 : 196);
      const s = Math.round(base * lerp(0.84, 1.0, pop) * (1 + pulse * 0.025));
      ctx.save(); ctx.translate(x, y);
      if (imPrev && local < 0.22) { ctx.globalAlpha = 1 - local / 0.22; ctx.drawImage(imPrev, -s / 2, -s / 2, s, s); }
      ctx.globalAlpha = clamp(local / 0.14);
      ctx.shadowColor = P.light ? "rgba(15,23,42,.26)" : "rgba(0,0,0,.58)"; ctx.shadowBlur = ti === 1 ? 48 : 30; ctx.shadowOffsetY = 18;
      if (im) ctx.drawImage(im, -s / 2, -s / 2, s, s);
      ctx.restore();
    });

    // Header (safe top band)
    headerBand(W, H, c.iconKicker, null, { acc: P.acc, light: P.light });
    if (P.fam === "nothing") dotMatrix(P.label.replace(" · ", " "), W / 2, H * (isV ? 0.13 : 0.155), isV ? W * 0.72 : W * 0.44, P.fg, 1, 1);
    else if (P.fam === "glass") txt(P.label.replace(/ /g, "  "), W / 2, H * (isV ? 0.145 : 0.165), { size: isV ? 42 : 52, weight: 300, font: LIGHT, ls: 6, color: P.fg, maxW: W * 0.92 });
    else txt(P.label, W / 2, H * (isV ? 0.145 : 0.165), { size: isV ? 48 : 58, weight: P.fam === "m3" ? 900 : P.fam === "macos" ? 600 : 800, color: P.fg, maxW: W * 0.92 });

    // Pack stepper bar + subtitle
    const barY = H * (isV ? 0.73 : 0.77), tw = PACKS.length * 42;
    PACKS.forEach((_, i) => { rr(W / 2 - tw / 2 + i * 42, barY, 34, 7, 3.5); ctx.fillStyle = i === k ? P.acc : i < k ? hexA(P.acc, 0.45) : (P.light ? "rgba(15,23,42,.18)" : "rgba(255,255,255,.2)"); ctx.fill(); });
    txt(c.iconSub, W / 2, H * (isV ? 0.79 : 0.84), { size: isV ? 24 : 24, weight: 700, font: MONO, ls: 3, color: P.light ? "#334155" : "#CBD5E1", maxW: W * 0.92 });
    chip(W, H, c.cPng + D.iconSrc[P.key].replace(/^themes\//, "").replace(/\/png$/, ""), P.light);
  }

  // ------------------------------------------------------------------ ACT 3: GLASS V1 -> V2 SLASH REVEAL (9.375 – 15.9375 s)
  // Header is drawn LAST in a guaranteed top safe band; widget wipe is strictly clipped to the card band!
  const PAIRS = ["glass-battery", "glass-ram", "glass-weather"];
  function sGlassPairs(W, H, lt) {
    const isV = H > W, c = COPY[lang], dur = SB[3] - SB[2], slot = dur / PAIRS.length;
    const k = Math.min(2, Math.floor(lt / slot)), l = lt - k * slot, id = PAIRS[k];
    glassBackdrop(W, H, false);
    glow(W, H, W / 2, H * 0.52, W * 0.58, "rgba(56,189,248,0.14)");

    const v1 = WSPEC(id, "Dark", "before"), v2 = WSPEC(id, "Dark", "after");
    const mw = Math.max(v1.w, v2.w), mh = Math.max(v1.h, v2.h);
    // Constrain widget strictly inside [22% .. 76%] vertical band so header (0–16%) and labels/chip (78–97%) NEVER collide
    const sc = widgetScale({ w: mw, h: mh }, W, H, isV ? 0.8 : 0.58, isV ? 0.36 : 0.48, 5.8);
    const cx = W / 2, cy = H * (isV ? 0.49 : 0.51);
    const enter = spring(clamp(l / 0.42), 6.2, 11.5);
    const p = easeGlass(clamp((l - 0.55) / 0.58));
    const pad = 34, boxW = mw * sc + pad * 2, boxH = mh * sc + pad * 2;
    const bx = cx - boxW / 2, by = cy - boxH / 2;
    const lineX = lerp(bx, bx + boxW, p);

    ctx.save();
    ctx.translate(cx, cy); ctx.scale(lerp(0.92, 1, enter), lerp(0.92, 1, enter)); ctx.translate(-cx, -cy);
    ctx.globalAlpha = clamp(l / 0.18);

    // BEFORE (V1)
    drawW(v1, cx, cy, sc);

    // AFTER (V2) — STRICTLY clipped inside the widget box [bx, by, boxW, boxH] (never touches header!)
    if (p > 0.002) {
      ctx.save();
      ctx.beginPath(); ctx.rect(bx, by, Math.max(0, lineX - bx), boxH); ctx.clip();
      // Subtle translucent clear so V1 does not bleed through V2; blends cleanly with backdrop
      rr(bx + 4, by + 4, boxW - 8, boxH - 8, 28);
      ctx.fillStyle = "rgba(8,14,28,0.92)"; ctx.fill();
      drawW(v2, cx, cy, sc);
      ctx.restore();
      if (p < 0.998) {
        ctx.save(); ctx.shadowColor = "#38BDF8"; ctx.shadowBlur = 24;
        ctx.fillStyle = "#7DD3FC"; ctx.fillRect(lineX - 2, by - 6, 4, boxH + 12); ctx.restore();
      }
    }
    ctx.restore();

    // State badge + concise change label strictly below widget
    const is2 = p > 0.5, ty = cy + boxH / 2 + (isV ? 56 : 48);
    txt(is2 ? c.v2 : c.v1, W / 2, ty, { size: isV ? 36 : 36, weight: 800, ls: 4, color: is2 ? "#7DD3FC" : "#94A3B8" });
    txt(c.ch[id], W / 2, ty + (isV ? 44 : 42), { size: isV ? 24 : 25, weight: 700, font: MONO, ls: 2, color: "#E2E8F0", maxW: W * 0.92 });
    // Stepper dots
    for (let i = 0; i < 3; i++) { rr(W / 2 - 66 + i * 46, H * (isV ? 0.165 : 0.18), 36, 6, 3); ctx.fillStyle = i === k ? "#38BDF8" : "rgba(255,255,255,.22)"; ctx.fill(); }

    // Header ALWAYS drawn on top in safe band
    headerBand(W, H, c.glassKicker, c.glassTitle, { acc: "#38BDF8" });
    chip(W, H, c.cSrc);
  }

  // ------------------------------------------------------------------ ACT 4: 3 GLASS THEMES TRIPTYCH (15.9375 – 20.625 s)
  // Notice: top starts at H*0.20 (desktop) / H*0.16 (vertical), strictly BELOW headerBand (0..0.15).
  function sGlassThemes(W, H, lt) {
    const isV = H > W, c = COPY[lang], cap = captures.glass;
    fillBg(W, H, "#050912", "#091326");
    glow(W, H, W / 2, H * 0.52, W * 0.65, "rgba(56,189,248,0.12)");

    const modes = ["Dark", "Crystal", "Light"];
    const top = H * (isV ? 0.165 : 0.21), bot = H * (isV ? 0.885 : 0.875);
    const gap = isV ? 16 : 22, panelW = isV ? W - 64 : (W - 96 - gap * 2) / 3, panelH = isV ? (bot - top - gap * 2) / 3 : bot - top;

    modes.forEach((m, i) => {
      const x = isV ? 32 : 48 + i * (panelW + gap), y = isV ? top + i * (panelH + gap) : top;
      const p = easeGlass(clamp((lt - i * B * 0.8) / 0.5)); if (p <= 0) return;
      ctx.save(); ctx.globalAlpha = p;
      // Clip panel reveal STRICTLY inside its own frame [x, y, panelW, panelH] so nothing ever leaks over the title!
      const ry = lerp(y + 42, y, p);
      rr(x, ry, panelW, panelH, 28); ctx.save(); ctx.clip();
      if (m === "Light") { cover(imgs.glassIce, x, ry, panelW, panelH, 0, 1.2); ctx.fillStyle = "rgba(236,244,254,.24)"; ctx.fillRect(x, ry, panelW, panelH); }
      else { cover(imgs.glassCrystal, x, ry, panelW, panelH, 0, 1.2); ctx.fillStyle = m === "Crystal" ? "rgba(20,66,136,.36)" : "rgba(2,6,14,.48)"; ctx.fillRect(x, ry, panelW, panelH); }

      if (cap) cover(cap, x, ry, panelW, panelH, 0, 1.0);
      else {
        const wsp = WSPEC("glass-weather", m, "after");
        const sc = Math.min((panelW * 0.62) / wsp.w, (panelH * 0.68) / wsp.h);
        drawW(wsp, x + panelW / 2, ry + panelH * 0.44 + Math.sin(lt * 1.8 + i) * 4, sc);
      }

      // Specular light sheen sweep across glass card
      const sx = x + ((lt * 340 + i * 190) % (panelW + 260)) - 130;
      const sw = ctx.createLinearGradient(sx - 90, ry, sx + 90, ry + panelH);
      sw.addColorStop(0, "rgba(255,255,255,0)"); sw.addColorStop(0.5, "rgba(255,255,255,0.14)"); sw.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = sw; ctx.fillRect(x, ry, panelW, panelH);

      // High-contrast label pill inside bottom of panel
      const pw = Math.min(panelW * 0.86, 300), ph = 42, px = x + (panelW - pw) / 2, py = ry + panelH - (isV ? 54 : 62);
      rr(px, py, pw, ph, ph / 2); ctx.fillStyle = m === "Light" ? "rgba(15,23,42,0.78)" : "rgba(5,9,18,0.72)"; ctx.fill();
      txt(c.themes[i], x + panelW / 2, py + ph / 2 + 1, { size: isV ? 20 : 21, weight: 700, font: MONO, ls: 2, color: "#F8FAFC", base: "middle", maxW: pw * 0.9 });
      ctx.restore();

      rr(x, ry, panelW, panelH, 28); ctx.strokeStyle = m === "Light" ? "rgba(125,211,252,.82)" : "rgba(125,211,252,.45)"; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    });

    // Header ALWAYS drawn LAST on top in safe band
    headerBand(W, H, c.themeKicker, c.themeTitle, { acc: "#7DD3FC" });
    chip(W, H, cap ? c.cCap : c.cSrc + " · ThemeMode = Dark / Crystal / Light");
  }

  // ------------------------------------------------------------------ ACT 5: NOTHING OLED + ONE UI SPLIT BLOCKS (20.625 – 25.3125 s)
  function sSuites(W, H, lt) {
    const isV = H > W, c = COPY[lang], half = (SB[5] - SB[4]) / 2;
    if (lt < half) {
      const l = lt, cap = captures.nothing, pulse = beatPulse(SB[4] + l, 1);
      fillBg(W, H, "#000000");
      ctx.fillStyle = "rgba(255,255,255,0.085)"; const gs = 54;
      for (let y = gs / 2; y < H; y += gs) for (let x = gs / 2; x < W; x += gs) { ctx.beginPath(); ctx.arc(x, y, 2, 0, 6.2832); ctx.fill(); }
      // Surgical red heartbeat dot
      ctx.fillStyle = "#D71921"; ctx.beginPath(); ctx.arc(W / 2, H * (isV ? 0.25 : 0.29), 9 + pulse * 4, 0, 6.2832); ctx.fill();
      if (cap) cover(cap, W * 0.08, H * 0.32, W * 0.84, H * 0.52, 26, 1);
      else {
        const specs = ["nothing-ram", "nothing-weather"].map(id => WSPEC(id, "Dark", "after"));
        const gapW = 54, sc = isV ? 2.6 : Math.min((W * 0.78 - gapW) / (specs[0].w + specs[1].w), (H * 0.44) / specs[1].h, 3.8);
        if (isV) {
          specs.forEach((s, i) => { const p = spring(clamp((l - 0.12 - i * 0.18) / 0.45), 6.2, 12); drawW(s, W / 2, H * (i ? 0.67 : 0.44) + (1 - p) * 36, sc * (i ? 0.9 : 1.0), clamp(p * 2)); });
        } else {
          const w0 = specs[0].w * sc, w1 = specs[1].w * sc, x0 = (W - (w0 + w1 + gapW)) / 2, cy = H * 0.58;
          [[specs[0], x0 + w0 / 2], [specs[1], x0 + w0 + gapW + w1 / 2]].forEach(([s, cx], i) => {
            const p = spring(clamp((l - 0.12 - i * 0.18) / 0.45), 6.2, 12);
            drawW(s, cx, cy + (1 - p) * 40, sc, clamp(p * 2));
          });
        }
      }
      headerBand(W, H, c.nothingKicker, null, { acc: "#D71921" });
      dotMatrix(c.nothingHead, W / 2, H * (isV ? 0.14 : 0.17), isV ? W * 0.62 : W * 0.34, "#FFFFFF", easeNothing(clamp(l / 0.55)), 1);
      chip(W, H, cap ? c.cCap : c.cSrc);
    } else {
      const l = lt - half, cap = captures.oneui;
      // Electric Galaxy Blue sweep transition
      fillBg(W, H, "#060B18", "#0F224B");
      glow(W, H, W * 0.5, H * 0.55, W * 0.6, "rgba(30,116,253,0.28)");
      const wipe = easeOneUI(clamp(l / 0.32));
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W * wipe, H); ctx.clip();
      if (cap) cover(cap, W * 0.06, H * 0.28, W * 0.88, H * 0.56, 30, 1);
      else {
        const specs = ["oneui-clock", "oneui-battery", "oneui-ram"].map(id => WSPEC(id, "Dark", "after"));
        if (isV) {
          const sc = 2.7; specs.forEach((s, i) => { const p = easeOneUI(clamp((l - 0.14 - i * 0.14) / 0.44)); drawW(s, W / 2 + (1 - p) * 160, H * (0.35 + i * 0.185), sc, p); });
        } else {
          const gap = 52, sc = Math.min((W * 0.88) / (specs.reduce((a, s) => a + s.w, 0) + gap * 2), 2.3);
          const tot = specs.reduce((a, s) => a + s.w * sc, 0) + gap * 2; let x = (W - tot) / 2;
          specs.forEach((s, i) => { const p = easeOneUI(clamp((l - 0.14 - i * 0.14) / 0.44)); drawW(s, x + (s.w * sc) / 2, H * 0.56 + (1 - p) * 60, sc, p); x += s.w * sc + gap; });
        }
      }
      ctx.restore();
      headerBand(W, H, c.oneKicker, c.oneHead, { acc: "#93C5FD", font: SEG, weight: 800, ls: 0, size: isV ? 48 : 58 });
      chip(W, H, cap ? c.cCap : c.cSrc);
    }
  }

  // ------------------------------------------------------------------ ACT 6: SCALE / STATS (25.3125 – 28.125 s)
  function sStats(W, H, lt) {
    const isV = H > W, c = COPY[lang];
    fillBg(W, H, "#05070C");
    // Drifting real-PNG icon wall with subtle zoom-out
    const size = 148, gap = 24, cols = Math.ceil(W / (size + gap)) + 2, rows = Math.ceil(H / (size + gap)) + 2, drift = lt * 46;
    ctx.save(); ctx.globalAlpha = 0.22;
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const idx = (r * 5 + q * 3) % APPS.length, pk = PACKS[(r + q) % PACKS.length].key, im = iconImgs[pk][APPS[idx]];
      if (im) ctx.drawImage(im, q * (size + gap) - (drift % (size + gap)) - 40, r * (size + gap) - ((drift * 0.55) % (size + gap)) - 40, size, size);
    }
    ctx.restore();
    fillBg(W, H, "rgba(5,7,12,.74)"); glow(W, H, W / 2, H * 0.52, W * 0.62, "rgba(62,130,255,.16)");
    headerBand(W, H, "0 DLLs · MIT LICENSE", c.statsHead, { acc: "#7DD3FC", font: SEG, weight: 900, ls: 2, size: isV ? 48 : 58 });
    const vals = [672, 220, 5], cols3 = ["#38BDF8", "#3E82FF", "#D71921"];
    vals.forEach((v, i) => {
      const p = easeOneUI(clamp((lt - 0.1 - i * B * 1.1) / 0.9)), shown = String(Math.round(v * p)).padStart(String(v).length, " ");
      const cx = isV ? W / 2 : W * (0.2 + i * 0.3), cy = isV ? H * (0.34 + i * 0.2) : H * 0.56;
      const al = clamp((lt - i * B * 1.1) / 0.22);
      const totalW = (isV ? W * 0.48 : W * 0.24) * (String(v).length / 3), slotW = totalW / String(v).length;
      shown.split("").forEach((chr, j) => { if (chr !== " ") dotMatrix(chr, cx - totalW / 2 + slotW * (j + 0.5), cy - 14, slotW * 0.8, "#FFFFFF", 1, al); });
      rr(cx - (isV ? 130 : 108), cy + (isV ? 110 : 106), isV ? 260 : 216, 6, 3); ctx.fillStyle = cols3[i]; ctx.globalAlpha = al; ctx.fill(); ctx.globalAlpha = 1;
      txt(c.stats[i], cx, cy + (isV ? 168 : 160), { size: isV ? 32 : 32, weight: 800, font: MONO, ls: 6, color: "#E2E8F0", alpha: al });
    });
  }

  // ------------------------------------------------------------------ ACT 7: END CARD (28.125 – 30.0 s)
  function sEnd(W, H, lt) {
    const isV = H > W, c = COPY[lang], p = easeMac(clamp(lt / 0.45));
    fillBg(W, H, "#05070C"); glow(W, H, W / 2, H * 0.46, W * 0.52, "rgba(62,130,255,.2)"); glow(W, H, W / 2, H * 0.5, W * 0.36, "rgba(215,25,33,.1)");
    ctx.save(); ctx.globalAlpha = p;
    txt("VEYRA-DOTS", W / 2, H * 0.44 + (1 - p) * 26, { size: isV ? 104 : 150, weight: 900, maxW: W * 0.92 });
    ["#F59E0B", "#3E82FF", "#EC4899", "#D71921", "#38BDF8"].forEach((col, i) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(W / 2 + (i - 2) * 44, H * 0.51, 10, 0, 6.2832); ctx.fill(); });
    txt(c.endSub, W / 2, H * 0.6, { size: isV ? 29 : 31, weight: 500, color: "#CBD5E1", maxW: W * 0.9 });
    const bw = Math.min(W * 0.86, 650); rr(W / 2 - bw / 2, H * 0.655, bw, 68, 34);
    ctx.fillStyle = "rgba(255,255,255,.1)"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.32)"; ctx.lineWidth = 1.5; ctx.stroke();
    txt(c.cta, W / 2, H * 0.655 + 34, { size: isV ? 28 : 30, weight: 700, font: MONO, color: "#7DD3FC", base: "middle", maxW: bw * 0.92 });
    ctx.restore();
  }

  function render(sec) {
    const W = canvas.width, H = canvas.height; sec = clamp(sec, 0, DURATION - 1e-4);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.imageSmoothingEnabled = true;
    let s = 0; while (s < SCN.length - 1 && sec >= SB[s + 1]) s++;
    chapBtns.forEach((b, i) => b.classList.toggle("active", i === s));
    ({ hook: sHook, icons: sIcons, glassPairs: sGlassPairs, glassThemes: sGlassThemes, suites: sSuites, stats: sStats, end: sEnd })[SCN[s]](W, H, sec - SB[s]);
  }

  // ------------------------------------------------------------------ WebAudio 128 BPM engine
  function seededNoise(ac) {
    const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0); let s = 2026;
    for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = (s / 4294967296) * 2 - 1; }
    return buf;
  }
  function buildAudio(ac, bus, t0, from) {
    const noise = seededNoise(ac), at = sec => t0 + (sec - from), ok = sec => sec >= from - 1e-6;
    const env = (g, w, a, pk, dur) => { g.gain.setValueAtTime(0.0001, w); g.gain.exponentialRampToValueAtTime(pk, w + a); g.gain.exponentialRampToValueAtTime(0.0001, w + dur); };
    const osc = (type, f, w, dur, pk, f2) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, w); if (f2) o.frequency.exponentialRampToValueAtTime(f2, w + dur * 0.8); env(g, w, 0.006, pk, dur); o.connect(g); g.connect(bus); o.start(w); o.stop(w + dur + 0.05); };
    const nz = (w, dur, type, f0, f1, q, pk, atk) => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f0, w); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, w + dur); env(g, w, atk || 0.004, pk, dur); s.connect(fl); fl.connect(g); g.connect(bus); s.start(w, (w * 5.7) % 1.5); s.stop(w + dur + 0.05); };
    const kick = (sec, a) => ok(sec) && osc("sine", 136, at(sec), 0.19, a, 42);
    const sub = (sec, f, dur, a) => ok(sec) && osc("sine", f, at(sec), dur, a);
    const hat = (sec, a) => ok(sec) && nz(at(sec), 0.04, "highpass", 7800, 0, 0.7, a);
    const clap = (sec, a) => ok(sec) && nz(at(sec), 0.11, "bandpass", 1550, 0, 1.2, a);
    const click = (sec, f, a) => ok(sec) && nz(at(sec), 0.028, "bandpass", f, 0, 3.2, a);
    const pluck = (sec, f, a, dur) => { if (!ok(sec)) return; const w = at(sec), o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(f, w); lp.type = "lowpass"; lp.frequency.setValueAtTime(3000, w); lp.frequency.exponentialRampToValueAtTime(480, w + (dur || 0.2)); env(g, w, 0.004, a, dur || 0.2); o.connect(lp); lp.connect(g); g.connect(bus); o.start(w); o.stop(w + (dur || 0.2) + 0.05); };
    const chord = (sec, freqs, a, dur, type) => freqs.forEach((f, i) => { if (!ok(sec)) return; const w = at(sec), o = ac.createOscillator(), g = ac.createGain(); o.type = type || (i % 2 ? "triangle" : "sine"); o.frequency.setValueAtTime(f, w); g.gain.setValueAtTime(0.0001, w); g.gain.linearRampToValueAtTime(a, w + 0.1); g.gain.exponentialRampToValueAtTime(0.0003, w + dur); o.connect(g); g.connect(bus); o.start(w); o.stop(w + dur + 0.05); });
    const whoosh = (sec, dur, a) => ok(sec) && nz(at(sec), dur, "bandpass", 280, 6800, 1.4, a, dur * 0.72);
    const AM9 = [110, 164.81, 261.63, 329.63, 493.88], roots = [55, 43.65, 65.41, 49];
    const SCALE = [440, 493.88, 523.25, 587.33, 659.25, 783.99, 880, 987.77];

    // Hook: half-beat clicks -> VEYRA-DOTS sub slam -> riser
    for (let i = 0; i < 8; i++) click(i * B * 0.5, 2400 + i * 320, 0.16);
    sub(4 * B, 55, 0.65, 0.34); kick(4 * B, 0.32); chord(4 * B, [220, 329.63, 493.88], 0.035, 1.4);
    whoosh(SB[1] - 1.5, 1.5, 0.18);

    // Groove across Acts 2..6
    for (let b = 8; b < 60; b++) {
      const sec = b * B, inThemes = b >= 34 && b < 44, bar = Math.floor(b / 4) % 4;
      if (!inThemes) kick(sec, 0.30); else if (b % 2 === 0) kick(sec, 0.15);
      hat(sec + B * 0.5, inThemes ? 0.028 : 0.052);
      if (!inThemes && b % 2 === 1 && b >= 12) clap(sec, 0.095);
      if (!inThemes) sub(sec, roots[bar], B * 0.85, 0.2); else if (b % 4 === 0) sub(sec, roots[bar], B * 3.4, 0.12);
    }
    // Act 2 icon morph signatures
    const iSlot = (SB[2] - SB[1]) / PACKS.length;
    PACKS.forEach((P, k) => {
      const sec = SB[1] + k * iSlot;
      if (P.fam === "nothing") { click(sec, 3100, 0.22); click(sec + 0.06, 4300, 0.14); }
      else if (P.fam === "glass") chord(sec, [523.25, 783.99, 1046.5], 0.025, 1.2);
      else pluck(sec, SCALE[k % 8], 0.16, 0.2);
    });
    // Act 3 glass slash wipes
    const pSlot = (SB[3] - SB[2]) / 3;
    [0, 1, 2].forEach(k => { const s0 = SB[2] + k * pSlot; whoosh(s0 + 0.32, 0.55, 0.2); sub(s0 + 0.9, 68, 0.36, 0.26); chord(s0 + 0.9, [783.99, 1318.5], 0.022, 0.95, "sine"); });
    // Act 4 themes shimmer
    chord(SB[3], AM9, 0.032, 4.8);
    [1046.5, 1318.5, 1568].forEach((f, i) => pluck(SB[3] + i * B * 0.8, f, 0.1, 0.45));
    // Act 5 Nothing clicks -> One UI arpeggio
    for (let i = 0; i < 8; i++) click(SB[4] + i * B * 0.5, i % 2 ? 4200 : 2800, 0.2);
    const half = (SB[5] - SB[4]) / 2;
    whoosh(SB[4] + half - 0.4, 0.45, 0.18);
    for (let i = 0; i < 10; i++) pluck(SB[4] + half + i * B * 0.5, SCALE[[0, 2, 4, 5, 4, 2, 3, 1][i % 8]], 0.11, 0.18);
    // Act 6 stats slams
    [0, 1, 2].forEach(i => { const w = SB[5] + 0.1 + i * B * 1.1 + 0.9; sub(w, 55, 0.45, 0.3); chord(w, [329.63 * (1 + i * 0.1), 659.25], 0.03, 0.9); });
    // Act 7 finale
    sub(SB[6], 55, 1.5, 0.34); chord(SB[6], AM9, 0.048, 2.2); pluck(SB[6] + 0.08, 987.77, 0.12, 0.5);
  }

  let audioCtx = null, masterGain = null, mediaDest = null, analyser = null, meterBuf = null, session = null;
  function ensureAudio() {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = audioCtx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.12;
        masterGain = audioCtx.createGain(); masterGain.gain.value = soundOn ? 0.88 : 0;
        analyser = audioCtx.createAnalyser(); analyser.fftSize = 256; meterBuf = new Uint8Array(analyser.frequencyBinCount);
        mediaDest = audioCtx.createMediaStreamDestination();
        comp.connect(masterGain); masterGain.connect(analyser); analyser.connect(audioCtx.destination); masterGain.connect(mediaDest);
        audioCtx._comp = comp;
      }
      if (audioCtx.state === "suspended" && playing) audioCtx.resume();
      return audioCtx;
    } catch (e) { return null; }
  }
  function restartAudio(from) {
    const ac = audioCtx; if (!ac) return;
    if (session) { try { session.disconnect(); } catch (e) { /* closed */ } }
    session = ac.createGain(); session.connect(ac._comp);
    buildAudio(ac, session, ac.currentTime + 0.04, from);
  }
  function startAudioAt(from) { if (ensureAudio()) restartAudio(from); }

  // ------------------------------------------------------------------ UI + loop
  function applyAspect() { canvas.width = aspect === "16:9" ? 1920 : 1080; canvas.height = aspect === "16:9" ? 1080 : 1920; btnAspect.textContent = aspect; }
  function frame(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000); lastTs = now;
    if (playing) { t += dt; if (t >= DURATION) { t = 0; if (audioCtx) restartAudio(0); } scrubber.value = Math.round(t * 1000); }
    timeLbl.textContent = `${t.toFixed(1).padStart(4, "0")} / ${DURATION.toFixed(1)}s`;
    if (analyser && playing && soundOn) {
      analyser.getByteFrequencyData(meterBuf);
      let s = 0; for (let i = 0; i < meterBuf.length; i++) s += meterBuf[i];
      audioMeter.style.width = Math.min(100, Math.round((s / (meterBuf.length * 140)) * 100)) + "%";
    } else audioMeter.style.width = "0%";
    render(t); requestAnimationFrame(frame);
  }
  btnPlay.addEventListener("click", () => {
    playing = !playing; btnPlay.textContent = playing ? "Pause" : "Play";
    if (!audioCtx && playing && soundOn) startAudioAt(t);
    else if (audioCtx) { if (playing) audioCtx.resume(); else audioCtx.suspend(); }
  });
  btnRestart.addEventListener("click", () => { t = 0; playing = true; btnPlay.textContent = "Pause"; if (soundOn) startAudioAt(0); });
  btnLang.addEventListener("click", () => { lang = lang === "EN" ? "ES" : "EN"; btnLang.textContent = lang === "EN" ? "EN / ES" : "ES / EN"; syncChapLabels(); });
  btnSound.addEventListener("click", () => { soundOn = !soundOn; btnSound.textContent = soundOn ? "Sound: ON" : "Sound: OFF"; if (soundOn && !audioCtx) startAudioAt(t); if (masterGain) masterGain.gain.value = soundOn ? 0.88 : 0; });
  btnAspect.addEventListener("click", () => { aspect = aspect === "16:9" ? "9:16" : "16:9"; applyAspect(); });
  scrubber.addEventListener("input", () => { t = Number(scrubber.value) / 1000; if (audioCtx && soundOn) restartAudio(t); });
  document.addEventListener("pointerdown", () => { if (!audioCtx && soundOn && playing) { startAudioAt(t); statusEl.textContent = "Audio live (128 BPM). Widgets are source-rendered from .ini files; icons are real 256px PNGs."; } }, { once: true });

  // captures loader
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
      const rec = new MediaRecorder(new MediaStream(tracks), { mimeType: mime, videoBitsPerSecond: 16e6 }), chunks = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(chunks, { type: "video/webm" }));
        a.download = `veyra-dots-chapter2-cut3-${aspect.replace(":", "x")}-${lang.toLowerCase()}.webm`; a.click();
        btnExport.classList.remove("recording"); btnExport.textContent = "Export 60fps + Audio (.webm)"; statusEl.textContent = `Exported (${mime}) with 60fps video + 128 BPM audio.`;
      };
      t = 0; playing = true; btnPlay.textContent = "Pause"; soundOn = true; masterGain.gain.value = 0.88; restartAudio(0);
      btnExport.classList.add("recording"); btnExport.textContent = "Recording 30s…"; statusEl.textContent = "Recording 60fps video + audio — keep this tab visible…";
      rec.start(); setTimeout(() => { if (rec.state === "recording") rec.stop(); }, DURATION * 1000 + 300);
    } catch (err) { statusEl.textContent = "Export error: " + err.message; }
  });

  // ------------------------------------------------------------------ QA hooks
  window.__trailer = {
    duration: DURATION, bpm: BPM, scenes: SCN.map((n, i) => ({ id: n, start: +SB[i].toFixed(4), end: +SB[i + 1].toFixed(4) })),
    ready: () => ready, setT: s => { t = s; playing = false; render(t); }, setAspect: a => { aspect = a; applyAspect(); render(t); }, setLang: l => { lang = l; syncChapLabels(); render(t); },
    async auditAudio() {
      const sr = 44100, off = new OfflineAudioContext(2, Math.ceil(sr * (DURATION + 2.0)), sr);
      const comp = off.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.12;
      const g = off.createGain(); g.gain.value = 0.88; comp.connect(g); g.connect(off.destination);
      const bus = off.createGain(); bus.connect(comp); buildAudio(off, bus, 0, 0);
      const buf = await off.startRendering(), ch = buf.getChannelData(0); let peak = 0, clip = 0;
      for (let i = 0; i < ch.length; i++) { const v = Math.abs(ch[i]); if (v > peak) peak = v; if (v >= 0.999) clip++; }
      return { seconds: +(buf.length / sr).toFixed(2), peak: +peak.toFixed(3), clippedSamples: clip };
    }
  };

  // boot
  applyAspect(); syncChapLabels(); btnAspect.textContent = aspect; btnLang.textContent = lang === "EN" ? "EN / ES" : "ES / EN";
  btnSound.textContent = soundOn ? "Sound: ON" : "Sound: OFF"; btnPlay.textContent = playing ? "Pause" : "Play"; scrubber.value = Math.round(t * 1000);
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
