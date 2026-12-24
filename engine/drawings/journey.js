import { clamp, mix, seg, pen, line, hatch, mark, word, sheet } from './pen.js';
import { say, wipe, part, link, step, MINE, strip, works, about, key } from './architecture.js';
// Data Journey, story and architecture in one drawing. grow 0: the story, for the wall. grow 1: the floor has risen, what was in the lower places stands in the systems below, and the sheet around it is drawn. Needs architecture.js.
// Three rooms in a row. Upper place of each room: what happens to the sheet. Lower place: what stays behind (the original file), what most people see (covered digits), and the hardware the key never leaves.
const H = 128,
  W = H * 0.78,
  C = [110, 341.3, 640, 938.7, 1170],
  D = 72;
let Y = 322,
  L = 536; // sheet size, height of the route, height of the lower place, stops along the route, door leaf
const MOVE = [
    [1.1, 2.5],
    [6.6, 8],
    [11, 12.4],
    [15.5, 16.9]
  ],
  GATE = [
    [202, 1],
    [500.7, 1],
    [799.3, 1],
    [1078, -1]
  ]; // gate: hinge x, side it swings to
const PART = [
    [-10, -9],
    [10, -9],
    [-10, 9],
    [10, 9]
  ],
  SLOT = [-31.5, -10.5, 10.5, 31.5];
let WALL;
const BOX = new Path2D(`M${938.7 - 96} -62h192v124h-192ZM${938.7 - 78} -44h156v88h-156Z`);
const build = A => {
  Y = mix(322, 250, A);
  L = mix(536, 566, A);
  C[0] = mix(110, 95, A);
  C[4] = mix(1170, 1185, A);
  WALL = new Path2D();
  for (const [a, b, e] of [
    [mix(60, 20, A), mix(80, 60, A), Y - D],
    [mix(660, 364, A), mix(640, 344, A), Y + D]
  ]) {
    WALL.moveTo(182, a);
    WALL.lineTo(1098, a);
    for (let i = 3; i >= 0; i--) {
      const x = 182 + i * 298.67;
      WALL.lineTo(x + 20, i < 3 ? b : e);
      WALL.lineTo(x + 20, e);
      WALL.lineTo(x, e);
      if (i) WALL.lineTo(x, b);
    }
    WALL.closePath();
  }
};
const clear = g => {
  const a = g.globalAlpha;
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'destination-out';
  g.fill();
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = a;
};
const walls = (g, k, x, w) => {
  if (w <= 0) return;
  pen(g, k);
  g.save();
  g.beginPath();
  g.rect(x, 0, w, 720);
  g.clip();
  g.stroke(WALL);
  g.clip(WALL);
  hatch(g, 182, 20, 916, 640, 12);
  g.restore();
};
// one quarter of the sheet; the lower left one can grow until it fills the place of the missing one
const quarter = (g, i, x, y, grow = 0) => {
  const l = x - W / 2,
    t = y - H / 2,
    c = H * 0.24;
  g.beginPath();
  if (i === 1) {
    g.moveTo(x, t);
    g.lineTo(x + W / 2 - c, t);
    g.lineTo(x + W / 2, t + c);
    g.lineTo(x + W / 2, y);
    g.lineTo(x, y);
    g.closePath();
  } else g.rect(i === 3 ? x : l, i ? y : t, (W / 2) * (1 + grow), H / 2);
};
const piece = (g, i, x, y, clean, k, a, cut, grow) => {
  pen(g, k, a);
  quarter(g, i, x, y, grow);
  clear(g);
  if (clean < 1) {
    g.save();
    g.clip();
    g.globalAlpha *= 1 - clean;
    hatch(g, x - W / 2, y - H / 2, W, H, 9);
    g.restore();
    quarter(g, i, x, y, grow);
  }
  const b = g.globalAlpha;
  g.globalAlpha = b * clean;
  g.fill();
  g.globalAlpha = b * cut;
  g.stroke();
};
const leaf = (g, x, y) => {
  const l = x - W / 2,
    t = y - H / 2,
    c = H * 0.24;
  mark(g, x, y, W + 4, H + 4);
  g.beginPath();
  g.moveTo(l, t);
  g.lineTo(l + W - c, t);
  g.lineTo(l + W, t + c);
  g.lineTo(l + W, t + H);
  g.lineTo(l, t + H);
  g.closePath();
};
const gate = (g, x, s, o, k) => {
  const a = (o * Math.PI) / 2,
    dx = Math.sin(a) * D * s,
    dy = Math.cos(a) * D;
  pen(g, k);
  g.lineWidth *= 1.7;
  line(g, x, Y - D, x + dx, Y - D + dy);
  line(g, x, Y + D, x + dx, Y + D - dy);
  pen(g, 0, 0.4 + 0.5 * k);
  g.beginPath();
  g.arc(x, Y - D, D, s > 0 ? 0 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI);
  g.moveTo(x, Y);
  g.arc(x, Y + D, D, s > 0 ? -Math.PI / 2 : -Math.PI / 2, s > 0 ? 0 : -Math.PI, s < 0);
  g.stroke();
};
const lock = (g, x, y, k, up, a = 1) => {
  const b = y - 27,
    c = b - 13 - up;
  pen(g, k, a);
  g.beginPath();
  g.moveTo(x - 26, b);
  g.lineTo(x - 26, c);
  g.arc(x, c, 26, Math.PI, 0);
  g.lineTo(x + 26, b - up);
  g.lineTo(x + 13, b - up);
  g.lineTo(x + 13, c);
  g.arc(x, c, 13, 0, Math.PI, true);
  g.lineTo(x - 13, b);
  g.closePath();
  clear(g);
  g.stroke();
  g.beginPath();
  g.rect(x - 37, b, 74, 54);
  clear(g);
  g.stroke();
  g.beginPath();
  g.arc(x, y - 4, 6, 0, 7);
  g.rect(x - 2.5, y - 2, 5, 14);
  g.fill();
};
const sealed = (g, x, k, a) => {
  pen(g, k);
  leaf(g, x, Y);
  clear(g);
  g.stroke();
  if (a) {
    pen(g, 1, a);
    g.fill();
  }
  lock(g, x, Y + 16, k, 0);
};
const LEFT = 0.6,
  OLD = '1234',
  NEW = '7058'; // LEFT: how strong the original stays; the real digits, and the stand-in with as many digits
