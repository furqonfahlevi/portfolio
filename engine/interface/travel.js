import { calm, cv, el, root } from '../basics.js';
import { showLost } from './lost.js';
import { intro } from '../opening/opening.js';
import { NAME } from '../places.js';
import { hush, plans } from '../works/player.js';
import { sound } from '../sound/sound.js';
import { flat, state } from '../state.js';
let lift = null; // the last place, on its way out
// Go to a place. The old one is lifted off as a sheet, up when the new place is further down the list, down when it is further up.
export async function visit(place, i = -1, y = 0) {
  const names = Object.keys(NAME),
    dir = names.indexOf(place) < names.indexOf(state.here) ? -1 : 1,
    was = el('was'),
    sheet = was.firstChild,
    last = el('last'),
    still = flat() || calm.matches;
  if (lift) {
    lift.updatePlaybackRate(4);
    await lift.finished;
  } // someone in a hurry: finish the last move quickly instead of cutting it
  if (!flat()) {
    state.shot();
    last.width = cv.width;
    last.height = cv.height;
    const c = last.getContext('2d'),
      o = cv.getBoundingClientRect(),
      z = cv.width / o.width;
    c.drawImage(cv, 0, 0);
    if (state.lost)
      c.drawImage(
        document.querySelector('#lost canvas'),
        0,
        0,
        last.width,
        (last.height * el('lost').clientHeight) / cv.clientHeight
      );
    for (const d of document.querySelectorAll('#reel .on')) {
      const v = d.firstChild,
        a = d.getBoundingClientRect(),
        b = v.getBoundingClientRect();
      if (d.className === 'plan on') {
        c.drawImage(v, (a.x - o.x) * z, (a.y - o.y) * z, a.width * z, a.height * z);
        continue;
      }
      const h = (b.width * v.videoHeight) / v.videoWidth;
      c.save();
      c.setTransform(z, 0, 0, z, -o.x * z, -o.y * z);
      c.beginPath();
      c.rect(a.x, a.y, a.width, a.height);
      c.clip();
      c.fillStyle = '#141414';
      c.fill();
      c.drawImage(v, b.x, b.y + (b.height - h) / 2, b.width, h);
      c.restore();
    }
    for (const e of document.querySelectorAll('.stage>.t,.stage>#hint,.stage>#lost,body>.lay')) {
      const c = getComputedStyle(e);
      if (c.visibility === 'visible' && c.opacity > 0.01) sheet.append(e.cloneNode(true));
    }
    was.classList.add('on');
    const q = sheet.querySelector('#case');
    if (q) q.scrollTop = el('case').scrollTop;
  }
  root.classList.add('cutting');
  if (state.here === 'home') state.homeY = scrollY;
  state.dirty = state.jump = true;
  state.lost = place === 'lost';
  state.here = state.lost ? 'home' : place;
  state.work = i;
  state.pointed = -1;
  state.stand = null;
  if (state.here !== 'home' && intro.pen < 1) {
    intro.cam = intro.lit = intro.pen = 1;
    root.classList.remove('intro');
    history.scrollRestoration = 'auto';
  }
  state.shown = state.shown.map((_, k) => (i < 0 || k === i ? 1 : 0));
  hush.fill(0);
  for (const d of plans) {
    d.want = false;
    d.classList.remove('on');
  }
  root.classList.toggle('away', state.here !== 'home');
  root.classList.toggle('lost', state.lost);
  if (state.lost) showLost();
  if (state.here === 'home') scrollTo(0, y);
  root.dataset.at = state.here;
  if (flat()) {
    state.wake();
    await document
      .querySelector('.still')
      .decode()
      .catch(() => {});
  } else
    await new Promise(r => {
      state.drawn = r;
      state.wake();
    });
  state.jump = false;
  root.classList.remove('cutting');
  const done = () => {
    was.classList.remove('on');
    sheet.replaceChildren(last);
    last.width = last.height = 0; // it is as large as the screen
    lift?.cancel();
    lift = null;
  };
  if (still) return done();
  const o = { duration: 640, easing: 'cubic-bezier(.55,0,.1,1)', fill: 'both' },
    near = state.here === 'home' ? document.querySelectorAll('.stage>.t,.stage>#hint,.stage>#lost') : [el(state.here)],
    k = state.here !== 'home' && state.menu ? 0.8 : 1;

  sound.play(dir > 0 ? 'up' : 'down', state.menu ? 0.3 : 1);
  lift = sheet.animate({ translate: ['0 0', `0 ${-dir * 106}lvh`] }, o);
  lift.finished.then(done, () => {});
  for (const e of [cv, el('reel')]) e.animate({ translate: [`0 ${dir * 16}%`, '0 0'] }, { ...o, fill: 'none' });
  for (const e of near) e.animate({ translate: [`0 ${dir * 16 * k}svh`, '0 0'] }, { ...o, fill: 'none' });
}
