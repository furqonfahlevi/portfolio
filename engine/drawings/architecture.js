import { PENCIL, clamp, mix, pen, line, mark, route, word } from './pen.js';
// What the four architect works share once they are open: zones, components, links with their protocol, numbered steps, and a title strip.
// A solid header marks the owner's own part. Uses the shared pen of pen.js. 1280x720 units; the smallest text is 20.
// Each drawing takes draw(g, t, grow). grow 0: the story, for the wall. grow 0 to 1: the architecture is drawn around it, at rest. grow 1: the story runs inside the architecture.
export const HEAD = 44,
  GREY = 0.62; // height of a component's header; strength of second-line text
export const say = (g, s, x, y, size = 20, align = 'left', a = 1) => {
  const o = g.globalAlpha;
  g.globalAlpha = o * a;
  word(g, s, x, y + 1, size, false, align);
  g.globalAlpha = o;
};
export const wipe = (g, x, y, w, h) => {
  g.save();
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'destination-out';
  g.fillRect(x, y, w, h);
  g.restore();
};
export const zone = (g, [x, y, w, h, name, right]) => {
  pen(g, 0);
  g.globalAlpha = 0.42;
  g.strokeRect(x, y, w, h);
  g.globalAlpha = 0.8;
  say(g, name, right ? x + w - 16 : x + 16, y + 24, 20, right ? 'right' : 'left');
};
export const part = (g, { b: [x, y, w, h], name, sub = [], mine, dash }, k) => {
  wipe(g, x, y, w, h);
  pen(g, k);
  if (dash) g.setLineDash([9, 7]);
  g.strokeRect(x, y, w, h);
  if (!mine) line(g, x, y + HEAD, x + w, y + HEAD);
  g.setLineDash([]);
  if (mine) {
    g.fillRect(x, y, w, HEAD);
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.globalAlpha = 1;
    say(g, name, x + 16, y + HEAD / 2, 24);
    g.restore();
  } else say(g, name, x + 16, y + HEAD / 2, 24);
  sub.forEach((s, i) => say(g, s, x + 16, y + HEAD + 24 + i * 27, 20, 'left', mix(1, GREY + 0.15, k)));
};
export const tip = (g, p, back) => {
  const n = p.length,
    [x, y, u, v] = back ? [p[0], p[1], p[2], p[3]] : [p[n - 2], p[n - 1], p[n - 4], p[n - 3]],
    a = Math.atan2(y - v, x - u);
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(-13, -6);
  g.lineTo(-13, 6);
  g.closePath();
  g.fill();
  g.restore();
};
export const link = (g, { p, both, dash }, k) => {
  pen(g, 0);
  if (dash) g.setLineDash([9, 7]);
  line(g, ...p);
  g.setLineDash([]);
  tip(g, p);
  if (both) tip(g, p, 1);
  if (k > 0) {
    pen(g, 1);
    if (dash) g.setLineDash([9, 7]);
    route(g, p, k);
    g.setLineDash([]);
    if (k === 1) {
      tip(g, p);
      if (both) tip(g, p, 1);
    }
  }
};
export const step = (g, [n, x, y], k) => {
  g.save();
  g.beginPath();
  g.arc(x, y, 17, 0, 7);
  g.globalCompositeOperation = 'destination-out';
  g.fill();
  g.globalCompositeOperation = 'source-over';
  pen(g, k);
  g.lineWidth = 2;
  g.stroke();
  mark(g, x, y, 38, 38);
  g.globalAlpha = k;
  g.fill();
  if (k > 0.5) g.globalCompositeOperation = 'destination-out';
  g.globalAlpha = k > 0.5 ? 1 : PENCIL;
  say(g, n, x, y, 20, 'center');
  g.restore();
};
export const box = (g, x, y, s, kind) => {
  g.lineWidth = 2.4;
  g.setLineDash(kind === 'later' ? [5, 5] : []);
  g.strokeRect(x, y, s, s);
  g.setLineDash([]);
  if (kind === 'pass' || kind === 'gap') g.fillRect(x, y, s, s);
  if (kind === 'gap') {
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.globalAlpha = 1;
    g.fillRect(x + s * 0.36, y - 2, s * 0.28, s * 0.62);
    g.restore();
  }
};
export const MINE = [
  ['pass', 'My part'],
  ['open', 'Connected system']
];
export const strip = (g, name, state, key) => {
  pen(g, 0);
  g.globalAlpha = 0.42;
  line(g, 24, 654, 1256, 654);
  pen(g, 1);
  say(g, name, 24, 686, 24);
  say(g, state, 24 + name.length * 14.2 + 34, 686, 20, 'left', 0.75);
  let x = 1256;
  for (const [kind, s] of [...key].reverse()) {
    x -= s.length * 11.7;
    say(g, s, x, 686, 20, 'left', 0.85);
    x -= 30;
    box(g, x, 677, 18, kind);
    x -= 26;
  }
};
// everything f draws, and everything it wipes out, at a part of its strength
export const ALPHA = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'globalAlpha');
export const fade = (g, a, f) => {
  if (a <= 0) return;
  if (a >= 1) return f();
  g.save();
  Object.defineProperty(g, 'globalAlpha', {
    configurable: true,
    get() {
      return ALPHA.get.call(g) / a;
    },
    set(v) {
      ALPHA.set.call(g, v * a);
    }
  });
  g.globalAlpha = 1;
  f();
  delete g.globalAlpha;
  g.restore();
};
export const works = (g, b, t, a, z) => {
  const k = clamp((t - a) / (z - a));
  if (k > 0 && k < 1) {
    pen(g, 1);
    g.lineWidth = 6;
    line(g, b[0], b[1] + b[3] - 3, b[0] + b[2] * k, b[1] + b[3] - 3);
  }
}; // a component at work
export const about = (g, x, y, s, f) => {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.translate(-x, -y);
  f();
  g.restore();
}; // draw smaller around a point
export const key = (g, x, y) => {
  g.beginPath();
  g.arc(x - 34, y, 19, 0, 7);
  g.moveTo(x - 15, y);
  g.lineTo(x + 52, y);
  g.moveTo(x + 48, y);
  g.lineTo(x + 48, y + 20);
  g.moveTo(x + 28, y);
  g.lineTo(x + 28, y + 16);
  const w = g.lineWidth;
  g.lineWidth = w * 1.7;
  g.stroke();
  g.lineWidth = w;
};
