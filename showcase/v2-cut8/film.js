/* Veyra-Dots · Chapter II — Director's Cut (v2-cut8)
 * 24s · 6 tight zero-filler acts · 60fps · 16:9 & 9:16 · EN / ES · 48kHz Stereo AxkernScore
 * Uses 100% real project 256×256 PNG icons & parsed Rainmeter widget specs from ../v2-improved/
 * Uses hardened AxkernCinema v1.2 primitives (drawIsoPrism, drawGlassPillRow, threads, smoked glass, silk paper).
 */
(function () {
  'use strict';

  const C = window.AxkernCinema;
  const SCORE = window.AxkernScore;
  const DATA = window.VEYRA_IMPROVED || { widgets: {}, icons: {}, apps: [] };
  const DRAW_W = window.VeyraWidgets && window.VeyraWidgets.drawWidget;

  const { sin, cos, min, max, PI, floor } = Math;
  const {
    clamp, phase, mix, ss, settle, travel,
    hexRgba, ramp, layer, rrect, glow,
    drawVoidBackdrop, createEditorialPaper, drawPaperDrift,
    drawFiberField, drawThreadBundle,
    drawSmokedGlass, drawIsoPrism, drawGlassPillRow,
    drawMetallicText, drawMaskedRise, drawTag,
    drawDiagonalWipe, drawVignette,
    drawDotMatrix, drawVectorCursor, drawConcentricRings,
    createGrainTile, drawFilmGrain
  } = C;

  const DURATION = 28.0;
  const TRANSITIONS = [3.5, 8.0, 13.0, 17.0, 20.5, 24.5];
  const CLICKS = [5.15, 6.45, 10.6];

  const ACTS = [
    [0.0, 'Hook', 'Inicio'],
    [3.5, '672 Icons', '672 Íconos'],
    [8.0, 'Glass V1→V2', 'Glass V1→V2'],
    [13.0, 'Nothing OS', 'Nothing OS'],
    [17.0, 'One UI', 'One UI'],
    [20.5, 'Real Desktops', 'Escritorios'],
    [24.5, 'Veyra-Dots', 'Veyra-Dots']
  ];

  const PACKS = [
    { key: 'oneuiDark', label: 'One UI · OLED Dark' },
    { key: 'glass', label: 'Glass · Frosted Ice' },
    { key: 'macos', label: 'macOS · Sequoia' },
    { key: 'nothing', label: 'Nothing · Mono' },
    { key: 'm3', label: 'Material You · Pastel' },
    { key: 'glassLight', label: 'Glass · Light' },
    { key: 'oneui', label: 'One UI · Vibrant' },
    { key: 'nothingChalk', label: 'Nothing · Chalk' }
  ];

  const APP_ORDER = ['chrome', 'spotify', 'youtube', 'chatgpt', 'gemini', 'claude', 'vscode', 'github', 'discord', 'figma'];

  // Elements
  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const vizCanvas = document.getElementById('viz');
  const vizCtx = vizCanvas.getContext('2d');
  const btnPlay = document.getElementById('btnPlay');
  const btnRestart = document.getElementById('btnRestart');
  const btnAspect = document.getElementById('btnAspect');
  const btnLang = document.getElementById('btnLang');
  const btnSound = document.getElementById('btnSound');
  const btnExport = document.getElementById('btnExport');
  const scrubber = document.getElementById('scrubber');
  const timeLbl = document.getElementById('timeLbl');
  const chapterBar = document.getElementById('chapterBar');
  const statusEl = document.getElementById('status');

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 'EN';
  let aspect = '16:9';
  let soundOn = true;
  let playing = !reducedMotion;
  let sec = 0;
  let lastTs = null;
  let audioCtx = null;
  let audioBuf = null;
  let audioSrc = null;
  let analyser = null;
  let freqData = null;

  const tr = (en, es) => (lang === 'ES' ? es : en);

  // Preload real 256×256 PNG icon images from ../v2-improved/assets.generated.js
  const imgCache = {};
  PACKS.forEach(p => {
    const packMap = DATA.icons && DATA.icons[p.key];
    if (!packMap) return;
    imgCache[p.key] = {};
    APP_ORDER.forEach(app => {
      const uri = packMap[app];
      if (!uri) return;
      const im = new Image();
      im.onload = () => { if (!playing) draw(); };
      im.src = uri;
      imgCache[p.key][app] = im;
    });
  });

  // Preload real Windows 11 desktop captures (Material You & macOS)
  const DESKTOPS = {
    m3: { label: 'Material You · Amber Dark', img: new Image() },
    macos: { label: 'macOS · Graphite Dark', img: new Image() }
  };
  DESKTOPS.m3.img.onload = () => { if (!playing) draw(); };
  DESKTOPS.macos.img.onload = () => { if (!playing) draw(); };
  DESKTOPS.m3.img.src = '../material-you-amber-dark.jpg';
  DESKTOPS.macos.img.src = '../macos-graphite-dark.png';

  // Cached procedural offscreen assets
  const grainTile = createGrainTile((w, h) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }, 128, 8421);

  let paperCache = null;
  let paperKey = '';
  function getPaper(W, H) {
    const key = W + 'x' + H;
    if (!paperCache || paperKey !== key) {
      paperCache = createEditorialPaper((w, h) => {
        const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
      }, W, H, ['#faf9ff', '#eae6ff', '#d6e3ff', '#f3f6ff']);
      paperKey = key;
    }
    return paperCache;
  }

  function widgetSpec(id, mode, variant) {
    const w = DATA.widgets && DATA.widgets[id];
    if (!w || !w.modes) return null;
    const m = w.modes[mode] || w.modes.Dark || Object.values(w.modes)[0];
    if (!m) return null;
    // Never silently substitute before<->after when an explicit variant is requested
    if (variant) return Object.prototype.hasOwnProperty.call(m, variant) ? m[variant] : null;
    return m.after || m.before || null;
  }

  function drawW(spec, cx, cy, sc, alpha) {
    if (!spec || !DRAW_W) return;
    DRAW_W(ctx, spec, cx - (spec.w * sc) / 2, cy - (spec.h * sc) / 2, sc, alpha);
  }

  function provenancePill(W, H, text, isLight) {
    const size = W > H ? 15 : 17;
    const y = H * (W > H ? 0.935 : 0.925);
    const padX = 44;
    ctx.save();
    try {
      ctx.font = `700 ${size}px "Cascadia Mono", Consolas, monospace`;
      if (ctx.letterSpacing !== undefined) ctx.letterSpacing = `${size * 0.06}px`;
      const tw = ctx.measureText(text).width;
      const bw = Math.min(W * 0.9, tw + padX * 2);
      const bh = size + 18;
      rrect(ctx, W / 2 - bw / 2, y - bh / 2, bw, bh, bh / 2,
        isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.07)',
        isLight ? 'rgba(15,23,42,0.18)' : 'rgba(255,255,255,0.16)', 1.2);
      drawTag(ctx, text, W / 2, y + 1, isLight ? '#334155' : '#cbd5e1', size, 'center', 0.06);
    } finally {
      ctx.restore();
    }
  }

  function drawVeyraMark(cx, cy, s, alpha) {
    if (alpha <= 0.005) return;
    layer(ctx, cx, cy, 1, alpha, () => {
      const r = s * 0.22;
      rrect(ctx, -s / 2, -s / 2, s, s, r, ramp(ctx, -s / 2, -s / 2, s / 2, s / 2, ['#2b3146', '#111420', '#090b12']), ramp(ctx, -s / 2, -s / 2, s / 2, s / 2, ['#e2e8f0', '#475569', '#94a3b8']), 2.2);
      ctx.beginPath();
      ctx.moveTo(-s * 0.24, -s * 0.20);
      ctx.lineTo(0, s * 0.24);
      ctx.lineTo(s * 0.24, -s * 0.20);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = s * 0.085;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -s * 0.16, s * 0.068, 0, PI * 2);
      ctx.fillStyle = '#ff5a5f';
      ctx.fill();
    });
  }

  // Chapter buttons
  const chapBtns = ACTS.map((a, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chap';
    b.textContent = a[1];
    b.addEventListener('click', () => {
      sec = a[0] + 0.01;
      draw();
      if (soundOn && playing) startAudioAt(sec);
    });
    chapterBar.appendChild(b);
    return b;
  });

  function updateChapLabels() {
    chapBtns.forEach((b, i) => { b.textContent = tr(ACTS[i][1], ACTS[i][2]); });
  }

  // Audio (AxkernScore 48kHz stereo PCM)
  function stopAudio() {
    if (audioSrc) {
      try { audioSrc.stop(); } catch (_) {}
      audioSrc.disconnect();
      audioSrc = null;
    }
  }

  function ensureAudio() {
    if (!SCORE) return false;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      audioCtx = new AC();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      freqData = new Uint8Array(analyser.frequencyBinCount);
      analyser.connect(audioCtx.destination);
    }
    if (!audioBuf) {
      const pcm = SCORE.renderScore({
        bpm: 120,
        duration: DURATION,
        sampleRate: 48000,
        transitionTimes: TRANSITIONS,
        clickTimes: CLICKS
      });
      audioBuf = SCORE.createAudioBuffer(audioCtx, pcm);
    }
    return true;
  }

  function startAudioAt(offsetSec) {
    stopAudio();
    if (!soundOn || !playing || !ensureAudio()) return;
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    audioSrc = audioCtx.createBufferSource();
    audioSrc.buffer = audioBuf;
    audioSrc.loop = true;
    audioSrc.connect(analyser);
    audioSrc.start(0, clamp(offsetSec, 0, DURATION - 0.05));
  }

  function drawViz() {
    vizCtx.clearRect(0, 0, 64, 18);
    if (!analyser || !freqData || !soundOn || !playing) {
      vizCtx.fillStyle = 'rgba(148,163,184,0.35)';
      for (let i = 0; i < 12; i++) vizCtx.fillRect(4 + i * 5, 14, 3, 2);
      return;
    }
    analyser.getByteFrequencyData(freqData);
    for (let i = 0; i < 12; i++) {
      const v = freqData[i * 2] / 255;
      const h = max(2, Math.round(v * 15));
      vizCtx.fillStyle = i > 8 ? '#38bdf8' : '#818cf8';
      vizCtx.fillRect(4 + i * 5, 16 - h, 3, h);
    }
  }

  // ==================== MAIN 60FPS RENDERER ====================
  function draw() {
    const V = aspect === '9:16';
    const W = V ? 1080 : 1920;
    const H = V ? 1920 : 1080;
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const X = W / 2;
    const animT = reducedMotion ? 1.8 : sec;

    // --------------------------------------------------------- ACT 1 (0.0 – 3.5s): VOID HOOK
    if (sec < 3.65) {
      const fold = travel(sec, 1.45, 2.15);
      const exit = travel(sec, 3.05, 3.65);
      drawVoidBackdrop(ctx, W, H, animT, { bg: '#07090e', keyColor: '#dce6ff', rimColor: '#6366f1', gridStep: 96, gridAlpha: 0.045 });
      drawThreadBundle(ctx, W, H, animT, { y: H * 0.54, amp: V ? 250 : 185, alpha: 0.85 * (1 - exit), pulse: phase(sec, 0, 3.5), focus: fold, accent: '#38bdf8' });

      drawTag(ctx, tr('VEYRA-DOTS  ·  CHAPTER II', 'VEYRA-DOTS  ·  CAPÍTULO II'), X, H * (V ? 0.10 : 0.11), 'rgba(219,234,254,0.92)', V ? 24 : 22);
      drawMaskedRise(ctx, tr('Your desktop. Rebuilt.', 'Tu escritorio. Rehecho.'), X, H * (V ? 0.19 : 0.22), V ? 88 : 112, sec, 0.05, { alpha: 1 - exit, maxW: W * 0.9 });

      if (fold < 0.95) {
        layer(ctx, 0, 0, 1, (1 - ss(sec, 1.55, 2.05)) * (1 - exit), () => {
          drawGlassPillRow(ctx, ['Material You', 'One UI', 'macOS', 'Nothing', 'Glass'], X, H * (V ? 0.56 : 0.58), animT, {
            pillW: V ? 185 : 228, pillH: V ? 70 : 80, gap: V ? 14 : 26, accent: '#38bdf8', waveAmp: 22
          });
        });
      }
      if (fold > 0.05) {
        const pop = settle(sec, 1.65, 2.45);
        layer(ctx, 0, 0, 1, pop * (1 - exit), () => {
          drawIsoPrism(ctx, X, H * (V ? 0.54 : 0.58), min(W, H) * (V ? 0.25 : 0.24), animT, { accent: '#6366f1', layers: 3 });
          drawVeyraMark(X, H * (V ? 0.54 : 0.58) - min(W, H) * 0.055, V ? 104 : 92, pop * 0.92);
        });
      }
      provenancePill(W, H, tr('5 SUITES  ·  672 ICONS  ·  220 WIDGETS  ·  0 DLLs', '5 SUITES  ·  672 ÍCONOS  ·  220 WIDGETS  ·  0 DLLs'), false);
    }

    // --------------------------------------------------------- ACT 2 (3.5 – 8.0s): EDITORIAL SILK PAPER — 672 REAL PNG ICONS
    if (sec >= 3.4 && sec < 8.15) {
      const enter = travel(sec, 3.4, 3.95);
      const exit = ss(sec, 7.65, 8.15);
      ctx.save();
      try {
        if (enter < 1) { ctx.beginPath(); ctx.rect(0, (1 - enter) * H, W, H); ctx.clip(); }
        ctx.globalAlpha = 1 - exit;
        drawPaperDrift(ctx, getPaper(W, H), W, H, animT);

        const lt = max(0, sec - 3.5);
        const slot = 4.2 / PACKS.length;
        const pIdx = min(PACKS.length - 1, floor(lt / slot));
        const pack = PACKS[pIdx];

        drawTag(ctx, tr('672 REAL 256×256 PNG ICONS  ·  8 PACKS', '672 ÍCONOS PNG REALES 256×256  ·  8 PAQUETES'), X, H * (V ? 0.095 : 0.105), '#3730a3', V ? 22 : 21);
        drawMaskedRise(ctx, tr('Eight real skins.', 'Ocho pieles reales.'), X, H * (V ? 0.175 : 0.205), V ? 88 : 112, sec, 3.55, {
          gradient: ['#0f172a', '#1e293b', '#334155'], maxW: W * 0.9
        });

        // Curved 3D icon parade using REAL loaded PNGs
        const nShow = V ? 5 : 7;
        const centerIdx = Math.floor(nShow / 2);
        const gap = V ? 164 : 186;
        const baseY = H * (V ? 0.50 : 0.54);
        const imgs = imgCache[pack.key] || {};
        for (let i = 0; i < nShow; i++) {
          const offset = i - centerIdx;
          const dist = Math.abs(offset);
          const appName = APP_ORDER[(i + pIdx) % APP_ORDER.length];
          const im = imgs[appName];
          const sc = mix(V ? 1.08 : 1.15, 0.72, clamp(dist / centerIdx));
          const sz = (V ? 158 : 168) * sc;
          const ix = X + offset * gap;
          const iy = baseY + dist * dist * (V ? 18 : 14);
          const a = mix(1, 0.42, clamp(dist / (centerIdx + 0.5)));
          layer(ctx, ix, iy, 1, a, () => {
            if (dist === 0) glow(ctx, 0, sz * 0.1, sz * 1.15, '#4f46e5', 0.22, 0.8);
            if (im && im.complete && im.naturalWidth > 0) {
              ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz);
            } else {
              rrect(ctx, -sz / 2, -sz / 2, sz, sz, sz * 0.24, '#e2e8f0', '#94a3b8', 2);
            }
          });
        }

        // Pack name badge below carousel (dynamically measured width)
        const badgeText = `${String(pIdx + 1).padStart(2, '0')} / 08  ·  ${pack.label}`;
        const badgeY = baseY + (V ? 195 : 178);
        const badgeSize = V ? 21 : 20;
        ctx.save();
        try {
          ctx.font = `700 ${badgeSize}px "Cascadia Mono", Consolas, monospace`;
          if (ctx.letterSpacing !== undefined) ctx.letterSpacing = `${badgeSize * 0.04}px`;
          const btw = ctx.measureText(badgeText).width;
          const bw = min(W * 0.88, max(360, btw + 64));
          rrect(ctx, X - bw / 2, badgeY - 28, bw, 56, 28, 'rgba(15,23,42,0.09)', 'rgba(15,23,42,0.18)', 1.4);
          drawTag(ctx, badgeText, X, badgeY + 1, '#0f172a', badgeSize, 'center', 0.04);
        } finally {
          ctx.restore();
        }

        // Vector cursor clicking across skins
        drawVectorCursor(ctx, X + 22, baseY + 18, sec, 5.15, { scale: 0.9, offsetX: 160, offsetY: 130 });
        drawVectorCursor(ctx, X + 18, baseY + 12, sec, 6.45, { scale: 0.9, offsetX: -150, offsetY: 120 });

        provenancePill(W, H, tr('REAL PROJECT PNG ASSETS  ·  84 DAILY APPS PER PACK', 'PNG REALES DEL PROYECTO  ·  84 APPS POR PAQUETE'), true);
      } finally {
        ctx.restore();
      }
    }

    // --------------------------------------------------------- ACT 3 (8.0 – 13.0s): GLASS V1 → V2 (UNIFIED WIPE)
    if (sec >= 7.9 && sec < 13.15) {
      const enter = travel(sec, 7.9, 8.45);
      const exit = ss(sec, 12.6, 13.15);
      ctx.save();
      try {
        ctx.globalAlpha = clamp(enter) * (1 - exit);
        drawVoidBackdrop(ctx, W, H, animT, { bg: '#070a12', keyColor: '#dceafe', rimColor: '#38bdf8', gridStep: 92, gridAlpha: 0.04 });
        drawFiberField(ctx, W, H, animT, { strands: 40, strength: 0.52, cy: H * 0.56, colors: ['#0284c7', '#38bdf8', '#818cf8', '#2dd4bf'] });

        // Protected header band (never clipped by stage wipe)
        drawTag(ctx, tr('GLASSZEN  ·  DIRECT2D V1 → V2', 'GLASSZEN  ·  DIRECT2D V1 → V2'), X, H * (V ? 0.095 : 0.105), '#7dd3fc', V ? 22 : 21);
        drawMaskedRise(ctx, tr('Rebuilt in glass.', 'Reconstruido en cristal.'), X, H * (V ? 0.175 : 0.205), V ? 86 : 112, sec, 8.05, { maxW: W * 0.9 });

        // Stage wipe clipped STRICTLY below headerBand (0.27*H)
        const stageTop = Math.round(H * 0.27);
        const stageBot = Math.round(H * 0.87);
        const wipeP = clamp((sec - 9.4) / 1.45);
        const splitX = mix(W * 0.12, W * 0.88, ss(wipeP, 0, 1));

        const gBatBefore = widgetSpec('glass-battery', 'Dark', 'before');
        const gBatAfter = widgetSpec('glass-battery', 'Dark', 'after');
        const gWeaBefore = widgetSpec('glass-weather', 'Dark', 'before');
        const gWeaAfter = widgetSpec('glass-weather', 'Dark', 'after');
        const gRamBefore = widgetSpec('glass-ram', 'Dark', 'before');
        const gRamAfter = widgetSpec('glass-ram', 'Dark', 'after');

        const renderGlassRow = (which) => {
          const bSpec = which === 'after' ? gBatAfter : gBatBefore;
          const wSpec = which === 'after' ? gWeaAfter : gWeaBefore;
          const rSpec = which === 'after' ? gRamAfter : gRamBefore;
          if (V) {
            if (bSpec) drawW(bSpec, X, H * 0.365, 1.95, 1);
            if (wSpec) drawW(wSpec, X, H * 0.575, 1.65, 1);
            if (rSpec) drawW(rSpec, X, H * 0.785, 1.95, 1);
          } else {
            const list = [
              bSpec ? { sp: bSpec, sc: 2.05 } : null,
              wSpec ? { sp: wSpec, sc: 1.78 } : null,
              rSpec ? { sp: rSpec, sc: 2.05 } : null
            ].filter(Boolean);
            const gap = 58;
            const totalW = list.reduce((acc, it) => acc + it.sp.w * it.sc, 0) + gap * Math.max(0, list.length - 1);
            let curX = X - totalW / 2;
            list.forEach(it => {
              const ww = it.sp.w * it.sc;
              drawW(it.sp, curX + ww / 2, H * 0.525, it.sc, 1);
              curX += ww + gap;
            });
          }
        };

        ctx.save();
        try {
          ctx.beginPath(); ctx.rect(0, stageTop, W, stageBot - stageTop); ctx.clip();
          // Right side: BEFORE V1
          ctx.save();
          try {
            ctx.beginPath(); ctx.rect(splitX, stageTop, W - splitX, stageBot - stageTop); ctx.clip();
            renderGlassRow('before');
          } finally { ctx.restore(); }
          // Left side: AFTER V2
          ctx.save();
          try {
            ctx.beginPath(); ctx.rect(0, stageTop, splitX, stageBot - stageTop); ctx.clip();
            renderGlassRow('after');
          } finally { ctx.restore(); }
          // Glowing cyan laser divider
          if (sec >= 9.35 && sec <= 11.4) {
            glow(ctx, splitX, H * 0.56, 85, '#38bdf8', 0.42, 0.25);
            ctx.fillStyle = '#e0f2fe';
            ctx.fillRect(splitX - 2, stageTop + 20, 4, stageBot - stageTop - 40);
          }
        } finally {
          ctx.restore();
        }

        // Clean BEFORE / NOW tag below stage with generous clearance below tall weather card
        drawTag(ctx, sec < 10.1 ? tr('BEFORE · V1', 'ANTES · V1') : tr('NOW · V2  (LOCAL DEV)', 'AHORA · V2  (DEV LOCAL)'), X, H * (V ? 0.875 : 0.855), sec < 10.1 ? '#94a3b8' : '#7dd3fc', 20);
        if (sec >= 8.0 && sec <= 8.55) {
          ctx.save();
          ctx.beginPath(); ctx.rect(0, stageTop, W, stageBot - stageTop); ctx.clip();
          drawDiagonalWipe(ctx, W, H, phase(sec, 8.0, 8.55), ['#38bdf8', '#f0f9ff']);
          ctx.restore();
        }
        provenancePill(W, H, tr('SOURCE RENDER · PARSED FROM REAL .INI  ·  ILLUSTRATIVE READINGS', 'RENDER DESDE .INI REAL  ·  LECTURAS ILUSTRATIVAS'), false);
      } finally {
        ctx.restore();
      }
    }

    // --------------------------------------------------------- ACT 4 (13.0 – 17.0s): NOTHING OS — PURE OLED BLACK
    if (sec >= 12.9 && sec < 17.15) {
      const enter = ss(sec, 12.9, 13.3);
      const exit = ss(sec, 16.65, 17.15);
      ctx.save();
      try {
        ctx.globalAlpha = enter * (1 - exit);
        ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H);
        drawConcentricRings(ctx, X, H * (V ? 0.72 : 0.74), animT, { radii: V ? [200, 310, 420] : [250, 390, 540], color: '#ff3b30', alpha: 0.34, tiltY: 0.16, ticks: 72 });
        drawThreadBundle(ctx, W, H, animT, { y: H * 0.56, amp: 115, strands: 24, alpha: 0.42, focus: 0.72, color: '#e5e5e5', accent: '#ff3b30', pulse: phase(sec, 13.0, 17.0) });

        drawTag(ctx, tr('OLED MATTE  ·  SURGICAL RED', 'OLED MATE  ·  ROJO QUIRÚRGICO'), X, H * (V ? 0.095 : 0.105), '#ff5a5f', V ? 23 : 22);
        drawDotMatrix(ctx, 'NOTHING OS', X, H * (V ? 0.175 : 0.205), V ? W * 0.74 : W * 0.44, '#ffffff', phase(sec, 13.05, 13.95), 1);

        const n0 = widgetSpec('nothing-ram', 'Dark', 'after');
        const n1 = widgetSpec('nothing-weather', 'Dark', 'after');
        const p0 = settle(sec, 13.35, 14.05);
        const p1 = settle(sec, 13.5, 14.2);
        if (V) {
          if (n0) drawW(n0, X, H * 0.45 + (1 - p0) * 36, 2.55, p0);
          if (n1) drawW(n1, X, H * 0.68 + (1 - p1) * 36, 2.35, p1);
        } else {
          if (n0) drawW(n0, X - 290, H * 0.57 + (1 - p0) * 38, 2.95, p0);
          if (n1) drawW(n1, X + 290, H * 0.57 + (1 - p1) * 38, 2.95, p1);
        }
        provenancePill(W, H, tr('SOURCE RENDER · NOT A DESKTOP CAPTURE', 'RENDER DESDE CÓDIGO  ·  NO ES CAPTURA DE ESCRITORIO'), false);
      } finally {
        ctx.restore();
      }
    }

    // --------------------------------------------------------- ACT 5 (17.0 – 20.5s): ONE UI — SPLIT EXPRESSIVE (GALAXY BLUE)
    if (sec >= 16.9 && sec < 20.65) {
      const enter = travel(sec, 16.9, 17.45);
      const exit = ss(sec, 20.15, 20.65);
      ctx.save();
      try {
        ctx.globalAlpha = clamp(enter) * (1 - exit);
        ctx.fillStyle = ramp(ctx, 0, 0, W, H, ['#040818', '#0e2458', '#081533']);
        ctx.fillRect(0, 0, W, H);
        drawFiberField(ctx, W, H, animT, { strands: 44, speed: 1.6, strength: 0.46, colors: ['#1d4ed8', '#3e82ff', '#60a5fa', '#38bdf8'] });

        drawTag(ctx, tr('GALAXY BLUE  ·  SPLIT BLOCKS', 'AZUL GALAXY  ·  BLOQUES DIVIDIDOS'), X, H * (V ? 0.095 : 0.105), '#93c5fd', V ? 23 : 22);
        drawMaskedRise(ctx, 'One UI. Split.', X, H * (V ? 0.175 : 0.205), V ? 88 : 114, sec, 17.05, { maxW: W * 0.9 });

        const specs = ['oneui-clock', 'oneui-battery', 'oneui-ram'].map(id => widgetSpec(id, 'Dark', 'after')).filter(Boolean);
        if (V) {
          specs.forEach((sp, i) => {
            const p = settle(sec, 17.25 + i * 0.12, 17.85 + i * 0.12);
            const cyW = H * (0.37 + i * 0.185) + (1 - p) * 28;
            glow(ctx, X, cyW + 70, 200, '#3e82ff', 0.22 * p, 0.35);
            drawW(sp, X, cyW, min(2.35, (W * 0.84) / sp.w), p);
          });
        } else {
          // Exact flexbox-style width calculation — zero horizontal overlap guaranteed
          const gap = 52;
          const rawSum = specs.reduce((acc, sp) => acc + sp.w, 0);
          const scW = min((W * 0.88 - gap * Math.max(0, specs.length - 1)) / Math.max(1, rawSum), 1.95);
          const totalW = rawSum * scW + gap * Math.max(0, specs.length - 1);
          let curX = X - totalW / 2;
          specs.forEach((sp, i) => {
            const p = settle(sec, 17.25 + i * 0.12, 17.85 + i * 0.12);
            const ww = sp.w * scW;
            const cxW = curX + ww / 2;
            const cyW = H * 0.56 + (1 - p) * 44;
            glow(ctx, cxW, cyW + 80, ww * 0.55, '#3e82ff', 0.24 * p, 0.35);
            drawW(sp, cxW, cyW, scW, p);
            curX += ww + gap;
          });
        }
        provenancePill(W, H, tr('SOURCE RENDER · ONEUIZEN SUITE (63 WIDGETS)', 'RENDER DESDE CÓDIGO · SUITE ONEUIZEN (63 WIDGETS)'), false);
      } finally {
        ctx.restore();
      }
    }

    // --------------------------------------------------------- ACT 6 (20.5 – 24.5s): REAL WINDOWS 11 DESKTOPS (Material You + macOS)
    if (sec >= 20.4 && sec < 24.65) {
      const enter = travel(sec, 20.4, 20.95);
      const exit = ss(sec, 24.15, 24.65);
      ctx.save();
      try {
        ctx.globalAlpha = clamp(enter) * (1 - exit);
        drawPaperDrift(ctx, getPaper(W, H), W, H, animT);

        drawTag(ctx, tr('REAL WINDOWS 11 CAPTURES  ·  TWO MORE SUITES', 'CAPTURAS REALES DE WINDOWS 11  ·  DOS SUITES MÁS'), X, H * (V ? 0.095 : 0.10), '#3730a3', V ? 20 : 21);
        drawMaskedRise(ctx, tr('Live on desktop.', 'Real en escritorio.'), X, H * (V ? 0.165 : 0.195), V ? 84 : 108, sec, 20.55, {
          gradient: ['#0f172a', '#1e293b', '#334155'], maxW: W * 0.9
        });

        const cards = [
          { key: 'm3', tag: 'MATERIAL YOU · AMBER DARK', p: settle(sec, 20.75, 21.45) },
          { key: 'macos', tag: 'MACOS · GRAPHITE DARK', p: settle(sec, 20.95, 21.65) }
        ];
        const drawCap = (item, cx, cy, cw, ch) => {
          layer(ctx, cx, cy + (1 - item.p) * 42, 0.94 + 0.06 * item.p, item.p, () => {
            glow(ctx, 0, ch * 0.18, cw * 0.62, '#1e293b', 0.24, 0.55);
            const r = 18;
            ctx.save();
            try {
              ctx.beginPath(); ctx.roundRect(-cw / 2, -ch / 2, cw, ch, r); ctx.clip();
              const im = DESKTOPS[item.key].img;
              if (im.complete && im.naturalWidth > 0) {
                // Cover fit cleanly without stretching
                const scale = max(cw / im.naturalWidth, ch / im.naturalHeight);
                const dw = im.naturalWidth * scale, dh = im.naturalHeight * scale;
                ctx.drawImage(im, -dw / 2, -dh / 2, dw, dh);
              } else {
                ctx.fillStyle = '#1e293b'; ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
              }
            } finally { ctx.restore(); }
            rrect(ctx, -cw / 2, -ch / 2, cw, ch, r, null, 'rgba(15,23,42,0.32)', 2.4);
            drawTag(ctx, item.tag, 0, ch / 2 + 28, '#1e293b', V ? 18 : 17, 'center', 0.06);
          });
        };

        if (V) {
          const cw = min(W * 0.84, 860), ch = cw * (9 / 16);
          drawCap(cards[0], X, H * 0.39, cw, ch);
          drawCap(cards[1], X, H * 0.70, cw, ch);
        } else {
          const gap = 54, cw = min((W * 0.88 - gap) / 2, 780), ch = cw * (9 / 16);
          drawCap(cards[0], X - cw / 2 - gap / 2, H * 0.54, cw, ch);
          drawCap(cards[1], X + cw / 2 + gap / 2, H * 0.54, cw, ch);
        }
        provenancePill(W, H, tr('REAL DESKTOP CAPTURE  ·  NOT A SOURCE RENDER', 'CAPTURA REAL DE ESCRITORIO  ·  NO ES RENDER DESDE CÓDIGO'), true);
      } finally {
        ctx.restore();
      }
    }

    // --------------------------------------------------------- ACT 7 (24.5 – 28.0s): FINALE — CONVERGENCE
    if (sec >= 24.4) {
      const p = settle(sec, 24.55, 25.4);
      const open = travel(sec, 25.0, 25.85);
      drawVoidBackdrop(ctx, W, H, animT, { bg: '#07090e', keyColor: '#dce6ff', rimColor: '#6366f1', gridStep: 96, gridAlpha: 0.04 });
      drawThreadBundle(ctx, W, H, animT, { y: H * 0.42, amp: 135 * (1 - open * 0.35), alpha: 0.65 * p, focus: 0.94, accent: '#38bdf8' });
      drawConcentricRings(ctx, X, H * (V ? 0.48 : 0.52), animT, { radii: [180, 270, 380], color: '#60a5fa', alpha: 0.22 * p, tiltY: 0.22, ticks: 48 });

      layer(ctx, X, H * (V ? 0.31 : 0.32), 1, p, () => {
        drawIsoPrism(ctx, 0, 0, min(W, H) * (V ? 0.16 : 0.145), animT, { accent: '#6366f1', layers: 3 });
        drawVeyraMark(0, -min(W, H) * 0.032, V ? 74 : 66, p);
      });
      layer(ctx, X, H * (V ? 0.52 : 0.555), 1, open, () => {
        drawMetallicText(ctx, 'Veyra-Dots', 0, 14 * (1 - open), V ? 112 : 140, { weight: 800, tracking: -0.052, maxW: W * 0.88 });
      });
      layer(ctx, X, H * (V ? 0.63 : 0.66), 1, settle(sec, 25.2, 26.0), () => {
        drawMetallicText(ctx, tr('672 ICONS   ·   220 WIDGETS   ·   5 SUITES   ·   0 DLLs', '672 ÍCONOS   ·   220 WIDGETS   ·   5 SUITES   ·   0 DLLs'), 0, 0, V ? 22 : 25, {
          font: '"Cascadia Mono", Consolas, monospace', weight: 700, tracking: 0.05, color: '#cbd5e1', maxW: W * 0.92
        });
      });
      layer(ctx, X, H * (V ? 0.72 : 0.75), 1, settle(sec, 25.45, 26.2), () => {
        drawMetallicText(ctx, tr('Free & open source for Windows 11.', 'Gratis y de código abierto para Windows 11.'), 0, 0, V ? 36 : 40, { weight: 400, tracking: -0.015, color: '#e2e8f0', maxW: W * 0.9 });
      });
      layer(ctx, X, H * (V ? 0.82 : 0.85), 1, ss(sec, 25.7, 26.4), () => {
        const bw = min(W * 0.84, 590);
        rrect(ctx, -bw / 2, -32, bw, 64, 32, 'rgba(255,255,255,0.08)', 'rgba(125,211,252,0.45)', 1.5);
        drawMetallicText(ctx, 'github.com/Acourd/Veyra-Dots', 0, 1, 26, {
          font: '"Cascadia Mono", Consolas, monospace', weight: 600, tracking: 0.02, color: '#7dd3fc', baseline: 'middle', baselineOffset: 0, maxW: bw - 36
        });
      });
    }

    drawVignette(ctx, W, H, 0.24);
    drawFilmGrain(ctx, grainTile, W, H, animT, 0.16);

    // Sync UI controls
    scrubber.value = Math.round(sec * 1000);
    timeLbl.textContent = sec.toFixed(1).padStart(4, '0') + ' / ' + DURATION.toFixed(1) + 's';
    let ai = 0;
    for (let i = 0; i < ACTS.length; i++) if (sec >= ACTS[i][0]) ai = i;
    chapBtns.forEach((b, i) => b.classList.toggle('active', i === ai));
  }

  function tick(ts) {
    if (lastTs === null) lastTs = ts;
    const dt = min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (playing) {
      sec = (sec + dt) % DURATION;
      draw();
    }
    drawViz();
    window.requestAnimationFrame(tick);
  }

  function syncAria() {
    btnPlay.setAttribute('aria-pressed', String(playing));
    btnSound.setAttribute('aria-pressed', String(soundOn));
    document.documentElement.lang = lang.toLowerCase();
  }

  // Controls
  btnPlay.addEventListener('click', () => {
    playing = !playing;
    btnPlay.textContent = playing ? 'Pause' : 'Play';
    syncAria();
    if (playing) startAudioAt(sec);
    else stopAudio();
  });
  btnRestart.addEventListener('click', () => {
    sec = 0; playing = true; btnPlay.textContent = 'Pause'; syncAria();
    draw(); startAudioAt(0);
  });
  btnAspect.addEventListener('click', () => {
    aspect = aspect === '16:9' ? '9:16' : '16:9';
    btnAspect.textContent = aspect;
    draw();
  });
  btnLang.addEventListener('click', () => {
    lang = lang === 'EN' ? 'ES' : 'EN';
    updateChapLabels();
    syncAria();
    draw();
  });
  btnSound.addEventListener('click', () => {
    soundOn = !soundOn;
    btnSound.textContent = soundOn ? 'Sound: ON' : 'Sound: OFF';
    syncAria();
    if (soundOn && playing) startAudioAt(sec);
    else stopAudio();
  });
  scrubber.addEventListener('input', () => {
    sec = clamp((Number.parseFloat(scrubber.value) || 0) / 1000, 0, DURATION - 0.01);
    draw();
    if (soundOn && playing) startAudioAt(sec);
  });
  btnExport.addEventListener('click', async () => {
    if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      statusEl.textContent = 'MediaRecorder unavailable in this browser.';
      return;
    }
    btnExport.disabled = true;
    btnExport.classList.add('recording');
    btnExport.textContent = 'Recording 28s...';
    let vStream = null;
    let exportAudioSrc = null;
    let destStream = null;
    let stopTimer = null;
    const cleanupExport = () => {
      if (stopTimer) { clearTimeout(stopTimer); stopTimer = null; }
      if (exportAudioSrc) {
        try { exportAudioSrc.stop(); } catch (_) {}
        try { exportAudioSrc.disconnect(); } catch (_) {}
        exportAudioSrc = null;
      }
      if (vStream) { vStream.getTracks().forEach(t => { try { t.stop(); } catch (_) {} }); vStream = null; }
      if (destStream) { destStream.getTracks().forEach(t => { try { t.stop(); } catch (_) {} }); destStream = null; }
      btnExport.disabled = false;
      btnExport.classList.remove('recording');
      btnExport.textContent = 'Export .webm';
    };
    try {
      vStream = canvas.captureStream(60);
      const tracks = [...vStream.getVideoTracks()];
      if (soundOn && ensureAudio()) {
        if (audioCtx.state === 'suspended') {
          try { await audioCtx.resume(); } catch (_) {}
        }
        const dest = audioCtx.createMediaStreamDestination();
        destStream = dest.stream;
        exportAudioSrc = audioCtx.createBufferSource();
        exportAudioSrc.buffer = audioBuf;
        exportAudioSrc.connect(dest);
        exportAudioSrc.start(0);
        tracks.push(...destStream.getAudioTracks());
      }
      const stream = new MediaStream(tracks);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus') ? 'video/webm;codecs=vp9,opus' : 'video/webm';
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 10000000 });
      const chunks = [];
      rec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
      rec.onerror = (ev) => {
        statusEl.textContent = `Export error: ${(ev && ev.error && ev.error.message) || 'MediaRecorder failed'}`;
        cleanupExport();
      };
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `veyra-dots-chapter2-cut8-${aspect.replace(':', 'x')}-${lang.toLowerCase()}.webm`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        statusEl.textContent = `Exported ${(blob.size / (1024 * 1024)).toFixed(2)} MB .webm`;
        cleanupExport();
      };
      sec = 0; playing = true; btnPlay.textContent = 'Pause'; syncAria();
      rec.start();
      stopTimer = setTimeout(() => { if (rec.state === 'recording') rec.stop(); }, DURATION * 1000 + 80);
    } catch (err) {
      statusEl.textContent = `Export failed: ${err && err.message ? err.message : String(err)}`;
      cleanupExport();
    }
  });

  function applyHash() {
    const h = window.location.hash || '';
    if (h.includes('t=')) {
      const v = Number.parseFloat(h.split('t=')[1]);
      if (Number.isFinite(v)) { sec = clamp(v, 0, DURATION - 0.01); playing = false; btnPlay.textContent = 'Play'; }
    }
    if (h.includes('portrait')) { aspect = '9:16'; btnAspect.textContent = '9:16'; }
    if (h.includes('es')) { lang = 'ES'; updateChapLabels(); }
  }
  window.addEventListener('hashchange', () => { applyHash(); draw(); });

  applyHash();
  updateChapLabels();
  syncAria();
  draw();
  window.requestAnimationFrame(tick);
})();
