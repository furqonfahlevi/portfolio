import { cl, cv, el, mix, ss } from '../basics.js';
import { ROOM } from '../scene/building.js';
import { DRAWINGS } from '../drawings/index.js';
import { flat, state, tall } from '../state.js';
// The wall of the works: where each one hangs, and where the camera stands in front of it.
export const SIDES = [1, 0].map(line => ROOM.map((_, i) => i).filter(i => ROOM[i][2] === line)),
  ORDER = SIDES.flat(); // what was designed, what was built
export const title = i => el('w' + i).childNodes[1].textContent;
export const hang = i => {
  const b = ROOM[i][2] ? 0 : 1,
    k = SIDES[b].indexOf(i);
  return tall()
    ? [34 + (b - 0.5) * 5.1, 11.7 - 3.25 * k]
    : [34 + (b ? 2.95 : -8.05) + (k % 2) * 5.1, k < 2 ? 5.85 : 2.2];
};
// ---------- reading a designed work: the text does not cover the drawing, it becomes notes on it. Every paragraph names its part (data-see: x y w h on the 1280x720 drawing, more than one with a comma, the first is where a small screen looks; empty: all of it) and the stretch of the story that shows it (data-t)
// Without 3D there is no drawing to stand beside: then the text is a sheet over the picture
const WHOLE = [0, 0, 1280, 720];
export const beside = () => state.here === 'works' && state.work >= 0 && !!DRAWINGS[state.work] && !flat(),
  // the part of the screen that is left for the drawing: beside the text, on a phone above it
  area = () => {
    const w = cv.clientWidth,
      h = cv.parentNode.clientHeight;
    return tall() ? [44, 60, w - 14, h * 0.37] : [58, 84, w * 0.575, h - 48];
  };
// where the camera stands to show the drawing in that place. If all of it can be read there the camera stands still; on a small screen it goes to the part that is read about, never so far to the side that the drawing ends
const frame = ([hx, hy]) => {
  const { note } = state;
  const w = cv.clientWidth,
    h = cv.parentNode.clientHeight,
    [l, t, r, b] = area(),
    [x, y, W, H] = note?.see?.[0] || WHOLE,
    S = tall() ? w * 1.2 : Math.min(w, h * 1.6),
    all = Math.min((r - l) / 1280, (b - t) / 720),
    k = all >= 0.5 ? all : Math.max(all, Math.min(0.8, (r - l) / (W + 70), (b - t) / (H + 70))),
    d = (S * 4.6) / 1280 / k,
    mid = (a, n, room) => (room >= n ? n / 2 : Math.min(n - room / 2, Math.max(room / 2, a))),
    shift = tall() ? -0.15 * w * cl((13 - d) / 6.8) : 0;
  return [
    hx + (mid(x + W / 2, 1280, (r - l) / k) / 1280 - 0.5) * 4.6 - (((l + r) / 2 - w / 2) * d) / S,
    hy + (0.5 - mid(y + H / 2, 720, (b - t) / k) / 720) * 2.5875 + (((t + b) / 2 - h / 2 - shift) * d) / S,
    d
  ];
};
export const eye = () => {
  const { read, work } = state;
  if (work >= 0) {
    const [x, y] = hang(work),
      at = [x, y - 0.42, 6.2];
    return beside() && read ? frame([x, y]).map((v, i) => mix(at[i], v, ss(0, 0.6, read))) : at;
  }
  if (!tall()) return [34, 3.7, 22.5];
  // on a short phone the wall steps back until the last name clears the menu in the corner
  const h = document.querySelector('.stage').clientHeight,
    k = 1.2 * innerWidth;
  if (h / 2 + (6.2 * k) / 13 < h - 138) return [34, 6.6, 13];
  const d = Math.max(13, (13.2 * k) / (h - 206));
  return [34, 13.6 - ((h / 2 - 68) * d) / k, d];
};
