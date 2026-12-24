import { calm, cv, el, ss } from '../basics.js';
import { FIG, r2 } from './building.js';
import { step } from './camera.js';
import { flat, state } from '../state.js';
// What is drawn over the picture: the height of the shadow at the start of Home, and the plan of the set at its end, with the two lamps that can be dragged.
export const makeSet = fig => {
  // the highest points of his hair, and where the left lamp throws them on the wall; the mark hangs there, drawn on the wall itself: 1000 pixels are one metre
  const crown = [];
  {
    const o = fig.o;
    let m = -9;
    for (let i = 1; i < o.length; i += 6) m = Math.max(m, o[i]);
    for (let i = 0; i < o.length; i += 6)
      if (o[i + 1] > m - 0.16)
        crown.push([
          (o[i] - o[i + 2]) * r2 * 0.65625 + FIG[0],
          (o[i + 1] + 0.7) * 0.65625,
          -(o[i] + o[i + 2]) * r2 * 0.65625 + FIG[2]
        ]);
  }
  const ruler = (L, v) => {
    const { W, H } = state;
    const e = el('ruler');
    if (!(+e.style.opacity > 0.01)) return;
    let X = 0,
      Y = 0;
    for (const [x, y, z] of crown) {
      const k = (-1.12 - L[2]) / (z - L[2]),
        b = L[1] + (y - L[1]) * k;
      if (b > Y) {
        Y = b;
        X = L[0] + (x - L[0]) * k;
      }
    }
    const k = cv.clientWidth / W,
      dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
      col = (d, w = 0) => {
        const f = dot(v.F, d);
        return [((W / 2) * f + v.S * dot(v.X, d)) * k, ((H / 2 + v.shift) * f - v.S * dot(v.U, d)) * k, w, f];
      };
    e.style.transform = `matrix3d(${[...col([0.001, 0, 0]), ...col([0, -0.001, 0]), 0, 0, 1, 0, ...col([X - v.C[0], Y - v.C[1], -1.12 - v.C[2]])].map(n => n.toFixed(6))})`;
    e.lastChild.textContent = Y.toFixed(2) + ' m';
  };
  // ---------- the set, drawn over the picture as a plan: each lamp on its stand, the ray that grazes his hair and ends at the top of his shadow, and the mark on the floor
  const plan3 = el('plot'),
    marks = [...plan3.querySelectorAll('.lamp')],
    spike = el('spike');
  let eyes = null; // how the last picture was seen, to turn a place on the screen back into one in the room
  const plot = (v, L) => {
    const { here, homing, project } = state;
    eyes = v;
    const o = here === 'home' ? ss(10.9, 11.4, step()) * (homing === null ? 1 : 1 - ss(0, 0.25, homing)) : 0;
    plan3.style.opacity = o;
    plan3.style.visibility = o > 0.01 ? 'visible' : 'hidden';
    if (!(o > 0.01)) return;
    const g = plan3.querySelector('path'),
      m = q => project(q).map(n => n.toFixed(1)),
      out = [];
    L.forEach((l, i) => {
      let top = null,
        Y = 0;
      for (const [x, y, z] of crown) {
        const k = i ? (-2.12 - l[0]) / (x - l[0]) : (-1.12 - l[2]) / (z - l[2]),
          b = l[1] + (y - l[1]) * k;
        if (b > Y) {
          Y = b;
          top = i ? [-2.12, b, l[2] + (z - l[2]) * k] : [l[0] + (x - l[0]) * k, b, -1.12];
        }
      }
      const foot = [l[0], 0, l[2]],
        wall = [top[0], 0, top[2]];
      out.push(`M${m(l)}L${m(top)}M${m(foot)}L${m(wall)}L${m(top)}M${m(l)}L${m(foot)}`);
      for (const a of [0.5, 2.6, 4.7])
        out.push(`M${m([l[0], 0.1, l[2]])}L${m([l[0] + 0.14 * Math.cos(a), 0, l[2] + 0.14 * Math.sin(a)])}`);
      const [x, y] = project(l);
      marks[i].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    });
    const s = [FIG[0] - 2.1 * r2, FIG[2] - 2.1 * r2],
      c = (x, z) => m([s[0] + x, 0, s[1] + z]);
    out.push(`M${c(-0.17, 0)}L${c(0.17, 0)}M${c(0, -0.17)}L${c(0, 0.17)}`);
    g.setAttribute('d', out.join(''));
    const [x, y] = project([s[0], 0, s[1]]);
    spike.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  };
  marks.forEach((e, i) => {
    let held = null;
    const ground = q => {
      const v = eyes,
        k = state.W / cv.clientWidth,
        a = (q.clientX * k - state.W / 2) / v.S,
        u = (state.H / 2 - q.clientY * k + v.shift) / v.S,
        D = v.F.map((f, j) => f + v.X[j] * a + v.U[j] * u),
        t = (0.37 - v.C[1]) / D[1];
      return t > 0 && t < 40 ? [v.C[0] + D[0] * t, v.C[2] + D[2] * t] : null;
    };
    const from = i ? [FIG[0] - 1.75, FIG[2] + 0.3] : [FIG[0] + 0.3, FIG[2] - 1.75];
    const put = (x, z) => {
      // the lamp stays in front of him and on its own side of the room, so its shadow stays on its own wall
      let a = Math.atan2(z - FIG[2], x - FIG[0]),
        r = Math.min(i ? 1.9 : 2.6, Math.max(1.05, Math.hypot(x - FIG[0], z - FIG[2])));
      if (a > 1) a -= 2 * Math.PI;
      const [lo, hi] = i ? [-3.6, -2.8] : [-1.95, -1.12];
      a = Math.min(hi, Math.max(lo, a));
      state.lamps[i] = [FIG[0] + r * Math.cos(a) - from[0], FIG[2] + r * Math.sin(a) - from[1]];
      state.dirty = true;
      state.wake();
    };
    e.addEventListener('pointerdown', q => {
      held = true;
      e.setPointerCapture(q.pointerId);
      plan3.classList.add('used');
    });
    e.addEventListener('pointermove', q => {
      const g = held && ground(q);
      if (g) put(...g);
    });
    for (const t of ['pointerup', 'pointercancel']) e.addEventListener(t, () => (held = null));
    e.addEventListener('keydown', q => {
      const d = { ArrowLeft: [-0.1, 0.1], ArrowRight: [0.1, -0.1], ArrowUp: [0.1, 0.1], ArrowDown: [-0.1, -0.1] }[
        q.key
      ];
      if (!d) return;
      q.preventDefault();
      plan3.classList.add('used');
      put(from[0] + state.lamps[i][0] + d[0], from[1] + state.lamps[i][1] + d[1]);
    });
  });
  spike.onclick = () => {
    if (flat() || calm.matches) {
      scrollTo(0, 0);
      return state.again();
    }
    if (state.homing !== null) return;
    state.homing = 0;
    scrollTo(0, 0);
    state.wake();
    el('nib').focus({ preventScroll: true });
  };
  return { ruler, plot };
};
