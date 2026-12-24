import { cv, el } from '../basics.js';
import { state, tall } from '../state.js';
import { area, beside } from './wall.js';
// The line from the paragraph to its part. It is drawn once everything stands still, and after that nobody adjusts it: its start (#cord) is part of the text, so the browser scrolls the two as one, and its end stays on the drawing
const cord = document.createElement('div');
cord.id = 'cord';
cord.innerHTML = '<b><s></s></b><i><u></u></i><i><u></u></i>';
let tied = null; // what the line was drawn for
// d: the drawing of the work that is open
export const cordTo = d => {
  const C = el('case'),
    on =
      beside() &&
      state.read === 1 &&
      !!state.note?.see &&
      state.next === state.note.el &&
      d?.a >= 1 &&
      !d.k &&
      !state.menu &&
      !state.leaving,
    now = [...(d?.o || []), cv.clientWidth, C.clientHeight];
  if (!on || tied?.note !== state.note || now.some((v, i) => Math.abs(v - tied.now[i]) > (i === 2 ? 0.001 : 1))) {
    C.classList.remove('tied');
    tied = on ? { note: state.note, now, at: performance.now() } : null;
    return;
  }
  if (C.classList.contains('tied') || performance.now() - tied.at < 160) return; // the last line is gone, and nothing has moved since
  const [, t, r, b] = area(),
    [x, y, k] = d.o,
    h = C.clientHeight,
    up = tall(),
    art = state.note.el.closest('article'),
    top = art.getBoundingClientRect().top,
    text = state.note.in.getBoundingClientRect().left + parseFloat(getComputedStyle(state.note.in).paddingLeft),
    half = Math.min(parseFloat(getComputedStyle(state.note.el).lineHeight), state.note.el.offsetHeight) / 2,
    X = up ? 26.75 : Math.round(cv.clientWidth * 0.606) - 0.25, // with half its width off, a whole pixel: the two halves of the line meet exactly
    [px, py, pz] = state.note[up ? 'l' : 'r'],
    ex = up ? Math.max(X + 8, px * k + x) : Math.min(r, px * k + x),
    ey = Math.min(b, Math.max(t, py * k + y)),
    ez = Math.min(b, Math.max(t, pz * k + y)), // the height at which the line runs; it differs from ey where it goes round something
    z = up ? h * 0.385 : ez; // on a phone the text begins below the drawing, and so does its part of the line
  art.append(cord);
  for (const [n, v] of Object.entries({
    x: X,
    y: state.note.el.getBoundingClientRect().top - top + half,
    w: text - X - (up ? 8 : 12),
    h: state.note.el.offsetHeight - 2 * half + 2,
    z,
    u: h - z
  }))
    cord.style.setProperty('--' + n, v + 'px');
  const [path, dot] = el('tie').children;
  path.setAttribute('d', `M${X} ${z}V${ez}H${ex}V${ey}`);
  dot.setAttribute('cx', ex);
  dot.setAttribute('cy', ey);
  cord.offsetWidth; // it starts from nothing in its new place
  C.classList.add('tied');
};
