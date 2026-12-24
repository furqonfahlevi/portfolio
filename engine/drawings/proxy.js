import { clamp, mix, seg, pen, line, mark, route, hatch, word } from './pen.js';
import { say, zone, part, link, step, MINE, strip } from './architecture.js';
// Uploads cleaned at the proxy, story and architecture in one drawing (see architecture.js).
// The story: the file travels in its package. The package waits at the ICAP service while the engine rebuilds the file. The application is the one part that never changes.
const Y = 250,
  L = 555,
  R = 725,
  IY = 531,
  E = 1080,
  FIN = 18.2,
  H = 80,
  W = H * 0.78,
  F = H * 0.24; // axis, line down, line up, height of the lower row, engine, start of the finish, sheet size
const IN = [285, Y, L, Y],
  DOWN = [L, Y, L, IY, 640, IY],
  UP = [640, IY, R, IY, R, Y],
  OUT = [R, Y, 1100, Y],
  ROUTES = new Path2D(`M212 ${Y}H${L}V${IY}H${E}M${R} ${IY}V${Y}H1100`),
  SHEET = new Path2D(`M${-W / 2} ${-H / 2}H${W / 2 - F}L${W / 2} ${F - H / 2}V${H / 2}H${-W / 2}Z`);
const cut = (g, a, f) => {
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.globalAlpha = a;
  f();
  g.restore();
};
// the kit's sheet, rebuilt line by line (n of 6 lines) and able to fade without a jump in the line beneath it
const page = (g, x, y, n, a = 1) => {
  if (a <= 0) return;
  g.save();
  g.translate(x, y);
  cut(g, a, () => g.fill(SHEET));
  pen(g, 1, a);
  g.save();
  g.clip(SHEET);
  const r = H / 6,
    i = Math.floor(n),
    m = W * (n - i);
  if (n < 6) {
    g.save();
    g.beginPath();
    g.rect(-W / 2, (i + 1) * r - H / 2, W, H);
    g.rect(m - W / 2, i * r - H / 2, W, r);
    g.clip();
    hatch(g, -W / 2, -H / 2, W, H, 9);
    g.restore();
  }
  g.fillRect(-W / 2, -H / 2, W, i * r);
  g.fillRect(-W / 2, i * r - H / 2, m, r);
  g.restore();
  g.stroke(SHEET);
  mark(g, 0, 0, W + 4, H + 4);
  g.restore();
};
// the package: a thin frame; o opens its right side
const pack = (g, x, y, o = 0, a = 1) => {
  if (a <= 0) return;
  cut(g, a, () => g.fillRect(x - 42, y - 51, 84, 102));
  pen(g, 1, a);
  g.lineWidth = 2;
  mark(g, x, y, 88, 106);
  const d = 51 * (1 - o);
  line(g, x + 42, y - 51 + d, x + 42, y - 51, x - 42, y - 51, x - 42, y + 51, x + 42, y + 51, x + 42, y + 51 - d);
};
// the architecture. K: ink of a link, ink: ink of a part
const around = (g, t, B, K, ink) => {
  g.save();
  g.beginPath();
  g.rect(0, 0, 1280 * B, 720);
  g.clip();
  zone(g, [923, 38, 243, 286, 'NOT TOUCHED']);
  for (const [s, x, y, a, k] of [
    ['HTTPS', 400, 160, 'center', 1.9],
    ['ICAP REQMOD', 541, 332, 'right', 4.9],
    ['REST', 860, 404, 'center', 6.9],
    ['new request', 739, 332, 'left', 13.2],
    ['clean', 877, 160, 'center', 15.9]
  ]) {
    pen(g, ink(k));
    say(g, s, x, y, 20, a);
  }
  link(g, { p: [700, 549, 700, 610, 904, 610] }, K(11.7, 12.4));
  pen(g, ink(12.3));
  say(g, 'every result', 716, 590);
  part(g, { b: [904, 588, 246, 44], name: 'Dashboard', mine: true }, ink(12.3));
  for (const s of [
    ['1', 436, 188, 2.3],
    ['2', 565, 308, 4.7],
    ['3', 838, 435, 6.8],
    ['4', 882, 435, 11.3],
    ['5', 715, 308, 13.6],
    ['6', 877, 188, 15.7]
  ])
    step(g, s, ink(s[3]));
  strip(g, 'Uploads cleaned at the proxy', 'Proof of concept', MINE);
  g.restore();
};
export default {
  len: 23,
  grow: 1.6,
  draw(g, t, A = 0) {
    if (t >= FIN + 1) t = 0; // the finished drawing is frame 0
    const M = seg(A, 0.05, 0.5),
      B = seg(A, 0.4, 1),
      z = mix(1, 0.88, M),
      ox = 640 - 640 * z,
      oy = mix(64, 24, M) - 64 * z;
    g.save();
    g.translate(ox, oy);
    g.scale(z, z);
    const full = Math.max(1 - seg(t, 0, 1.2), seg(t, FIN, FIN + 1)),
      ink = a => Math.max(full, seg(t, a - 0.5, a + 0.2));
    pen(g, 0);
    g.stroke(ROUTES);
    if (full) {
      pen(g, 1, full);
      g.lineCap = 'square';
      g.stroke(ROUTES);
    }
    pen(g, 1);
    g.lineCap = 'square';
    line(g, 212, Y, 285, Y);
    let p = route(g, IN, seg(t, 1.4, 2.8));
    if (t > 4.2) p = route(g, DOWN, seg(t, 4.2, 5.8));
    if (t > 12.6) p = route(g, UP, seg(t, 12.6, 14.2));
    if (t > 15.2) p = route(g, OUT, seg(t, 15.2, 16.8));
    const go = seg(t, 6.5, 7.7) - seg(t, 10.6, 11.8),
      fx = t > 6.4 && t < 12 ? mix(640, E, go) : p[0];
    if (t > 6.4) line(g, 640, IY, mix(640, E, seg(t, 6.5, 7.7)), IY);
    // the person
    pen(g, 1);
    g.beginPath();
    g.arc(128, 186, 38, 0, 7);
    g.moveTo(60, 330);
    g.arc(128, 330, 68, Math.PI, 0);
    g.closePath();
    g.stroke();
    word(g, 'UPLOAD', 60, 384, 40, false, 'left');
    // the proxy: way in, way out, and two doors down
    pen(g, ink(2.6));
    for (const [x, y, w, h] of [
      [440, 64, 400, 126],
      [440, 310, 69, 56],
      [601, 310, 78, 56],
      [771, 310, 69, 56]
    ]) {
      hatch(g, x, y, w, h);
      g.strokeRect(x, y, w, h);
    }
    cut(g, 1, () => g.fillRect(530, 88, 220, 78));
    g.strokeRect(530, 88, 220, 78);
    word(g, 'PROXY', 640, 131, 56, true);
    g.lineWidth = 1.8;
    g.strokeRect(440, 64, 400, 302);
    pen(g, ink(4.9));
    line(g, L - 12, 410, L, 424, L + 12, 410);
    pen(g, ink(13.4));
    line(g, R - 12, 424, R, 410, R + 12, 424);
    // the service that opens the package, and the engine that rebuilds the file
    const D1 = IY - 52,
      D2 = IY + 52;
    pen(g, ink(5.4));
    cut(g, 1, () => g.fillRect(440, 462, 400, 198));
    line(g, 509, 462, 440, 462, 440, 660, 840, 660, 840, D2);
    line(g, 840, D1, 840, 462, 771, 462);
    line(g, 601, 462, 679, 462);
    line(g, 440, 600, 840, 600);
    word(g, 'ICAP SERVICE', 462, 632, 40, false, 'left');
    if (B) {
      pen(g, ink(5.4), B);
      g.fillRect(440, 600, 400, 60);
      cut(g, B, () => word(g, 'ICAP SERVICE', 462, 632, 40, false, 'left'));
      pen(g, ink(5.4));
    }
    g.lineWidth = 1.8;
    line(g, 509, 462, 771, 462);
    line(g, 840, D1, 840, D2);
    pen(g, ink(7.2));
    cut(g, 1, () => g.fillRect(940, 462, 280, 198));
    line(g, 940, D1, 940, 462, 1220, 462, 1220, 660, 940, 660, 940, D2);
    line(g, 940, 600, 1220, 600);
    word(g, 'ENGINE', 962, 632, 40, false, 'left');
    g.lineWidth = 1.8;
    line(g, 940, D1, 940, D2);
    // the application: in ink from the first frame to the last, and nothing in it moves
    pen(g, 1);
    cut(g, 1, () => g.fillRect(980, 130, 240, 200));
    line(g, 980, Y - 56, 980, 130, 1220, 130, 1220, 330, 980, 330, 980, Y + 56);
    line(g, 980, 170, 1220, 170);
    for (const x of [1002, 1024]) {
      g.beginPath();
      g.arc(x, 150, 5, 0, 7);
      g.fill();
    }
    word(g, 'APP', 1100, 384, 40);
    if (B) {
      g.save();
      g.scale(1 / z, 1 / z);
      g.translate(-ox, -oy);
      around(g, t, B, (a, b) => Math.max(full, seg(t, a, b)), ink);
      g.restore();
    }
    // packages and sheets
    const n = 6 * clamp((t - 8) / 2.2),
      end = seg(t, FIN, FIN + 1),
      still = t < 1.4 ? full : 0,
      open = seg(t, 6, 6.5) - seg(t, 11.8, 12.3);
    pack(g, 285, Y, 0, end);
    page(g, 285, Y, 0, end);
    if (still || end) {
      pack(g, 640, IY, 1, Math.max(still, end));
      page(g, E, IY, 3, Math.max(still, end));
    }
    pack(g, 1100, Y, 0, still);
    page(g, 1100, Y, 6, still);
    pack(g, p[0], p[1], open);
    page(g, fx, p[1], n);
    g.restore();
  }
};
