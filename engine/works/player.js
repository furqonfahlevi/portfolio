import { calm, cl, el, mix, ss } from '../basics.js';
import { R0, ROOM, T, Z } from '../scene/building.js';
import { cordTo } from './cord.js';
import { DRAWINGS, drawWork } from '../drawings/index.js';
import { marks } from '../drawings/pen.js';
import { flat, state } from '../state.js';
import { beside, hang } from './wall.js';
// What plays in front of the wall: the recordings of the built works, and the drawings of the designed ones while their story runs.
// The three built works play their own recording, at its own size, whenever one is in front of you: pointed at or focused on the wall, opened, or walked up to on the home page.
const REEL = { 1: '/vid/pipeline', 2: '/vid/pulse', 4: '/vid/teuku-afra' };
for (const i in DRAWINGS) {
  const d = document.createElement('div');
  d.dataset.i = i;
  d.className = 'plan';
  const c = document.createElement('canvas');
  c.width = 1;
  d.append(c);
  el('reel').append(d);
}
for (const i in REEL) {
  const d = document.createElement('div'),
    v = document.createElement('video');
  d.dataset.i = i;
  v.muted = v.loop = v.playsInline = true;
  v.setAttribute('muted', '');
  v.preload = 'none';
  d.append(v);
  el('reel').append(d);
}
export const hush = Array(7).fill(0), // the works whose lines the wall hides, because their drawing plays in front of it
  plans = [...document.querySelectorAll('.plan')];
const spare = document.createElement('canvas'),
  shade = document.createElement('canvas'); // which parts of the drawing are lit, small: enlarged, its edges are soft
