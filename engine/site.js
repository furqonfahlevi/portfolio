import { el, root } from './basics.js';
import { makeBodies } from './scene/bodies.js';
import { gl, prog } from './render/gl.js';
import { ask } from './opening/headphones.js';
import { startLoop } from './render/loop.js';
import { showLost } from './interface/lost.js';
import { menu } from './interface/menu.js';
import { target } from './scene/motion.js';
import { drawLine, intro, load } from './opening/opening.js';
import { writePage } from './render/code-page.js';
import { makeRenderer } from './render/renderer.js';
import { makeSet } from './scene/set.js';
import { FS, GF, GV, MF, OUT, VS } from './render/shaders.js';
import { stills } from './render/sketches.js';
import { sound } from './sound/sound.js';
import { flat, state } from './state.js';
import { readHair, unpack } from './scene/statue.js';
import { hangWorks, layHair, pictures } from './render/textures.js';
import { words } from './interface/words.js';
import { pick } from './works/works.js';
import './interface/contact.js';
import './interface/cursor.js';
import './interface/daylight.js';
import './works/reading.js';
// The engine: it brings the finished page to life. Every part has its own file; this one loads what they need and starts them.
el('end').onclick = () => {
  root.classList.add('again');
  setTimeout(() => root.classList.remove('again'), 400);
  scrollTo(0, 0);
  state.again();
  el('nib').focus({ preventScroll: true });
};
addEventListener('click', e => {
  const b = e.target.closest('[data-go]');
  // the way Home from an empty frame is a link: until the 3D is there, or for a new tab, it is followed like any other
  if (!b || (b.href && ((!state.project && !flat()) || e.metaKey || e.ctrlKey || e.shiftKey))) return;
  e.preventDefault();
  menu.go(b.dataset.go);
});
addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (state.menu) menu.shut();
    else if (state.work >= 0) pick(-1);
  }
});
words(target());
// What the first picture needs: the statue, the map of its hair, and the pictures of the three built works.
const FILES = [
  '/stone/home.bin',
  '/stone/hair.jpg',
  '/works/pipeline.jpg',
  '/works/pulse.jpg',
  '/works/teuku-afra.jpg'
];
// The statue at About. It comes after the others, so nobody waits for it.
const ABOUT = '/stone/about.bin';
function start([fig, art, map, programs], stone) {
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float'))
    throw Error('no float target');
  const [, , G, M] = programs,
    bodies = makeBodies(fig, stone, M);
  hangWorks(art);
  layHair(map, G);
  startLoop(makeRenderer(programs, bodies, makeSet(fig)), bodies.wear, writePage());
}
async function begin() {
  // The statue at About comes after the others, unless this visit starts there.
  const about = state.here === 'about',
    files = load(about ? [...FILES, ABOUT] : FILES),
    stone = (about ? files.then(f => f[5]) : files.then(() => load([ABOUT])).then(f => f[0])).then(unpack);
  const parts = await Promise.all([
    files.then(f => unpack(f[0])),
    files.then(f => pictures(f.slice(2))),
    files.then(f => readHair(f[1])),
    Promise.all([
      prog(VS, FS, ['a']),
      prog(VS, OUT, ['a']),
      prog(GV, GF, ['a', 'b', 'e', 'k', 'u']),
      prog(GV, MF, ['a', 'b', 'e', 'k', 'u'])
    ]),
    about && stone
  ]);
  intro.real = 0.9;
  start(parts, stone);
}
if (state.lost) {
  root.classList.remove('draw');
  showLost();
}
drawLine(() => {
  const enter = () => {
    try {
      sessionStorage.seen = 1;
    } catch {}
    root.classList.remove('draw');
    intro.go = true;
    state.wake();
  };
  if (intro.seen || state.lost) enter();
  else setTimeout(() => ask(enter, sound), intro.play ? 700 : 0); // first a moment to see who was drawn
});
if (gl)
  begin().catch(e => {
    console.error(e);
    stills();
  });
else stills();
