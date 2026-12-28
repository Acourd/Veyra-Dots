/* Veyra-Dots · Chapter II improved trailer — 30.0s, 128 BPM (64 beats), 16:9 + 9:16, EN/ES. */
(function () {
  "use strict";
  const BPM = 128, B = 60 / BPM, DURATION = 64 * B; // 30.0 s
  const canvas = document.getElementById("stage"), ctx = canvas.getContext("2d");
  const $ = id => document.getElementById(id);
  const stageWrap = $("stageWrap"), btnPlay = $("btnPlay"), btnRestart = $("btnRestart"), btnAspect = $("btnAspect"),
    btnLang = $("btnLang"), btnSound = $("btnSound"), btnExport = $("btnExport"), scrubber = $("scrubber"),
    timeLbl = $("timeLbl"), statusEl = $("status");
  const Q = new URLSearchParams(location.search);

  let lang = (Q.get("lang") || "en").toUpperCase() === "ES" ? "ES" : "EN";
  let aspect = Q.get("aspect") === "9x16" ? "9:16" : "16:9";
  let playing = Q.get("paused") !== "1", soundOn = Q.get("nosound") !== "1";
  let t = Math.max(0, Math.min(DURATION - 0.001, parseFloat(Q.get("t") || "0") || 0));
  let lastTs = performance.now();
  const reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ------------------------------------------------------------------ data & assets
  const D = window.VEYRA_IMPROVED, A1 = window.VEYRA_ASSETS || {}, A2 = window.VEYRA_V2_ASSETS || {};
  const imgs = {}, iconImgs = {}, captures = {};
  const pending = [];
  function loadImg(target, key, src) {
    if (!src) return;
    pending.push(new Promise(res => { const im = new Image(); im.onload = () => { target[key] = im; res(); }; im.onerror = res; im.src = src; }));
  }
  ["glassCrystal", "glassIce", "nothingOled"].forEach(k => loadImg(imgs, k, A2[k]));
  loadImg(imgs, "oneuiBlueDark", A1.oneuiBlueDark);
  const PACKS = [
    { key: "oneui",        label: "ONE UI · VIBRANT",       fam: "oneui",   bg: "#0B0E16", fg: "#F8FAFC", acc: "#3E82FF" },
    { key: "oneuiDark",    label: "ONE UI · DARK",          fam: "oneui",   bg: "#06070B", fg: "#F8FAFC", acc: "#60A5FA" },
    { key: "m3",           label: "MATERIAL YOU · PASTEL",  fam: "m3",      bg: "#1A1410", fg: "#FEF3C7", acc: "#F59E0B" },
    { key: "macos",        label: "macOS · SEQUOIA",        fam: "macos",   bg: "#14111D", fg: "#FFFFFF", acc: "#EC4899" },
    { key: "nothing",      label: "NOTHING · MONO",         fam: "nothing", bg: "#060607", fg: "#FFFFFF", acc: "#D71921" },
    { key: "nothingChalk", label: "NOTHING · CHALK",        fam: "nothing", bg: "#E9E7E0", fg: "#141416", acc: "#D71921" },
    { key: "glass",        label: "GLASS · FROSTED",        fam: "glass",   bg: "#0A1426", fg: "#F0F9FF", acc: "#38BDF8" },
    { key: "glassLight",   label: "GLASS · FROSTED LIGHT",  fam: "glass",   bg: "#DCE8F6", fg: "#0F172A", acc: "#0284C7" }
  ];
  PACKS.forEach(p => { iconImgs[p.key] = {}; Object.entries(D.icons[p.key]).forEach(([a, uri]) => loadImg(iconImgs[p.key], a, uri)); });
  const APPS = D.apps;
  const ready = Promise.all(pending).then(() => { window.__ready = true; });

  // ------------------------------------------------------------------ helpers
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  function spring(p, damp = 6, freq = 12) { if (p <= 0) return 0; if (p >= 1) return 1; return 1 - Math.exp(-damp * p) * Math.cos(freq * p); }
  function bez(p1x, p1y, p2x, p2y) {
    const cx = 3 * p1x, bx = 3 * (p2x - p1x) - cx, ax = 1 - cx - bx, cy = 3 * p1y, by = 3 * (p2y - p1y) - cy, ay = 1 - cy - by;
    const sx = u => ((ax * u + bx) * u + cx) * u, sy = u => ((ay * u + by) * u + cy) * u, dx = u => (3 * ax * u + 2 * bx) * u + cx;
    return x => { if (x <= 0) return 0; if (x >= 1) return 1; let u = x; for (let i = 0; i < 6; i++) { const d = dx(u); if (Math.abs(d) < 1e-6) break; u -= (sx(u) - x) / d; } return sy(clamp(u)); };
  }
  const easeNothing = bez(0.2, 0.95, 0.25, 1), easeGlass = bez(0.22, 1, 0.36, 1), easeOneUI = bez(0.05, 0.7, 0.1, 1), easeMac = bez(0.16, 1, 0.3, 1);
  const SEG = '"Segoe UI Variable Display","Segoe UI",system-ui,sans-serif', LIGHT = '"Segoe UI Variable Display Light","Segoe UI Light","Segoe UI",sans-serif', MONO = '"Cascadia Mono",Consolas,monospace';
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

  function txt(s, x, y, o) {
    o = o || {};
    let size = o.size || 24;
    ctx.save();
    ctx.globalAlpha = (o.alpha == null ? 1 : o.alpha) * ctx.globalAlpha;
    ctx.textAlign = o.align || "center"; ctx.textBaseline = o.base || "alphabetic";
    ctx.fillStyle = o.color || "#fff";
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = (o.ls || 0) + "px";
    for (let i = 0; i < 12; i++) {
      ctx.font = `${o.weight || 700} ${size}px ${o.font || SEG}`;
      if (!o.maxW || ctx.measureText(s).width <= o.maxW) break;
      size *= 0.92;
    }
    ctx.fillText(s, x, y);
    ctx.restore();
  }
  function cover(im, x, y, w, h, r, zoom) {
    if (!im) return;
    ctx.save(); rr(x, y, w, h, r || 0); ctx.clip();
    const ir = im.width / im.height, br = w / h; let dw, dh;
    if (ir > br) { dh = h * (zoom || 1); dw = dh * ir; } else { dw = w * (zoom || 1); dh = dw / ir; }
    ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); ctx.restore();
  }
  function fillBg(W, H, a, b) {
    if (!b) { ctx.fillStyle = a; ctx.fillRect(0, 0, W, H); return; }
    const g = ctx.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function glow(W, H, cx, cy, r, col) {
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function chip(W, H, text, light) {
    const isV = H > W, size = isV ? 24 : 22, y = isV ? H * 0.9 : H * 0.925;
    ctx.save(); ctx.font = `700 ${size}px ${MONO}`; if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "1px";
    let tw = ctx.measureText(text).width, maxW = W * 0.92;
    let s = size; while (tw > maxW && s > 14) { s -= 1; ctx.font = `700 ${s}px ${MONO}`; tw = ctx.measureText(text).width; }
    const pw = tw + 44, x = (W - pw) / 2;
    rr(x, y - s - 14, pw, s + 28, (s + 28) / 2); ctx.fillStyle = light ? "rgba(255,255,255,.72)" : "rgba(0,0,0,.58)"; ctx.fill();
    ctx.strokeStyle = light ? "rgba(15,23,42,.25)" : "rgba(255,255,255,.22)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = light ? "#0F172A" : "#E2E8F0"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.fillText(text, W / 2, y); ctx.restore();
  }

  // ------------------------------------------------------------------ dot-matrix font (Nothing identity)
  const DOT = {
    A: "01110,10001,10001,11111,10001,10001,10001", B: "11110,10001,10001,11110,10001,10001,11110", C: "01110,10001,10000,10000,10000,10001,01110",
    D: "11110,10001,10001,10001,10001,10001,11110", E: "11111,10000,10000,11110,10000,10000,11111", F: "11111,10000,10000,11110,10000,10000,10000",
    G: "01110,10001,10000,10111,10001,10001,01110", H: "10001,10001,10001,11111,10001,10001,10001", I: "11111,00100,00100,00100,00100,00100,11111",
    K: "10001,10010,10100,11000,10100,10010,10001", L: "10000,10000,10000,10000,10000,10000,11111", M: "10001,11011,10101,10101,10001,10001,10001",
    N: "10001,11001,10101,10011,10001,10001,10001", O: "01110,10001,10001,10001,10001,10001,01110", P: "11110,10001,10001,11110,10000,10000,10000",
    R: "11110,10001,10001,11110,10100,10010,10001", S: "01111,10000,10000,01110,00001,00001,11110", T: "11111,00100,00100,00100,00100,00100,00100",
    U: "10001,10001,10001,10001,10001,10001,01110", V: "10001,10001,10001,10001,10001,01010,00100", W: "10001,10001,10001,10101,10101,11011,10001",
    X: "10001,01010,00100,00100,00100,01010,10001", Y: "10001,10001,01010,00100,00100,00100,00100", "-": "00000,00000,00000,11111,00000,00000,00000",
    "·": "00000,00000,00100,01110,00100,00000,00000", " ": "000,000,000,000,000,000,000", "&": "01100,10010,10100,01000,10101,10010,01101",
    "0": "01110,10001,10011,10101,11001,10001,01110", "1": "00100,01100,00100,00100,00100,00100,01110", "2": "01110,10001,00001,00110,01000,10000,11111",
    "3": "01110,10001,00001,00110,00001,10001,01110", "4": "00010,00110,01010,10010,11111,00010,00010",
    "5": "11111,10000,11110,00001,00001,10001,01110", "6": "00110,01000,10000,11110,10001,10001,01110",
    "7": "11111,00001,00010,00100,01000,01000,01000", "8": "01110,10001,10001,01110,10001,10001,01110",
    "9": "01110,10001,10001,01111,00001,00010,01100"
  };
  const DOTG = {}; Object.keys(DOT).forEach(k => { DOTG[k] = DOT[k].split(","); });
  function dotCols(str) { return str.toUpperCase().split("").reduce((s, ch) => s + (DOTG[ch] ? DOTG[ch][0].length : 3) + 1, -1); }
  function dotMatrix(str, cx, cy, targetW, color, rev, alpha, accentChar) {
    const chars = str.toUpperCase().split(""), cols = dotCols(str), step = targetW / cols, r = step * 0.4;
    const x0 = cx - (cols * step) / 2 + step / 2, y0 = cy - (7 * step) / 2 + step / 2;
    ctx.save(); ctx.globalAlpha *= alpha == null ? 1 : alpha;
    let col = 0;
    chars.forEach(ch => {
      const g = DOTG[ch]; if (!g) { col += 4; return; }
      ctx.fillStyle = accentChar && ch === accentChar ? "#D71921" : color;
      for (let ry = 0; ry < 7; ry++) for (let c = 0; c < g[ry].length; c++) if (g[ry][c] === "1") {
        const s = easeNothing(clamp((rev - ((col + c + ry * 0.6) / (cols + 6)) * 0.55) / 0.22));
        if (s > 0.02) { ctx.beginPath(); ctx.arc(x0 + (col + c) * step, y0 + ry * step, r * s, 0, Math.PI * 2); ctx.fill(); }
      }
      col += g[0].length + 1;
    });
    ctx.restore();
    return step * 7;
  }

  // ------------------------------------------------------------------ copy (EN / ES)
  const COPY = {
    EN: {
      tagline: "WIDGETS & ICONS, REBUILT.", chapter: "CHAPTER II",
      iconsHead: "ONE APP. EIGHT SKINS.", iconsSub: "672 ICONS · 8 STYLE PACKS · 256 PX PNG",
      glassHead: "GLASS · LIQUID PRISM", v1: "V1 · BEFORE", v2: "V2 · NOW",
      ch: { "glass-battery": "PILL → BATTERY CELL", "glass-ram": "CAPSULE → VERTICAL TANK", "glass-weather": "CARD → PRISM COLUMN" },
      themeHead: "ONE WIDGET · THREE GLASS THEMES", themes: ["SMOKED GLASS", "LIQUID CRYSTAL", "FROSTED ICE"],
      nothingHead: "NOTHING", nothingSub: "OLED BLACK · SURGICAL RED", oneHead: "ONE UI · SPLIT BLOCKS", oneSub: "WHITE + GALAXY BLUE",
      stats: ["ICONS", "WIDGETS", "SUITES"], statsHead: "5 SUITES. ONE SYSTEM.",
      endSub: "Free & open-source Rainmeter suites for Windows 11", cta: "github.com/Acourd/Veyra-Dots",
      cSrc: "SOURCE RENDER · NOT A DESKTOP CAPTURE", cCap: "REAL DESKTOP CAPTURE", cPng: "REAL PNG ICONS · "
    },
    ES: {
      tagline: "WIDGETS E ÍCONOS, RECONSTRUIDOS.", chapter: "CAPÍTULO II",
      iconsHead: "UNA APP. OCHO PIELES.", iconsSub: "672 ÍCONOS · 8 PACKS DE ESTILO · PNG 256 PX",
      glassHead: "GLASS · LIQUID PRISM", v1: "V1 · ANTES", v2: "V2 · AHORA",
      ch: { "glass-battery": "PÍLDORA → CELDA DE BATERÍA", "glass-ram": "CÁPSULA → TANQUE VERTICAL", "glass-weather": "TARJETA → COLUMNA PRISMA" },
      themeHead: "UN WIDGET · TRES TEMAS GLASS", themes: ["VIDRIO AHUMADO", "CRISTAL LÍQUIDO", "HIELO ESCARCHADO"],
      nothingHead: "NOTHING", nothingSub: "NEGRO OLED · ROJO QUIRÚRGICO", oneHead: "ONE UI · BLOQUES DIVIDIDOS", oneSub: "BLANCO + AZUL GALAXY",
      stats: ["ÍCONOS", "WIDGETS", "SUITES"], statsHead: "5 SUITES. UN SISTEMA.",
      endSub: "Suites Rainmeter gratuitas y de código abierto para Windows 11", cta: "github.com/Acourd/Veyra-Dots",
      cSrc: "RENDER DESDE CÓDIGO · NO ES CAPTURA DE ESCRITORIO", cCap: "CAPTURA REAL DE ESCRITORIO", cPng: "ÍCONOS PNG REALES · "
    }
  };

  // ------------------------------------------------------------------ scene table (beats)
  const SB = [0, 8, 24, 36, 44, 52, 60, 64].map(b => b * B);
  const SCN = ["hook", "icons", "glassPairs", "glassThemes", "others", "stats", "end"];

  // ------------------------------------------------------------------ S0 HOOK
  function sHook(W, H, lt) {
    const isV = H > W, c = COPY[lang], dur = SB[1];
    fillBg(W, H, "#050608"); glow(W, H, W / 2, H * 0.48, W * 0.55, "rgba(215,25,33,0.10)");
    const out = 1 - easeNothing(clamp((lt - (dur - 0.35)) / 0.35));
    ctx.save(); ctx.globalAlpha = out;
    // faint dot field
    ctx.fillStyle = "rgba(255,255,255,0.07)"; const gs = isV ? 54 : 60;
    for (let y = gs / 2; y < H; y += gs) for (let x = gs / 2; x < W; x += gs) { ctx.beginPath(); ctx.arc(x, y, 2, 0, 6.3); ctx.fill(); }
    const rev = easeNothing(clamp((lt - 0.12) / 1.5));
    const tw = isV ? W * 0.9 : W * 0.72;
    dotMatrix("VEYRA-DOTS", W / 2, H * (isV ? 0.42 : 0.42), tw, "#FFFFFF", rev, 1, "-");
    const r2 = easeNothing(clamp((lt - 1.45) / 1.0));
    dotMatrix(c.chapter, W / 2, H * (isV ? 0.55 : 0.60), tw * 0.40, "#D71921", r2, 1);
    const a3 = easeGlass(clamp((lt - 2.1) / 0.7));
    txt(c.tagline, W / 2, H * (isV ? 0.67 : 0.76) + (1 - a3) * 24, { size: isV ? 38 : 46, weight: 300, font: LIGHT, ls: isV ? 4 : 10, color: "#F1F5F9", alpha: a3, maxW: W * 0.9 });
    ctx.restore();
  }

  // ------------------------------------------------------------------ S1 ICONS (8 packs, wave pop)
  function packLabel(p, W, H, y, alpha, size) {
    const maxW = W * 0.92;
    if (p.fam === "nothing") dotMatrix(p.label.split(" · ")[0] + " " + (p.label.indexOf("CHALK") > 0 ? "CHALK" : "MONO"), W / 2, y, Math.min(maxW, W * 0.5), p.fg, 1, alpha);
    else if (p.fam === "glass") txt(p.label.replace(/ /g, "  "), W / 2, y + size * 0.3, { size: size * 0.82, weight: 300, font: LIGHT, ls: 6, color: p.fg, alpha, maxW });
    else if (p.fam === "m3") txt(p.label, W / 2, y + size * 0.35, { size, weight: 900, color: p.fg, alpha, maxW });
    else if (p.fam === "macos") txt(p.label, W / 2, y + size * 0.35, { size, weight: 600, color: p.fg, alpha, maxW, ls: -1 });
    else txt(p.label, W / 2, y + size * 0.35, { size, weight: 800, color: p.fg, alpha, maxW });
  }
  function sIcons(W, H, lt) {
    const isV = H > W, c = COPY[lang], slot = 2 * B;
    const k = Math.min(7, Math.floor(lt / slot)), local = lt - k * slot;
    const P = PACKS[k], Pp = PACKS[Math.max(0, k - 1)];
    const bgMix = k === 0 ? 1 : easeMac(clamp(local / 0.35));
    fillBg(W, H, Pp.bg); ctx.save(); ctx.globalAlpha = bgMix; fillBg(W, H, P.bg); ctx.restore();
    const light = P.bg[1] > "7" && (P.key === "nothingChalk" || P.key === "glassLight");
    glow(W, H, W / 2, H * 0.55, W * 0.6, light ? "rgba(255,255,255,0.5)" : hexA(P.acc, 0.16));
    const cols = isV ? 4 : 8, rows = isV ? 4 : 2, size = isV ? 200 : 190, gap = isV ? 38 : 34;
    const gw = cols * size + (cols - 1) * gap, gh = rows * size + (rows - 1) * gap;
    const gx = (W - gw) / 2, gy = (isV ? H * 0.5 : H * 0.54) - gh / 2;
    // header
    const hy = isV ? H * 0.14 : H * 0.17;
    const la = easeGlass(clamp(local / 0.3));
    txt(c.iconsHead, W / 2, hy - (isV ? 70 : 76), { size: isV ? 26 : 24, weight: 700, font: MONO, ls: 4, color: hexA(P.acc, 1), alpha: 0.95, maxW: W * 0.92 });
    packLabel(P, W, H, hy + 10, la, isV ? 64 : 76);
    // icons
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    APPS.forEach((app, i) => {
      const col = i % cols, row = Math.floor(i / cols), cx = gx + col * (size + gap) + size / 2, cy = gy + row * (size + gap) + size / 2;
      const d = (col * 0.035 + row * 0.05), p = clamp((local - d) / 0.4), pop = spring(p, 6.5, 13);
      const sc = lerp(0.55, 1, pop), al = k === 0 && lt < 0.05 ? 0 : clamp(p * 3);
      const imPrev = k > 0 ? iconImgs[Pp.key][app] : null, im = iconImgs[P.key][app];
      ctx.save(); ctx.translate(cx, cy + (1 - clamp(p)) * 26);
      if (imPrev && p < 1) { ctx.globalAlpha = 1 - clamp(p * 2.2); ctx.drawImage(imPrev, -size / 2, -size / 2, size, size); }
      ctx.globalAlpha = al; ctx.scale(sc, sc);
      ctx.shadowColor = light ? "rgba(15,23,42,.25)" : "rgba(0,0,0,.5)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
      if (im) ctx.drawImage(im, -size / 2, -size / 2, size, size);
      ctx.restore();
    });
    // progress ticks
    const tw = 8 * 34;
    for (let i = 0; i < 8; i++) { rr(W / 2 - tw / 2 + i * 34, gy + gh + (isV ? 56 : 50), 26, 6, 3); ctx.fillStyle = i <= k ? P.acc : (light ? "rgba(15,23,42,.18)" : "rgba(255,255,255,.2)"); ctx.fill(); }
    txt(c.iconsSub, W / 2, gy + gh + (isV ? 128 : 112), { size: isV ? 26 : 26, weight: 600, font: MONO, color: light ? "#334155" : "#CBD5E1", ls: 1, maxW: W * 0.94 });
    chip(W, H, c.cPng + D.iconSrc[P.key].replace(/^themes\//, "").replace(/\/png$/, ""), light);
  }
  function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }

  // ------------------------------------------------------------------ widget helpers
  const WSPEC = (id, mode, which) => { const w = D.widgets[id]; const m = w.modes[mode] || w.modes[Object.keys(w.modes)[0]]; return m[which]; };
  function widgetScale(spec, W, H, fw, fh, max) { return Math.min(fw * W / spec.w, fh * H / spec.h, max || 99); }
  function drawW(spec, cx, cy, sc, a) { if (spec) VeyraWidgets.drawWidget(ctx, spec, cx - (spec.w * sc) / 2, cy - (spec.h * sc) / 2, sc, a == null ? 1 : a); }

  // ------------------------------------------------------------------ S2 GLASS V1 -> V2 laser wipe
  const PAIRS = ["glass-battery", "glass-ram", "glass-weather"];
  function glassBackdrop(W, H, ice) {
    fillBg(W, H, ice ? "#DBE6F5" : "#070B14");
    cover(ice ? imgs.glassIce : imgs.glassCrystal, 0, 0, W, H, 0, 1.08);
    ctx.fillStyle = ice ? "rgba(235,242,252,0.25)" : "rgba(4,8,18,0.5)"; ctx.fillRect(0, 0, W, H);
  }
  function sGlassPairs(W, H, lt) {
    const isV = H > W, c = COPY[lang], slot = 4 * B, k = Math.min(2, Math.floor(lt / slot)), l = lt - k * slot, id = PAIRS[k];
    glassBackdrop(W, H, false); glow(W, H, W / 2, H * 0.5, W * 0.6, "rgba(56,189,248,0.12)");
    txt(c.glassHead, W / 2, H * (isV ? 0.15 : 0.16), { size: isV ? 46 : 52, weight: 300, font: LIGHT, ls: isV ? 8 : 14, color: "#F0F9FF", maxW: W * 0.92 });
    for (let i = 0; i < 3; i++) { rr(W / 2 - 66 + i * 46, H * (isV ? 0.185 : 0.2), 36, 6, 3); ctx.fillStyle = i === k ? "#38BDF8" : "rgba(255,255,255,.25)"; ctx.fill(); }
    const v1 = WSPEC(id, "Dark", "before"), v2 = WSPEC(id, "Dark", "after");
    const mw = Math.max(v1.w, v2.w), mh = Math.max(v1.h, v2.h), mock = { w: mw, h: mh };
    const sc = widgetScale(mock, W, H, isV ? 0.8 : 0.62, isV ? 0.34 : 0.5, 6.2);
    const cx = W / 2, cy = H * (isV ? 0.5 : 0.53);
    const enter = spring(clamp(l / 0.55), 6, 11), p = easeGlass(clamp((l - 0.85) / 0.6));
    const bw = mw * sc + 120, left = cx - bw / 2, lineX = lerp(left, left + bw, p);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(lerp(0.9, 1, enter), lerp(0.9, 1, enter)); ctx.translate(-cx, -cy); ctx.globalAlpha = clamp(l / 0.25);
    drawW(v1, cx, cy, sc);
    ctx.save(); ctx.beginPath(); ctx.rect(left, 0, lineX - left, H); ctx.clip(); glassBackdrop(W, H, false); glow(W, H, W / 2, H * 0.5, W * 0.6, "rgba(56,189,248,0.16)"); drawW(v2, cx, cy, sc); ctx.restore();
    if (p > 0.001 && p < 0.999) { ctx.save(); ctx.shadowColor = "#38BDF8"; ctx.shadowBlur = 26; ctx.fillStyle = "#7DD3FC"; ctx.fillRect(lineX - 2, cy - mh * sc / 2 - 40, 4, mh * sc + 80); ctx.restore(); }
    ctx.restore();
    const is2 = p > 0.5, ty = cy + mh * sc / 2 + (isV ? 90 : 74);
    txt(is2 ? c.v2 : c.v1, W / 2, ty, { size: isV ? 40 : 42, weight: 800, color: is2 ? "#7DD3FC" : "#94A3B8", ls: 3 });
    txt(c.ch[id], W / 2, ty + (isV ? 52 : 50), { size: isV ? 26 : 28, weight: 600, font: MONO, color: "#E2E8F0", ls: 1, maxW: W * 0.92, alpha: easeGlass(clamp((l - 0.2) / 0.4)) });
    chip(W, H, c.cSrc);
  }

  // ------------------------------------------------------------------ S3 GLASS THEMES triptych
  function sGlassThemes(W, H, lt) {
    const isV = H > W, c = COPY[lang], cap = captures.glass;
    fillBg(W, H, "#050810");
    txt(c.themeHead, W / 2, H * (isV ? 0.085 : 0.115), { size: isV ? 40 : 46, weight: 300, font: LIGHT, ls: isV ? 5 : 10, color: "#F0F9FF", maxW: W * 0.94 });
    const modes = ["Dark", "Crystal", "Light"], top = H * (isV ? 0.13 : 0.17), bot = H * (isV ? 0.87 : 0.88);
    const gap = 14, panelW = isV ? W - 56 : (W - 80 - gap * 2) / 3, panelH = isV ? (bot - top - gap * 2) / 3 : bot - top;
    const spec = WSPEC("glass-weather", "Dark", "after");
    modes.forEach((m, i) => {
      const x = isV ? 28 : 40 + i * (panelW + gap), y = isV ? top + i * (panelH + gap) : top;
      const p = easeGlass(clamp((lt - i * B) / 0.6)); if (p <= 0) return;
      const ox = isV ? 0 : 0, oy = (1 - p) * 60;
      ctx.save(); ctx.globalAlpha = p; ctx.translate(ox, oy);
      rr(x, y, panelW, panelH, 28); ctx.save(); ctx.clip();
      if (m === "Light") { cover(imgs.glassIce, x, y, panelW, panelH, 0, 1.2); ctx.fillStyle = "rgba(235,242,252,.22)"; ctx.fillRect(x, y, panelW, panelH); }
      else { cover(imgs.glassCrystal, x, y, panelW, panelH, 0, 1.2); ctx.fillStyle = m === "Crystal" ? "rgba(20,60,120,.38)" : "rgba(2,6,14,.45)"; ctx.fillRect(x, y, panelW, panelH); }
      const wsp = WSPEC("glass-weather", m, "after") || spec;
      const sc = Math.min(panelW * 0.62 / wsp.w, panelH * 0.72 / wsp.h);
      const fl = Math.sin(lt * 1.6 + i) * 5;
      if (!cap) drawW(wsp, x + panelW / 2, y + panelH * 0.46 + fl, sc);
      ctx.restore();
      if (cap) cover(cap, x, y, panelW, panelH, 28, 1.0);
      rr(x, y, panelW, panelH, 28); ctx.strokeStyle = m === "Light" ? "rgba(2,132,199,.65)" : "rgba(125,211,252,.55)"; ctx.lineWidth = 2.5; ctx.stroke();
      txt(c.themes[i], x + panelW / 2, y + panelH - (isV ? 26 : 38), { size: isV ? 28 : 28, weight: 700, font: LIGHT, ls: 4, color: "#F0F9FF", maxW: panelW * 0.92 });
      ctx.restore();
    });
    chip(W, H, cap ? c.cCap : c.cSrc + " · ThemeMode = Dark / Crystal / Light");
  }

  // ------------------------------------------------------------------ S4 NOTHING + ONE UI
  function sOthers(W, H, lt) {
    const isV = H > W, c = COPY[lang], half = 4 * B;
    if (lt < half) {
      const l = lt, cap = captures.nothing;
      fillBg(W, H, "#000000");
      ctx.fillStyle = "rgba(255,255,255,0.09)"; const gs = 54; for (let y = gs / 2; y < H; y += gs) for (let x = gs / 2; x < W; x += gs) { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 6.3); ctx.fill(); }
      dotMatrix(c.nothingHead, W / 2, H * (isV ? 0.14 : 0.19), isV ? W * 0.62 : W * 0.36, "#FFFFFF", easeNothing(clamp(l / 0.8)), 1);
      txt(c.nothingSub, W / 2, H * (isV ? 0.215 : 0.31), { size: isV ? 30 : 30, weight: 700, font: MONO, ls: 4, color: "#D71921", alpha: easeNothing(clamp((l - 0.4) / 0.4)), maxW: W * 0.92 });
      const ids = ["nothing-ram", "nothing-weather"], specs = ids.map(id => WSPEC(id, "Dark", "after"));
      if (cap) cover(cap, W * 0.08, H * 0.34, W * 0.84, H * 0.5, 26, 1);
      else {
        const gapW = 56, tot = specs[0].w + specs[1].w, sc = isV ? Math.min(W * 0.84 / (specs[0].w), H * 0.2 / specs[0].h, 3.6) : Math.min((W * 0.8 - gapW) / tot, H * 0.46 / specs[1].h, 4);
        if (isV) {
          specs.forEach((s, i) => { const p = spring(clamp((l - 0.25 - i * B * 0.7) / 0.55), 6, 12); const y = H * (i ? 0.66 : 0.43); ctx.save(); ctx.globalAlpha = clamp(p * 2); drawW(s, W / 2, y + (1 - p) * 40, sc * 0.9 * (s === specs[1] ? 0.85 : 1)); ctx.restore(); });
        } else {
          const w0 = specs[0].w * sc, w1 = specs[1].w * sc, x0 = (W - (w0 + w1 + gapW)) / 2, cy = H * 0.6;
          [[specs[0], x0 + w0 / 2], [specs[1], x0 + w0 + gapW + w1 / 2]].forEach(([s, cx], i) => { const p = spring(clamp((l - 0.25 - i * B * 0.7) / 0.55), 6, 12); ctx.save(); ctx.globalAlpha = clamp(p * 2); drawW(s, cx, cy + (1 - p) * 44, sc); ctx.restore(); });
        }
      }
      chip(W, H, cap ? c.cCap : c.cSrc);
    } else {
      const l = lt - half, cap = captures.oneui;
      fillBg(W, H, "#070C18", "#0E1A36"); glow(W, H, W * 0.5, H * 0.54, W * 0.55, "rgba(30,116,253,0.22)");
      txt(c.oneHead, W / 2, H * (isV ? 0.14 : 0.17), { size: isV ? 54 : 70, weight: 800, color: "#FFFFFF", maxW: W * 0.92, alpha: easeOneUI(clamp(l / 0.4)) });
      txt(c.oneSub, W / 2, H * (isV ? 0.19 : 0.245), { size: isV ? 28 : 30, weight: 700, font: MONO, ls: 4, color: "#93C5FD", maxW: W * 0.92, alpha: easeOneUI(clamp((l - 0.15) / 0.4)) });
      const ids = ["oneui-clock", "oneui-battery", "oneui-ram"], specs = ids.map(id => WSPEC(id, "Dark", "after"));
      if (cap) cover(cap, W * 0.06, H * 0.3, W * 0.88, H * 0.55, 30, 1);
      else if (isV) {
        const sc = 2.8; specs.forEach((s, i) => { const p = easeOneUI(clamp((l - 0.2 - i * 0.18) / 0.5)); drawW(s, W / 2 + (1 - p) * 220, H * (0.37 + i * 0.185), sc, p); });
      } else {
        const sc = Math.min(W * 0.9 / (specs.reduce((a, s) => a + s.w, 0) + 120), 2.2), tot = specs.reduce((a, s) => a + s.w * sc, 0) + 60 * 2 * 1, y = H * 0.58;
        let x = (W - tot) / 2; specs.forEach((s, i) => { const p = easeOneUI(clamp((l - 0.2 - i * 0.18) / 0.5)); drawW(s, x + (s.w * sc) / 2, y + (1 - p) * 70, sc, p); x += s.w * sc + 60; });
      }
      chip(W, H, cap ? c.cCap : c.cSrc);
    }
  }

  // ------------------------------------------------------------------ S5 STATS over drifting icon wall
  function sStats(W, H, lt) {
    const isV = H > W, c = COPY[lang];
    fillBg(W, H, "#05070C");
    const size = isV ? 150 : 150, gap = 26, cols = Math.ceil(W / (size + gap)) + 2, rows = Math.ceil(H / (size + gap)) + 2, drift = lt * 26;
    ctx.save(); ctx.globalAlpha = 0.2;
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const idx = (r * 5 + q * 3) % APPS.length, pk = PACKS[(r + q) % PACKS.length].key, im = iconImgs[pk][APPS[idx]];
      if (im) ctx.drawImage(im, q * (size + gap) - drift % (size + gap) - 40, r * (size + gap) - (drift * 0.5) % (size + gap) - 40, size, size);
    }
    ctx.restore();
    fillBg(W, H, "rgba(5,7,12,.72)");
    glow(W, H, W / 2, H * 0.5, W * 0.6, "rgba(62,130,255,.14)");
    txt(c.statsHead, W / 2, H * (isV ? 0.14 : 0.2), { size: isV ? 54 : 68, weight: 900, maxW: W * 0.92, alpha: easeOneUI(clamp(lt / 0.5)) });
    const vals = [672, 220, 5], cols3 = ["#38BDF8", "#3E82FF", "#D71921"];
    vals.forEach((v, i) => {
      const p = easeOneUI(clamp((lt - 0.2 - i * B * 2) / 1.35)), shown = String(Math.round(v * p)).padStart(String(v).length, " ");
      const cx = isV ? W / 2 : W * (0.2 + i * 0.3), cy = isV ? H * (0.34 + i * 0.2) : H * 0.56;
      const al = clamp((lt - i * B * 2) / 0.3);
      const totalW = (isV ? W * 0.5 : W * 0.24) * (String(v).length / 3), slotW = totalW / String(v).length;
      shown.split("").forEach((chr, j) => { if (chr !== " ") dotMatrix(chr, cx - totalW / 2 + slotW * (j + 0.5), cy - 12, slotW * 0.8, "#FFFFFF", 1, al); });
      rr(cx - (isV ? 140 : 110), cy + (isV ? 114 : 110), isV ? 280 : 220, 6, 3); ctx.fillStyle = cols3[i]; ctx.globalAlpha = al; ctx.fill(); ctx.globalAlpha = 1;
      txt(c.stats[i], cx, cy + (isV ? 174 : 164), { size: isV ? 34 : 34, weight: 800, font: MONO, ls: 6, color: "#E2E8F0", alpha: al });
    });
    txt("0 DLLs · MIT", W / 2, H * (isV ? 0.92 : 0.9), { size: isV ? 28 : 28, weight: 700, font: MONO, ls: 4, color: "#94A3B8" });
  }

  // ------------------------------------------------------------------ S6 END
  function sEnd(W, H, lt) {
    const isV = H > W, c = COPY[lang], p = easeMac(clamp(lt / 0.55));
    fillBg(W, H, "#05070C"); glow(W, H, W / 2, H * 0.45, W * 0.5, "rgba(62,130,255,.18)"); glow(W, H, W / 2, H * 0.5, W * 0.4, "rgba(236,72,153,.08)");
    ctx.save(); ctx.globalAlpha = p;
    txt("VEYRA-DOTS", W / 2, H * 0.44 + (1 - p) * 30, { size: isV ? 104 : 150, weight: 900, maxW: W * 0.92 });
    ["#F59E0B", "#3E82FF", "#EC4899", "#D71921", "#38BDF8"].forEach((col, i) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(W / 2 + (i - 2) * 44, H * 0.51, 10, 0, 6.3); ctx.fill(); });
    txt(c.endSub, W / 2, H * 0.6, { size: isV ? 30 : 32, weight: 500, color: "#CBD5E1", maxW: W * 0.9 });
    const bw = Math.min(W * 0.86, 640); rr(W / 2 - bw / 2, H * 0.655, bw, 68, 34); ctx.fillStyle = "rgba(255,255,255,.09)"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 1.5; ctx.stroke();
    txt(c.cta, W / 2, H * 0.655 + 44, { size: isV ? 28 : 30, weight: 700, font: MONO, color: "#7DD3FC", maxW: bw * 0.92 });
    ctx.restore();
  }

  function render(sec) {
    const W = canvas.width, H = canvas.height; sec = clamp(sec, 0, DURATION - 1e-4);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.imageSmoothingEnabled = true;
    let s = 0; while (s < SCN.length - 1 && sec >= SB[s + 1]) s++;
    const lt = sec - SB[s];
    ({ hook: sHook, icons: sIcons, glassPairs: sGlassPairs, glassThemes: sGlassThemes, others: sOthers, stats: sStats, end: sEnd })[SCN[s]](W, H, lt);
  }

  // ------------------------------------------------------------------ AUDIO (scheduled, deterministic; 128 BPM, A minor)
  function seededNoise(ac) {
    const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0); let s = 1337;
    for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = (s / 4294967296) * 2 - 1; }
    return buf;
  }
  function buildAudio(ac, bus, t0, from) {
    const noise = seededNoise(ac), at = sec => t0 + (sec - from), ok = sec => sec >= from - 1e-6;
    const env = (g, when, a, pk, dur) => { g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(pk, when + a); g.gain.exponentialRampToValueAtTime(0.0001, when + dur); };
    const osc = (type, f, when, dur, pk, dest, f2) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, when); if (f2) o.frequency.exponentialRampToValueAtTime(f2, when + dur * 0.8);
      env(g, when, 0.008, pk, dur); o.connect(g); g.connect(dest || bus); o.start(when); o.stop(when + dur + 0.05);
    };
    const nz = (when, dur, type, f0, f1, q, pk, atk) => {
      const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; fl.type = type; fl.Q.value = q;
      fl.frequency.setValueAtTime(f0, when); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, when + dur);
      env(g, when, atk || 0.004, pk, dur); s.connect(fl); fl.connect(g); g.connect(bus); s.start(when, (when * 7.3) % 1.5); s.stop(when + dur + 0.05);
    };
    const kick = (sec, a) => ok(sec) && osc("sine", 130, at(sec), 0.2, a, bus, 44);
    const sub = (sec, f, dur, a) => ok(sec) && osc("sine", f, at(sec), dur, a);
    const hat = (sec, a) => ok(sec) && nz(at(sec), 0.045, "highpass", 7500, 0, 0.7, a);
    const clap = (sec, a) => ok(sec) && nz(at(sec), 0.12, "bandpass", 1500, 0, 1.2, a);
    const click = (sec, f, a) => ok(sec) && nz(at(sec), 0.03, "bandpass", f, 0, 3, a);
    const pluck = (sec, f, a, dur) => { if (!ok(sec)) return; const w = at(sec), o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(f, w); lp.type = "lowpass"; lp.frequency.setValueAtTime(2800, w); lp.frequency.exponentialRampToValueAtTime(500, w + (dur || 0.2)); env(g, w, 0.004, a, dur || 0.2); o.connect(lp); lp.connect(g); g.connect(bus); o.start(w); o.stop(w + (dur || 0.2) + 0.05); };
    const chord = (sec, freqs, a, dur, type) => freqs.forEach((f, i) => { if (!ok(sec)) return; const w = at(sec), o = ac.createOscillator(), g = ac.createGain(); o.type = type || (i % 2 ? "triangle" : "sine"); o.frequency.setValueAtTime(f, w); g.gain.setValueAtTime(0.0001, w); g.gain.linearRampToValueAtTime(a, w + 0.12); g.gain.exponentialRampToValueAtTime(0.0003, w + dur); o.connect(g); g.connect(bus); o.start(w); o.stop(w + dur + 0.05); });
    const whoosh = (sec, dur, a) => ok(sec) && nz(at(sec), dur, "bandpass", 300, 7000, 1.4, a, dur * 0.7);
    const AM9 = [110, 164.81, 261.63, 329.63, 493.88], roots = [55, 43.65, 65.41, 49];
    const SCALE = [440, 493.88, 523.25, 587.33, 659.25, 783.99, 880, 987.77];

    // S0 hook: heartbeat + dot ticks + riser into the drop
    for (let b = 0; b < 8; b += 2) kick(b * B, 0.11 + b * 0.01);
    for (let i = 0; i < 22; i++) click(0.15 + i * 0.065, 5200 + (i % 4) * 600, 0.05);
    whoosh(SB[1] - 2.6, 2.6, 0.16);
    // S1..S6 groove
    for (let b = 8; b < 64; b++) {
      const sec = b * B, inGlass = b >= 36 && b < 44, bar = Math.floor(b / 4) % 4;
      if (b < 60) {
        if (!inGlass) kick(sec, 0.3); else if (b % 2 === 0) kick(sec, 0.16);
        hat(sec + B / 2, inGlass ? 0.03 : 0.05);
        if (b >= 24 && b % 2 === 1 && !inGlass) clap(sec, 0.1);
        if (!inGlass && b >= 12) { sub(sec, roots[bar], B * 0.9, 0.2); }
        else if (inGlass) { if (b % 4 === 0) sub(sec, roots[bar], B * 3.5, 0.13); }
      }
    }
    // S1 icon pack swaps: brand signatures
    for (let k = 0; k < 8; k++) {
      const sec = SB[1] + k * 2 * B;
      if (k === 4 || k === 5) { click(sec, 3000, 0.22); click(sec + 0.06, 4200, 0.14); pluck(sec, 330 + k * 20, 0.06, 0.12); }
      else if (k === 6 || k === 7) chord(sec, [523.25, 783.99, 1046.5], 0.025, 1.6);
      else if (k === 3) { osc("sine", 440, at(sec), 0.09, 0.1); osc("sine", 880, at(sec), 0.07, 0.025); }
      else pluck(sec, SCALE[(k * 2) % 8], 0.16, 0.22);
      pluck(sec + B, SCALE[(k * 3 + 2) % 8] * 0.5, 0.07, 0.18);
    }
    // S2 glass pairs: whoosh into wipe, impact on landing
    for (let k = 0; k < 3; k++) { const s0 = SB[2] + k * 4 * B; whoosh(s0 + 0.6, 0.65, 0.2); sub(s0 + 1.45, 70, 0.4, 0.28); chord(s0 + 1.45, [783.99, 1318.5], 0.02, 1.2, "sine"); }
    // S3 themes: three chimes + pad
    chord(SB[3], AM9, 0.03, 6.5);
    [1046.5, 1318.5, 1568].forEach((f, i) => pluck(SB[3] + i * B, f, 0.1, 0.5));
    // S4a nothing: clicks + red beep; S4b one ui arpeggio
    for (let i = 0; i < 8; i++) { click(SB[4] + i * B / 2, i % 2 ? 4200 : 2800, 0.2); }
    osc("square", 1760, at(SB[4] + 0.02), 0.06, 0.05);
    for (let i = 0; i < 16; i++) pluck(SB[4] + 4 * B + i * B / 2, SCALE[[0, 2, 4, 5, 4, 2, 3, 1][i % 8]] * 1.0, 0.1, 0.18);
    // S5 stats: riser + three impacts at counter completion
    whoosh(SB[5], 3.0, 0.14);
    [0, 1, 2].forEach(i => { const w = SB[5] + 0.2 + i * 2 * B + 1.35; sub(w, 55, 0.5, 0.3); chord(w, [329.63 * (1 + i * 0.12), 659.25], 0.03, 1.1, "triangle"); });
    // S6 end: resolved chord + sub
    sub(SB[6], 55, 1.4, 0.32); chord(SB[6], AM9, 0.045, 2.4); pluck(SB[6] + 0.1, 987.77, 0.12, 0.5);
  }

  // live audio
  let audioCtx = null, masterGain = null, mediaDest = null, session = null;
  function ensureAudio() {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = audioCtx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.12;
        masterGain = audioCtx.createGain(); masterGain.gain.value = soundOn ? 0.85 : 0;
        mediaDest = audioCtx.createMediaStreamDestination();
        comp.connect(masterGain); masterGain.connect(audioCtx.destination); masterGain.connect(mediaDest);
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
    buildAudio(ac, session, ac.currentTime + 0.05, from);
  }
  function startAudioAt(from) { if (ensureAudio()) restartAudio(from); }

  // ------------------------------------------------------------------ UI + loop
  function applyAspect() { canvas.width = aspect === "16:9" ? 1920 : 1080; canvas.height = aspect === "16:9" ? 1080 : 1920; btnAspect.textContent = aspect; }
  function frame(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000); lastTs = now;
    if (playing) { t += dt; if (t >= DURATION) { t = 0; if (audioCtx) restartAudio(0); } scrubber.value = Math.round(t * 1000); }
    timeLbl.textContent = `${t.toFixed(1).padStart(4, "0")} / ${DURATION.toFixed(1)}s`;
    render(t); requestAnimationFrame(frame);
  }
  btnPlay.addEventListener("click", () => {
    playing = !playing; btnPlay.textContent = playing ? "Pause" : "Play";
    if (!audioCtx && playing && soundOn) startAudioAt(t);
    else if (audioCtx) { if (playing) audioCtx.resume(); else audioCtx.suspend(); }
  });
  btnRestart.addEventListener("click", () => { t = 0; playing = true; btnPlay.textContent = "Pause"; if (soundOn) startAudioAt(0); });
  btnLang.addEventListener("click", () => { lang = lang === "EN" ? "ES" : "EN"; btnLang.textContent = lang === "EN" ? "EN / ES" : "ES / EN"; });
  btnSound.addEventListener("click", () => { soundOn = !soundOn; btnSound.textContent = soundOn ? "Sound: ON" : "Sound: OFF"; if (soundOn && !audioCtx) startAudioAt(t); if (masterGain) masterGain.gain.value = soundOn ? 0.85 : 0; });
  btnAspect.addEventListener("click", () => { aspect = aspect === "16:9" ? "9:16" : "16:9"; applyAspect(); });
  scrubber.addEventListener("input", () => { t = Number(scrubber.value) / 1000; if (audioCtx && soundOn) restartAudio(t); });
  document.addEventListener("pointerdown", () => { if (!audioCtx && soundOn && playing) { startAudioAt(t); statusEl.textContent = "Audio on. Widgets are rendered from the repo's .ini source, not screenshots."; } }, { once: true });

  // captures loader
  function assignCapture(slot, file) {
    const im = new Image(); im.onload = () => { captures[slot] = im; }; im.src = URL.createObjectURL(file);
    const inp = document.querySelector(`input[data-slot="${slot}"]`); if (inp) inp.parentElement.classList.add("loaded");
    statusEl.textContent = `Loaded real capture [${slot}]: ${file.name}`;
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
        a.download = `veyra-dots-chapter2-improved-${aspect.replace(":", "x")}-${lang.toLowerCase()}.webm`; a.click();
        btnExport.classList.remove("recording"); btnExport.textContent = "Export 60fps + Audio (.webm)"; statusEl.textContent = `Exported (${mime}).`;
      };
      t = 0; playing = true; btnPlay.textContent = "Pause"; soundOn = true; masterGain.gain.value = 0.85; restartAudio(0);
      btnExport.classList.add("recording"); btnExport.textContent = "Recording 30s…"; statusEl.textContent = "Recording 60fps video + audio — keep this tab visible…";
      rec.start(); setTimeout(() => { if (rec.state === "recording") rec.stop(); }, DURATION * 1000 + 300);
    } catch (err) { statusEl.textContent = "Export error: " + err.message; }
  });

  // ------------------------------------------------------------------ QA hooks (used by verification, harmless otherwise)
  window.__trailer = {
    duration: DURATION, bpm: BPM, scenes: SCN.map((n, i) => ({ id: n, start: +SB[i].toFixed(4), end: +SB[i + 1].toFixed(4) })),
    ready: () => ready, setT: s => { t = s; playing = false; render(t); }, setAspect: a => { aspect = a; applyAspect(); render(t); }, setLang: l => { lang = l; render(t); },
    perf(n) { const ts = []; for (let i = 0; i < n; i++) { const s0 = performance.now(); render((i / n) * DURATION); ts.push(performance.now() - s0); } ts.sort((a, b) => a - b); return { n, avg: +(ts.reduce((a, b) => a + b, 0) / n).toFixed(2), p95: +ts[Math.floor(n * 0.95)].toFixed(2), max: +ts[n - 1].toFixed(2) }; },
    async auditAudio() {
      const sr = 44100, off = new OfflineAudioContext(2, Math.ceil(sr * (DURATION + 2.5)), sr);
      const comp = off.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.12;
      const g = off.createGain(); g.gain.value = 0.85; comp.connect(g); g.connect(off.destination);
      const bus = off.createGain(); bus.connect(comp); buildAudio(off, bus, 0, 0);
      const buf = await off.startRendering(), ch = buf.getChannelData(0); let peak = 0, clip = 0; const perSec = [];
      for (let s = 0; s < Math.ceil(DURATION); s++) { let sum = 0, n = 0; for (let i = s * sr; i < Math.min(ch.length, (s + 1) * sr); i++) { const v = Math.abs(ch[i]); sum += v * v; n++; if (v > peak) peak = v; if (v >= 0.999) clip++; } perSec.push(+(20 * Math.log10(Math.sqrt(sum / n) + 1e-9)).toFixed(1)); }
      let tailPeak = 0; for (let i = Math.floor(DURATION * sr); i < ch.length; i++) tailPeak = Math.max(tailPeak, Math.abs(ch[i]));
      return { seconds: +(buf.length / sr).toFixed(2), peak: +peak.toFixed(3), clippedSamples: clip, rmsDbPerSecond: perSec, tailPeakAfterEnd: +tailPeak.toFixed(4) };
    }
  };

  // ------------------------------------------------------------------ boot
  applyAspect(); btnAspect.textContent = aspect; btnLang.textContent = lang === "EN" ? "EN / ES" : "ES / EN"; btnSound.textContent = soundOn ? "Sound: ON" : "Sound: OFF";
  btnPlay.textContent = playing ? "Pause" : "Play"; scrubber.value = Math.round(t * 1000);
  ready.then(() => {
    const sheet = Q.get("sheet");
    if (sheet) { // QA contact sheet: ?sheet=1.6,5,9&aspect=16x9  (frames rendered by the same render())
      const times = sheet.split(",").map(Number), cols = +(Q.get("cols") || (aspect === "16:9" ? 3 : 5)), tw = aspect === "16:9" ? 1800 / cols : 1800 / cols, th = tw * (aspect === "16:9" ? 9 / 16 : 16 / 9);
      const sc = document.createElement("canvas"); sc.id = "sheet"; sc.width = cols * tw; sc.height = Math.ceil(times.length / cols) * th; const sx = sc.getContext("2d");
      times.forEach((s, i) => { render(s); sx.drawImage(canvas, (i % cols) * tw, Math.floor(i / cols) * th, tw - 4, th - 4); sx.fillStyle = "#f0f"; sx.font = "14px Consolas"; sx.fillText(s.toFixed(2), (i % cols) * tw + 6, Math.floor(i / cols) * th + 16); });
      document.body.innerHTML = ""; document.body.appendChild(sc); sc.style.width = "100%"; window.__sheetDone = true; return;
    }
    lastTs = performance.now(); requestAnimationFrame(frame);
  });
})();
