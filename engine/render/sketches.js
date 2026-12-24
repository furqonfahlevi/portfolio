import { cv, el, root } from '../basics.js';
import { R0, UNIT } from '../scene/building.js';
import { layers } from '../interface/layers.js';
import { target } from '../scene/motion.js';
import { intro } from '../opening/opening.js';
import { state } from '../state.js';
import { words } from '../interface/words.js';
// No WebGL: rendered sketches, switched by scroll.
export function stills() {
  if (state.drawn) {
    state.drawn();
    state.drawn = null;
  } // a visit may be waiting for a picture that will not come
  root.classList.remove('intro');
  intro.cam = intro.lit = intro.real = 1;
  const i = new Image();
  i.className = 'still';
  i.alt = '';
  if (cv.isConnected) cv.replaceWith(i);
  document.body.classList.add('flat');
  state.project = null;
  // the 3D may stop halfway a visit: what it had put in its place goes, and a case being read goes on as a sheet
  el('reel').replaceChildren();
  for (const e of document.querySelectorAll('.hang, .side h3, .way')) e.removeAttribute('style');
  state.read = 0;
  el('works').style.setProperty('--read', 0);
  el('case').classList.remove('reading', 'tied');
  el('case').dispatchEvent(new Event('scroll'));
  const pic = n => `/stills/${String(n).padStart(2, 0)}.jpg`,
    f = () => {
      const p = target(),
        g = (p - 1) / UNIT;
      i.src =
        state.here === 'home'
          ? pic(
              p < 0.25
                ? 0
                : p < 0.5
                  ? 1
                  : p < 0.7
                    ? 2
                    : g < 0.9
                      ? 3
                      : g > 8.5
                        ? 11
                        : 4 + Math.min(6, Math.max(0, Math.round(g - R0 - 0.47)))
            )
          : state.here === 'works' && state.work >= 0
            ? pic(4 + state.work)
            : `/stills/${state.here}.jpg`;
      words(p);
      layers();
    };
  state.wake = f;
  addEventListener('scroll', f, { passive: true });
  f();
}
