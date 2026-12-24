import { ss } from '../basics.js';
import { FIG, N0, OWN, P, T, TOP, Z } from '../scene/building.js';
import { state } from '../state.js';
// Which walls the picture needs. Every point on the screen asks each of them what it sees and what stands between it and a lamp. So the ones that cannot matter for this picture are left out here, before it is drawn.
const PLACE = P.map(([a, b, c, d]) => [a, b + Z, c, d + Z]);
const near = w => Math.hypot(Math.max(w[0] - FIG[0], 0, FIG[0] - w[2]), Math.max(w[1] - FIG[2], 0, FIG[2] - w[3])),
  mid = w => Math.hypot((w[0] + w[2]) / 2 - FIG[0], (w[1] + w[3]) / 2 - FIG[2]);
const HERO = P.map(w => (w[1] === 12 - T && w[0] === -9) || (w[0] === -2 - T && w[1] < 11 && w[3] > 11)); // the two that meet behind him
const height = (w, i, pool) => {
  const { here, p, read, W, H } = state,
    tall = W < H;
  if (i >= N0) {
    if (OWN[i - N0] !== here) return 0;
    const h = TOP[i - N0];
    if (h === 7.6 && (tall || read)) return (tall ? 13.6 : 7.6) + 1.8 * ss(0, 1, read);
    return tall && here === 'about' ? 2.57 : h;
  }
  if (here !== 'home') return 0;
  if (p < 0.5) return HERO[i] ? 3 * (1 - ss(0.13, 0.32, p)) : 0;
  return 3 * ss(0, 5, pool * 0.62 - near(w) * 0.55 - mid(w) * 0.45) * ss(0.64, 0.68, p);
};
const box = ([x0, z0, x1, z1], y0, y1, m = 0) => [x0 - m, y0, z0 - m, x1 + m, y1, z1 + m];
// Where a box is for each edge of the screen (right, left, top, bottom, and behind the camera): 1 all of it beyond, -1 all of it within, 0 across.
const edges = (v, q) => {
  const { W, H } = state,
    a = (W / 2 + 2) / v.S,
    b = (H / 2 + 2) / v.S,
    s = v.shift / v.S,
    n = [0, 0, 0, 0, 0];
  for (let i = 0; i < 8; i++) {
    const d = [q[i & 1 ? 3 : 0] - v.C[0], q[i & 2 ? 4 : 1] - v.C[1], q[i & 4 ? 5 : 2] - v.C[2]],
      [x, y, z] = [v.X, v.U, v.F].map(a => a[0] * d[0] + a[1] * d[1] + a[2] * d[2]);
    n[0] += x > a * z;
    n[1] += x < -a * z;
    n[2] += y > (s + b) * z;
    n[3] += y < (s - b - v.below) * z; // on a phone the picture runs on below the stage
    n[4] += z <= 0;
  }
  return n.map(k => (k === 8 ? 1 : k ? 0 : -1));
};
export const outside = (v, q) => edges(v, q).includes(1);
// The part of the floor a wall can keep the light L from, soft edge and all. Everywhere, when the lamp hangs too low to say.
const ALL = [-1e9, -1e9, 1e9, 1e9];
const reach = (w, h, L, wide) => {
  const dx = [w[0], w[2]].map(x => L[0] - x),
    dz = [w[1], w[3]].map(z => L[2] - z);
  if (dx[0] * dx[1] <= 0 || dz[0] * dz[1] <= 0) return ALL;
  const a = [...dx, ...dz].map(Math.abs),
    soft = 0.55 * wide * (1 + Math.max(L[1], ...a) / Math.min(...a)),
    t = h / (L[1] - soft); // how far along the way to the light the wall can stand
  if (!(t > 0 && t < 0.9)) return ALL;
  const m = soft * t + 0.05,
    x = [],
    z = [];
  for (const k of [1, 1 / (1 - t)])
    for (const i of [0, 2]) {
      x.push(L[0] + (w[i] + (i ? m : -m) - L[0]) * k);
      z.push(L[2] + (w[i + 1] + (i ? m : -m) - L[2]) * k);
    }
  return [Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z)];
};
const room = n => new Float32Array(N0 * n),
  list = {
    box: room(4),
    high: room(1),
    bound: room(4),
    near: room(4),
    rise: room(1),
    seen: 0,
    from: 0,
    n: 0,
    floor: 0
  };
// v: the camera, L: the light of the developer's side, wide: how soft its shadows are, lamp: the other one, as long as it counts
export const walls = (v, L, wide, pool, lamp) => {
  const bulb = L => edges(v, box([L[0], L[2], L[0], L[2]], L[1] - 0.3, L[1] + 0.3, 0.3)),
    sun = bulb(L),
    other = lamp && bulb(lamp),
    seen = [],
    both = [],
    shade = [],
    home = state.here === 'home';
  list.floor = 0;
  PLACE.forEach((w, i) => {
    const h = height(w, i, pool);
    // the floor shows the plan, and gets darker towards a wall that stands
    if ((home ? i < N0 : h > 0) && !outside(v, box(w, 0, 0.1, 7))) {
      list.near.set(w, list.floor * 4);
      list.rise[list.floor++] = h > 0 ? -Math.log(Math.min(h, 1)) / 1.1 : 1e3;
    }
    if (h < 0.01) return;
    const at = edges(v, box(w, 0, h)),
      sees = !at.includes(1),
      // a wall beyond an edge that has the lamp within it is never on the way from what is on screen to that lamp
      between = lamp => !at.some((k, i) => k === 1 && lamp[i] === -1),
      b = reach(w, h, L, wide),
      shades = (between(sun) && !outside(v, box(b, 0, h + 0.5))) || (lamp && between(other));
    if (sees || shades) (sees ? (shades ? both : seen) : shade).push([w, h, b]);
  });
  [...seen, ...both, ...shade].forEach(([w, h, b], i) => {
    list.box.set(w, i * 4);
    list.high[i] = h;
    list.bound.set(b, i * 4);
  });
  list.seen = seen.length + both.length;
  list.from = seen.length;
  list.n = list.seen + shade.length;
  return list;
};
