/* Axkern Stereo Score Engine v1.1 — Zero-Dep Dual UMD (Browser window.AxkernScore + Node CommonJS).
 * Hardened after local independent audit (input bounds, pan clamping, short-duration fade, safe auditPcm).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AxkernScore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const { sin, exp, PI, min, max, sqrt, tanh, abs, log10 } = Math;
  const TAU = PI * 2;
  const hz = midi => 440 * (2 ** ((midi - 69) / 12));
  const clamp = (x, a, b) => (Number.isFinite(x) ? min(b, max(a, x)) : a);

  const DEFAULT_CHORDS = [
    [38, 57, 61, 64, 66], [35, 54, 57, 61, 62], [31, 55, 59, 62, 66], [33, 52, 59, 61, 64],
    [35, 54, 57, 61, 62], [31, 55, 59, 62, 66], [38, 57, 61, 64, 66], [33, 52, 57, 59, 64],
    [31, 55, 59, 62, 66], [35, 54, 57, 61, 62], [33, 52, 57, 59, 64], [38, 57, 61, 64, 66]
  ];

  function renderScore(opts = {}) {
    const rate = opts.sampleRate ?? 48000;
    const bpm = opts.bpm ?? 120;
    const duration = opts.duration ?? 24;
    if (!(Number.isFinite(rate) && rate > 0)) throw new RangeError(`Invalid sampleRate: ${rate}`);
    if (!(Number.isFinite(bpm) && bpm > 0)) throw new RangeError(`Invalid bpm: ${bpm}`);
    if (!(Number.isFinite(duration) && duration > 0)) throw new RangeError(`Invalid duration: ${duration}`);

    const B = 60 / bpm;
    const rawCount = max(1, Math.round(duration * rate));
    const MAX_SAMPLES = Math.round(rate * 600); // 10 min safety cap to prevent OOM
    if (rawCount > MAX_SAMPLES) throw new RangeError(`Duration too large: ${duration}s exceeds 600s cap at ${rate}Hz`);
    const count = rawCount;
    const L = new Float32Array(count);
    const R = new Float32Array(count);
    const chords = Array.isArray(opts.chords) && opts.chords.length ? opts.chords : DEFAULT_CHORDS;
    const bars = max(1, Math.ceil(duration / (B * 4)));
    let seed = (opts.seed ?? 2412) >>> 0;

    function event(startSec, lenSec, pan, sampleFn) {
      if (!Number.isFinite(startSec) || !Number.isFinite(lenSec) || lenSec <= 0) return;
      const p = clamp(pan, -1, 1);
      const a = sqrt((1 - p) * 0.5);
      const b = sqrt((1 + p) * 0.5);
      const rawStart = Math.round(startSec * rate);
      const rawEnd = rawStart + Math.round(lenSec * rate);
      const from = max(0, rawStart);
      const to = min(count, rawEnd);
      const total = rawEnd - rawStart;
      if (to <= from || total <= 0) return;
      for (let idx = from; idx < to; idx++) {
        const i = idx - rawStart;
        const s = sampleFn(i / rate) * min(1, (total - i) / 140, i / 28);
        L[idx] += a * s;
        R[idx] += b * s;
      }
    }

    function bell(atSec, midi, vol, pan, decay = 0.28) {
      if (!(Number.isFinite(decay) && decay > 0)) return;
      const w = hz(midi) * TAU;
      event(atSec, decay * 5.8, pan, t => {
        const x = w * t;
        return vol * (1 - exp(-t * 320)) * exp(-t / decay) * (
          sin(x + 0.62 * exp(-t * 18) * sin(x * 2.004)) +
          0.22 * sin(x * 2.003) +
          0.09 * sin(x * 4.011) * exp(-t * 11)
        );
      });
    }

    function air(atSec, lenSec, vol, pan, cut, reverse = false) {
      let lp = 0, bp = 0;
      event(atSec, lenSec, pan, t => {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        const u = t / lenSec;
        const f = cut * (reverse ? 0.13 + 0.87 * u : 1 - 0.7 * u);
        lp += f * (seed / 2147483648 - 1 - lp);
        bp += f * 0.5 * (lp - bp);
        return (lp - bp) * vol * (reverse ? u * u * (sin(PI * u) ** 0.5) : exp(-u * 5.2));
      });
    }

    function kick(atSec, vol) {
      event(atSec, 0.58, 0, t => vol * exp(-t * 9.5) * sin(TAU * (48 * t + 2.3 * (1 - exp(-t * 40)))));
    }

    const pattern = [0, 2, 1, 3, 2, 1, 0, 2];
    for (let bar = 0; bar < bars; bar++) {
      const chord = chords[bar % chords.length];
      if (!Array.isArray(chord) || chord.length < 2) continue;
      const [root, ...tones] = chord;
      if (!Number.isFinite(root) || !tones.every(Number.isFinite)) continue;
      const start = bar * 4 * B;
      const isLast = bars > 1 && bar === bars - 1;
      const padLen = isLast ? min(2.4, duration - start) : B * 4.8;

      tones.forEach((midi, i) => {
        const w = TAU * hz(midi);
        const p = i % 2 ? 0.65 : -0.65;
        event(start, padLen, p, t => {
          const duck = isLast ? 1 : 1 - 0.52 * exp(-11 * (t % B));
          return 0.036 * duck * min(1, t / 0.25) * min(1, (padLen - t) / 1.1) * (
            sin(w * t + 0.14 * sin(t * 3)) + 0.62 * sin(w * t * 1.0028) + 0.18 * sin(w * 2 * t)
          );
        });
      });

      event(start, B * 3.8, 0, t => 0.21 * min(1, t / 0.035) * exp(-t * 0.96) * (
        sin(TAU * t * hz(root)) + 0.32 * sin(2 * TAU * t * hz(root))
      ));

      pattern.forEach((k, i) => {
        if (isLast || (bar < 1 && i % 3 !== 0) || (i % 2 && bar % 2 === 0)) return;
        bell(start + i * B * 0.5, tones[k % tones.length] + 12, i % 3 === 0 ? 0.125 : 0.062, (i % 3 - 1) * 0.55, 0.23);
      });

      if (isLast) continue;
      for (let beat = 0; beat < 4; beat++) {
        if (bar > 0 || beat % 2 === 0) kick(start + beat * B, beat === 0 ? 0.44 : 0.32);
        if (bar >= 1 && beat % 2 === 1) {
          air(start + beat * B, 0.16, 0.34, 0.1, 0.54);
          event(start + beat * B, 0.13, 0, t => 0.08 * sin(1180 * t) * exp(-t * 36));
        }
        if (bar >= 1) air(start + (beat + 0.5) * B, 0.09, 0.15, beat % 2 ? 0.48 : -0.48, 0.86);
      }
    }

    const hits = Array.isArray(opts.transitionTimes) ? opts.transitionTimes : [];
    hits.forEach((sec, i) => {
      if (!Number.isFinite(sec) || sec < 0 || sec >= duration) return;
      air(max(0, sec - 0.55), 0.6, 0.42, i % 2 ? -0.25 : 0.25, 0.24, true);
      air(sec, 0.45, 0.22, i % 2 ? 0.28 : -0.28, 0.18);
      kick(sec, 0.46);
    });

    // Crisp tactile UI click chimes (synced with drawVectorCursor clicks)
    const clicks = Array.isArray(opts.clickTimes) ? opts.clickTimes : [];
    clicks.forEach((sec, i) => {
      if (!Number.isFinite(sec) || sec < 0 || sec >= duration) return;
      air(sec, 0.055, 0.72, i % 2 ? 0.14 : -0.14, 0.94);
      bell(sec, 88, 0.11, i % 2 ? 0.16 : -0.16, 0.03);
      bell(sec + 0.055, 83, 0.075, i % 2 ? -0.14 : 0.14, 0.028);
    });

    const tail = min(Math.round(rate * 0.9), max(1, Math.round(count * 0.25)));
    const delayA = max(1, Math.round(B * rate * 0.75));
    const delayB = max(1, Math.round(rate * 0.056));
    const delayC = max(1, Math.round(rate * 0.069));
    for (let i = 0; i < count; i++) {
      const fade = min(1, (count - i) / tail);
      const l = L[i] + 0.17 * (R[i - delayA] || 0) + 0.1 * (L[i - delayB] || 0);
      const r = R[i] + 0.17 * (L[i - delayA] || 0) + 0.1 * (R[i - delayC] || 0);
      L[i] = 0.89 * tanh(1.56 * l) * fade;
      R[i] = 0.89 * tanh(1.56 * r) * fade;
    }

    return { sampleRate: rate, duration, bpm, left: L, right: R };
  }

  function auditPcm(pcm) {
    if (!pcm || !pcm.left || !pcm.right || !pcm.left.length || !pcm.right.length) {
      return { ok: false, sampleRate: 0, duration: 0, peak: 0, rmsDb: -180, nonFiniteSamples: 0, error: 'Missing PCM channels' };
    }
    let peak = 0, sumSq = 0, bad = 0;
    const n = max(pcm.left.length, pcm.right.length);
    for (let i = 0; i < n; i++) {
      const l = pcm.left[i] ?? 0, r = pcm.right[i] ?? 0;
      if (!Number.isFinite(l) || !Number.isFinite(r)) { bad++; continue; }
      peak = max(peak, abs(l), abs(r));
      sumSq += (l * l + r * r) * 0.5;
    }
    const rms = sqrt(sumSq / max(1, n));
    const lengthMismatch = pcm.left.length !== pcm.right.length;
    return {
      ok: bad === 0 && !lengthMismatch && peak <= 0.95 && rms > 0.02,
      sampleRate: pcm.sampleRate,
      duration: pcm.duration,
      peak: +peak.toFixed(4),
      rmsDb: +(20 * log10(rms + 1e-9)).toFixed(2),
      nonFiniteSamples: bad,
      lengthMismatch
    };
  }

  function createAudioBuffer(audioCtx, pcm) {
    const buf = audioCtx.createBuffer(2, pcm.left.length, pcm.sampleRate);
    buf.copyToChannel(pcm.left, 0);
    buf.copyToChannel(pcm.right, 1);
    return buf;
  }

  return { DEFAULT_CHORDS, renderScore, auditPcm, createAudioBuffer };
});
