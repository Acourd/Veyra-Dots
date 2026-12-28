#!/usr/bin/env node
/*
 * Veyra-Dots · Chapter II (improved) — asset builder.
 *
 * Reads REAL project files and writes showcase/v2-improved/assets.generated.js:
 *   1. Widgets: parses the Rainmeter .ini sources (UTF-16) into drawable specs
 *      (shapes, gradients, strings) with the real ThemeMode variable cascade.
 *      "after" = V2 .ini in the working tree, "before" = same widget at git HEAD.
 *      These are RENDERED FROM SOURCE, not desktop screenshots.
 *   2. Icons: real 256px PNGs from themes/<suite>/icons/<pack>/png/ as data URIs.
 *
 * Usage (from repo root):  node showcase/v2-improved/build-assets.js
 * No dependencies beyond Node >= 18 and git (git only for the "before" widgets).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..", "..");
const OUT = path.join(__dirname, "assets.generated.js");
const T = (...p) => path.join(ROOT, "themes", ...p);

// ---------------------------------------------------------------- ini parsing
function decode(buf) {
  if (buf[0] === 0xff && buf[1] === 0xfe) return buf.slice(2).toString("utf16le");
  if (buf[0] === 0xfe && buf[1] === 0xff) { const b = Buffer.from(buf.slice(2)); b.swap16(); return b.toString("utf16le"); }
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) return buf.slice(3).toString("utf8");
  return buf.toString("utf8");
}
function parseIni(text) {
  const sections = new Map(); let cur = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith(";")) continue;
    const sm = line.match(/^\[(.+)\]$/);
    if (sm) { cur = { name: sm[1], keys: [], map: new Map() }; sections.set(sm[1], cur); continue; }
    if (!cur) continue;
    const i = line.indexOf("="); if (i < 0) continue;
    const k = line.slice(0, i).trim(), v = line.slice(i + 1).trim();
    cur.keys.push(k); cur.map.set(k.toLowerCase(), v);
  }
  return sections;
}
const opt = (sec, k, d = "") => (sec && sec.map.has(k.toLowerCase()) ? sec.map.get(k.toLowerCase()) : d);

// Loads [Variables] of a file in order, following @IncludeN, mutating `vars`.
function loadVariables(sections, vars, resDirs, depth = 0) {
  const v = sections.get("Variables"); if (!v || depth > 4) return;
  for (const k of v.keys) {
    const val = v.map.get(k.toLowerCase());
    if (/^@include\d*$/i.test(k)) {
      const rel = resolveVars(val, vars).replace(/^#@#/, "");
      for (const d of resDirs) {
        const f = path.join(d, rel.replace(/\\/g, path.sep));
        if (fs.existsSync(f)) { loadVariables(parseIni(decode(fs.readFileSync(f))), vars, resDirs, depth + 1); break; }
      }
    } else vars[k] = val;
  }
}
function resolveVars(s, vars) {
  let out = String(s), guard = 0;
  while (/#[A-Za-z0-9_]+#/.test(out) && guard++ < 8) {
    out = out.replace(/#([A-Za-z0-9_]+)#/g, (m, n) => {
      const key = Object.keys(vars).find(x => x.toLowerCase() === n.toLowerCase());
      return key !== undefined ? vars[key] : m;
    });
  }
  return out;
}

// ------------------------------------------------------------ value helpers
function parseColor(s) {
  s = String(s).trim();
  if (/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(s)) {
    const n = [0, 2, 4, 6].map(i => s.slice(i, i + 2)).filter(Boolean).map(h => parseInt(h, 16));
    return [n[0], n[1], n[2], n[3] === undefined ? 255 : n[3]];
  }
  const p = s.split(",").map(x => parseFloat(x));
  if (p.length < 3 || p.some(Number.isNaN)) return null;
  return [p[0], p[1], p[2], p.length > 3 ? p[3] : 255];
}
function parseGradient(def, vars) {
  const parts = resolveVars(def, vars).split("|").map(x => x.trim());
  const angle = parseFloat(parts[0]); const stops = [];
  for (const p of parts.slice(1)) {
    const [c, pos] = p.split(";").map(x => x.trim());
    const col = parseColor(c); if (col) stops.push({ c: col, p: pos === undefined ? 0 : parseFloat(pos) });
  }
  return stops.length ? { angle: Number.isNaN(angle) ? 0 : angle, stops } : null;
}

// Tiny deterministic sample "measures" so Calc/String text renders like a live widget.
function sampleMeasure(sec) {
  const m = opt(sec, "Measure").toLowerCase();
  if (m === "time") {
    const f = opt(sec, "Format", "%H:%M");
    return f.replace(/%H/g, "23").replace(/%I/g, "11").replace(/%M/g, "06").replace(/%S/g, "00")
      .replace(/%p/g, "PM").replace(/%A/g, "Tuesday").replace(/%B/g, "December").replace(/%d/g, "16").replace(/%a/g, "Tue").replace(/%b/g, "Dec");
  }
  if (m === "plugin") return opt(sec, "PowerState").toLowerCase() === "percent" ? 86 : 1;
  if (m === "physicalmemory") return opt(sec, "Total") === "1" ? 16 * 1073741824 : 9.4 * 1073741824;
  if (m === "freediskspace") return opt(sec, "Total") === "1" ? 512 * 1073741824 : 187 * 1073741824;
  if (m === "cpu") return 38;
  return null;
}
function fmtMeasure(sec, val) {
  if (typeof val !== "number") return String(val);
  if (opt(sec, "AutoScale") === "1" || opt(sec, "AutoScale") === "2") {
    const u = ["", "K", "M", "G", "T"]; let i = 0, v = val;
    while (v >= 1024 && i < 4) { v /= 1024; i++; }
    const d = parseInt(opt(sec, "NumOfDecimals", "1"), 10);
    return `${v.toFixed(Number.isNaN(d) ? 1 : d)} ${u[i]}`;
  }
  if (opt(sec, "Percentual") === "1") return String(Math.round(val));
  const d = parseInt(opt(sec, "NumOfDecimals", "0"), 10);
  return val.toFixed(Number.isNaN(d) ? 0 : d);
}
function evalFormula(f, vals) {
  let e = f;
  Object.keys(vals).sort((a, b) => b.length - a.length).forEach(n => {
    e = e.replace(new RegExp(`\\[?\\b${n}\\b\\]?`, "g"), `(${typeof vals[n] === "number" ? vals[n] : 0})`);
  });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  try { return new Function("Clamp", "Round", "Max", "Min", "Floor", "Ceil", "Abs", `return (${e});`)(clamp, Math.round, Math.max, Math.min, Math.floor, Math.ceil, Math.abs); }
  catch { return 0; }
}

// ------------------------------------------------------------- widget -> spec
function buildWidget({ iniText, resDirs, mode, accent }) {
  const sections = parseIni(iniText);
  const vars = {};
  const seedVars = { ThemeMode: mode, AccentName: accent, Language: "EN" };
  loadVariables(sections, vars, resDirs);
  Object.assign(vars, seedVars);
  // The ini's [Variables] include chain defines ThemeMode defaults; force ours and re-run mode includes.
  const v = sections.get("Variables");
  if (v) {
    const again = {}; Object.assign(again, vars);
    for (const k of v.keys) if (/^@include\d*$/i.test(k)) {
      const rel = resolveVars(v.map.get(k.toLowerCase()), again).replace(/^#@#/, "");
      for (const d of resDirs) {
        const f = path.join(d, rel.replace(/\\/g, path.sep));
        if (fs.existsSync(f)) { const s = parseIni(decode(fs.readFileSync(f))); const sv = s.get("Variables"); if (sv) sv.keys.forEach(kk => { if (!(kk in seedVars)) again[kk] = sv.map.get(kk.toLowerCase()); }); break; }
      }
    }
    // keep ini-local [Variables] defaults (non-include) where include did not override via cascade
    for (const k of v.keys) if (!/^@include\d*$/i.test(k) && !(k in seedVars)) again[k] = v.map.get(k.toLowerCase());
    Object.assign(vars, again, seedVars);
  }
  // Apply IfMatch SetVariable blocks driven by ThemeMode.
  for (const sec of sections.values()) {
    if (opt(sec, "Measure").toLowerCase() !== "string" || !/#ThemeMode#/i.test(opt(sec, "String"))) continue;
    for (let i = 0; i < 8; i++) {
      const sfx = i === 0 ? "" : String(i + 1);
      const re = opt(sec, "IfMatch" + sfx); if (!re) continue;
      if (new RegExp(re).test(mode)) {
        const act = opt(sec, "IfMatchAction" + sfx);
        for (const m of act.matchAll(/\[!SetVariable\s+(\w+)\s+"([^"]*)"\]/g)) vars[m[1]] = m[2];
      }
    }
  }
  // Measures
  const mv = {};
  for (const sec of sections.values()) { const s = sampleMeasure(sec); if (s !== null) mv[sec.name] = s; }
  for (let pass = 0; pass < 3; pass++) for (const sec of sections.values()) {
    if (opt(sec, "Measure").toLowerCase() === "calc") mv[sec.name] = evalFormula(resolveVars(opt(sec, "Formula", "0"), vars), mv);
  }
  const scalar = (s) => { // number with [Measure] refs
    const r = resolveVars(String(s), vars).replace(/\[([A-Za-z0-9_]+)\]/g, (m, n) => (typeof mv[n] === "number" ? mv[n] : 0));
    const n = parseFloat(r); return Number.isNaN(n) ? 0 : n;
  };

  const items = []; let W = 0, H = 0, cardW = 0, cardH = 0;
  for (const sec of sections.values()) {
    const meter = opt(sec, "Meter").toLowerCase(); if (!meter) continue;
    if (opt(sec, "Hidden") === "1") continue;
    const ox = scalar(opt(sec, "X", "0")), oy = scalar(opt(sec, "Y", "0"));
    const mw = scalar(opt(sec, "W", "0")), mh = scalar(opt(sec, "H", "0"));
    if (meter === "shape") {
      if (!cardW && mw) { cardW = mw; cardH = mh; }
      const keys = sec.keys.filter(k => /^shape\d*$/i.test(k));
      const sc = (k) => sec.map.get(k.toLowerCase());
      const named = (name) => { const d = sec.map.get(name.toLowerCase()); return d ? parseGradient(d, vars) : null; };
      for (const k of keys) {
        const parts = resolveVars(sc(k), vars).replace(/\[([A-Za-z0-9_]+)\]/g, (m, n) => (typeof mv[n] === "number" ? mv[n] : 0)).split("|").map(x => x.trim());
        const head = parts[0].match(/^(Rectangle|Ellipse|Path)\s+(.*)$/i); if (!head) continue;
        const it = { t: head[1].toLowerCase(), ox, oy, fill: null, stroke: null, sw: 1 };
        const a = head[2].split(",").map(x => parseFloat(x));
        if (it.t === "rectangle") Object.assign(it, { x: a[0], y: a[1], w: a[2], h: a[3], r: a[4] || 0 });
        else if (it.t === "ellipse") Object.assign(it, { cx: a[0], cy: a[1], rx: a[2], ry: a[3] || a[2] });
        else {
          const pn = parts[0].split(/\s+/)[1]; const def = sec.map.get(String(pn).toLowerCase());
          if (!def) continue;
          const segs = def.split("|").map(x => x.trim()); const start = segs[0].split(",").map(Number);
          const pts = [start]; let close = false;
          for (const s of segs.slice(1)) { const lm = s.match(/^LineTo\s+(.*)$/i); if (lm) pts.push(lm[1].split(",").map(Number)); if (/^ClosePath/i.test(s)) close = true; }
          it.pts = pts; it.close = close;
        }
        let strokeKind = null;
        for (const p of parts.slice(1)) {
          let m;
          if ((m = p.match(/^Fill\s+Color\s+(.*)$/i))) it.fill = { c: parseColor(m[1]) };
          else if ((m = p.match(/^Fill\s+LinearGradient\s+(\S+)/i))) { const g = named(m[1]); if (g) it.fill = { g }; }
          else if ((m = p.match(/^StrokeWidth\s+([\d.]+)/i))) it.sw = parseFloat(m[1]);
          else if ((m = p.match(/^Stroke\s+Color\s+(.*)$/i))) it.stroke = { c: parseColor(m[1]) };
          else if ((m = p.match(/^Stroke\s+LinearGradient\s+(\S+)/i))) { const g = named(m[1]); if (g) it.stroke = { g }; }
          else if ((m = p.match(/^Offset\s+([-\d.]+)\s*,\s*([-\d.]+)/i))) { it.ox += parseFloat(m[1]); it.oy += parseFloat(m[2]); }
        }
        if (it.sw === 0) it.stroke = null;
        items.push(it);
        const ex = it.t === "rectangle" ? [it.x + it.w, it.y + it.h] : it.t === "ellipse" ? [it.cx + it.rx, it.cy + it.ry] : [Math.max(...it.pts.map(p => p[0])), Math.max(...it.pts.map(p => p[1]))];
        W = Math.max(W, ox + it.ox - ox + ex[0] + 1); H = Math.max(H, oy + it.oy - oy + ex[1] + 1);
      }
    } else if (meter === "string") {
      let text = resolveVars(opt(sec, "Text", ""), vars);
      const mn = opt(sec, "MeasureName");
      if (mn && mv[mn] !== undefined) {
        const formatted = fmtMeasure(sections.get(mn), mv[mn]);
        text = text ? text.replace(/%1/g, formatted) : formatted;
      }
      if (/#[A-Za-z0-9_]+#/.test(text)) text = text.replace(/#[A-Za-z0-9_]+#/g, "");
      text = text.replace(/%\d/g, "");
      if (!text.trim()) continue;
      const sizePt = scalar(opt(sec, "FontSize", "10"));
      const color = parseColor(resolveVars(opt(sec, "FontColor", "255,255,255,255"), vars)) || [255, 255, 255, 255];
      const align = opt(sec, "StringAlign", "Left");
      const case_ = opt(sec, "StringCase", "None").toLowerCase();
      if (case_ === "upper") text = text.toUpperCase(); else if (case_ === "lower") text = text.toLowerCase();
      const face = resolveVars(opt(sec, "FontFace", "Segoe UI"), vars);
      items.push({ t: "string", x: ox, y: oy, w: mw, h: mh, text, px: sizePt * 96 / 72, weight: scalar(opt(sec, "FontWeight", "400")) || 400,
        face, color, align });
      W = Math.max(W, ox + mw); H = Math.max(H, oy + mh);
    }
  }
  return { w: Math.ceil(cardW || W), h: Math.ceil(cardH || H), items };
}

// -------------------------------------------------------------- widget catalog
const SK = (suite, skin) => T(suite, "rainmeter", "Skins", skin);
function gitHead(rel) {
  try { return execFileSync("git", ["show", "HEAD:" + rel.split(path.sep).join("/")], { cwd: ROOT, maxBuffer: 1 << 24 }); }
  catch { return null; }
}
const rel = (p) => path.relative(ROOT, p).split(path.sep).join("/");

const SUITES = {
  glass:   { res: [SK("glass", "GlassZen_V2/@Resources"), SK("glass", "GlassZen/@Resources")], modes: ["Dark", "Crystal", "Light"], accent: "IceBlue" },
  nothing: { res: [SK("nothing", "NothingZen_V2/@Resources"), SK("nothing", "NothingZen/@Resources")], modes: ["Dark", "Light"], accent: "Red" },
  oneui:   { res: [SK("one-ui", "OneUIZen_V2/@Resources"), SK("one-ui", "OneUIZen/@Resources")], modes: ["Dark", "Light"], accent: "Blue" }
};
// id, suite, after (V2 ini in working tree), before (HEAD path or null), label
const CATALOG = [
  { id: "glass-weather",  suite: "glass",   after: SK("glass", "GlassZen_V2/Weather/GlassWeatherCard_V2.ini"),       before: SK("glass", "GlassZen/Weather/GlassWeatherCard.ini") },
  { id: "glass-battery",  suite: "glass",   after: SK("glass", "GlassZen_V2/Battery/GlassBatteryPill_V2.ini"),       before: SK("glass", "GlassZen/Battery/GlassBatteryPill.ini") },
  { id: "glass-ram",      suite: "glass",   after: SK("glass", "GlassZen_V2/System/Memory/GlassRamCapsule_V2.ini"),  before: SK("glass", "GlassZen/System/Memory/GlassRamCapsule.ini") },
  { id: "glass-storage",  suite: "glass",   after: SK("glass", "GlassZen_V2/System/Storage/GlassStorageBar_V2.ini"), before: SK("glass", "GlassZen/System/Storage/GlassStorageBar.ini") },
  { id: "glass-audio",    suite: "glass",   after: SK("glass", "GlassZen_V2/Audio/Volume/GlassAudioCard_V2.ini"),    before: SK("glass", "GlassZen/Audio/Volume/GlassAudioCard.ini") },
  { id: "glass-mic",      suite: "glass",   after: SK("glass", "GlassZen_V2/Audio/Mic/GlassMicSlider_V2.ini"),       before: SK("glass", "GlassZen/Audio/Mic/GlassMicSlider.ini") },
  { id: "glass-clock",    suite: "glass",   after: SK("glass", "GlassZen_V2/Clock/Digital/GlassClockHero_V2.ini"),   before: SK("glass", "GlassZen/Clock/Digital/GlassClockHero.ini") },
  { id: "nothing-ram",    suite: "nothing", after: SK("nothing", "NothingZen_V2/System/Memory/NothingRamDots_V2.ini"), before: null },
  { id: "nothing-weather",suite: "nothing", after: SK("nothing", "NothingZen_V2/Weather/NothingWeatherCard_V2.ini"),   before: SK("nothing", "NothingZen/Weather/NothingWeatherMatrix.ini") },
  { id: "oneui-clock",    suite: "oneui",   after: SK("one-ui", "OneUIZen_V2/Clock/Digital/OneUIClockSplit_V2.ini"),  before: SK("one-ui", "OneUIZen/Clock/Digital/OneUIZClockFlat.ini") },
  { id: "oneui-clockflat",suite: "oneui",   after: SK("one-ui", "OneUIZen_V2/Clock/Digital/OneUIClockFlat_V2.ini"),   before: SK("one-ui", "OneUIZen/Clock/Digital/OneUIZClockFlat.ini") },
  { id: "oneui-battery",  suite: "oneui",   after: SK("one-ui", "OneUIZen_V2/Battery/OneUIBatterySplit_V2.ini"),      before: SK("one-ui", "OneUIZen/Battery/OneUIBatteryPill.ini") },
  { id: "oneui-ram",      suite: "oneui",   after: SK("one-ui", "OneUIZen_V2/System/Memory/OneUIRamSegmented_V2.ini"), before: null }
];

const widgets = {};
for (const w of CATALOG) {
  const S = SUITES[w.suite];
  const entry = { suite: w.suite, afterSrc: rel(w.after), beforeSrc: w.before ? rel(w.before) + " @ git HEAD" : null, modes: {} };
  for (const mode of S.modes) {
    const mk = (buf) => buf ? buildWidget({ iniText: decode(buf), resDirs: S.res, mode, accent: S.accent }) : null;
    entry.modes[mode] = {
      after: mk(fs.readFileSync(w.after)),
      before: w.before ? mk(gitHead(rel(w.before))) : null
    };
  }
  widgets[w.id] = entry;
  const a = entry.modes[S.modes[0]].after;
  console.log(`widget ${w.id.padEnd(16)} ${a.w}x${a.h} items=${a.items.length}${entry.modes[S.modes[0]].before ? " (+before)" : ""}`);
}

// ------------------------------------------------------------------- icons
const APPS = ["chrome", "spotify", "youtube", "chatgpt", "gemini", "claude", "vscode", "github", "discord", "figma", "steam", "notion", "whatsapp", "netflix", "reddit", "telegram"];
const PACKS = {
  oneui:        T("one-ui", "icons", "oneui-vibrant", "png"),
  oneuiDark:    T("one-ui", "icons", "oneui-dark", "png"),
  m3:           T("material-you", "icons", "m3-pastel", "png"),
  macos:        T("macos", "icons", "macos-sequoia", "png"),
  nothing:      T("nothing", "icons", "nothing-mono", "png"),
  nothingChalk: T("nothing", "icons", "nothing-chalk", "png"),
  glass:        T("glass", "icons", "glass-frosted", "png"),
  glassLight:   T("glass", "icons", "glass-frosted-light", "png")
};
const icons = {}, iconSrc = {};
for (const [pk, dir] of Object.entries(PACKS)) {
  icons[pk] = {}; iconSrc[pk] = rel(dir);
  for (const a of APPS) {
    const f = path.join(dir, a + ".png");
    if (!fs.existsSync(f)) throw new Error("missing icon " + f);
    icons[pk][a] = "data:image/png;base64," + fs.readFileSync(f).toString("base64");
  }
}
const packCounts = {};
for (const dir of ["one-ui/icons/oneui-vibrant/png", "material-you/icons/m3-pastel/png", "macos/icons/macos-sequoia/png", "nothing/icons/nothing-mono/png", "glass/icons/glass-frosted/png"]) packCounts[dir] = fs.readdirSync(T(...dir.split("/"))).filter(f => f.endsWith(".png")).length;

const payload = { generatedBy: "showcase/v2-improved/build-assets.js", widgets, icons, iconSrc, apps: APPS, packCounts };
fs.writeFileSync(OUT, "/* GENERATED by build-assets.js from real project files. Do not edit. */\nwindow.VEYRA_IMPROVED = " + JSON.stringify(payload) + ";\n");
console.log(`wrote ${path.relative(ROOT, OUT)} (${(fs.statSync(OUT).size / 1048576).toFixed(2)} MB)`);
