import { el, root } from '../basics.js';
import { LINKS } from './contact.js';
import { layers } from './layers.js';
import { NAME, address, path } from '../places.js';
import { sound } from '../sound/sound.js';
import { state } from '../state.js';
import { visit } from './travel.js';
// ---------- the menu: while it is open the page itself shows the place that is pointed at, so choosing it only means stepping back in
const nib = el('nib'),
  nav = el('menu'),
  names = Object.keys(NAME),
  B = document.body,
  links = Object.keys(LINKS).map(k => ({ email: 'Email', linkedin: 'LinkedIn', github: 'GitHub' })[k]);
const LINE = {
  home: 'The start: how I design a system, then build it.',
  about: 'Security solution architect and full-stack developer in Jakarta.',
  works: 'Seven works. <em>I designed four,</em> I built three.',
  contact: links.join(', ').replace(/, (?=[^,]*$)/, ' and ') + '.'
};
nav.innerHTML =
  '<div id="tab"></div>' +
  names
    .map(
      (k, i) =>
        `<a href="${path(k)}" data-k="${k}" style="--i:${i}" aria-describedby="l-${k}"><span>${NAME[k]}</span></a>`
    )
    .join('') +
  names.map(k => `<p id="l-${k}">${LINE[k]}</p>`).join('');
let open = false,
  from = null,
  want = null,
  job = null,
  timer = 0;
const same = (a, b) => a.place === b.place && a.i === b.i,
  now = () => ({ place: state.lost ? 'lost' : state.here, i: state.work, y: scrollY });
const show = () => {
  const k = (want || now()).place;
  const at = names.indexOf(k);
  for (const e of nav.querySelectorAll('a,p')) {
    const n = names.indexOf(e.dataset.k || e.id.slice(2));
    e.classList.toggle('on', n === at);
    e.style.setProperty('--o', Math.sign(n - at));
    e.style.setProperty('--d', Math.abs(n - at));
  }
  nav
    .querySelectorAll('a')
    .forEach(a =>
      from && a.dataset.k === from.place ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')
    );
  nav.style.setProperty('--at', at);
};
// The last place asked for wins; the ones the pointer only passed are skipped.
const reach = t => {
  want = t;
  show();
  return (job ??= (async () => {
    while (!same(now(), want)) await visit(want.place, want.i, want.y);
  })().finally(() => {
    job = null;
  }));
};
const spot = (k, y = 0) => (k === from.place && k !== 'works' ? from : { place: k, i: -1, y });
const turn = o => {
  if (o !== open) sound.play(o ? 'open' : 'close');
  open = state.menu = o;
  B.dataset.s = o ? 'menu' : 'closed';
  root.classList.toggle('menu', o);
  nav.inert = !o;
  document.querySelector('.stage').inert = o;
  nib.setAttribute('aria-expanded', o);
  nib.setAttribute('aria-label', o ? 'Close' : 'Menu');
  el('ell').firstChild.textContent = o ? 'Close' : 'Menu';
  layers();
  state.wake();
};
const start = () => {
  from = now();
  want = from;
  show();
  turn(true);
  setTimeout(() => B.classList.toggle('set', open), 430);
};
const settle = () => {
  if (now().place !== address()) history.pushState(null, '', path(state.here) + location.search);
  B.classList.remove('set');
  turn(false);
  from = want = null;
};
const shut = async () => {
  clearTimeout(timer);
  const t = from;
  await reach(t);
  settle();
  nib.focus({ preventScroll: true });
};
const go = async (place, i = -1, y = 0) => {
  clearTimeout(timer);
  from ??= now();
  await reach(i < 0 ? spot(place, y) : { place, i, y });
  settle();
  (state.here === 'home' ? nib : el(state.here).querySelector('h2')).focus({ preventScroll: true });
};
const point = e => {
  const a = e.target.closest('a');
  if (!open || !a) return;
  clearTimeout(timer);
  timer = setTimeout(() => open && reach(spot(a.dataset.k)), e.type === 'focusin' ? 0 : 80);
};
nav.addEventListener('pointerover', e => e.pointerType !== 'touch' && point(e));
nav.addEventListener('focusin', point);
nav.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (a && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
    e.preventDefault();
    go(a.dataset.k);
  }
});
addEventListener('popstate', () => go(address(), -1, state.homeY));
nib.onclick = () => (open ? shut() : start());
el('enter').onclick = () => go(want.place, want.i);
const fit = () => nav.style.setProperty('--fk', 15 / parseFloat(getComputedStyle(nav.querySelector('a')).fontSize));
addEventListener('resize', fit);
fit();
root.dataset.at = state.here;
root.classList.toggle('lost', state.lost);
show();

export const menu = { shut, go };
