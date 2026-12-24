import { calm } from '../basics.js';
import { gl } from '../render/gl.js';
import { HEADSET } from '../opening/headphones.js';
import { intro } from '../opening/opening.js';
import { sound } from '../sound/sound.js';
import { state } from '../state.js';
// The statues, and the headphones their shadows wear while there is music.
export const makeBodies = (fig, stone, M) => {
  const bodies = {},
    add = (k, m) => {
      const a = gl.createVertexArray(),
        buf = (t, d) => {
          gl.bindBuffer(t, gl.createBuffer());
          gl.bufferData(t, d, gl.STATIC_DRAW);
        },
        on = (i, n, t, z, b, at) => {
          gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(i, n, t, z, b, at);
        };
      gl.bindVertexArray(a);
      buf(gl.ARRAY_BUFFER, m.o);
      on(0, 3, gl.FLOAT, false, 24, 0);
      on(1, 3, gl.FLOAT, false, 24, 12);
      buf(gl.ARRAY_BUFFER, m.c);
      on(2, 4, gl.UNSIGNED_BYTE, true, 8, 0);
      on(3, 3, gl.UNSIGNED_BYTE, true, 8, 4);
      buf(gl.ARRAY_BUFFER, m.u);
      on(4, 2, gl.FLOAT, false, 8, 0);
      buf(gl.ELEMENT_ARRAY_BUFFER, m.f);
      bodies[k] = { a, n: m.f.length };
    };
  add('home', fig);
  add('right', HEADSET(1));
  add('left', HEADSET(-1));
  bodies.about = { a: bodies.home.a, n: 0 };
  stone.then(m => {
    add('about', m);
    state.dirty = true;
    state.wake();
  });
  // on in .45 s, coming down from above; off in .3 s
  let worn = 0;
  const wear = dt => {
    const to = sound.on && state.here === 'home' ? 1 : 0;
    if (worn === to) return false;
    if (calm.matches || intro.cam < 1 || state.here !== 'home') {
      worn = to;
      return true;
    }
    worn = to ? Math.min(1, worn + dt / 0.45) : Math.max(0, worn - dt / 0.3);
    return true;
  };
  const dress = (k, over, FG) => {
    if (!worn) return;
    const b = bodies[k];
    gl.bindVertexArray(b.a);
    gl.uniform3f(M.u('uFig'), FG[0], 0.32 * (1 - worn) ** 2, FG[2]);
    gl.uniform2f(M.u('uPh'), over ? Math.min(1, worn * 2) : 1e-6, over ? 0 : 9);
    if (over) {
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.colorMask(true, false, false, false);
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.MAX);
    } else gl.depthMask(false);
    gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0);
    gl.colorMask(true, true, true, true);
    gl.disable(gl.BLEND);
    gl.blendEquation(gl.FUNC_ADD);
    gl.depthMask(true);
    gl.uniform2f(M.u('uPh'), 0, 0);
    gl.uniform3fv(M.u('uFig'), FG);
    gl.bindVertexArray(body().a);
  };
  const body = () => bodies[state.here] || bodies.home;
  return { body, wear, dress, worn: () => worn };
};
