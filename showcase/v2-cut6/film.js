/* Veyra-Dots · Chapter II — Cinema v2 (v2-cut6)
 * Uses ALL AxkernCinema v1.2 + AxkernScore v1.2 primitives:
 *   - Concentric studio tick rings under 3D icon carousel & Nothing OLED stage
 *   - Vector cursor + ripple clicks interacting with Glass V1->V2 & ThemeMode pills
 *   - Stack-to-fan-out 3-card reveal (Aether v3 profiles() style)
 *   - Sequential non-overlapping BEFORE / NOW label swap
 *   - Procedural tileable film grain (zero banding on dark gradients)
 *   - 48 kHz stereo PCM score with synced tactile click chimes
 */
(function () {
  "use strict";
  const C = window.AxkernCinema;
  const S = window.AxkernScore;
  const { sin, cos, PI, min, max, pow } = Math;
  const { clamp, phase, mix, ss, settle, travel, spring, ramp, layer, rrect, glow,
    drawVoidBackdrop, createEditorialPaper, drawPaperDrift, drawFiberField, drawThreadBundle,
    drawSmokedGlass, drawMetallicText, drawMaskedRise, drawTag, drawDiagonalWipe, drawVignette,
    drawDotMatrix, drawVectorCursor, drawSequentialSwap, drawConcentricRings, createGrainTile, drawFilmGrain } = C;

  const DURATION = 30.0, BPM = 120;
  const SCENES = [
    [0, "Source", "Origen"],
    [4.0, "Icons", "Íconos"],
    [9.4, "Glass V2", "Glass V2"],
    [14.6, "Themes", "Temas"],
    [19.4, "Nothing", "Nothing"],
    [22.8, "One UI", "One UI"],
    [26.0, "Veyra-Dots", "Veyra-Dots"]
  ];

  const canvas = document.getElementById("stage"), ctx = canvas.getContext("2d");
  const vizCanvas = document.getElementById("viz"), vctx = vizCanvas.getContext("2d");
  const $ = id => document.getElementById(id);
  const stageWrap = $("stageWrap"), btnPlay = $("btnPlay"), btnRestart = $("btnRestart"), btnAspect = $("btnAspect"),
    btnLang = $("btnLang"), btnSound = $("btnSound"), btnExport = $("btnExport"), scrubber = $("scrubber"),
    timeLbl = $("timeLbl"), statusEl = $("status"), chapterBar = $("chapterBar");
  const Q = new URLSearchParams(location.search);

  let lang = (Q.get("lang") || "en").toUpperCase() === "ES" ? "ES" : "EN";
  let aspect = Q.get("aspect") === "9x16" ? "9:16" : "16:9";
  let playing = Q.get("paused") !== "1", soundOn = Q.get("nosound") !== "1";
  let t = max(0, min(DURATION - 0.001, parseFloat(Q.get("t") || "0") || 0));
  let lastTs = performance.now();
  const tr = (en, es) => (lang === "ES" ? es : en);

  // ------------------------------------------------------------------ assets
  const D = window.VEYRA_IMPROVED, A2 = window.VEYRA_V2_ASSETS || {};
  const imgs = {}, iconImgs = {}, captures = {}, pending = [];
  function loadImg(target, key, src) {
    if (!src) return;
    pending.push(new Promise(res => { const im = new Image(); im.onload = () => { target[key] = im; res(); }; im.onerror = res; im.src = src; }));
  }
  ["glassCrystal", "glassIce", "nothingOled"].forEach(k => loadImg(imgs, k, A2[k]));
  const PACKS = [
    { key: "oneui",        label: "One UI · Vibrant",      acc: "#3E82FF" },
    { key: "oneuiDark",    label: "One UI · Dark",         acc: "#60A5FA" },
    { key: "m3",           label: "Material You · Pastel", acc: "#F59E0B" },
    { key: "macos",        label: "macOS · Sequoia",       acc: "#EC4899" },
    { key: "nothing",      label: "Nothing · Mono",        acc: "#D71921" },
    { key: "nothingChalk", label: "Nothing · Chalk",       acc: "#52525B" },
    { key: "glass",        label: "Glass · Frosted",       acc: "#38BDF8" },
    { key: "glassLight",   label: "Glass · Frosted Light", acc: "#0284C7" }
  ];
  PACKS.forEach(p => { iconImgs[p.key] = {}; Object.entries(D.icons[p.key]).forEach(([a, uri]) => loadImg(iconImgs[p.key], a, uri)); });
  const ready = Promise.all(pending).then(() => { window.__ready = true; });

  const makeCanvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  let paperCache = null, paperKey = "";
  const grainTile = createGrainTile(makeCanvas, 128, 9137);
  function getPaper(W, H) {
    const k = `${W}x${H}`;
    if (paperKey !== k) {
      paperCache = createEditorialPaper(makeCanvas, W, H, ["#faf9ff", "#ebe7ff", "#c7d9ff", "#eef2ff"]);
      paperKey = k;
    }
    return paperCache;
  }

  function provenanceChip(W, H, text, light) {
    const V = W < H, y = V ? H * 0.942 : H * 0.946;
    let s = V ? 20 : 18;
    ctx.save(); ctx.font = `600 ${s}px "Cascadia Mono",Consolas,monospace`;
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "1.1px";
    while (ctx.measureText(text).width > W * 0.88 && s > 12) { s -= 1; ctx.font = `600 ${s}px "Cascadia Mono",Consolas,monospace`; }
    const pw = ctx.measureText(text).width + 34, ph = s + 18;
    rrect(ctx, W / 2 - pw / 2, y - ph / 2, pw, ph, ph / 2, light ? "rgba(255,255,255,.8)" : "rgba(6,8,14,.64)", light ? "rgba(27,16,54,.16)" : "rgba(220,228,242,.22)", 1.2);
    ctx.fillStyle = light ? "#2d234a" : "#cfd7e6"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, W / 2, y + 1); ctx.restore();
  }

  const WSPEC = (id, mode, which) => { const w = D.widgets[id]; const m = w.modes[mode] || w.modes[Object.keys(w.modes)[0]]; return m[which]; };
  const drawW = (spec, cx, cy, sc, a) => { if (spec) VeyraWidgets.drawWidget(ctx, spec, cx - (spec.w * sc) / 2, cy - (spec.h * sc) / 2, sc, a == null ? 1 : a); };

  const chapBtns = SCENES.map(([sec], i) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "chap";
    b.addEventListener("click", () => { t = sec + 0.02; if (audioCtx && soundOn) restartAudio(t); });
    chapterBar.appendChild(b); return b;
  });
  const syncChapLabels = () => chapBtns.forEach((b, i) => { b.textContent = `${i + 1} · ${lang === "ES" ? SCENES[i][2] : SCENES[i][1]} (${SCENES[i][0].toFixed(1)}s)`; });

  function veyraBadge(x, y, size, alpha, shine) {
    layer(ctx, x, y, size / 512, alpha, () => {
      drawSmokedGlass(ctx, 512, 512, 120, shine, { glowColor: "#7dd3fc", glowAlpha: 0.16 });
      ctx.save();
      ctx.strokeStyle = ramp(ctx, -140, -140, 140, 140, ["#ffffff", "#dce6ff", "#94a3b8"]);
      ctx.lineWidth = 42; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(-122, -96); ctx.lineTo(0, 118); ctx.lineTo(122, -96); ctx.stroke();
      ctx.fillStyle = "#D71921"; ctx.beginPath(); ctx.arc(0, -110, 26, 0, PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.88)"; ctx.beginPath(); ctx.arc(-7, -117, 7, 0, PI * 2); ctx.fill();
      ctx.restore();
    });
  }

  // Click timings shared between vector cursor visuals AND AxkernScore clickTimes
  const CLICK_TIMES = [6.3, 10.65, 16.2, 17.5, 18.6];

  function draw(sec) {
    const W = canvas.width, H = canvas.height, X = W / 2, Y = H / 2, V = W < H;
    const ink = "#171133";

    drawVoidBackdrop(ctx, W, H, sec, { bg: "#08090d", keyColor: "#dce6f8", rimColor: "#4f7cff", gridStep: 96, gridAlpha: 0.04 });

    // ==================== S1 (0.0 – 4.35s): ORIGEN ====================
    if (sec < 4.45) {
      const fold = travel(sec, 1.55, 2.35), exit = travel(sec, 3.65, 4.35);
      const y = H * mix(0.58, 0.44, fold) - exit * H * 0.72;
      drawThreadBundle(ctx, W, H, sec, { y, amp: (V ? 320 : 195) * (1 + 0.2 * sin(sec * 2)), alpha: 1 - exit, pulse: mix((sec * 0.42 + 0.08), 0.5, fold), focus: fold, accent: "#38bdf8" });
      drawMaskedRise(ctx, tr("Five worlds.", "Cinco mundos."), X, H * (V ? 0.27 : 0.26) - fold * 130, V ? 104 : 138, sec, 0.05, { alpha: 1 - ss(sec, 1.5, 2.0), maxW: W * 0.9 });

      const chips = ["Material You", "One UI", "macOS", "Nothing", "Glass"];
      chips.forEach((name, i) => {
        const k = settle(sec, -0.05 + i * 0.085, 0.62 + i * 0.085);
        const slot = i - 2;
        const dx = (V ? (i === 4 ? 0 : (i % 2 ? 172 : -172)) : slot * 295) * (1 - fold);
        const dy = (V ? (Math.floor(i / 2) - 1) * 145 : (i % 2 ? 48 : -28)) * (1 - fold) + 75 * (1 - k);
        layer(ctx, X + dx, y + dy, (0.76 + 0.24 * k) * (1 - 0.7 * fold), k * (1 - ss(sec, 1.85, 2.15)), () => {
          drawSmokedGlass(ctx, V ? 290 : 254, 96, 48, phase(sec, i * 0.2, i * 0.2 + 1.1), { depth: 6 });
          drawMetallicText(ctx, name, 0, -2, V ? 34 : 32, { weight: 600, tracking: -0.03, maxW: 220 });
        }, (V && i === 4 ? 0 : 0.08 * slot) * (1 - k));
      });

      const pop = settle(sec, 2.0, 2.85);
      drawConcentricRings(ctx, X, y + (V ? 210 : 195), sec, { radii: V ? [150, 220, 290] : [170, 260, 360], color: "#7dd3fc", alpha: pop * 0.34 * (1 - exit), tiltY: 0.24, ticks: 56 });
      glow(ctx, X, y, 420, "#60a5fa", pop * 0.22);
      veyraBadge(X, y, (V ? 310 : 264) * (0.62 + 0.38 * pop) * (1 + exit * 0.14), pop * (1 - exit), phase(sec, 2.1, 3.6));
      drawMaskedRise(ctx, tr("One desktop.", "Un escritorio."), X, H * (V ? 0.68 : 0.74) - exit * H * 0.55, V ? 104 : 138, sec, 2.15, { alpha: 1 - exit, maxW: W * 0.9 });
      drawTag(ctx, tr("VEYRA-DOTS  /  CHAPTER II", "VEYRA-DOTS  /  CAPÍTULO II"), X, H * (V ? 0.14 : 0.14), "rgba(219,234,254,0.92)", V ? 24 : 24);
    }

    // ==================== S2 (3.7 – 9.6s): EDITORIAL LIGHT PAPER — 3D Carousel + Tick Rings + Cursor ====================
    if (sec >= 3.7 && sec < 9.9) {
      const enter = travel(sec, 3.7, 4.42);
      ctx.save();
      if (enter < 1) { ctx.beginPath(); ctx.rect(0, (1 - enter) * H, W, H); ctx.clip(); }
      drawPaperDrift(ctx, getPaper(W, H), W, H, sec);

      const dur = 5.4, lt = max(0, sec - 3.9), slot = dur / PACKS.length;
      const k = min(PACKS.length - 1, Math.floor(lt / slot)), P = PACKS[k];

      drawTag(ctx, tr("672 REAL PNG ICONS  ·  256×256 + ICO", "672 ÍCONOS PNG REALES  ·  256×256 + ICO"), X, H * (V ? 0.12 : 0.135), "#4c3f7a", V ? 20 : 21);
      drawMaskedRise(ctx, tr("Eight real skins.", "Ocho pieles reales."), X, H * (V ? 0.195 : 0.225), V ? 88 : 114, sec, 4.08, { color: ink, maxW: W * 0.92, tracking: -0.045 });

      const floorY = H * (V ? 0.67 : 0.72);
      drawConcentricRings(ctx, X, floorY, sec, { radii: V ? [210, 320, 420] : [260, 410, 560], color: "#5b48a3", alpha: 0.24, tiltY: 0.18, ticks: 64 });

      const ring = ["chrome", "spotify", "chatgpt", "gemini", "claude", "vscode", "github", "discord", "figma", "notion", "steam", "youtube"];
      const rx = V ? W * 0.39 : W * 0.37, ry = V ? 64 : 58, cy = H * (V ? 0.50 : 0.54);
      const rot = lt * 1.15;
      const items = ring.map((app, i) => {
        const a = (i / ring.length) * PI * 2 + rot, z = cos(a);
        return { app, x: X + sin(a) * rx, y: cy + z * ry, z, depth: (z + 1) / 2 };
      }).sort((a, b) => a.z - b.z);

      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
      items.forEach(it => {
        const im = iconImgs[P.key][it.app]; if (!im) return;
        const sz = Math.round(mix(V ? 90 : 102, V ? 236 : 246, pow(it.depth, 1.3)));
        ctx.save(); ctx.globalAlpha *= mix(0.24, 1.0, it.depth);
        if (it.depth > 0.65) {
          ctx.save(); ctx.globalAlpha *= (it.depth - 0.65) * 0.38;
          ctx.translate(it.x, floorY + (floorY - (it.y + sz * 0.32)) * 0.1); ctx.scale(1, -0.3);
          ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz); ctx.restore();
        }
        ctx.shadowColor = "rgba(38,24,84,0.28)"; ctx.shadowBlur = it.depth * 36; ctx.shadowOffsetY = it.depth * 18;
        ctx.drawImage(im, it.x - sz / 2, it.y - sz / 2, sz, sz);
        ctx.restore();
      });

      const lw = 398, lh = 52, ly = H * (V ? 0.775 : 0.82);
      rrect(ctx, X - lw / 2, ly - lh / 2, lw, lh, lh / 2, "rgba(255,255,255,.84)", "rgba(27,16,54,.2)", 1.5);
      drawMetallicText(ctx, `${String(k + 1).padStart(2, "0")} / 08  ·  ${P.label}`, X, ly, 21, { font: '"Cascadia Mono",Consolas,monospace', weight: 700, tracking: 0.04, color: ink, baseline: "middle", baselineOffset: 1, maxW: lw - 30 });
      drawVectorCursor(ctx, X + 22, cy + 44, sec, CLICK_TIMES[0], { color: "#4f46e5", offsetX: 180, offsetY: 140 });
      provenanceChip(W, H, `REAL PNG ICONS · ${D.iconSrc[P.key].replace(/^themes\//, "").replace(/\/png$/, "")}`, true);
      ctx.restore();
    }

    // Diagonal chevron wipe entering Glass Fiber Void
    if (sec >= 8.75 && sec < 9.95) {
      const wp = travel(sec, 8.85, 9.75);
      ctx.save();
      const x = W * 1.15 - wp * (W * 1.8 + H * 0.52);
      ctx.beginPath(); ctx.moveTo(x, Y); ctx.lineTo(x + H * 0.36, 0); ctx.lineTo(W * 2, 0); ctx.lineTo(W * 2, H); ctx.lineTo(x + H * 0.36, H); ctx.closePath(); ctx.clip();
      drawVoidBackdrop(ctx, W, H, sec, { bg: "#050711", keyColor: "#7dd3fc", rimColor: "#7c6ff7" });
      drawFiberField(ctx, W, H, sec, { strands: 56, speed: 2.1, strength: 0.95 });
      ctx.restore();
      drawDiagonalWipe(ctx, W, H, wp, ["#38bdf8", "#eef4ff"]);
    }

    // ==================== S3 (9.45 – 14.95s): FIBER VOID — Glass V1->V2 + Cursor Sweep + Sequential Swap ====================
    if (sec >= 9.45 && sec < 15.1) {
      const fadeOut = ss(sec, 14.35, 14.95);
      drawVoidBackdrop(ctx, W, H, sec, { bg: "#050711", keyColor: "#7dd3fc", rimColor: "#7c6ff7" });
      drawFiberField(ctx, W, H, sec, { strands: 64, speed: 2.0, strength: 1 - fadeOut * 0.4 });
      ctx.save(); ctx.globalAlpha = 1 - fadeOut;

      const lt = max(0, sec - 9.45), slot = 5.0 / 3;
      const k = min(2, Math.floor(lt / slot)), l = lt - k * slot;
      const PAIRS = ["glass-battery", "glass-ram", "glass-weather"];
      const LABELS = [
        tr("Pill → Battery Cell", "Píldora → Celda de batería"),
        tr("Capsule → Vertical Tank", "Cápsula → Tanque vertical"),
        tr("Card → Prism Column", "Tarjeta → Columna prisma")
      ];
      const id = PAIRS[k];
      const v1 = WSPEC(id, "Dark", "before"), v2 = WSPEC(id, "Dark", "after");
      const mw = max(v1.w, v2.w), mh = max(v1.h, v2.h);
      const sc = min((V ? 0.78 : 0.52) * W / mw, (V ? 0.34 : 0.44) * H / mh, 5.2);
      const cx = X, cy = H * (V ? 0.52 : 0.55), bw = mw * sc + 56, bh = mh * sc + 56;
      const pop = spring(clamp(l / 0.36), 6.2, 12), wp = ss(l, 0.42, 0.96);

      layer(ctx, cx, cy, mix(0.92, 1, pop), clamp(l / 0.2), () => {
        drawSmokedGlass(ctx, bw + 18, bh + 18, 38, phase(l, 0.1, 1.3), { glowColor: "#38bdf8", glowAlpha: 0.18, depth: 8 });
        drawW(v1, 0, 0, sc);
        if (wp > 0.002) {
          ctx.save(); ctx.beginPath(); ctx.rect(-bw / 2, -bh / 2, bw * wp, bh); ctx.clip();
          rrect(ctx, -bw / 2 + 4, -bh / 2 + 4, bw - 8, bh - 8, 32, "rgba(8,14,28,0.92)");
          drawW(v2, 0, 0, sc); ctx.restore();
          if (wp < 0.998) {
            ctx.save(); ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = 24;
            ctx.fillStyle = "#e0f2fe"; ctx.fillRect(-bw / 2 + bw * wp - 2, -bh / 2, 4, bh); ctx.restore();
          }
        }
      });

      // Choreographed cursor clicking the first wipe transition
      drawVectorCursor(ctx, cx + bw * 0.22, cy + 12, sec, CLICK_TIMES[1], { color: "#7dd3fc", offsetX: -bw * 0.45, offsetY: 40 });

      // Non-overlapping sequential BEFORE -> NOW label swap (from Aether v4!)
      const tagY = cy + bh / 2 + (V ? 52 : 44);
      drawSequentialSwap(
        ctx,
        p => drawTag(ctx, tr("BEFORE · V1", "ANTES · V1"), X, tagY - p * 18, "#94a3b8", 24),
        p => drawTag(ctx, tr("NOW · V2", "AHORA · V2"), X, tagY + (1 - p) * 18, "#7dd3fc", 24),
        l, 0.46, 0.64, 0.66, 0.86,
        { x: X - 260, y: tagY - 34, w: 520, h: 64 }
      );
      drawTag(ctx, LABELS[k], X, cy + bh / 2 + (V ? 88 : 78), "#e2e8f0", V ? 20 : 21);

      drawTag(ctx, tr("REBUILT FROM ZERO  ·  GLASS / LIQUID PRISM", "RECONSTRUIDO DESDE CERO  ·  GLASS / LIQUID PRISM"), X, H * (V ? 0.08 : 0.09), "#7dd3fc", V ? 18 : 19);
      drawMaskedRise(ctx, tr("Rebuilt in glass.", "Rehecho en cristal."), X, H * (V ? 0.14 : 0.175), V ? 80 : 102, sec, 9.55, { maxW: W * 0.9 });
      provenanceChip(W, H, tr("SOURCE RENDER · NOT A DESKTOP CAPTURE", "RENDER DESDE CÓDIGO · NO ES CAPTURA DE ESCRITORIO"), false);
      ctx.restore();
    }

    // ==================== S4 (14.55 – 19.6s): EDITORIAL PAPER — Stack-to-Fan-Out 3 Themes + Cursor Clicks ====================
    if (sec >= 14.55 && sec < 19.9) {
      const enter = travel(sec, 14.55, 15.25), out = ss(sec, 18.95, 19.5);
      ctx.save(); ctx.globalAlpha = clamp(enter) * (1 - out);
      if (enter < 1) { ctx.beginPath(); ctx.rect(0, (1 - enter) * H, W, H); ctx.clip(); }
      drawPaperDrift(ctx, getPaper(W, H), W, H, sec);

      const fan = travel(sec, 14.9, 15.85);
      const lt = max(0, sec - 14.7), active = min(2, Math.floor((lt / 4.6) * 3));
      const modes = ["Dark", "Crystal", "Light"];
      const names = [tr("Smoked Glass", "Vidrio Ahumado"), tr("Liquid Crystal", "Cristal Líquido"), tr("Frosted Ice", "Hielo Escarchado")];
      drawTag(ctx, "ThemeMode = Dark / Crystal / Light", X, H * (V ? 0.08 : 0.105), "#4c3f7a", V ? 20 : 21);
      drawMaskedRise(ctx, tr("Three glass themes.", "Tres temas glass."), X, H * (V ? 0.145 : 0.185), V ? 78 : 104, sec, 14.7, { color: ink, maxW: W * 0.92 });

      const top = H * (V ? 0.21 : 0.26), bot = H * (V ? 0.87 : 0.86), gap = V ? 18 : 28;
      const pw = V ? W - 80 : (W - 140 - gap * 2) / 3, ph = V ? (bot - top - gap * 2) / 3 : bot - top;
      const pillPositions = [];
      modes.forEach((m, i) => {
        const isAct = i === active;
        const tx = V ? 40 : 70 + i * (pw + gap), ty = V ? top + i * (ph + gap) : top;
        const sx = X - pw / 2, sy = (top + bot) / 2 - ph / 2;
        const px = mix(sx, tx, fan), py = mix(sy, ty, fan);
        const angle = (i - 1) * 0.09 * (1 - fan);
        const lw = min(pw * 0.84, 280), lh = 42, ly = py + ph - (V ? 46 : 56);
        pillPositions.push({ x: px + pw / 2, y: ly + lh / 2 });

        ctx.save(); ctx.translate(px + pw / 2, py + ph / 2); ctx.rotate(angle); ctx.translate(-(px + pw / 2), -(py + ph / 2));
        ctx.save(); ctx.shadowColor = "rgba(32,16,78,0.28)"; ctx.shadowBlur = isAct ? 56 : 30; ctx.shadowOffsetY = 24;
        rrect(ctx, px, py, pw, ph, 30, "#0b1222"); ctx.restore();
        ctx.save(); rrect(ctx, px, py, pw, ph, 30); ctx.clip();
        if (m === "Light") { ctx.fillStyle = "#e6effa"; ctx.fillRect(px, py, pw, ph); if (imgs.glassIce) ctx.drawImage(imgs.glassIce, px, py, pw, ph); }
        else { ctx.fillStyle = m === "Crystal" ? "#112854" : "#0b111e"; ctx.fillRect(px, py, pw, ph); if (imgs.glassCrystal) { ctx.globalAlpha *= 0.85; ctx.drawImage(imgs.glassCrystal, px, py, pw, ph); ctx.globalAlpha /= 0.85; } }
        if (captures.glass) ctx.drawImage(captures.glass, px, py, pw, ph);
        else {
          const wsp = WSPEC("glass-weather", m, "after");
          const sc = min((pw * 0.62) / wsp.w, (ph * 0.64) / wsp.h) * (isAct ? 1.04 : 0.98);
          drawW(wsp, px + pw / 2, py + ph * 0.44 + sin(sec * 2 + i) * 4, sc);
        }
        rrect(ctx, px + (pw - lw) / 2, ly, lw, lh, lh / 2, isAct ? "#3e82ff" : "rgba(15,23,42,.74)");
        drawMetallicText(ctx, names[i], px + pw / 2, ly + lh / 2, V ? 19 : 20, { weight: 700, tracking: 0.01, color: "#fff", baseline: "middle", baselineOffset: 1 });
        ctx.restore();
        rrect(ctx, px, py, pw, ph, 30, null, isAct ? "#3e82ff" : "rgba(255,255,255,.85)", isAct ? 3.5 : 2.5);
        ctx.restore();
      });
      // Cursor clicks each ThemeMode pill sequentially
      pillPositions.forEach((pos, i) => {
        drawVectorCursor(ctx, pos.x + 68, pos.y + 8, sec, CLICK_TIMES[2 + i], { color: "#3e82ff", offsetX: 80, offsetY: 96, enter: 0.45, exit: 0.25 });
      });
      provenanceChip(W, H, captures.glass ? tr("REAL DESKTOP CAPTURE", "CAPTURA REAL DE ESCRITORIO") : tr("SOURCE RENDER · NOT A DESKTOP CAPTURE", "RENDER DESDE CÓDIGO · NO ES CAPTURA DE ESCRITORIO"), true);
      ctx.restore();
    }

    // ==================== S5 (19.35 – 23.0s): STARK NOTHING OLED + Dot-Matrix + Concentric Rings ====================
    if (sec >= 19.35 && sec < 23.15) {
      const enter = ss(sec, 19.35, 19.75), out = ss(sec, 22.45, 22.95);
      ctx.save(); ctx.globalAlpha = enter * (1 - out);
      ctx.fillStyle = "#000000"; ctx.fillRect(0, 0, W, H);
      drawConcentricRings(ctx, X, H * (V ? 0.78 : 0.79), sec, { radii: V ? [210, 320, 430] : [260, 420, 580], color: "#D71921", alpha: 0.34, tiltY: 0.16, ticks: 72 });
      drawThreadBundle(ctx, W, H, sec, { y: H * 0.56, amp: 120, strands: 25, alpha: 0.46, focus: 0.74, color: "#e5e5e5", accent: "#D71921", pulse: phase(sec, 19.4, 22.8) });
      drawTag(ctx, tr("OLED MATTE  ·  SURGICAL RED", "OLED MATE  ·  ROJO QUIRÚRGICO"), X, H * (V ? 0.09 : 0.11), "#ff5a5f", 22);
      drawDotMatrix(ctx, "NOTHING OS", X, H * (V ? 0.16 : 0.19), V ? W * 0.72 : W * 0.42, "#FFFFFF", phase(sec, 19.45, 20.4), 1);
      if (captures.nothing) { rrect(ctx, W * 0.1, H * 0.3, W * 0.8, H * 0.52, 26); ctx.drawImage(captures.nothing, W * 0.1, H * 0.3, W * 0.8, H * 0.52); }
      else {
        const s0 = WSPEC("nothing-ram", "Dark", "after"), s1 = WSPEC("nothing-weather", "Dark", "after");
        const gap = 54, sc = V ? 2.5 : min((W * 0.78 - gap) / (s0.w + s1.w), (H * 0.44) / s1.h, 3.8);
        const p0 = settle(sec, 19.65, 20.3), p1 = settle(sec, 19.8, 20.45);
        if (V) { drawW(s0, X, H * 0.44 + (1 - p0) * 40, sc, p0); drawW(s1, X, H * 0.68 + (1 - p1) * 40, sc * 0.9, p1); }
        else { const w0 = s0.w * sc, w1 = s1.w * sc, x0 = X - (w0 + w1 + gap) / 2; drawW(s0, x0 + w0 / 2, H * 0.58 + (1 - p0) * 40, sc, p0); drawW(s1, x0 + w0 + gap + w1 / 2, H * 0.58 + (1 - p1) * 40, sc, p1); }
      }
      provenanceChip(W, H, captures.nothing ? tr("REAL DESKTOP CAPTURE", "CAPTURA REAL DE ESCRITORIO") : tr("SOURCE RENDER · NOT A DESKTOP CAPTURE", "RENDER DESDE CÓDIGO · NO ES CAPTURA DE ESCRITORIO"), false);
      ctx.restore();
    }

    // ==================== S6 (22.75 – 26.2s): GALAXY BLUE — One UI Split Blocks + Floor Mirror ====================
    if (sec >= 22.75 && sec < 26.4) {
      const enter = travel(sec, 22.75, 23.35), out = ss(sec, 25.55, 26.15);
      ctx.save(); ctx.globalAlpha = clamp(enter) * (1 - out);
      if (enter < 1) { ctx.beginPath(); ctx.rect(0, 0, W * enter, H); ctx.clip(); }
      ctx.fillStyle = ramp(ctx, 0, 0, W, H, ["#040816", "#0b1e48", "#07122c"]); ctx.fillRect(0, 0, W, H);
      drawFiberField(ctx, W, H, sec, { strands: 44, speed: 1.7, strength: 0.48, colors: ["#1e40af", "#3e82ff", "#60a5fa", "#38bdf8"] });
      drawTag(ctx, tr("WHITE + GALAXY BLUE", "BLANCO + AZUL GALAXY"), X, H * (V ? 0.09 : 0.11), "#93c5fd", 21);
      drawMaskedRise(ctx, "One UI. Split.", X, H * (V ? 0.16 : 0.2), V ? 86 : 118, sec, 22.95, { maxW: W * 0.9 });
      if (captures.oneui) ctx.drawImage(captures.oneui, W * 0.08, H * 0.28, W * 0.84, H * 0.56);
      else {
        const specs = ["oneui-clock", "oneui-battery", "oneui-ram"].map(id => WSPEC(id, "Dark", "after"));
        if (V) specs.forEach((s, i) => { const p = settle(sec, 23.0 + i * 0.14, 23.65 + i * 0.14); drawW(s, X + (1 - p) * 140, H * (0.37 + i * 0.18), 2.7, p); });
        else {
          const gap = 52, sc = min((W * 0.88) / (specs.reduce((a, s) => a + s.w, 0) + gap * 2), 2.3);
          const tot = specs.reduce((a, s) => a + s.w * sc, 0) + gap * 2; let x = X - tot / 2;
          specs.forEach((s, i) => {
            const p = settle(sec, 23.0 + i * 0.14, 23.65 + i * 0.14);
            const cxW = x + (s.w * sc) / 2, cyW = H * 0.57 + (1 - p) * 48;
            // Subtle floor mirror glow reflection
            glow(ctx, cxW, cyW + s.h * sc * 0.52, s.w * sc * 0.65, "#3e82ff", 0.24 * p, 0.22);
            drawW(s, cxW, cyW, sc, p);
            x += s.w * sc + gap;
          });
        }
      }
      provenanceChip(W, H, captures.oneui ? tr("REAL DESKTOP CAPTURE", "CAPTURA REAL DE ESCRITORIO") : tr("SOURCE RENDER · NOT A DESKTOP CAPTURE", "RENDER DESDE CÓDIGO · NO ES CAPTURA DE ESCRITORIO"), false);
      ctx.restore();
    }

    // ==================== S7 (25.9 – 30.0s): FINALE ====================
    if (sec >= 25.9) {
      const p = settle(sec, 26.0, 26.95), open = travel(sec, 26.6, 27.5);
      drawThreadBundle(ctx, W, H, sec, { y: H * (V ? 0.36 : 0.39), amp: 145 * (1 - open * 0.4), alpha: p * 0.65, focus: 0.96, accent: "#38bdf8" });
      drawConcentricRings(ctx, X, H * (V ? 0.48 : 0.52), sec, { radii: [180, 270, 370], color: "#60a5fa", alpha: p * 0.22, tiltY: 0.22, ticks: 48 });
      glow(ctx, X, H * 0.4, 520, "#3e82ff", p * 0.22);
      veyraBadge(X - (V ? 0 : 372 * open), H * (V ? 0.32 : 0.40), (V ? 290 : 222) * (0.45 + 0.55 * p), p, phase(sec, 26.4, 29.4));
      layer(ctx, X + (V ? 0 : 126), V ? H * 0.50 : H * 0.40, 1, open, () => {
        drawMetallicText(ctx, "Veyra-Dots", 0, 16 * (1 - open), V ? 118 : 148, { weight: 800, tracking: -0.055, maxW: W * 0.88 });
      });
      layer(ctx, X, H * (V ? 0.62 : 0.59), 1, settle(sec, 26.85, 27.85), () => {
        drawMetallicText(ctx, tr("672 ICONS   ·   220 WIDGETS   ·   5 SUITES   ·   0 DLLs", "672 ÍCONOS   ·   220 WIDGETS   ·   5 SUITES   ·   0 DLLs"), 0, 0, V ? 22 : 26, { font: '"Cascadia Mono",Consolas,monospace', weight: 700, tracking: 0.06, color: "#cbd5e1", maxW: W * 0.92 });
      });
      layer(ctx, X, H * (V ? 0.70 : 0.68), 1, settle(sec, 27.15, 28.0), () => {
        drawMetallicText(ctx, tr("Free & open source for Windows 11.", "Gratis y de código abierto para Windows 11."), 0, 0, V ? 38 : 42, { weight: 400, tracking: -0.02, color: "#e2e8f0", maxW: W * 0.9 });
      });
      layer(ctx, X, H * (V ? 0.79 : 0.78), 1, ss(sec, 27.4, 28.1), () => {
        const bw = min(W * 0.84, 590);
        rrect(ctx, -bw / 2, -32, bw, 64, 32, "rgba(255,255,255,.08)", "rgba(125,211,252,.4)", 1.5);
        drawMetallicText(ctx, "github.com/Acourd/Veyra-Dots", 0, 1, 27, { font: '"Cascadia Mono",Consolas,monospace', weight: 600, tracking: 0.02, color: "#7dd3fc", baseline: "middle", baselineOffset: 0, maxW: bw - 36 });
      });
    }

    drawVignette(ctx, W, H, 0.28);
    drawFilmGrain(ctx, grainTile, W, H, sec, 0.2);

    let ai = 0; for (let i = 0; i < SCENES.length; i++) if (sec >= SCENES[i][0]) ai = i;
    chapBtns.forEach((b, i) => b.classList.toggle("active", i === ai));
  }

  // ------------------------------------------------------------------ 48 kHz Stereo PCM Audio (AxkernScore v1.2)
  let pcm = null, audioCtx = null, audioBuf = null, srcNode = null, masterGain = null, mediaDest = null, analyser = null, bins = null;
  function getPcm() {
    if (!pcm) pcm = S.renderScore({ bpm: BPM, duration: DURATION, sampleRate: 48000, seed: 2027, transitionTimes: [4.0, 9.4, 14.6, 19.4, 22.8, 26.0], clickTimes: CLICK_TIMES });
    return pcm;
  }
  function ensureAudio() {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        audioBuf = S.createAudioBuffer(audioCtx, getPcm());
        masterGain = audioCtx.createGain(); masterGain.gain.value = soundOn ? 0.9 : 0;
        analyser = audioCtx.createAnalyser(); analyser.fftSize = 64; bins = new Uint8Array(analyser.frequencyBinCount);
        mediaDest = audioCtx.createMediaStreamDestination();
        masterGain.connect(analyser); analyser.connect(audioCtx.destination); masterGain.connect(mediaDest);
      }
      if (audioCtx.state === "suspended" && playing) audioCtx.resume();
      return audioCtx;
    } catch { return null; }
  }
  function restartAudio(from) {
    const ac = ensureAudio(); if (!ac || !audioBuf) return;
    if (srcNode) { try { srcNode.stop(); srcNode.disconnect(); } catch {} }
    srcNode = ac.createBufferSource(); srcNode.buffer = audioBuf; srcNode.loop = true;
    srcNode.connect(masterGain); srcNode.start(0, clamp(from, 0, DURATION - 0.05));
  }
  function drawViz() {
    vctx.clearRect(0, 0, 64, 18);
    if (!analyser || !playing || !soundOn) return;
    analyser.getByteFrequencyData(bins);
    for (let i = 0; i < 16; i++) {
      const h = max(2, (bins[i] / 255) * 16);
      vctx.fillStyle = i < 5 ? "#a78bfa" : i < 11 ? "#3e82ff" : "#38bdf8";
      vctx.fillRect(i * 4 + 1, 17 - h, 2.5, h);
    }
  }

  function applyAspect() { canvas.width = aspect === "16:9" ? 1920 : 1080; canvas.height = aspect === "16:9" ? 1080 : 1920; btnAspect.textContent = aspect; }
  function frame(now) {
    const dt = min(0.05, (now - lastTs) / 1000); lastTs = now;
    if (playing) { t += dt; if (t >= DURATION) t = 0; scrubber.value = Math.round(t * 1000); }
    timeLbl.textContent = `${t.toFixed(1).padStart(4, "0")} / ${DURATION.toFixed(1)}s`;
    drawViz(); draw(t); requestAnimationFrame(frame);
  }
  btnPlay.addEventListener("click", () => { playing = !playing; btnPlay.textContent = playing ? "Pause" : "Play"; if (!srcNode && playing && soundOn) restartAudio(t); else if (audioCtx) (playing ? audioCtx.resume() : audioCtx.suspend()); });
  btnRestart.addEventListener("click", () => { t = 0; playing = true; btnPlay.textContent = "Pause"; if (soundOn) restartAudio(0); });
  btnLang.addEventListener("click", () => { lang = lang === "EN" ? "ES" : "EN"; btnLang.textContent = lang === "EN" ? "EN / ES" : "ES / EN"; syncChapLabels(); });
  btnSound.addEventListener("click", () => { soundOn = !soundOn; btnSound.textContent = soundOn ? "Sound: ON" : "Sound: OFF"; if (soundOn && !srcNode) restartAudio(t); if (masterGain) masterGain.gain.value = soundOn ? 0.9 : 0; });
  btnAspect.addEventListener("click", () => { aspect = aspect === "16:9" ? "9:16" : "16:9"; applyAspect(); });
  scrubber.addEventListener("input", () => { t = Number(scrubber.value) / 1000; if (audioCtx && soundOn) restartAudio(t); });
  document.addEventListener("pointerdown", () => { if (!srcNode && soundOn && playing) { restartAudio(t); const a = S.auditPcm(getPcm()); statusEl.textContent = `48 kHz Stereo PCM live (peak ${a.peak}, RMS ${a.rmsDb} dB). Powered by AxkernCinema v1.2 + AxkernScore v1.2.`; } }, { once: true });

  function assignCapture(slot, file) {
    const im = new Image(); im.onload = () => { captures[slot] = im; }; im.src = URL.createObjectURL(file);
    const inp = document.querySelector(`input[data-slot="${slot}"]`); if (inp) inp.parentElement.classList.add("loaded");
    statusEl.textContent = `Loaded real capture [${slot}]: ${file.name}`;
  }
  document.querySelectorAll("input[data-slot]").forEach(i => i.addEventListener("change", e => { const f = e.target.files[0]; if (f) assignCapture(i.dataset.slot, f); }));
  stageWrap.addEventListener("dragover", e => { e.preventDefault(); stageWrap.classList.add("dragover"); });
  stageWrap.addEventListener("dragleave", () => stageWrap.classList.remove("dragover"));
  stageWrap.addEventListener("drop", e => { e.preventDefault(); stageWrap.classList.remove("dragover"); Array.from(e.dataTransfer.files || []).filter(f => f.type.startsWith("image/")).forEach(f => { const n = f.name.toLowerCase(); assignCapture(/nothing|oled|chalk/.test(n) ? "nothing" : /one|galaxy|samsung/.test(n) ? "oneui" : "glass", f); }); });

  btnExport.addEventListener("click", () => {
    try {
      const ac = ensureAudio(); if (!ac) throw new Error("WebAudio unavailable");
      const tracks = [...canvas.captureStream(60).getVideoTracks(), ...mediaDest.stream.getAudioTracks()];
      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus") ? "video/webm;codecs=vp9,opus" : "video/webm";
      const rec = new MediaRecorder(new MediaStream(tracks), { mimeType: mime, videoBitsPerSecond: 18e6 }), chunks = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(chunks, { type: "video/webm" }));
        a.download = `veyra-dots-chapter2-cinema-cut6-${aspect.replace(":", "x")}-${lang.toLowerCase()}.webm`; a.click();
        btnExport.classList.remove("recording"); btnExport.textContent = "Export 60fps + Audio (.webm)"; statusEl.textContent = `Exported (${mime}) with 48 kHz stereo PCM audio.`;
      };
      t = 0; playing = true; btnPlay.textContent = "Pause"; soundOn = true; masterGain.gain.value = 0.9; restartAudio(0);
      btnExport.classList.add("recording"); btnExport.textContent = "Recording 30s…"; statusEl.textContent = "Recording 60fps + 48 kHz stereo PCM — keep tab visible…";
      rec.start(); setTimeout(() => { if (rec.state === "recording") rec.stop(); }, DURATION * 1000 + 300);
    } catch (err) { statusEl.textContent = "Export error: " + err.message; }
  });

  applyAspect(); syncChapLabels();
  ready.then(() => {
    const sheet = Q.get("sheet");
    if (sheet) {
      const times = sheet.split(",").map(Number), cols = +(Q.get("cols") || 2), tw = 1800 / cols, th = tw * (aspect === "16:9" ? 9 / 16 : 16 / 9);
      const sc = document.createElement("canvas"); sc.id = "sheet"; sc.width = cols * tw; sc.height = Math.ceil(times.length / cols) * th; const sx = sc.getContext("2d");
      times.forEach((s, i) => { draw(s); sx.drawImage(canvas, (i % cols) * tw, Math.floor(i / cols) * th, tw - 4, th - 4); sx.fillStyle = "#f0f"; sx.font = "16px Consolas"; sx.fillText(s.toFixed(2) + "s", (i % cols) * tw + 8, Math.floor(i / cols) * th + 20); });
      document.body.innerHTML = ""; document.body.appendChild(sc); sc.style.width = "100%"; window.__sheetDone = true; return;
    }
    lastTs = performance.now(); requestAnimationFrame(frame);
  });
})();
