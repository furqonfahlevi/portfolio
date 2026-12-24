import { el, ss } from '../basics.js';
import { R0, ROOM, UNIT } from '../scene/building.js';
import { intro } from '../opening/opening.js';
import { flat, state, tall } from '../state.js';
// The words on Home: which ones show, for how far the camera has come.
export function words(p) {
  const { here, homing, lost } = state;
  const f = (id, o, y = 0) => {
    const e = el(id);
    if (here !== 'home' || homing !== null) o = 0;
    e.style.opacity = o;
    e.style.visibility = o > 0.01 ? 'visible' : 'hidden';
    e.style.transform = `translateY(${y}px)`;
  };
  const h = 1 - ss(0.03, 0.09, p),
    a = h * ss(0.7, 0.9, intro.cam),
    b = h * ss(0.8, 1, intro.cam);
  f('lead', intro.play && !lost ? 1 - ss(0.5, 0.68, intro.cam) : 0);
  f('arch', lost ? 0 : a);
  f('dev', lost ? 0 : b);
  f('ruler', lost ? 0 : h * ss(0.9, 1, intro.cam) * (tall() ? 0 : 1));
  f('hint', lost ? 0 : (1 - ss(0.01, 0.05, p)) * ss(0.9, 1, intro.cam));
  f('one', ss(0.53, 0.58, p) * (1 - ss(0.65, 0.69, p)), 12 * (1 - ss(0.53, 0.58, p)));
  const g = (p - 1) / UNIT,
    d = ss(9.05, 9.35, g);
  const stage = !flat(), // without 3D there is no set to show: the page ends on the statue
    s = stage ? ss(9.7, 10, g) : 0,
    t = stage ? ss(10.7, 11.2, g) : 0;
  f('end', stage ? 0 : ss(9.3, 9.48, g));
  f('set', t, 12 * (1 - t));
  f('two', ss(0.76, 0.82, p) * (1 - ss(0.1, 0.4, g)), 12 * (1 - ss(0.76, 0.82, p)));
  state.walked = g;
  ROOM.forEach((_, i) => {
    const s = R0 + i,
      a = ss(s + 0.2, s + 0.32, g);
    f('w' + i, a * (1 - ss(s + 0.6, s + 0.68, g)), 12 * (1 - a));
  });
  f('design', d * (1 - s), 12 * (1 - d));
  f('email', d, 12 * (1 - d));
}
