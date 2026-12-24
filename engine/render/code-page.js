import { cv, el } from '../basics.js';
import { gl } from './gl.js';
import { state } from '../state.js';
import { CODE } from './wall-code.js';
// The page of code in the right shadow. It is a texture; two of its numbers follow the lamps while they move.
export const writePage = () => {
  const pg = gl.createTexture();
  let live = () => {};

  const c = document.createElement('canvas'),
    g = c.getContext('2d');
  c.width = 1632;
  c.height = CODE.length * 52;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = "400 28.333333333333336px 'Geist Mono'";
  const write = (g, row, i, top = i) => {
    let x = 0,
      tone = 0.2;
    for (const a of String(i + 1).padStart(2, 0) + '   ' + row) {
      if (x === 5 && tone < 0.42) tone = 0.42;
      if (a === '«') tone = 1;
      else if (a === '»') tone = 0.42;
      else {
        g.fillStyle = `rgb(${tone * 255},0,0)`;
        g.fillText(a, (x++ + (tone < 0.42 ? 1 : 0.5)) * 17, (top + 0.5) * 52);
      }
    }
  };
  CODE.forEach((row, i) => write(g, row, i));
  const strip = document.createElement('canvas'),
    sg = strip.getContext('2d', { willReadFrequently: true });
  strip.width = 1632;
  strip.height = 52;
  for (const k of ['textAlign', 'textBaseline', 'font']) sg[k] = g[k];
  const said = {};
  live = (a, v) => {
    const t = v.toFixed(2).replace(/^0/, ''),
      i = CODE.findIndex(r => r.includes(a));
    if (said[a] === t) return;
    said[a] = t;
    sg.clearRect(0, 0, 1632, 52);
    write(sg, CODE[i].replace(/«\.\d+»/, `«${t}»`), i, 0);
    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_2D, pg);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, i * 52, gl.RED, gl.UNSIGNED_BYTE, strip);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE0);
  };
  gl.activeTexture(gl.TEXTURE5);
  gl.bindTexture(gl.TEXTURE_2D, pg);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  const e = gl.getExtension('EXT_texture_filter_anisotropic');
  if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  gl.activeTexture(gl.TEXTURE0);

  return live;
};
// where the page hangs: its first visible row at the top of his head, its code in line with the headline. On a phone it is larger, and more to the left, where the shadow is
const row = () => 1 / (state.W < state.H ? 12.5 : 15);
export const pageSheet = () => {
  const { W, H } = state;
  const h = row(),
    w = h * 0.3269230769230769;
  return [W < H ? 0.69 : 0.998 - 7 * w, -1.6 - 22 * h, 1 / (96 * w), 1 / (CODE.length * h)];
};
// the first row that would run into the words on screen (the headline, or the last words of the page), and how far to hold the code back: it comes only when those words are almost gone
export const gap = v => {
  const { here, W, H } = state;
  for (const id of ['dev', 'email']) {
    const e = el(id),
      o = +e.style.opacity;
    if (here !== 'home' || !(o > 0.01)) continue;
    const b = e.getBoundingClientRect(),
      c = cv.getBoundingClientRect(),
      z = W / c.width;
    return [
      Math.floor(
        Math.min(
          ...[b.left, b.right].map(x => {
            const a = ((x - c.left) * z - W / 2) / v.S,
              u = (H / 2 - (b.top - c.top) * z + v.shift) / v.S,
              D = v.F.map((f, i) => f + v.X[i] * a + v.U[i] * u);
            return (1.6 - v.C[1] - (D[1] * (-2.12 - v.C[0])) / D[0]) / row() + 22;
          })
        ) - 0.1
      ),
      Math.min(1, o * 5)
    ];
  }
  return [0, 0];
};
