import { clamp, mix, seg, pen, line, mark, route, hatch, word } from './pen.js';
import { GREY, say, wipe, zone, part, link, step, MINE, strip, fade, about, key } from './architecture.js';
// Mail hop, story and architecture in one drawing (see architecture.js). Opened, the floor of the mail server rises and the stop comes down out of it: it was a relay and a cleaning engine all along, and a key check stands where it stood.
// The story: one stop, tried in two places. At the front door it misses the mail between colleagues; between the queue and the mailbox it meets all of it.
let Y = 300,
  CY = 520;
const A = 400,
  B = 890,
  Q = 655,
  M = 1120,
  G = 100,
  W = 104,
  H = 72,
  FIN = 25.6; // route; stop at the front door, stop inside; queue, mailbox, outside world, colleague; envelope; start of the finish
const cut = (g, a, f) => {
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.globalAlpha = a;
  f();
  g.restore();
};
// the envelope; k is how much of it is cleaned, from the left
const mail = (g, x, y, k, a = 1) => {
  if (a <= 0) return;
  const l = x - W / 2,
    t = y - H / 2,
    m = W * k,
    flap = () => line(g, l, t, x, y + 7, l + W, t);
  cut(g, a, () => g.fillRect(l, t, W, H));
  pen(g, 1, a);
  if (k < 1) {
    g.save();
    g.beginPath();
    g.rect(l + m, t, W - m, H);
    g.clip();
    hatch(g, l, t, W, H, 10);
    flap();
    g.restore();
  }
  if (k > 0) {
    g.fillRect(l, t, m, H);
    g.save();
    g.beginPath();
    g.rect(l, t, m, H);
    g.clip();
    cut(g, a, flap);
    g.restore();
  }
  g.strokeRect(l, t, W, H);
  mark(g, x, y, W + 4, H + 4);
};
const stop = (g, x, up, k, a) => {
  if (a <= 0) return;
  g.save();
  g.translate(x, Y - up);
  pen(g, k, a);
  for (const [y, h] of [
    [-154, 100],
    [54, 56]
  ]) {
    cut(g, a, () => g.fillRect(-90, y, 180, h));
    hatch(g, -90, y, 180, h);
    g.strokeRect(-90, y, 180, h);
  }
  cut(g, 1, () => g.fillRect(-72, -136, 144, 64));
  g.strokeRect(-72, -136, 144, 64);
  word(g, 'STOP', 0, -101, 48, true);
  g.lineWidth = 1.8;
  line(g, -90, -54, -90, 54);
  line(g, 90, -54, 90, 54);
  g.restore();
};
const box = (g, l, w, s, k, size = 36) => {
  pen(g, k);
  cut(g, 1, () => g.fillRect(l, Y - 62, w, 124));
  g.strokeRect(l, Y - 62, w, 124);
  word(g, s, l + w / 2, mix(Y - 82, Y - 88, (size - 24) / 12), size);
};
const world = (g, size = 36) => {
  pen(g, 1);
  cut(g, 1, () => {
    g.beginPath();
    g.arc(G, Y, 72, 0, 7);
    g.fill();
  });
  g.beginPath();
  g.arc(G, Y, 72, 0, 7);
  g.moveTo(G + 32, Y);
  g.ellipse(G, Y, 32, 72, 0, 0, 7);
  g.moveTo(G - 72, Y);
  g.lineTo(G + 72, Y);
  g.stroke();
  word(g, 'OUTSIDE', 28, Y + 110, size, false, 'left');
};
const sign = (g, k, s = 1) =>
  about(g, 240, Y, s, () => {
    pen(g, k);
    line(g, 240, Y - 188, 302, Y - 126, 240, Y - 64, 178, Y - 126, 240, Y - 188, 302, Y - 126);
    line(g, 240, Y - 64, 240, Y);
    word(g, 'MX', 240, Y - 123, 42);
  });
