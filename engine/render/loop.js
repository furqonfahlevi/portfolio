import { calm, cv, mix, ss, touch } from '../basics.js';
import { gl } from './gl.js';
import { advance, target } from '../scene/motion.js';
import { intro } from '../opening/opening.js';
import { pic } from './renderer.js';
import { stills } from './sketches.js';
import { flat, state } from '../state.js';
import { words } from '../interface/words.js';
// Draws only while something moves, then refines the still picture and stops.
export const startLoop = ({ draw, size, use, still, swap }, wear, live) => {
  let busy = false,
    last = 0,
    slow = 0,
    on = false,
    mouse = [0, 0],
    grip = 0;
  state.p = target();
  // On the first screen the lamps lean a little towards the mouse, and both shadows with them. Only once the opening is over: until then the line that was drawn has to fit the shadow.
  // Nothing else moves, so the new samples are mixed into the picture that is there instead of starting again: no grain. A slow machine keeps its sharp picture, and its lamps stand still.
  const top = () =>
    ((state.here === 'home' && state.p < 0.2 && !state.lost) || state.here === 'about') &&
    intro.pen === 1 &&
    !state.menu &&
    !pic.heavy &&
    !calm.matches;
  const swing = dt => {
    if (state.here !== 'home' && state.here !== 'about') {
      state.lean = [0, 0];
      return false;
    }
    const to = top() ? mouse : state.menu ? state.lean : [0, 0];
    grip = top() ? Math.min(1, grip + dt) : +!(state.menu || intro.pen < 1);
    const k = 1 - Math.exp(-dt * 9 * grip);
    const d = Math.max(...to.map((v, i) => Math.abs(v - state.lean[i])));
    if (d < 0.0005) return 0;
    state.lean = state.lean.map((v, i) => v + (to[i] - v) * k);
    if (state.here === 'home') {
      const [l, m] = state.lean;
      live('h = ', 0.37 + 0.09 * m);
      live('o = ', 0.3 + 0.085 * (l + l * l));
    }
    return d;
  }; // how far the lamps still have to go
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    mouse = [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2];
    if (top()) state.wake();
  });
  // Draws only while moving, then refines the still picture for 24 samples, makes it as sharp as the screen, and stops.
  // Slow is a picture that is not finished after LIMIT ms. The time between two pictures says nothing: a browser that saves the battery gives every page only 30 a second.
  const LIMIT = 18;
  let ontime = true,
    most = touch ? 2 : 3, // samples in a moving frame
    beat = 0, // the last time the screen asked for a picture
    quick = 0, // how often in a row it came back within 10.5 ms: from 5 on this screen shows more than 60 a second
    strain = 0;
  const clock = () => {
    const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    ontime = false;
    setTimeout(() => {
      ontime = gl.getSyncParameter(f, gl.SYNC_STATUS) === gl.SIGNALED;
      gl.deleteSync(f);
    }, LIMIT);
  };
  const tick = now => {
    if (flat()) return; // the 3D has stopped
    const gap = now - beat;
    beat = now;
    if (quick < 5) quick = gap < 10.5 ? quick + 1 : 0;
    if (!busy && !pic.sways && now - last < 9.5) return requestAnimationFrame(tick); // refining a picture that stands still has no hurry
    const dt = Math.min(0.1, (now - last) / 1e3);
    last = now;
    if (touch && pic.place !== state.here) size();
    const go2 = advance(dt),
      t = target(),
      moving = wear(dt) || go2 || Math.abs(t - state.p) > 2e-5;
    const sway = swing(dt);
    pic.sways = sway && Math.max(sway, pic.sways * 0.93);
    busy = moving || state.creep;
    pic.pen = !moving && intro.cam === 1 && (intro.pen < 1 || sway || state.creep || pic.m < 0);
    const cap = Math.min(sway ? Math.round(mix(28, 6, ss(0, 0.12, pic.sways))) : 9, pic.m < 0 ? 9 : 28);
    if (pic.pen) pic.n = Math.min(pic.n, cap);
    if (sway && pic.n === cap) pic.quiet = false;
    if (intro.cam === 1 && intro.pen < 1) {
      intro.pen = Math.min(1, intro.pen + (dt * (intro.fast ? 3 : 1)) / 2);
      if (intro.pen === 1 && pic.pen) {
        pic.quiet = true;
        pic.pen = false;
        pic.n = 0;
      }
    }
    if (moving) {
      pic.quiet = false;
      state.p = calm.matches || state.jump ? t : state.p + (t - state.p) * (1 - Math.exp(-dt * 7));
      if (Math.abs(t - state.p) <= 2e-5) state.p = t;
      pic.n = 0;
      words(state.p);
      // one lost frame in every three already shows, so a late one weighs three times as much as a good one
      slow = dt > 0.026 && !ontime && intro.cam === 1 ? slow + 3 : Math.max(0, slow - 1);
      // a screen of 120 a second: twice as many pictures of two samples look finer than half as many of three
      strain = quick > 4 && dt > 0.0125 ? strain + 2 : Math.max(0, strain - 1);
      if (strain > 12) most = 2;
      if (slow > 12) {
        slow = 0;
        if (most > 2) most = 2;
        else if (pic.scale > 0.45) {
          pic.scale *= 0.8;
          size();
        }
      }
    } else if (sway || pic.big) {
      slow = dt > 0.026 && !ontime ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 12) {
        pic.heavy = true;
        slow = 0;
      }
    }
    const sharp = !moving && still() && (pic.big || (!pic.quiet && pic.m > 23 && pic.sways < 0.1));
    if (sharp !== pic.big) moving ? use(false) : swap(sharp);
    draw(pic.big || (go2 && intro.cam === 1) ? 1 : moving ? most : 2);
    clock();
    intro.real = 1;
    if (state.drawn) {
      state.drawn();
      state.drawn = null;
    }
    if (moving || sway || state.creep || pic.n < (pic.big ? 48 : 24) || intro.pen < 1 || (!pic.big && still()))
      requestAnimationFrame(tick);
    else on = false;
  };
  state.redo = () => {
    pic.quiet = !busy;
    pic.n = 0;
    state.wake();
  };
  // The last picture of Home is the first one again. So going back to the top does not run through every room: only the words change.
  state.again = () => {
    state.p = target();
    words(state.p);
    state.redo();
  };
  state.shot = () => {
    pic.quiet = false;
    draw(pic.n ? 0 : 1);
  }; // the picture on screen, ready to be copied in the same moment
  state.wake = () => {
    if (!on) {
      on = true;
      last = performance.now() - 16;
      requestAnimationFrame(tick);
    }
  };
  addEventListener('scroll', state.wake, { passive: true });
  calm.addEventListener('change', state.wake);
  new ResizeObserver(() => {
    size();
    state.wake();
  }).observe(cv);
  cv.addEventListener('webglcontextlost', stills);
  size();
  words(state.p);
  state.wake();
};