const digit = (g, s, i, x, y, a = 1) => {
  const b = g.globalAlpha;
  g.globalAlpha = b * a;
  word(g, s[i], x + SLOT[i] - 1, y, 38, true);
  g.globalAlpha = b;
};
// the architecture: the platform's name, the application at both ends, and one system under each gate. down, up: when a gate asks and is answered
const SYS = [
  ['Cleaning engine', 'REST', [2.6, 3.6], [4.1, 5.2]],
  ['Token server', 'REST', [7.8, 8.2], [8.8, 9.3]],
  ['Hardware module', 'PKCS#11', [12.5, 13], [13.4, 13.9]]
];
const around = (g, t, rest, B) => {
  const K = (a, b) => Math.max(rest, seg(t, a, b));
  g.save();
  g.beginPath();
  g.rect(182, 316, 916, 404 * B);
  g.rect(0, 367, 1280, Math.max(0, 404 * B - 51));
  g.rect(182 - 182 * B, 0, 182 * B, 364);
  g.rect(1098, 0, 182 * B, 364);
  g.clip();
  part(g, { b: [24, 134, 142, 230], name: 'App' }, 1);
  say(g, 'sends', 95, 338, 20, 'center', 0.8);
  part(g, { b: [1114, 134, 142, 230], name: 'App' }, K(16.2, 17));
  say(g, 'gets back', 1185, 338, 20, 'center', 0.8);
  SYS.forEach(([name, by, ask, ans], i) => {
    const x = C[i + 1],
      b = [x - 125, 452, 250, 184];
    part(g, { b, name }, K(ask[0] + 0.3, ask[1] + 0.2));
    works(g, b, t, ask[1], ans[0]);
    pen(g, K(...ask));
    say(g, by, x + 68, 408);
    link(g, { p: [x - 24, Y + H / 2 + 8, x - 24, 452] }, K(...ask));
    link(g, { p: [x + 24, 452, x + 24, Y + H / 2 + 8] }, K(...ans));
    step(g, [i + 1 + '', x - 24, 408], K(...ask));
  });
  strip(g, 'Data Journey', 'Design. This file needs all three gates', MINE);
  g.restore();
};
export default {
  len: 20,
  grow: 1.6,
  draw(g, t, A = 0) {
    const M = seg(A, 0.12, 0.6),
      B = seg(A, 0.5, 1),
      S = mix(1, 0.84, M);
    build(M); // M: how far the floor has risen, B: how much of the architecture is drawn
    const rest = 1 - seg(t, 0, 1.2),
      go = i => seg(t, MOVE[i][0], MOVE[i][1]),
      here = i => Math.max(rest, seg(t, MOVE[i][0] + 0.6, MOVE[i][1] + 0.2)),
      left = i => Math.max(rest, seg(t, MOVE[i][0] + 0.4, MOVE[i][1] + 0.2));
    let x = C[0],
      front = 160;
    for (let i = 0; i < 4; i++) {
      const k = go(i);
      x += (C[i + 1] - C[i]) * k;
      if (i < 3) front += [344, 298.7, 300][i] * k;
    }
    // the building: inked room by room, just ahead of the sheet
    walls(g, 1, 0, front);
    walls(g, rest, front, 1280 - front);
    for (let i = 0; i < 4; i++) {
      const [a, b] = MOVE[i],
        o = seg(t, a - 0.4, a + 0.5) * (1 - seg(t, b - 0.2, b + 0.7));
      gate(g, GATE[i][0], GATE[i][1], o, Math.max(rest, seg(t, a - 0.4, a + 0.3)));
    }
    if (A)
      for (let i = 1; i < 4; i++) {
        const w = mix(108 * seg(A, 0, 0.14), 62, seg(A, 0.45, 0.62)),
          y = mix(640, 344, M);
        if (w < 2) continue;
        wipe(g, C[i] - w, y - 3, 2 * w, 26);
        pen(g, here(i - 1));
        line(g, C[i] - w, y - 2, C[i] - w, y + 22);
        line(g, C[i] + w, y - 2, C[i] + w, y + 22);
      } // the floor opens over each system
    if (B) {
      pen(g, here(0), B);
      g.fillRect(182, 20, 916, 40);
      g.save();
      g.globalCompositeOperation = 'destination-out';
      g.globalAlpha = B;
      say(g, 'One platform, one API', 640, 40, 24, 'center');
      g.restore();
      around(g, t, rest, B);
    }
    ['REBUILD', 'REPLACE', 'SEAL'].forEach((s, i) => {
      pen(g, here(i));
      word(g, s, C[i + 1], mix(143, 108, M), mix(54, 44, M), true);
    });
    // the plan of what happens in each room, inked when the sheet has moved on
    pen(g, left(1));
    leaf(g, C[1], Y);
    g.stroke();
    line(g, C[1] - W / 2, Y, C[1] + W / 2, Y);
    line(g, C[1], Y - H / 2, C[1], Y + H / 2);
    pen(g, left(2));
    leaf(g, C[2], Y);
    g.stroke();
    for (let i = 0; i < 4; i++) digit(g, NEW, i, C[2], Y + 18);
    sealed(g, C[3], left(3), 0);
    // what most people see: a thin window with the digits covered
    const see = Math.max(rest, seg(t, 9.4, 10.2));
    if (B) {
      pen(g, see, B);
      say(g, 'on screen', 640, 616, 20, 'center', 0.8);
    }
    about(g, 640, L, S, () => {
      pen(g, see);
      g.lineWidth = 2;
      g.strokeRect(640 - 74, L - 32, 148, 64);
      g.beginPath();
      for (const x of [-42, -14]) {
        g.moveTo(640 + x + 8, L);
        g.arc(640 + x, L, 8, 0, 7);
      }
      g.fill();
      word(g, '34', 640 + 34, L + 3, 40, true);
    });
    // the hardware module: closed, with the key in it. The key never moves
    const ask = seg(t, 12.5, 13.1);
    about(g, C[3], L, S, () => {
      pen(g, Math.max(rest, here(2)));
      g.save();
      g.translate(0, L);
      g.stroke(BOX);
      g.clip(BOX, 'evenodd');
      hatch(g, 842, -62, 194, 124, 12);
      g.restore();
      key(g, C[3], L);
    });
    if (A < 1) {
      pen(g, Math.max(rest, ask), Math.max(rest, ask) * (1 - clamp(A / 0.4)));
      g.lineWidth = 2;
      line(g, C[3], L - 62, C[3], mix(L - 62, Y + H / 2, Math.max(rest, ask)));
    }
    // the original file, taken apart, stays in the first room
    if (t < 1.2)
      about(g, C[1], L, S, () => {
        for (let i = 0; i < 4; i++) piece(g, i, C[1] + PART[i][0], L + PART[i][1], 0, LEFT, rest, 1);
      });
    // both ends of the route
    if (t > 1.1) {
      pen(g, seg(t, 16.5, 17.5));
      leaf(g, C[0], Y);
      g.save();
      g.clip();
      hatch(g, C[0] - W / 2, Y - H / 2, W, H, 9);
      g.restore();
      leaf(g, C[0], Y);
      g.stroke();
    }
    sealed(g, C[4], rest, rest);
    // the traveller
    pen(g, 1);
    if (t < 2.6) sheet(g, x, Y, 0, H);
    else {
      // rebuild: the original goes down in pieces, and solid copies of the good parts come up; the last one grows into the place of the part that is not copied
      const d = seg(t, 2.6, 3.8),
        e = clamp(d * 6);
      about(g, C[1], mix(Y, L, d), mix(1, S, d), () => {
        for (let i = 0; i < 4; i++)
          piece(g, i, C[1] + PART[i][0] * e, mix(Y, L, d) + PART[i][1] * e, 0, mix(1, LEFT, seg(t, 4.4, 5.4)), 1, 1);
      });
      if (t < 6.5) {
        const u = seg(t, 4.1, 5.4),
          j = seg(t, 5.5, 6.3);
        if (u)
          for (let i = 0; i < 3; i++)
            piece(
              g,
              i,
              C[1] + PART[i][0] * (1 - j),
              mix(L, Y, u) + PART[i][1] * (1 - j),
              1,
              1,
              clamp(u * 5),
              1,
              i === 2 ? j : 0
            );
      }
    }
    if (t >= 6.5) {
      pen(g, 1);
      if (t < 14.2) sheet(g, x, Y, 1, H);
      else sealed(g, x, 1, 1);
      // the digits change where they stand; "xor" makes them dark on the solid sheet
      if (t < 14.2) {
        pen(g, 1);
        g.save();
        g.beginPath();
        g.rect(x - W / 2, Y - 6, W, 46);
        g.clip();
        g.globalCompositeOperation = 'xor';
        const s = seg(t, 6.5, 7.1),
          off = 1 - seg(t, 12.4, 13);
        for (let i = 0; i < 4; i++) {
          const m = seg(t, 8.3 + i * 0.16, 8.9 + i * 0.16);
          if (m < 1) digit(g, OLD, i, x, Y + 18 - 44 * m, s);
          if (m > 0) digit(g, NEW, i, x, Y + 18 + 44 * (1 - m), off);
        }
        g.restore();
      }
      if (t > 13 && t < 14.2) lock(g, x, Y + 16, 1, 16 * (1 - seg(t, 13.6, 14.2)), seg(t, 13, 13.5));
    }
  }
};
