import { mix, seg, pen, line, route, word, sheet } from './pen.js';
import { say, zone, part, link, box, strip, about } from './architecture.js';
// Trial to decision, story and architecture in one drawing (see architecture.js). Opened, the twelve boxes fly to the place where each of them is tested.
// The story: the page's code goes into the cloud and stays there, and the laptop receives only the result. Then the tests that were run are filled in: six of twelve, one of them with a gap.
const FIN = 15,
  KIND = ['pass', 'pass', 'open', 'pass', 'later', 'later', 'gap', 'pass', 'pass', 'later', 'later', 'later'],
  ROW = [0, 0, 0, 0, 1, 1, 2, 2, 2, 3, 3, 3],
  COL = [0, 1, 2, 3, 0, 1, 0, 1, 2, 0, 1, 2],
  RUN = [0, 1, 3, 6, 7, 8]; // RUN: the tests that were run, in order
const cloud = (g, x, y, w, h) => {
  const p = (...a) => a.map((v, i) => (i % 2 ? y + v * h : x + v * w));
  g.beginPath();
  g.moveTo(...p(0.18, 1));
  for (const c of [
    [0, 1, -0.02, 0.55, 0.15, 0.5],
    [0.13, 0.22, 0.33, 0.1, 0.42, 0.2],
    [0.5, -0.07, 0.82, -0.04, 0.83, 0.33],
    [1.03, 0.36, 1.06, 1, 0.84, 1]
  ])
    g.bezierCurveTo(...p(...c));
  g.closePath();
};
const clear = g => {
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.globalAlpha = 1;
  g.fill();
  g.restore();
};
const laptop = (g, x, y, s) =>
  about(g, x, y, s, () => {
    g.beginPath();
    g.rect(x - 75, y - 54, 150, 98);
    clear(g);
    g.stroke();
    g.fillRect(x - 94, y + 50, 188, 7);
  });
const site = (g, x, y, s) =>
  about(g, x, y, s, () => {
    g.beginPath();
    g.rect(x - 75, y - 54, 150, 111);
    clear(g);
    g.stroke();
    line(g, x - 75, y - 28, x + 75, y - 28);
    for (const d of [-62, -48]) {
      g.beginPath();
      g.arc(x + d, y - 41, 3.5, 0, 7);
      g.fill();
    }
    for (const [a, b] of [
      [-6, 90],
      [14, 110],
      [34, 60]
    ])
      line(g, x - 55, y + a, x - 55 + b, y + a);
  });
