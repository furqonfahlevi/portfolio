import { calm, cl, el } from '../basics.js';
import { tie } from './player.js';
import { sound } from '../sound/sound.js';
import { state, tall } from '../state.js';
import { area, beside } from './wall.js';
// Reading a designed work: which paragraph is read now, and how far the text has come up.
const C = el('case');
export const up = () => C.clientHeight - (beside() && tall() ? area()[3] : 0); // how far the text has to come up
let timer = 0;
const choose = e => {
  state.note?.el.classList.remove('on');
  e?.classList.add('on');
  const num = s => (s ? s.split(' ').map(Number) : null),
    end = s => (s = num(s)) && [s[0], s[1], s[2] ?? s[1]];
  state.note = e && {
    el: e,
    in: e.closest('.in'),
    see: e.dataset.see ? e.dataset.see.split(', ').map(num) : null,
    win: num(e.dataset.t) || [0, 0],
    r: end(e.dataset.r),
    l: end(e.dataset.l)
  };
  tie();
  state.wake();
};
const follow = () => {
  if (!beside()) return;
  const past = C.scrollTop - up(),
    was = state.read;
  state.read = cl(C.scrollTop / up());
  if (state.read !== was) {
    C.parentNode.style.setProperty('--read', state.read);
    C.classList.toggle('reading', state.read === 1);
    state.wake();
  }
  let e = null;
  if (state.read >= 0.6) {
    const all = [...C.querySelectorAll('article:not([hidden]) [data-see]')].filter(
        e => !e.closest('details:not([open])')
      ),
      top = e => e.getBoundingClientRect().top,
      y = Math.min(C.clientHeight * (tall() ? 0.6 : 0.4), top(all[0]) + 2 * past + 8); // the line one reads at: it starts at the first paragraph and then stays where it is
    e = all.findLast(e => top(e) <= y) || all[0];
  }
  if (e === state.next) return;
  state.next = e;
  clearTimeout(timer);
  if (e === (state.note?.el ?? null)) return;
  if (!e || !state.note) choose(e);
  else timer = setTimeout(() => state.next === e && choose(e), 140); // what only passes by is not shown
  tie();
};
C.addEventListener('toggle', follow, true);
addEventListener('resize', follow);
C.addEventListener(
  'scroll',
  () => {
    follow();
    C.classList.toggle('covered', !beside() && C.scrollTop > C.clientHeight * 0.95);
    C.classList.toggle('moved', C.scrollTop > 12);
  },
  { passive: true }
);
C.onclick = e => {
  if (e.target.closest('.more'))
    (sound.play('open', 0.8), C.scrollTo({ top: up(), behavior: calm.matches ? 'auto' : 'smooth' }));
};