const person = (g, x, k, a = 1) => {
  pen(g, k);
  cut(g, 1, () => g.fillRect(x - 48, CY - 12, 96, 120));
  g.beginPath();
  g.arc(x, CY + 18, 24, 0, 7);
  g.moveTo(x - 44, CY + 106);
  g.arc(x, CY + 106, 44, Math.PI, 0);
  g.closePath();
  g.stroke();
  if (a) {
    pen(g, k, a);
    word(g, 'COLLEAGUE', x + 66, CY + 84, 36, false, 'left');
  }
};
const ghost = (g, f) => {
  pen(g, 0, f);
  for (const [y, h] of [
    [-154, 100],
    [54, 56]
  ])
    g.strokeRect(A - 90, Y + y, 180, h);
};
const wipeLine = (g, x, y, k) => {
  const v = clamp(k * 12) * clamp((1 - k) * 12);
  if (v > 0) {
    pen(g, 1, v);
    line(g, x + W * (k - 0.5), y - 50, x + W * (k - 0.5), y + 50);
  }
};
// a trip is a list of [from, to, start, end]; it returns where the envelope is
const trip = (t, s) => {
  let p = s[0][0];
  for (const [a, b, u, v] of s)
    if (t >= u) {
      const k = seg(t, u, v);
      p = [mix(a[0], b[0], k), mix(a[1], b[1], k)];
    }
  return p;
};
const out = [G, Y],
  man = [Q, CY - 82],
  q = [Q, Y],
  sa = [A, Y],
  sb = [B, Y],
  m1 = [M - 10, Y - 10],
  m2 = [M + 10, Y + 10];
const T1 = [
    [out, sa, 3.4, 4.6],
    [sa, q, 6.4, 7.3],
    [q, m1, 7.8, 8.9]
  ],
  T2 = [
    [man, q, 9.5, 10.3],
    [q, m2, 10.7, 11.8]
  ],
  T3 = [
    [out, q, 15.4, 16.8],
    [q, sb, 17.2, 18],
    [sb, m1, 19.4, 20.2]
  ],
  T4 = [
    [man, q, 20.6, 21.4],
    [q, sb, 21.8, 22.6],
    [sb, m2, 24, 24.8]
  ];
const story = (g, t) => {
  if (t >= FIN + 1) t = 0; // the finished drawing is frame 0
  const full = Math.max(1 - seg(t, 0, 1.2), seg(t, FIN, FIN + 1)),
    ink = a => Math.max(full, seg(t, a - 0.4, a + 0.3)),
    gone = 1 - seg(t, 13, 13.7);
  // the routes: pencil, then ink once mail has used them
  pen(g, 0);
  line(g, G, Y, M, Y);
  line(g, Q, CY, Q, Y);
  if (full) {
    pen(g, 1, full);
    line(g, G, Y, M, Y);
    line(g, Q, CY, Q, Y);
  }
  pen(g, 1);
  line(g, G, Y, Math.max(G, trip(t, T1)[0]), Y);
  if (t > 9.5) line(g, Q, CY, Q, trip(t, T2)[1]);
  // the company's own mail server, and everything in it
  pen(g, ink(6.9));
  g.strokeRect(530, 60, 712, 600);
  word(g, 'MAIL SERVER', 556, 104, 36, false, 'left');
  box(g, Q - 80, 160, 'QUEUE', ink(7));
  box(g, M - 80, 160, 'MAILBOX', ink(8.6));
  // the outside world, and the sign that tells mail where to go
  world(g);
  sign(g, ink(3.9));
  // the colleague, inside
  person(g, Q, ink(9.4));
  // the stop: comes down at the front door, is lifted out, and set down inside. Its first place stays as a pencil outline
  const lift = seg(t, 13.2, 14),
    over = seg(t, 13.8, 14.8),
    down = seg(t, 14.6, 15.3);
  if (t >= 1.2 && t < 13.2) stop(g, A, 120 * (1 - seg(t, 1.5, 2.7)), 1, clamp((t - 1.5) / 0.8));
  else {
    const f = Math.max(full, seg(t, 13.4, 14.4));
    ghost(g, f);
    if (t < 1.2) stop(g, B, 0, 1, full);
    else stop(g, mix(A, B, over), 64 * lift * (1 - down), 1, 1);
  }
  // mail that has arrived: the colleague's first letter lands uncleaned
  if (t < 1.2 || t > FIN) {
    mail(g, ...m1, 1, full);
    mail(g, ...m2, 1, full);
  }
  mail(g, ...out, 0, t < 3.4 ? 1 : Math.max(seg(t, 13.6, 14.6) * (t < 15.4), seg(t, FIN, FIN + 1)));
  mail(g, ...man, 0, t < 9.5 ? 1 : Math.max(seg(t, 13.6, 14.6) * (t < 20.6), seg(t, FIN, FIN + 1)));
  const c1 = seg(t, 4.8, 6.2),
    c3 = seg(t, 18.1, 19.3),
    c4 = seg(t, 22.7, 23.9);
  if (t >= 3.4 && t < 13.7) mail(g, ...trip(t, T1), c1, gone);
  if (t >= 9.5 && t < 13.7) mail(g, ...trip(t, T2), 0, gone);
  if (t >= 15.4) mail(g, ...trip(t, T3), c3);
  if (t >= 20.6) mail(g, ...trip(t, T4), c4);
  // the line that cleans
  wipeLine(g, A, Y, c1);
  wipeLine(g, B, Y, c3);
  wipeLine(g, B, Y, c4);
};
// The architecture has its own run: the first idea is not tried again, and every message goes the long way round. One from outside, then one from a colleague
const EX = 1117,
  EY = 551,
  way = (first, s, end) => [
    [...first, s, s + 1.5],
    [[640, 190], [750, 190], s + 1.6, s + 2],
    [[750, 190], [750, EY], s + 2.1, s + 3.3],
    [[825, EY], [EX, EY], s + 3.5, s + 4.6],
    [[EX, EY], [825, EY], s + 6.2, s + 7.2],
    [[805, EY], [805, 190], s + 7.5, s + 8.7],
    [[805, 190], [944, 190], s + 9, s + 9.7],
    [[944, 190], end, s + 10.4, s + 11.2]
  ],
  WAYS = [
    way(
      [
        [G, 190],
        [640, 190]
      ],
      1.4,
      [1132, 180]
    ),
    way(
      [
        [612, 372],
        [612, 190]
      ],
      12.4,
      [1152, 200]
    )
  ];