export default {
  len: 20,
  grow: 1.6,
  draw(g, t, A = 0) {
    if (t >= FIN + 1) t = 0; // the finished drawing is frame 0
    const V = seg(A, 0.05, 0.65),
      U = seg(A, 0.45, 1),
      full = Math.max(1 - seg(t, 0, 1.2), seg(t, FIN, FIN + 1)),
      K = (a, b) => Math.max(full, seg(t, a, b)),
      ink = a => K(a - 0.3, a + 0.3),
      reveal = f => {
        if (U) {
          g.save();
          g.beginPath();
          g.rect(0, 0, 1280 * U, 720);
          g.clip();
          f();
          g.restore();
        }
      }; // V: how far the parts have moved, U: how much of the architecture is drawn
    const S = mix(1.4, 0.8, V),
      lx = mix(190, 137, V),
      wx = mix(1090, 1135, V),
      y = mix(205, 214, V),
      up = mix(205, 150, V),
      low = mix(205, 244, V),
      R = mix(320, 230, V),
      L = mix(985, 1040, V),
      C = [mix(470, 462, V), mix(95, 44, V), mix(340, 456, V), mix(195, 296, V)],
      mid = C[0] + C[2] / 2,
      h = mix(78, 44, V),
      cx = mix(640, 868, V),
      cy = mix(204, 215, V);
    // out to the page and back: two ways that lie on each other in the story
    const WAY = [
        [R, up, mid, up],
        [mid, up, L, up],
        [L, low, mid, low],
        [mid, low, R, low]
      ],
      GO = [
        [1.4, 2.7],
        [2.9, 4],
        [4.4, 5.8],
        [6.6, 8]
      ];
    WAY.forEach((p, i) => {
      pen(g, 0);
      line(g, ...p);
      const k = K(...GO[i]);
      if (k) {
        pen(g, 1);
        route(g, p, k);
      }
    });
    reveal(() => {
      zone(g, [24, 24, 1232, 330, 'A. OUT TO THE INTERNET']);
      zone(g, [24, 378, 1232, 252, 'B. IN TO INTERNAL APPLICATIONS']);
      link(g, { p: [230, 150, 270, 150] }, K(1.4, 1.8));
      link(g, { p: [430, 150, 524, 150] }, K(2.2, 2.7));
      link(g, { p: [900, 150, 1040, 150] }, K(2.9, 4));
      link(g, { p: [1040, 244, 912, 244] }, K(4.4, 5.6));
      link(g, { p: [479, 244, 230, 244] }, K(6.9, 8));
      part(g, { b: [44, 96, 186, 190], name: 'Laptop' }, 1);
      part(g, { b: [270, 92, 160, 116], name: 'Steering', sub: ['a prefix on', 'the address'] }, ink(1.9));
      part(g, { b: [1040, 96, 190, 190], name: 'Website' }, ink(4));
      pen(g, ink(5));
      say(g, 'page code', 976, 272, 20, 'center');
      pen(g, ink(7.4));
      say(g, 'result', 350, 272, 20, 'center');
      for (const [x, w, name, ...sub] of [
        [44, 210, 'Own device', 'no VPN,', 'no agent'],
        [420, 240, 'Isolation cloud', 'sign-in, MFA'],
        [740, 200, 'Connector', 'one policy', 'per app'],
        [1020, 210, 'Internal app', 'web, SSH,', 'remote desktop']
      ])
        part(g, { b: [x, 436, w, 116], name, sub, dash: 1 }, 0.3);
      for (const p of [
        [254, 494, 420, 494],
        [660, 494, 740, 494],
        [940, 494, 1020, 494]
      ])
        link(g, { p, dash: 1 }, 0);
      pen(g, 0, 1.8);
      say(g, 'ACCESS', 436, 592);
      say(g, 'waiting on setup', 740, 592);
      strip(g, 'Trial to decision', 'Interim, 6 of 12 run', [
        ['pass', 'Passed'],
        ['gap', 'Passed, gap found'],
        ['open', 'Not run'],
        ['later', 'Deferred']
      ]);
    });
    // the result leaves from under the cloud; the page itself stays in it
    const back = seg(t, 6.6, 8);
    pen(g, 1);
    if (back > 0 && back < 1) sheet(g, mix(mid, lx, back), mix(low, y - 4, seg(back, 0.75, 1)), 1, h);
    pen(g, ink(2.7));
    cloud(g, ...C);
    clear(g);
    g.stroke();
    pen(g, 1);
    laptop(g, lx, y, S);
    pen(g, ink(4));
    site(g, wx, y, S);
    if (V < 1) {
      const a = 1 - V;
      pen(g, 1, a);
      word(g, 'LAPTOP', 190, 346, 40);
      pen(g, ink(2.7), a);
      word(g, 'CLOUD', 640, 346, 40);
      pen(g, ink(4), a);
      word(g, 'WEBSITE', 1090, 346, 40);
      pen(g, K(12, 12.6), a);
      word(g, '6 OF 12 RUN, 6 PASSED', 640, 604, 40);
    }
    reveal(() => {
      pen(g, ink(2.7));
      say(g, 'Isolation cloud', 700, 139, 24, 'center');
      ['ISOLATION', 'PHISHING', 'DATA LOSS'].forEach((s, i) => say(g, s, 545, 185 + i * 52));
      pen(g, K(11.2, 11.8), K(11.2, 11.8));
      say(g, 'paste gap', 794, 289, 20, 'left', 0.85);
    });
    const come = seg(t, 4.4, 5.8);
    pen(g, 1, t < 4.4 ? full : 1);
    if (t >= 4.4 || full) sheet(g, t < 4.4 ? cx : mix(wx, cx, come), t < 4.4 ? cy : mix(y, cy, come), 0, h);
    pen(g, 1, t < 8 ? full : 1);
    if (t >= 8 || full) sheet(g, lx, y - 4, 1, h);
    // twelve boxes; one that was run fills up when its turn comes
    KIND.forEach((kind, i) => {
      const r = ROW[i],
        c = COL[i],
        x = mix(80 + i * 86 + r * 34, r < 3 ? 672 + c * 40 : 574 + c * 48, V),
        v = mix(446, r < 3 ? 170 + r * 52 : 576, V),
        s = mix(72, r < 3 ? 30 : 32, V),
        n = RUN.indexOf(i),
        k = n < 0 ? 0 : K(8.6 + n * 0.55, 9 + n * 0.55);
      pen(g, kind === 'later' ? 0 : 1, kind === 'later' ? 1.8 : 1);
      box(g, x, v, s, n < 0 ? kind : 'open');
      if (k) {
        pen(g, 1, k);
        box(g, x, v, s, kind);
      }
    });
  }
};
