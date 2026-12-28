/* Draws widget specs produced by build-assets.js (parsed from real Rainmeter .ini files). */
(function () {
  "use strict";
  const rgba = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${(c[3] / 255) * a})`;

  function gradient(ctx, g, bx, by, bw, bh, a) {
    const r = (g.angle * Math.PI) / 180, dx = Math.cos(r), dy = Math.sin(r);
    const half = (Math.abs(bw * dx) + Math.abs(bh * dy)) / 2, cx = bx + bw / 2, cy = by + bh / 2;
    const lg = ctx.createLinearGradient(cx - dx * half, cy - dy * half, cx + dx * half, cy + dy * half);
    g.stops.forEach(s => lg.addColorStop(Math.max(0, Math.min(1, s.p)), rgba(s.c, a)));
    return lg;
  }
  function paint(ctx, p, bx, by, bw, bh, a) {
    return p.g ? gradient(ctx, p.g, bx, by, bw, bh, a) : rgba(p.c, a);
  }

  function drawShape(ctx, it, a) {
    const ox = it.ox, oy = it.oy;
    ctx.beginPath();
    let bx, by, bw, bh;
    if (it.t === "rectangle") {
      bx = ox + it.x; by = oy + it.y; bw = it.w; bh = it.h;
      ctx.roundRect(bx, by, Math.max(0, bw), Math.max(0, bh), Math.min(it.r, Math.min(bw, bh) / 2));
    } else if (it.t === "ellipse") {
      bx = ox + it.cx - it.rx; by = oy + it.cy - it.ry; bw = it.rx * 2; bh = it.ry * 2;
      ctx.ellipse(ox + it.cx, oy + it.cy, it.rx, it.ry, 0, 0, Math.PI * 2);
    } else {
      const xs = it.pts.map(p => p[0]), ys = it.pts.map(p => p[1]);
      bx = ox + Math.min(...xs); by = oy + Math.min(...ys); bw = Math.max(...xs) - Math.min(...xs); bh = Math.max(...ys) - Math.min(...ys);
      it.pts.forEach((p, i) => (i ? ctx.lineTo(ox + p[0], oy + p[1]) : ctx.moveTo(ox + p[0], oy + p[1])));
      if (it.close) ctx.closePath();
    }
    if (it.fill && (it.fill.g || it.fill.c)) { ctx.fillStyle = paint(ctx, it.fill, bx, by, bw, bh, a); ctx.fill(); }
    if (it.stroke && it.sw > 0) { ctx.lineWidth = it.sw; ctx.strokeStyle = paint(ctx, it.stroke, bx, by, bw, bh, a); ctx.stroke(); }
  }

  function drawString(ctx, it, a) {
    const al = it.align || "Left";
    const horizontal = /^Right/i.test(al) ? "right" : /^Center/i.test(al) ? "center" : "left";
    const vertical = /Bottom$/i.test(al) ? "bottom" : /Top$/i.test(al) ? "top" : (al.length > 6 && /Center$/i.test(al)) ? "middle" : "top";
    ctx.font = `${it.weight || 400} ${it.px}px "${it.face}", "Segoe UI", sans-serif`;
    ctx.fillStyle = rgba(it.color, a);
    ctx.textAlign = horizontal; ctx.textBaseline = vertical === "top" ? "top" : vertical === "bottom" ? "bottom" : "middle";
    ctx.fillText(it.text, it.x, it.y);
  }

  function drawWidget(ctx, spec, x, y, scale, alpha) {
    if (!spec) return;
    ctx.save();
    ctx.translate(x, y); ctx.scale(scale, scale);
    spec.items.forEach(it => (it.t === "string" ? drawString(ctx, it, alpha == null ? 1 : alpha) : drawShape(ctx, it, alpha == null ? 1 : alpha)));
    ctx.restore();
  }
  window.VeyraWidgets = { drawWidget };
})();
