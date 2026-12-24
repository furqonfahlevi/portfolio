import { calm, el, mix, root, ss } from '../basics.js';
import { R0, ROOM } from '../scene/building.js';
import { state } from '../state.js';
// ---------- the cursor: two lines. A cross on the architect's side, a caret on the developer's, and an L around what can be clicked. A line is [x, y, width, height], measured from the mouse
const SHAPE = {
    '+': [-0.75, -9, 1.5, 18, -9, -0.75, 18, 1.5],
    '|': [-1, -9, 2, 18, 0, -0.75, 0, 1.5],
    L: [-7, -10, 3, 17, -7, 4, 17, 3]
  },
  GAP = 7,
  THICK = 3,
  ARM = 17,
  HUG = '.hang,.way,#ctl button,#email button,#lost a,#end,#ask button,#bgm,.w a';
const K = el('k'),
  lines = [...K.children],
  at = [...SHAPE['+']],
  speed = at.map(() => 0);
let x = 0,
  y = 0,
  mode = '+',
  over = null,
  held = null,
  far = 1,
  down = false,
  last = 0,
  on = false,
  timer = 0,
  flip = 0;
const box = e => {
  if (e.matches('.hang,.way')) return e.getBoundingClientRect();
  const r = document.createRange();
  r.selectNodeContents(e);
  return r.getBoundingClientRect();
}; // a word is held by its letters, not by its touch area
// a spring without overshoot: quick, and it can change its mind halfway without a jerk
const tick = now => {
  const dt = Math.min(0.034, (now - last) / 1e3);
  last = now;
  let left = 0;
  const go = (i, to, w) => {
    if (calm.matches) {
      at[i] = to;
      speed[i] = 0;
      return;
    }
    const e = Math.exp(-w * dt),
      d = at[i] - to,
      j = (speed[i] + w * d) * dt;
    at[i] = to + (d + j) * e;
    speed[i] = (speed[i] - w * j) * e;
    left = Math.max(left, Math.abs(at[i] - to), Math.abs(speed[i]) * 0.02);
  };
  if (!!over !== !!held) {
    const k = over ? 1 : -1;
    for (const i of [0, 4]) {
      at[i] += k * x;
      at[i + 1] += k * y;
    }
  } // holding something the lines are measured from the page, free they are measured from the mouse
  if (over) {
    const r = box(over),
      u = Math.max(0.6, Math.min(innerWidth, innerHeight * 1.6) / 1440),
      w = THICK * u,
      X = r.left - GAP * u - w,
      Y = r.bottom + GAP * u,
      d = Math.hypot(at[4] - X, at[5] - Y);
    if (over !== held) far = Math.max(60, d);
    const open = calm.matches ? 1 : ss(0, 1, 1.5 - (1.5 * d) / far),
      h = mix(ARM * u, Y + w - r.top, open),
      l = mix(ARM * u, r.right - X, open);
    [X, Y + w - h, w, h, X, Y, l, w].forEach((to, i) => go(i, to, 36));
  } // the corner arrives first, then the arms open along the edges
  else SHAPE[mode].forEach((to, i) => go(i, to * (down ? 0.8 : 1), 50));
  held = over;
  const d = devicePixelRatio || 1,
    px = v => Math.round(v * d) / d; // whole screen pixels, so the lines stay sharp
  lines.forEach((e, n) => {
    const o = (n % 2) * 4,
      [a, b, w, h] = [at[o] + (held ? 0 : x), at[o + 1] + (held ? 0 : y), at[o + 2], at[o + 3]].map(px);
    e.style.visibility = w > 0 && h > 0 ? '' : 'hidden';
    e.style.width = w + 'px';
    e.style.height = h + 'px';
    e.style.transform = `translate(${a}px,${b}px)`;
  });
  if (left > 0.04) requestAnimationFrame(tick);
  else on = false;
};
const run = () => {
  if (!on) {
    on = true;
    last = performance.now() - 16;
    requestAnimationFrame(tick);
  }
};
const built = () => {
  if (state.here === 'contact') return false;
  if (state.here === 'about') {
    const r = document.querySelector('#bio .b').getBoundingClientRect();
    return x > r.left - 12 && x < r.right + 12 && y > r.top - 12 && y < r.bottom + 12;
  }
  const i = state.here === 'works' ? state.work : Math.floor(state.walked - R0);
  return ROOM[i] ? !ROOM[i][2] : x > innerWidth / 2;
};
// what is under the mouse now. Also asked after every step of the camera, because then the page moves and the mouse does not
export const underMouse = () => {
  if (!root.classList.contains('lines')) return;
  const e = document.elementFromPoint(x, y),
    hit = e?.closest('a[href],button,summary,#enter'),
    was = mode;
  over = hit?.matches(HUG) ? hit : null;
  mode = hit ? 'L' : built() ? '|' : '+';
  K.classList.toggle('ink', state.menu ? !e?.closest('#enter,#bgm') : !!e?.closest('#nib,.more,#loud'));
  if (mode !== was || over !== held) run();
  else if (over) run();
};
const rest = () => {
  K.classList.remove('rest');
  clearTimeout(timer);
  timer = setTimeout(() => K.classList.toggle('rest', mode === '|'), 600);
};
const move = e => {
  const mouse = e.pointerType !== 'touch';
  root.classList.toggle('lines', mouse);
  if (!mouse) return;
  x = e.clientX;
  y = e.clientY;
  underMouse();
  rest();
  run();
};
addEventListener('pointermove', move);
addEventListener('pointerdown', e => {
  down = true;
  move(e);
  // After a click the page changes under a mouse that stands still, and the browser may bring its arrow back. For as long as that lasts it is asked again, with another invisible cursor
  clearInterval(flip);
  let n = 16;
  flip = setInterval(() => {
    root.classList.toggle('blank');
    if (!--n) clearInterval(flip);
  }, 150);
});
for (const t of ['pointerup', 'pointercancel'])
  addEventListener(t, () => {
    down = false;
    run();
  });
addEventListener('scroll', underMouse, { passive: true, capture: true });
addEventListener('resize', underMouse);
addEventListener('transitionend', underMouse);
root.addEventListener('pointerleave', () => root.classList.remove('lines'));
