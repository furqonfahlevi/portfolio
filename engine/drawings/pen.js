// Shared by the four architect drawings, so they look drawn by one hand. 1280x720 units, transparent ground, one colour.
export const INK = '#E5E4E0',
  PENCIL = 0.34; // INK is the only colour; PENCIL is how faint a part is before the traveller has reached it
export const clamp = x => (x < 0 ? 0 : x > 1 ? 1 : x),
  mix = (a, b, k) => a + (b - a) * k,
  ease = x => {
    x = clamp(x);
    return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
  },
  seg = (t, a, b) => ease((t - a) / (b - a)); // seg: 0 before a, 1 after b, eased between
// k: 0 pencil, 1 ink. It sets both strength and line width, so a part grows heavier as it is inked.
export const pen = (g, k = 1, a = 1) => {
  g.strokeStyle = g.fillStyle = INK;
  g.globalAlpha = mix(PENCIL, 1, k) * a;
  g.lineWidth = mix(1.8, 3.4, k);
  g.lineCap = 'butt';
  g.lineJoin = 'miter';
  g.setLineDash([]);
};
export const line = (g, ...p) => {
  g.beginPath();
  g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
};
// the first part of a route, 0 to 1 of its length; returns the point where it ends, which is where the traveller is
export const route = (g, p, k, show = true) => {
  let n = 0;
  for (let i = 2; i < p.length; i += 2) n += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
  let left = n * clamp(k),
    x = p[0],
    y = p[1];
  if (show) {
    g.beginPath();
    g.moveTo(x, y);
  }
  for (let i = 2; i < p.length && left > 0; i += 2) {
    const d = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]),
      f = d ? Math.min(1, left / d) : 1;
    x = mix(p[i - 2], p[i], f);
    y = mix(p[i - 1], p[i + 1], f);
    left -= d;
    if (show) g.lineTo(x, y);
  }
  if (show) g.stroke();
  return [x, y];
};
// hatching inside a box: a wall, a machine, or a file that has not been cleaned
export const hatch = (g, x, y, w, h, gap = 11) => {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.beginPath();
  for (let i = -h; i < w; i += gap) {
    g.moveTo(x + i, y + h);
    g.lineTo(x + i + h, y);
  }
  const o = g.lineWidth;
  g.lineWidth = 1.6;
  g.stroke();
  g.lineWidth = o;
  g.restore();
};
// where the words, the numbers and the sheets of a drawing are, in pixels of its canvas: middle, width, height. A light on one part uses it, so that it never cuts one of them in two
export const marks = [];
export const mark = (g, x, y, w, h) => {
  if (!g.globalAlpha) return;
  const m = g.getTransform();
  marks.push([m.a * x + m.e, m.d * y + m.f, m.a * w, m.d * h]);
};
// words: few and large. MONO for labels, BOLD for the one name that matters. 36 is the smallest size allowed.
export const word = (g, s, x, y, size = 36, bold = false, align = 'center') => {
  g.font = bold ? `700 ${size}px Geist,system-ui,sans-serif` : `500 ${size}px 'JetBrains Mono',monospace`;
  g.letterSpacing = bold ? '-.04em' : '-.02em';
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(s, x, y);
  const w = g.measureText(s).width;
  mark(g, align === 'left' ? x + w / 2 : align === 'right' ? x - w / 2 : x, y, w + 4, size);
};
// the traveller: a sheet with a folded corner, centred on x,y. clean 0 = outline and hatching, 1 = solid. The only solid thing in a drawing.
export const sheet = (g, x, y, clean = 0, h = 74) => {
  const w = h * 0.78,
    c = h * 0.24,
    l = x - w / 2,
    t = y - h / 2,
    a = g.globalAlpha,
    o = new Path2D(`M${l} ${t}H${l + w - c}L${l + w} ${t + c}V${t + h}H${l}Z`);
  mark(g, x, y, w + 4, h + 4);
  g.save();
  g.setLineDash([]);
  g.lineWidth = 3.4;
  g.strokeStyle = g.fillStyle = INK;
  g.globalCompositeOperation = 'destination-out';
  g.globalAlpha = 1;
  g.fill(o);
  g.globalCompositeOperation = 'source-over'; // it covers the line it travels on
  if (clean < 1) {
    g.save();
    g.clip(o);
    g.globalAlpha = a * (1 - clean);
    hatch(g, l, t, w, h, 9);
    g.restore();
  }
  g.globalAlpha = a * clean;
  g.fill(o);
  g.globalAlpha = a;
  g.stroke(o);
  g.restore();
};
