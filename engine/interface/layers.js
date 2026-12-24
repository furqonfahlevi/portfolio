import { calm, el, root, ss } from '../basics.js';
import { ROOM, T } from '../scene/building.js';
import { underMouse } from './cursor.js';
import { reels } from '../works/player.js';
import { flat, state, tall } from '../state.js';
import { hang } from '../works/wall.js';
// The page on top of the picture: what shows, and where the names, the works and the icons stand.
export function layers() {
  const show = (id, o) => {
    const e = el(id);
    e.style.opacity = o;
    e.style.visibility = o > 0.01 ? 'visible' : 'hidden';
    e.inert = o < 0.5 || document.body.dataset.s === 'menu';
  };
  for (const k of ['about', 'works', 'contact']) show(k, state.here === k ? 1 : 0);
  document.documentElement.classList.toggle('away', state.here !== 'home');
  el('ctl').style.display = state.work < 0 ? 'none' : '';
  el('hang').style.visibility = state.work < 0 && state.here === 'works' ? 'visible' : 'hidden';
  if (state.here === 'works')
    for (let i = 0; i < 7; i++) {
      const e = el('w' + i),
        far =
          flat() || calm.matches || !state.stand || i !== state.work
            ? 0
            : Math.hypot(state.stand[0] - hang(i)[0], state.stand[1] - hang(i)[1] + 0.42, state.stand[2] - 6.2), // its words wait until the drawing is there and no longer passes behind them
        o = i === state.work ? ss(0.5, 1, 1 - far / 2.5) * (1 - ss(0, 0.15, state.read)) : 0;
      e.style.opacity = o;
      e.style.visibility = e.style.opacity > 0.01 ? 'visible' : 'hidden';
      e.style.transform = 'none';
      if (i === state.work) el('case').style.opacity = state.read ? 1 : o;
    }
  if (state.here === 'works') {
    const c = el('case');
    if (c.now !== state.work) {
      c.now = state.work;
      state.read = 0;
      c.parentNode.style.setProperty('--read', 0);
      c.classList.remove('reading', 'tied');
      state.note?.el.classList.remove('on');
      state.note = state.next = null;
      let any = false;
      for (const a of c.children) any = !(a.hidden = +a.dataset.i !== state.work) || any;
      c.style.display = any ? 'block' : 'none';
      c.scrollTop = 0;
    }
  }
  const ink = i => (state.here === 'works' && i >= 0 && !ROOM[i][2] && !flat() ? '#1D1D1D' : '');
  for (let i = 0; i < 7; i++) el('w' + i).style.color = ink(i);
  el('ctl').style.color =
    state.project && state.work >= 0 && state.project([hang(state.work)[0], tall() ? 13.6 : 7.6, 18 - T])[1] > 36
      ? ''
      : ink(state.work);
  root.classList.toggle('list', state.here === 'works' && state.work < 0);
  if (!state.project) return;
  reels();
  const at = (e, x, y) => {
    e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  };
  if (state.here === 'works' && state.work < 0) {
    for (const e of el('hang').getElementsByTagName('h3')) {
      const [x] = hang(+e.nextSibling.dataset.i),
        a = state.project([x - 2.3, tall() ? 13.6 : 7.6, 18 - T]);
      at(e, ...a);
    }
    for (const e of el('hang').getElementsByTagName('button')) {
      const i = +e.dataset.i,
        [x, y] = hang(i),
        a = state.project([x - 2.3, y + 1.29, 18 - T]),
        b = state.project([x + 2.3, y - 1.29, 18 - T]);
      at(e, ...a);
      e.style.width = b[0] - a[0] + 'px';
      e.style.height = b[1] - a[1] + 'px';
    }
  }
  if (state.here === 'contact')
    document.querySelectorAll('.way').forEach((e, i) => {
      const a = state.project([31.9 + i * 2.1 - 0.5, 1.7, -20]),
        b = state.project([31.9 + i * 2.1 + 0.5, 0.7, -20]);
      at(e, ...a);
      e.style.width = b[0] - a[0] + 'px';
      e.style.height = b[1] - a[1] + 'px';
    });
  underMouse();
}