const EXTRA = [
    ['first idea', A, -104],
    ['misses internal mail', A, 134]
  ],
  STEP = [
    ['1', 552, 190, 2.4],
    ['1', 612, 292, 12.9],
    ['2', 750, 292, 3.7],
    ['3', 750, 418, 4.4],
    ['4', 961, 551, 5.3],
    ['5', 805, 318, 9.6],
    ['6', 857, 190, 10.6]
  ],
  DOWN = [750, 252, 750, 440],
  UP = [805, 440, 805, 252];
const relay = (g, k) =>
    part(g, { b: [720, 440, 210, 178], name: 'Relay', sub: ['Node.js service', '15 at a time'], mine: true }, k),
  engine = (g, b, k) => part(g, { b, name: 'Cleaning engine' }, k),
  ENGINE = [992, 440, 250, 178],
  small = (g, s, x, y, k, a = 1) => about(g, x, y, s, () => mail(g, x, y, k, a));
const sheetOf = g => {
    zone(g, [704, 396, 552, 238, 'OUTSIDE THE MAIL SOFTWARE', 1]);
  },
  ideas = g => {
    pen(g, 1, 0.7);
    for (const [s, x, y] of EXTRA) say(g, s, x, Y + y, 20, 'center');
  },
  check = (g, k) => {
    box(g, 884, 120, 'KEY CHECK', k, 24);
    about(g, 944, 190, 0.62, () => key(g, 944, 186));
  },
  title = g => strip(g, 'Mail hop', 'Lab, December 2026', MINE);
