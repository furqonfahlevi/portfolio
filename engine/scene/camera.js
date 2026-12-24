import { cl, cv, el, mix, ss } from '../basics.js';
import { ABOUT_FIG, FIG, R0, ROOM, T, UNIT, Z, r2 } from './building.js';
import { framing, intro, lampYaw } from '../opening/opening.js';
import { state } from '../state.js';
import { eye } from '../works/wall.js';
// Where the camera stands and what it looks at, for every place and every step through Home.
const unit = v => {
  const l = Math.hypot(...v);
  return v.map(x => x / l);
};
const rad = Math.PI / 180;
export const look = (yaw, pit) => {
  const ang = [yaw, pit];
  const F = [Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)],
    X = unit([F[2], 0, -F[0]]);
  return { ang, F, X, U: [F[1] * X[2] - F[2] * X[1], F[2] * X[0] - F[0] * X[2], F[0] * X[1] - F[1] * X[0]] };
};
// Three places for the camera: in front of him, straight above him, and over the whole building.
// From the overview down to the entrance, along the corridor, into each room, and back to where he stands.
const bump = (g, a, b, c, d) => ss(a, b, g) * (1 - ss(c, d, g));
export const step = () => (state.p - 1) / UNIT,
  home = () => ss(8.55, 9.3, step());
export const night = () => {
  const g = step();
  return Math.min(
    1,
    ROOM.reduce((v, [, , line], i) => v + line * bump(g, R0 + i - 0.15, R0 + i + 0.15, R0 + i + 0.65, R0 + i + 0.95), 0)
  );
};
const walk = () => {
  const g = step(),
    c = ss(8.65, 9.3, g);
  let x = 0,
    z = -3,
    yaw = 0;
  ROOM.forEach(([side, door], i) => {
    const s = R0 + i;
    z = mix(z, door, side ? ss(s - (i ? 0.25 : 0.5), s + 0.12, g) : ss(s - 0.3, s + 0.35, g));
    x += side * 2.68 * bump(g, s + 0.08, s + 0.35, s + 0.6, s + 0.8);
    yaw += side * 90 * bump(g, s - 0.2, s + 0.15, s + 0.62, s + 0.9);
  });
  z = mix(z, 9, ss(7.9, 8.65, g));
  yaw += -80 * bump(g, 8.3, 8.75, 8.78, 9.3) + 45 * ss(8.78, 9.35, g);
  return { C: [mix(x, FIG[0] - 2.1 * r2, c), mix(1.2, 0.93, c), mix(z + Z, FIG[2] - 2.1 * r2, c)], yaw };
};
const SPOT = { home: FIG, about: ABOUT_FIG, works: [34, 0, 13], contact: [34, 0, -20] };
export const spot = () => SPOT[state.here];
// Every place has its own standpoint.
export const view = () => {
  const { W, H, here, stand } = state;
  const t = W < H,
    S = t ? W * 1.2 : Math.min(W, H * 1.6);
  if (here === 'works') {
    const [x, y, d] = stand || eye();
    return { ...look(0, 0), C: [x, y, 18 - T - d], S, shift: t ? -0.15 * W * cl((13 - d) / 6.8) : 0 };
  }
  if (here === 'contact') return { ...look(0, 0), C: [34, 1.35, -27.6], S: t ? W * 1.2 : S, shift: 0 };
  if (here === 'about') {
    const l = look(15 * rad, 0),
      c = W / cv.clientWidth,
      b = el('bio'),
      S1 = t ? W * 1.42 : S,
      room = H - (b.offsetTop + b.offsetHeight + (t ? 42 : 26)) * c,
      y = t ? 0.66 : 0.68,
      D = t ? S1 / Math.min(room / 1.38, W * 0.62) : 2.6,
      mid = t ? 0.57 * W : (W + (b.offsetLeft + b.offsetWidth) * c) / 2,
      o = ((mid - W / 2) * D) / S1;
    return {
      ...l,
      C: [ABOUT_FIG[0] - l.X[0] * o - l.F[0] * D, y, ABOUT_FIG[2] - l.X[2] * o - l.F[2] * D],
      S: S1,
      shift: t ? H / 2 - 14 * c - (y * S1) / (D - 0.4) : -0.032 * S1
    };
  }
  return lens(room());
};
// The opening starts at the left lamp and walks round him to where the page begins.
const lens = a => {
  const { W, H } = state;
  if (intro.cam >= 1) return a;
  const e = ss(0, 1, intro.cam),
    f = framing(W, H),
    x = FIG[0] - a.C[0],
    z = FIG[2] - a.C[2],
    yaw = mix(lampYaw, Math.atan2(x, z), e),
    d = mix(Math.hypot(0.3, 1.75), Math.hypot(x, z), e);
  return {
    ...look(mix(lampYaw, a.ang[0], e), a.ang[1] * e),
    C: [FIG[0] - Math.sin(yaw) * d, mix(0.37, a.C[1], e), FIG[2] - Math.cos(yaw) * d],
    S: mix(f.S, a.S, e),
    shift: mix(f.hor - H / 2, a.shift, e)
  };
};
const room = () => {
  const { W, H } = state;
  const o = sky(),
    g = step();
  if (g <= 0) return o;
  const out = ss(9.6, 11.4, g);
  if (out) {
    const l = look(mix(45, 41, out) * rad, mix(0, -15, out) * rad),
      D = Math.exp(mix(Math.log(2.1), Math.log(W < H ? 6.2 : 6.6), out)),
      S0 = W < H ? W * 1.42 : Math.min(W, H * 1.6),
      G = [FIG[0], mix(0.93, W < H ? 0.95 : 0.78, out), FIG[2]];
    return {
      ...l,
      C: G.map((x, i) => x - l.F[i] * D),
      S: S0,
      shift: W < H ? mix(H * 0.5 - 0.33 * W * 1.42, H * 0.06, out) : -0.07 * H * out
    };
  }
  const e = ss(0, 1, g),
    i = walk(),
    c = home(),
    tall = W < H;
  return {
    ...look(mix(8.9, i.yaw, e) * rad, -44 * (1 - e) * rad),
    C: o.C.map((v, k) => mix(v, i.C[k], e)),
    S: tall ? W * mix(1.2, 1.42, c) : o.S,
    shift: tall
      ? (H * 0.5 - 0.33 * W * 1.42) * c -
        0.15 * W * ROOM.reduce((v, _, i) => v + bump(g, R0 + i - 0.1, R0 + i + 0.35, R0 + i + 0.6, R0 + i + 0.95), 0)
      : 0
  };
};
const sky = () => {
  const { p, W, H } = state;
  const u = ss(0.08, 0.33, p),
    w = ss(0.43, 0.63, p),
    e = ss(0.66, 0.96, p),
    tall = W < H,
    at = (a, b, c) => mix(mix(a, b, u), c, w),
    G = [at(FIG[0], FIG[0] + 1.1 * r2, 0), at(0.93, 0, 0), at(FIG[2], FIG[2] + 1.1 * r2, -0.4)],
    D = Math.exp(at(Math.log(2.1), Math.log(6.6), Math.log(36 + e))),
    c = look(at(45, 45, 8.9) * rad, at(0, -83, -44) * rad),
    S = tall ? W * at(1.42, 1.25, 1.2) : Math.min(W, H * 1.6);
  return { ...c, C: G.map((v, i) => v - c.F[i] * D), S, shift: tall ? (H * 0.5 - 0.33 * S) * (1 - u) : 0 };
};
