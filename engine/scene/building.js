export const Z = -13,
  T = 0.12,
  P = []; // floor plan walls: x0,z0,x1,z1
{
  const v = (x, a, b, gaps = []) => {
      let z = a;
      for (const g of gaps) {
        if (g - 0.8 > z) P.push([x - T, z, x + T, g - 0.8]);
        z = g + 0.8;
      }
      if (z < b) P.push([x - T, z, x + T, b]);
    },
    h = (z, a, b, gaps = []) => {
      let x = a;
      for (const g of gaps) {
        P.push([x, z - T, g - 0.9, z + T]);
        x = g + 0.9;
      }
      P.push([x, z - T, b, z + T]);
    };
  v(-9, 0, 32);
  v(9, 0, 32);
  v(-2, 0, 24, [3, 9, 15, 21]);
  v(2, 0, 24, [4, 12, 20]);
  h(0, -9, 9, [0]);
  for (const z of [6, 12, 18]) h(z, -9, -2);
  for (const z of [8, 16]) h(z, 2, 9);
  h(24, -9, 9, [0]);
  h(32, -9, 9);
}
export const N0 = P.length,
  OWN = [],
  TOP = [];
{
  const z = -Z,
    add = (k, h, ...w) =>
      w.forEach(([a, b, c, d]) => {
        P.push([
          Math.min(a, c) - (a === c ? T : 0),
          z + Math.min(b, d) - (b === d ? T : 0),
          Math.max(a, c) + (a === c ? T : 0),
          z + Math.max(b, d) + (b === d ? T : 0)
        ]);
        OWN.push(k);
        TOP.push(h);
      });
  add('about', 3, [-42, -4, -28, -4], [-42, 9, -28, 9], [-42, -4, -42, 9], [-28, -4, -28, -2], [-28, 0, -28, 9]);
  add('works', 7.6, [22, 18, 46, 18], [22, 8, 22, 18], [46, 8, 46, 18], [34, 15.6, 34, 18]);
  add('works', 0, [22, 8, 46, 8]);
  add('contact', 10, [28.5, -28, 39.5, -28], [28.5, -28, 28.5, -20], [39.5, -28, 39.5, -20]);
  add(
    'contact',
    2.6,
    [28.5, -20, 31.2, -20],
    [32.6, -20, 33.3, -20],
    [34.7, -20, 35.4, -20],
    [36.8, -20, 39.5, -20],
    [25, -15, 45, -15]
  );
}
export const r2 = Math.SQRT1_2,
  FIG = [-2.12 - 1.428 * r2, 0, -1.12 - 1.428 * r2], // where the statue stands at Home, and at About
  ABOUT_FIG = [-34, 0, 3];
export const DOOR = [
  [-2, 3],
  [-2, 9],
  [-2, 15],
  [-2, 21],
  [2, 4],
  [2, 12],
  [2, 20]
];
// Rooms in walking order: side of the corridor (-1 left, 1 right, 0 straight ahead), door position, drawn or built.
export const ROOM = [
    [-1, 3, 1],
    [1, 4, 0],
    [1, 12, 0],
    [-1, 15, 1],
    [1, 20, 0],
    [-1, 21, 1],
    [0, 25.68, 1]
  ],
  R0 = 1.3,
  END = 9.5,
  UNIT = 1.4 / 7,
  PMAX = 1 + END * UNIT,
  LAST = 1 + 11.6 * UNIT; // the end of Home: the camera steps back and shows the set: the statue, the two lamps (they can be dragged) and the mark where the visitor started