const open = (g, t) => {
  if (t >= FIN + 1) t = 0;
  Y = 190;
  CY = 440;
  const full = Math.max(1 - seg(t, 0, 1.2), seg(t, FIN, FIN + 1)),
    K = (a, b) => Math.max(full, seg(t, a, b)),
    ink = a => K(a - 0.3, a + 0.3);
  pen(g, 0);
  line(g, G, Y, 1062, Y);
  line(g, 612, CY, 612, Y);
  for (const [p, k] of [
    [[G, Y, 575, Y], K(1.4, 2.6)],
    [[830, Y, 1062, Y], K(10.3, 12.2)],
    [[612, CY, 612, Y], K(12.4, 13.4)]
  ])
    if (k) {
      pen(g, 1);
      route(g, p, k);
    }
  pen(g, ink(2.3));
  g.strokeRect(530, 24, 712, 306);
  word(g, 'MAIL SERVER', 556, 52, 24, false, 'left');
  box(g, 575, 255, 'QUEUE', ink(2.4), 24);
  box(g, 1062, 160, 'MAILBOX', ink(12.5), 24);
  world(g, 24);
  sign(g, ink(1.8), 0.66);
  ghost(g, 1);
  person(g, 612, ink(12.3), 0);
  sheetOf(g);
  pen(g, ink(12.3));
  say(g, 'COLLEAGUE', 556, CY + 84, 24, 'right');
  ideas(g);
  link(g, { p: DOWN }, K(3.5, 4.7));
  link(g, { p: UP }, K(8.9, 10.1));
  engine(g, ENGINE, ink(5.7));
  link(g, { p: [930, 519, 992, 519] }, K(4.9, 5.6));
  link(g, { p: [992, 583, 930, 583] }, K(7.6, 8.3));
  check(g, ink(10.9));
  pen(g, ink(3.6));
  say(g, 'folder', 736, 366, 20, 'right');
  pen(g, ink(9.4));
  say(g, 'with key', 821, 366);
  pen(g, ink(5.2));
  say(g, 'REST', 961, 494, 20, 'center');
  for (const s of STEP) step(g, s, ink(s[3]));
  title(g);
  if (full) {
    small(g, 0.8, 1132, 180, 1, full);
    small(g, 0.8, 1152, 200, 1, full);
    small(g, 0.8, EX, EY, 0.5, full);
  }
  if (t < 1.4 || t > FIN) small(g, 0.8, G, Y, 0, t < 1.4 ? 1 : full);
  if (t < 12.4 || t > FIN) small(g, 0.8, 612, 372, 0, t < 12.4 ? 1 : full);
  WAYS.forEach(w => {
    const s = w[0][2],
      k = seg(t, s + 4.7, s + 6);
    if (t >= s && t <= FIN + 1) {
      const p = trip(t, w);
      small(g, 0.8, ...p, k);
      about(g, ...p, 0.8, () => wipeLine(g, ...p, k));
    }
  });
  relay(g, ink(4.7));
};
// Between the two, at rest. All parts travel on one beat, V, and no line is driven through another part: the floor of the server opens, the stop goes down through it, the floor closes behind it.
// The stop is never swapped: its frame turns into the relay, and the engine slides out from behind it. What is new after that fades in, in the order a message meets it.
const grow = (g, A) => {
  const V = seg(A, 0.02, 0.56),
    R = seg(A, 0.4, 0.74),
    E = seg(A, 0.56, 0.86),
    F = seg(A, 0.46, 0.68),
    S = mix(1, 0.8, V),
    z = mix(36, 24, V),
    px = mix(Q, 612, V),
    mx = mix(1040, 1062, V),
    low = mix(660, 330, V),
    gap = 356 * (seg(A, 0, 0.15) - seg(A, 0.5, 0.72)),
    at = (a, b, f) => fade(g, seg(A, a, b), () => f(g));
  Y = mix(300, 190, V);
  CY = mix(520, 440, V);
  pen(g, 1);
  line(g, G, Y, mx, Y);
  line(g, px, CY, px, Y);
  line(g, 886 - gap, low, 530, low, 530, mix(60, 24, V), 1242, mix(60, 24, V), 1242, low, 886 + gap, low);
  word(g, 'MAIL SERVER', 556, mix(104, 52, V), z, false, 'left');
  box(g, 575, mix(160, 255, seg(A, 0.36, 0.68)), 'QUEUE', 1, z);
  box(g, mx, 160, 'MAILBOX', 1, z);
  world(g, z);
  sign(g, 1, mix(1, 0.66, V));
  ghost(g, 1);
  person(g, px, 1, 1 - seg(A, 0, 0.2));
  at(0.58, 0.8, sheetOf);
  at(0.5, 0.66, () => {
    pen(g, 1);
    say(g, 'COLLEAGUE', 556, CY + 84, 24, 'right');
  });
  at(0.66, 0.86, ideas);
  at(0.6, 0.8, () => check(g, 1));
  const run = 188 * seg(A, 0.62, 0.82);
  if (run)
    for (const [p, y] of [
      [DOWN, 252],
      [UP, 440 - run]
    ]) {
      g.save();
      g.beginPath();
      g.rect(0, y, 1280, run);
      g.clip();
      link(g, { p }, 1);
      g.restore();
    }
  const sx = mix(B, 825, V),
    sy = mix(300, 551, V),
    x = mix(sx - 90, 720, R),
    y = mix(sy - 154, 440, R),
    w = mix(180, 210, R),
    h = mix(264, 178, R);
  if (E) {
    const b = [x, y, w, h].map((v, i) => mix(v, ENGINE[i], E));
    g.save();
    g.beginPath();
    g.rect(b[0] - 2, b[1] - 2, b[2] + 4, b[3] + 4);
    g.clip();
    engine(g, b, 1);
    small(g, 0.8, b[0] + b[2] / 2, EY, 0.5);
    g.restore();
  }
  at(0.8, 0.92, () => {
    link(g, { p: [930, 519, 992, 519] }, 1);
    link(g, { p: [992, 583, 930, 583] }, 1);
  });
  if (!R) stop(g, sx, Y - sy, 1, 1);
  else {
    const head = mix(100, 44, R),
      foot = y + h - mix(56, 0, R),
      r = x + w,
      b = y + h;
    wipe(g, x, y, w, h);
    pen(g, 1, 1 - F);
    hatch(g, x, y, w, head);
    if (b > foot) hatch(g, x, foot, w, b - foot);
    pen(g, 1, F);
    g.fillRect(x, y, w, head);
    pen(g, 1, 1 - F);
    line(g, x, y + head, r, y + head);
    pen(g, 1, 1 - R);
    line(g, x, foot, r, foot);
    pen(g, 1);
    line(g, x, y + head, x, y, r, y, r, y + head);
    line(g, x, foot, x, b, r, b, r, foot);
    g.lineWidth = mix(1.8, 3.4, R);
    line(g, x, y + head, x, foot);
    line(g, r, y + head, r, foot);
    fade(g, 1 - seg(A, 0.4, 0.56), () =>
      about(g, x + w / 2, y + head / 2, head / 100, () => {
        const c = x + w / 2,
          m = y + head / 2;
        pen(g, 1);
        cut(g, 1, () => g.fillRect(c - 72, m - 32, 144, 64));
        g.strokeRect(c - 72, m - 32, 144, 64);
        word(g, 'STOP', c, m + 3, 48, true);
      })
    );
    at(0.6, 0.76, () => {
      pen(g, 1);
      cut(g, 1, () => say(g, 'Relay', x + 16, y + 22, 24));
    });
    at(0.7, 0.86, () => {
      pen(g, 1);
      ['Node.js service', '15 at a time'].forEach((s, i) =>
        say(g, s, x + 16, y + 68 + i * 27, 20, 'left', GREY + 0.15)
      );
    });
  }
  at(0.78, 0.92, () => {
    pen(g, 1);
    say(g, 'folder', 736, 366, 20, 'right');
    say(g, 'with key', 821, 366);
    say(g, 'REST', 961, 494, 20, 'center');
  });
  STEP.forEach((s, i) => at(0.68 + i * 0.035, 0.79 + i * 0.035, () => step(g, s, 1)));
  at(0.72, 0.95, title);
  small(g, S, mx + 70, Y - 10, 1);
  small(g, S, mx + 90, Y + 10, 1);
  small(g, S, G, Y, 0);
  small(g, S, px, mix(438, 372, V), 0);
};
export default {
  len: 31,
  grow: 2.4,
  rest: true,
  draw(g, t, A = 0) {
    Y = 300;
    CY = 520;
    A <= 0 ? story(g, t) : A < 1 ? grow(g, A) : open(g, t);
  }
}; // rest: the two runs have their own timing, so it grows only from the finished drawing