shade.width = 640;
shade.height = 360;
let clock = 0;
export const tie = () => cordTo(plans.find(d => +d.dataset.i === state.work));
export function reels() {
  for (const d of el('reel').children) {
    const i = +d.dataset.i,
      v = d.firstChild,
      g = state.walked - R0 - i,
      want =
        !flat() &&
        (calm.matches
          ? state.here === 'works' && state.work === i && !!DRAWINGS[i] && (roomy() || (beside() && state.read > 0))
          : state.here === 'works'
            ? (state.work === i && state.shown[i] > 0.9 && !state.leaving) || (state.work < 0 && state.pointed === i)
            : state.here === 'home' && g > 0.43 && g < (DRAWINGS[i] ? 0.56 : 0.6));
    const gone = state.here === 'home' && (g < 0.36 || g > 0.64);
    if (gone && DRAWINGS[i]) hush[i] = 0;
    if (!DRAWINGS[i]) d.style.visibility = gone ? 'hidden' : ''; // the camera has turned away: nothing may trail after it
    if (want || d.classList.contains('on')) {
      const [side, door] = ROOM[i],
        [x, y, z, nx, nz] =
          state.here === 'works'
            ? [...hang(i), 18 - T, 0, -1]
            : side
              ? [side * (9 - T), 1.62, door + Z, -side, 0]
              : [0, 1.62, 32 - T + Z, 0, -1],
        a = state.project([x + nz * 2.3, y + 1.294, z - nx * 2.3]),
        b = state.project([x - nz * 2.3, y - 1.294, z + nx * 2.3]);
      d.style.transform = `translate(${a[0]}px,${a[1]}px) scale(${(b[0] - a[0]) / 1920},${(b[1] - a[1]) / 1080})`;
      d.o = [a[0], a[1], (b[0] - a[0]) / 1280];
    }
    if (want || d.classList.contains('on')) d.w = d.getBoundingClientRect().width;
    if (want === !!d.want) continue;
    d.want = want;
    clearTimeout(d.timer);
    if (DRAWINGS[i]) {
      if (want) {
        if (!d.classList.contains('on')) {
          d.t = d.k = d.a = d.f = d.dim = 0;
          d.note = null;
          d.lit = [];
          d.classList.add('on');
          paint(d);
        }
        if (!hush[i]) {
          hush[i] = 1;
          state.redo();
        }
        if (!clock) {
          clock = performance.now();
          requestAnimationFrame(run);
        }
      }
      continue;
    }
    if (!want) {
      d.classList.remove('on');
      d.timer = setTimeout(() => v.pause(), 200);
      continue;
    }
    if (!v.src) {
      v.src =
        REEL[i] +
        (Math.min(screen.width, screen.height) < 600
          ? '-phone.mp4'
          : v.canPlayType('video/webm; codecs="vp9"')
            ? '.webm'
            : '.mp4');
    }
    v.play().then(
      () => d.want && d.classList.add('on'),
      () => {}
    );
  }
  tie();
} // no recording: the picture on the wall stays
// the picture in spare, over the one in c, at k of its strength
const blend = (g, c, k) => {
  g.save();
  g.globalAlpha = 1 - k;
  g.globalCompositeOperation = 'destination-in';
  g.fillRect(0, 0, c.width, c.height);
  g.globalAlpha = k;
  g.globalCompositeOperation = 'lighter';
  g.drawImage(spare, 0, 0, c.width, c.height);
  g.restore();
};
const paint = d => {
  const i = +d.dataset.i,
    c = d.firstChild,
    w = Math.min(2560, Math.round(d.w * Math.min(devicePixelRatio || 1, 2)));
  if (w > 0 && d.want && c.width !== w && (w === d.was || c.width < w * 0.8 || c.width > w * 1.5)) {
    c.width = w;
    c.height = Math.round(w * 0.5625);
  }
  d.was = w; // follows the size on screen, but not on every step of a camera move
  const g = drawWork(c, i, d.t % DRAWINGS[i].len, d.a);
  if (d.dim) {
    // what is not read about now steps back. A part lights up where it is while the last one goes down: no light travels over the drawing
    const s = shade.getContext('2d'),
      u = 1280 / c.width,
      low = 0.48 * d.dim; // how much it loses
    s.globalCompositeOperation = 'copy';
    s.globalAlpha = 1 - low;
    s.fillRect(0, 0, 640, 360);
    s.globalCompositeOperation = 'lighter';
    for (const { see, k } of d.lit)
      for (const [x, y, w, h] of see) {
        s.globalAlpha = low * k;
        s.fillRect(x / 2 - 1, y / 2 - 1, w / 2 + 2, h / 2 + 2);
      }
    // a word, a number or a sheet is lit as a whole, or not
    s.globalCompositeOperation = 'source-over';
    for (const [X, Y, W, H] of marks.map(m => m.map(v => v * u))) {
      const over = (a, b, c, d) => Math.max(0, Math.min(a + b / 2, c + d) - Math.max(a - b / 2, c)) / b,
        lit = d.lit.reduce(
          (n, { see, k }) =>
            n +
            k *
              ss(
                0.4,
                0.6,
                see.reduce((n, [x, y, w, h]) => n + over(X, W, x, w) * over(Y, H, y, h), 0)
              ),
          0
        );
      const at = [Math.floor((X - W / 2) / 2), Math.floor((Y - H / 2) / 2), Math.ceil(W / 2) + 1, Math.ceil(H / 2) + 1]; // whole pixels: no seam around it
      s.clearRect(...at);
      s.globalAlpha = 1 - low * (1 - Math.min(1, lit));
      s.fillRect(...at);
    }
    g.save();
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(shade, 0, 0, c.width, c.height);
    g.restore();
  }
  if (d.f) blend(g, c, d.f);
  if (d.k && (d.t || d.a)) {
    spare.width = c.width;
    spare.height = c.height;
    drawWork(spare, i, 0, d.a);
    blend(g, c, d.k);
  }
};
// d.a: how far the architecture around an opened work has grown. Time stands still while it grows, and for a moment after (1 to 1.5), so the whole sheet can be read. On a narrow screen its words would be too small, so the story stays alone.
// A drawing with rest grows only from its finished picture: if the story was already running on the wall, it fades back to that first.
const roomy = () => Math.min(innerWidth, innerHeight * 1.6) > 863;
// A designed work at rest is lines on the wall. To run, the same drawing goes on top, the wall hides its own lines (hush), and only then time starts.
// To stop, it fades back to its first moment (k: 0 running, 1 at rest), the architecture around it is taken back, the wall shows its lines again, and the copy on top is taken away. No jump either way.
const run = now => {
  const dt = Math.min(0.1, Math.max(0, now - clock) / 1e3);
  clock = now;
  let go = false;
  for (const d of plans) {
    if (!d.classList.contains('on')) continue;
    go = true;
    const i = d.dataset.i,
      D = DRAWINGS[i],
      told = d.want && state.work === +i && beside() && state.read > 0,
      open = d.want && state.work === +i && D.grow && (told || roomy()) && !(d.a >= (told ? 1 : 1.5)),
      back = open && D.rest && !d.a && d.t > 0;
    if (d.ready) {
      d.k = cl(d.k + (d.want && !back ? -dt : dt) / 0.25);
      if (back) {
        if (d.k === 1) d.t = d.k = 0;
      } else if (d.want && !d.k) {
        if (calm.matches) d.a = 1.5;
        else if (open && (told || d.w > 640)) d.a = (d.a || 0) + dt / D.grow;
        else if (!told || !state.note) d.t += dt;
        if (told && state.note && d.a >= 1) tell(d, dt);
      }
      const e = calm.matches ? 1 : 1 - Math.exp(-dt * 9),
        part = told && d.a >= 1 && state.note?.see;
      d.dim = Math.abs(+!!part - d.dim) < 0.01 ? +!!part : mix(d.dim, +!!part, e);
      if (part) {
        const now = d.lit.find(l => l.see.join() === part.join()) || { see: part, k: d.lit.length ? 0 : 1 };
        d.lit = [...d.lit.filter(l => l !== now && l.k > 0.01), now];
        for (const l of d.lit) l.k = Math.abs(+(l === now) - l.k) < 0.01 ? +(l === now) : mix(l.k, +(l === now), e);
      } else if (!d.dim) d.lit = [];
      if (!d.want) d.f = 0;
      if (!d.want && d.k === 1 && hush[i]) {
        d.t = 0;
        if (d.a > 0 && !calm.matches) d.a = Math.max(0, Math.min(1, d.a) - dt / 0.35);
        else {
          hush[i] = d.a = 0;
          state.redo();
        }
      }
    }
    // a drawing that stands still is not painted again
    const now = [d.t, d.a, d.k, d.f, d.dim, d.w, ...d.lit.map(l => l.k + l.see.join())].join();
    d.same = now === d.was2 ? d.same + 1 : 0;
    d.was2 = now;
    if (d.same < 3) paint(d);
  }
  if (go) tie();
  if (go) requestAnimationFrame(run);
  else clock = 0;
};
// the drawing shows the stretch of the story its paragraph is about, once, and then holds it
const tell = (d, dt) => {
  const [a, z] = state.note.win;
  if (d.note !== state.note) {
    if (d.t !== a) {
      const c = d.firstChild;
      spare.width = c.width;
      spare.height = c.height;
      spare.getContext('2d').drawImage(c, 0, 0);
      d.f = 1;
    }
    d.note = state.note;
    d.t = calm.matches ? z : a;
  }
  d.f = calm.matches ? 0 : Math.max(0, d.f - dt / 0.3);
  d.t = Math.min(z, d.t + dt * Math.max(1, (z - a) / 5));
};
export const settle = () => {
  for (const d of plans) {
    d.ready = !!hush[d.dataset.i];
    if (!d.ready) d.classList.remove('on');
  }
}; // the wall on screen now agrees with hush
