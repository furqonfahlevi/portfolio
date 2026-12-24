import { calm, cl, mix, root, ss } from '../basics.js';
import { LAST, PMAX, R0, UNIT } from './building.js';
import { intro } from '../opening/opening.js';
import { flat, state } from '../state.js';
import { beside, eye } from '../works/wall.js';
// What moves by itself: the opening, the way back to the front, the step back for the menu, the walk along the wall. And where the scroll wants the camera to be.
let speed = 0; // of the step back
export function advance(dt) {
  let on = state.dirty;
  state.dirty = false;
  if (state.homing !== null) {
    on = true;
    state.homing += dt / 1.3;
    if (state.homing >= 1.12) {
      state.homing = null;
      for (const l of state.lamps) l.fill(0);
      root.classList.add('again');
      setTimeout(() => root.classList.remove('again'), 400);
      state.again();
    }
  }
  if (intro.go && intro.cam < 1) {
    on = true;
    const k = intro.fast ? 3 : 1;
    intro.lit = Math.min(1, intro.lit + (dt * k) / 1.8);
    if (intro.lit > 0.2) intro.cam = Math.min(1, intro.cam + (dt * k) / 3.4);
    if (intro.cam === 1) {
      intro.lit = 1;
      root.classList.remove('intro');
      history.scrollRestoration = 'auto';
    }
  }
  const goal = state.menu ? 1 : 0;
  if (calm.matches && state.pull !== goal) {
    state.pull = goal;
    speed = 0;
    on = true;
  }
  state.creep = false;
  if (state.here === 'home' || state.here === 'about') {
    state.pull = goal;
    speed = 0;
  }
  if (state.pull !== goal || speed) {
    for (let i = 0; i < 4; i++) {
      speed += (((goal - state.pull) * 64 - 16 * speed) * dt) / 4;
      state.pull += (speed * dt) / 4;
    }
    const far = Math.abs(goal - state.pull) + Math.abs(speed);
    if (far < 0.003) {
      state.pull = goal;
      speed = 0;
    }
    if (far > 0.3) on = true;
    else state.creep = true;
  }
  if (state.here === 'works') {
    const t = eye();
    if (!state.stand) state.stand = t;
    const f = calm.matches ? 1 : 1 - Math.exp(-dt * (beside() && state.read ? 7 : 4.5));
    state.stand = state.stand.map((v, k) => {
      if (Math.abs(t[k] - v) < 0.002) return t[k];
      on = true;
      return v + (t[k] - v) * f;
    });
    state.shown = state.shown.map((v, k) => {
      const g = state.work < 0 || k === state.work ? 1 : 0;
      if (Math.abs(g - v) < 0.004) return g;
      on = true;
      return v + (g - v) * f;
    });
  }
  return on;
}
const deep = () => document.querySelector('.stage').firstElementChild.clientHeight; // the height of the picture: on a phone it runs on below the stage, see the style sheet
export const target = () => {
  const { homing } = state;
  if (homing !== null) return mix(LAST, 1 + 9.5 * UNIT, ss(0, 1, homing));
  const m = document.documentElement.scrollHeight - deep(),
    p = m > 0 ? cl(scrollY / m) * (flat() ? PMAX : LAST) : 0,
    g = (p - 1) / UNIT;
  return !calm.matches
    ? p
    : p < 0.2
      ? 0
      : p < 0.45
        ? 0.38
        : p < 0.75
          ? 0.61
          : g < 0.9
            ? 1
            : g > 10
              ? LAST
              : g > 8.3
                ? PMAX
                : 1 + UNIT * (R0 + 0.47 + Math.min(6, Math.max(0, Math.round(g - R0 - 0.47))));
};
