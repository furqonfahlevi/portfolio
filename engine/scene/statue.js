// Two statues, packed into a few hundred kilobytes: a triangle names a point by how far back it is, and every value is its step from the point before. Each point gets its surface direction here, and its place in the map of the hair: a patch of that map is a plane, so the place follows from the point.
export const unpack = async file => {
  const at3 = new Map(),
    z = new Uint8Array(await new Response(file.stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()),
    [n, t] = new Uint32Array(z.buffer, 0, 2),
    f = new Uint16Array(t * 3),
    o = new Float32Array(n * 6),
    c = new Uint8Array(n * 8),
    u = new Float32Array(n * 2);
  let at = 8,
    top = 0;
  for (let i = 0; i < t * 3; i++) {
    const d = z[at + i] | (z[at + t * 3 + i] << 8);
    f[i] = top - d;
    if (!d) top++;
  }
  at += t * 6;
  for (let k = 0; k < 3; k++, at += n * 2) {
    let a = 0;
    for (let i = 0; i < n; i++) {
      const d = z[at + i] | (z[at + n + i] << 8);
      a = ((a + (d & 1 ? -(d + 1) / 2 : d / 2)) << 16) >> 16;
      o[i * 6 + k] = a / 2e4;
    }
  }
  for (let k = 0; k < 7; k++, at += n) {
    let a = 0;
    for (let i = 0; i < n; i++) c[i * 8 + k] = a = (a + z[at + i]) & 255;
  }
  for (let i = 0; i < f.length; i += 3) {
    const a = f[i] * 6,
      b = f[i + 1] * 6,
      c = f[i + 2] * 6,
      ux = o[b] - o[a],
      uy = o[b + 1] - o[a + 1],
      uz = o[b + 2] - o[a + 2],
      vx = o[c] - o[a],
      vy = o[c + 1] - o[a + 1],
      vz = o[c + 2] - o[a + 2],
      m = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    for (const p of [a, b, c]) for (let k = 0; k < 3; k++) o[p + 3 + k] += m[k];
  }
  // a point on the border of two patches is there twice: both get the same direction
  for (let i = 0; i < n; i++) {
    const p = i * 6,
      q = (Math.round(o[p] * 2e4) * 131072 + Math.round(o[p + 1] * 2e4)) * 131072 + Math.round(o[p + 2] * 2e4),
      j = at3.get(q);
    if (j === undefined) at3.set(q, p);
    else for (let k = 3; k < 6; k++) o[j + k] = o[p + k] += o[j + k];
  }
  for (let i = 0; i < n; i++) {
    const p = i * 6,
      j = at3.get((Math.round(o[p] * 2e4) * 131072 + Math.round(o[p + 1] * 2e4)) * 131072 + Math.round(o[p + 2] * 2e4));
    for (let k = 3; k < 6; k++) o[p + k] = o[j + k];
  }
  const T = new Float32Array(z.slice(at).buffer);
  for (let i = 0; i < n; i++) {
    const t = (c[i * 8 + 4] + c[i * 8 + 5] * 256 - 1) * 8,
      p = i * 6;
    if (t >= 0)
      for (let k = 0; k < 2; k++)
        u[i * 2 + k] =
          T[t + k * 4] * o[p] + T[t + k * 4 + 1] * o[p + 1] + T[t + k * 4 + 2] * o[p + 2] + T[t + k * 4 + 3];
  }
  return { o, f, c, u };
};
export const picture = async file => {
  const i = new Image();
  i.src = URL.createObjectURL(file);
  await i.decode();
  URL.revokeObjectURL(i.src);
  return i;
};
// The map of the hair, four grey pictures in one: how the stone slopes, two ways, how much light comes from around, how deep in a groove. Put side by side again as the four numbers of one picture.
export const readHair = async file => {
  const i = await picture(file),
    w = i.width,
    h = i.height / 4,
    c = document.createElement('canvas'),
    d = new Uint8Array(w * h * 4);
  c.width = w;
  c.height = h * 4;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(i, 0, 0);
  const s = g.getImageData(0, 0, w, h * 4).data;
  for (let k = 0; k < 4; k++) for (let j = 0, a = k * w * h * 4; j < w * h; j++) d[j * 4 + k] = s[a + j * 4];
  return { w, h, d };
};
