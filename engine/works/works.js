import { calm, el } from '../basics.js';
import { DRAWINGS } from '../drawings/index.js';
import { layers } from '../interface/layers.js';
import { reels, tie } from './player.js';
import { up } from './reading.js';
import { sound } from '../sound/sound.js';
import { state } from '../state.js';
import { ORDER, SIDES, beside, title } from './wall.js';
// The wall of the works: the names, and opening and leaving a work.
el('hang').innerHTML = SIDES.map(
  (s, b) =>
    `<div class="side ${b ? '' : 'd'}"><h3>${b ? 'Developer' : 'Architect'}</h3>${s.map(i => `<button class="hang" data-i="${i}"><span>${title(i)}</span></button>`).join('')}</div>`
).join('');
const C = el('case');
export const pick = async i => {
  if (C.scrollTop > 0 && !calm.matches) {
    C.scrollTop = Math.min(C.scrollTop, up());
    state.leaving = state.dirty = true;
    state.wake();
    tie();
    await C.animate(beside() ? { opacity: [1, 0] } : { translate: ['0 0', '0 100%'] }, {
      duration: beside() ? 260 : 420,
      easing: 'cubic-bezier(.55,0,.1,1)'
    }).finished;
    state.leaving = false;
    if (state.here !== 'works') return;
  } // the text leaves before the wall moves on
  if (i !== state.work) sound.play(i < 0 ? 'back' : 'forward');
  const before = state.work,
    keys = document.activeElement?.matches(':focus-visible');
  state.work = i;
  state.pointed = -1;
  layers();
  // what had the focus may be hidden now: whoever uses the keyboard goes on from the work, and comes back to its place on the wall
  if (i >= 0 && DRAWINGS[i]) C.focus({ preventScroll: true });
  else if (i >= 0 && before < 0) el('all').focus({ preventScroll: true });
  else if (i < 0 && before >= 0 && keys)
    document.querySelector(`.hang[data-i="${before}"]`).focus({ preventScroll: true });
  state.wake();
};
el('hang').onclick = e => {
  const b = e.target.closest('.hang');
  if (b) pick(+b.dataset.i);
};
const aim = (e, on) => {
  const b = e.target.closest('.hang');
  if (!b || e.pointerType === 'touch' || !state.project) return;
  state.pointed = on ? +b.dataset.i : -1;
  reels();
};
for (const [t, on] of [
  ['pointerover', 1],
  ['focusin', 1],
  ['pointerout', 0],
  ['focusout', 0]
])
  el('hang').addEventListener(t, e => aim(e, on));
el('all').onclick = () => pick(-1);
el('next').onclick = () => pick(ORDER[(ORDER.indexOf(state.work) + 1) % 7]);
