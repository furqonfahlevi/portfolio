export const root = document.documentElement;
export const el = id => document.getElementById(id);
export const cv = el('view'); // the canvas of the 3D
export const touch = matchMedia('(pointer: coarse)').matches;
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const cl = x => Math.min(1, Math.max(0, x)),
  ss = (a, b, x) => {
    x = cl((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  },
  mix = (a, b, k) => a + (b - a) * k;
