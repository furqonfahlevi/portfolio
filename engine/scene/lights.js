import { mix, ss } from '../basics.js';
import { home, look, spot, step } from './camera.js';
import { state } from '../state.js';
// The two lamps, and what they become along the way: the lamps of a building, and the sun.
export const lights = () => {
  const { p, here, lean, dusk, hour, lamps } = state;
  const FIG = spot(),
    away = here !== 'home',
    c = home(),
    u = away ? 1 : ss(0.08, 0.33, p) * (1 - c),
    sw = away ? 1 : ss(0.63, 0.74, p) * (1 - c),
    d = mix(1.75, 5, u),
    h = mix(0.37, 2.75, u),
    o = mix(0.3, 0, u),
    A = [FIG[0] + o, h, FIG[2] - d],
    B0 = [FIG[0] - d, h, FIG[2] + o],
    sun =
      here === 'about'
        ? [FIG[0] - 38, 21 + 11 * lean[1], FIG[2] - 7 + 26 * lean[0]]
        : here === 'contact' && dusk < 0.5
          ? [
              FIG[0] - 52 * Math.cos(((hour - 6) / 12) * Math.PI),
              14 + 36 * Math.sqrt(Math.max(0, Math.sin(((hour - 6) / 12) * Math.PI))),
              FIG[2] - 16.8
            ]
          : [FIG[0] + ({ works: 14, contact: -50 }[here] || -30), 24.8, FIG[2] - 16.8],
    B = B0.map((v, i) => mix(v, sun[i], sw * sw)),
    [l, m] = lean.map(v => v * (1 - u));
  A[0] += 0.085 * (l + l * l);
  A[1] += 0.09 * m;
  B[1] += 0.09 * m;
  B[2] -= 0.17 * l; // his left shadow hardly goes to the right: its line would run through the headline
  if (!away)
    [A, B].forEach((L, i) => {
      const k = ss(9.6, 11.4, step());
      L[0] += lamps[i][0] * k;
      L[2] += lamps[i][1] * k;
    });
  return [A, B].map(L => {
    const c = [FIG[0], 0.59, FIG[2]],
      v = c.map((x, i) => x - L[i]),
      l = Math.hypot(...v),
      b = look(Math.atan2(v[0], v[2]), Math.asin(v[1] / l));
    return { ...b, C: L, f: Math.sqrt(Math.max(0.1, l * l - 0.8)) / 0.9 };
  });
};
