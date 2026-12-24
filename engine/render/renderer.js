import { cv, mix, ss, touch } from '../basics.js';
import { ABOUT_FIG, DOOR, FIG, R0, ROOM, T, Z } from '../scene/building.js';
import { home, night, spot, step, view } from '../scene/camera.js';
import { gl, surface } from './gl.js';
import { layers } from '../interface/layers.js';
import { lights } from '../scene/lights.js';
import { intro } from '../opening/opening.js';
import { gap, pageSheet } from './code-page.js';
import { hush, settle } from '../works/player.js';
import { state } from '../state.js';
import { CODE } from './wall-code.js';
import { beside, hang } from '../works/wall.js';
import { outside, walls } from './in-view.js';
// Draws the picture. A picture is the average of many samples: a moving one has two or three, one that stands still goes on until it has 24, and then once more as sharp as the screen.
export const pic = {
  n: 0, // how much the picture weighs against a new sample
  m: 0, // samples since it was started over
  scale: 1, // a slow machine gets a coarser picture
  place: state.here, // the place its size was made for
  big: false, // it is the sharp one
  quiet: false, // refine it out of sight
  pen: false, // mix new samples into it instead of starting over
  sways: 0, // how far the lamps still have to lean
  heavy: false // too much for this machine: the lamps stand still
};
export const makeRenderer = ([A, B, G, M], { body, dress, worn }, { ruler, plot }) => {
  const full = gl.createVertexArray();
  gl.bindVertexArray(full);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const set = () => ({ acc: surface(), gb: surface(), extra: gl.createTexture(), W: 0, H: 0, T: 0 }),
    plain = set(),
    fine = set(),
    ma = surface(true),
    mb = surface(true),
    MS = 1024;
  for (const m of [ma, mb]) m.size(MS, MS, gl.RG16F, gl.RG, gl.HALF_FLOAT, true);
  let deepest = 0, // the height of the picture in pixels; H is the part the framing is made for
    seq = 0,
    acc,
    gb,
    extra;
  const use = b => {
    pic.big = b;
    ({ acc, gb, extra, W: state.W, H: state.H, T: deepest } = b ? fine : plain);
  };
  // The canvas always has the size of the fine picture and the plain one is stretched onto it. A canvas that changes size at every start and stop costs a phone a few frames.
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2),
      w = Math.max(1, (cv.clientWidth * d) | 0),
      h = Math.max(1, (cv.clientHeight * d) | 0);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    fine.W = 0;
    pic.place = state.here;
    fit(plain, Math.min(devicePixelRatio || 1, touch && state.here === 'home' ? 1.3 : 1.5) * pic.scale);
    use(false);
    pic.n = 0;
    pic.quiet = false;
  };
  const fit = (s, d) => {
    const { acc, gb, extra } = s,
      W = (s.W = Math.max(1, (cv.clientWidth * d) | 0)),
      T = (s.T = Math.max(1, (cv.clientHeight * d) | 0));
    s.H = Math.max(1, (cv.parentNode.clientHeight * d) | 0);
    acc.size(W, T, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    gb.size(W, T, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, true);
    gl.bindTexture(gl.TEXTURE_2D, extra);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, T, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, extra, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  };
  // One fine sample costs less than the three plain ones of a moving frame. They are mixed into the plain picture, stretched, so it only gets sharper: no jump, no grain, and the lamps can go on moving meanwhile.
  const still = () =>
    (state.here === 'home' || state.here === 'about') &&
    !state.lost &&
    intro.pen === 1 &&
    !state.menu &&
    !pic.heavy &&
    pic.scale > 0.7;
  const swap = b => {
    const [a, z] = b ? [plain, fine] : [fine, plain];
    if (b && !fine.W) fit(fine, Math.min(devicePixelRatio || 1, 2));
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, a.acc.b);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, z.acc.b);
    gl.blitFramebuffer(0, 0, a.W, a.T, 0, 0, z.W, z.T, gl.COLOR_BUFFER_BIT, gl.LINEAR);
    use(b);
    pic.n = 9;
    pic.m = b ? -20 : 0;
    pic.pen = true;
  };
  let FG = FIG;
  const cam = (g, v, w, h, f, S, jx, jy) => {
    gl.uniform3fv(g.u('uC'), v.C);
    gl.uniform3fv(g.u('uF'), v.F);
    gl.uniform3fv(g.u('uX'), v.X);
    gl.uniform3fv(g.u('uU'), v.U);
    gl.uniform2f(g.u('uR'), w, h);
    gl.uniform1f(g.u('uS'), S);
    gl.uniform1f(g.u('uf'), f);
    gl.uniform2f(g.u('uJ'), jx, jy);
    gl.uniform3fv(g.u('uFig'), FG);
  };
  const van = (i, b) => {
    let r = 0,
      f = 1 / b;
    while (i) {
      r += f * (i % b);
      i = (i / b) | 0;
      f /= b;
    }
    return r;
  };
  // What the two lamps see of him: where something stands in their way, there is shadow. It only changes when a lamp moves, or he puts something on.
  let cast = '';
  const shadows = (A1, B1) => {
    const now = [A1.C, B1.C, FG, body().n, worn()].join();
    if (now === cast) return;
    cast = now;
    gl.bindVertexArray(body().a);
    gl.useProgram(M.p);
    gl.viewport(0, 0, MS, MS);
    for (const [t, l] of [
      [ma, A1],
      [mb, B1]
    ]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.b);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      cam(M, l, MS, MS, l.f, MS / 2, 0, 0);
      dress(t === ma ? 'right' : 'left', false, FG);
      gl.drawElements(gl.TRIANGLES, body().n, gl.UNSIGNED_SHORT, 0);
      dress(t === ma ? 'right' : 'left', true, FG);
      gl.bindTexture(gl.TEXTURE_2D, t.t);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    gl.disable(gl.DEPTH_TEST);
  };
  const f = (k, x) => gl.uniform1f(A.u(k), x);
  // Everything about the room that is the same for all samples of one picture.
  const setting = (v, A1, B1) => {
    const { shown, here, p, W, H, dusk } = state,
      away = here !== 'home',
      AN = spot(),
      pool = away
        ? 75
        : Math.exp(mix(mix(Math.log(14), Math.log(2.3), ss(0.42, 0.53, p)), Math.log(75), ss(0.64, 0.97, p))),
      onn = away ? 1 : ss(0.64, 0.72, p) * (1 - home()),
      wide = mix(0.1, 1, onn);
    gl.useProgram(A.p);
    cam(A, v, W, deepest, 1, v.S, 0, 0);
    [
      ['uG', gb],
      ['uMA', ma],
      ['uMB', mb],
      ['uE', { t: extra }, 4]
    ].forEach(([u, t, k], i) => {
      i = k ?? i;
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t.t);
      gl.uniform1i(A.u(u), i);
    });
    gl.activeTexture(gl.TEXTURE0);
    for (const [c, l] of [
      ['A', A1],
      ['B', B1]
    ]) {
      gl.uniform3fv(A.u('uL' + c), l.C);
      gl.uniform3fv(A.u(`u${c}x`), l.X);
      gl.uniform3fv(A.u(`u${c}y`), l.U);
      gl.uniform3fv(A.u(`u${c}z`), l.F);
      f(`u${c}f`, l.f);
    }
    f('uPool', pool);
    f('uLow', away ? 1 : ss(0.09, 0.3, p) * (1 - home()));
    f('uNight', away ? { about: 0.62, works: 0.85, contact: 0.85 * dusk }[here] : night());
    f('uSplit', here === 'works' ? 1 : 0);
    f('uIn', away ? 1 : ss(0.4, 1.1, step()));
    f('uLit', intro.lit);
    f('uSet', here === 'home' && step() > 9.6 ? 1 : 0);
    gl.uniform2f(A.u('uHere'), AN[0], AN[2]);
    gl.uniform1fv(
      A.u('uWy'),
      ROOM.map((_, i) => (here === 'works' ? hang(i)[1] : 1.62))
    );
    gl.uniform1fv(A.u('uHush'), hush);
    gl.uniform1i(A.u('uArt'), 3);
    gl.uniform4fv(
      A.u('uW'),
      ROOM.flatMap(([side, door, line], i) =>
        here === 'works'
          ? [hang(i)[0], 18 - T, line, shown[i]]
          : [side * (9 - T), (side ? door : 32 - T) + Z, line, ss(R0 + i - 0.02, R0 + i + 0.42, step())]
      )
    );
    f('uOn', onn);
    f('uAB', 1 - onn);
    f('uSpread', wide);
    gl.uniform1i(A.u('uPage'), 5);
    gl.uniform4fv(A.u('uSheet'), pageSheet());
    f('uRows', CODE.length);
    f('uPen', intro.pen < 1 ? 22 + intro.pen * 24 : 1e3);
    gl.uniform2fv(A.u('uGap'), W < H ? [0, 0] : gap(v));
    const w = walls(v, B1.C, wide, pool, onn < 1 && A1.C);
    gl.uniform4fv(A.u('uP'), w.box);
    gl.uniform1fv(A.u('uH'), w.high);
    gl.uniform4fv(A.u('uReach'), w.bound);
    gl.uniform4fv(A.u('uFloor'), w.near);
    gl.uniform1fv(A.u('uRise'), w.rise);
    gl.uniform1i(A.u('uSeen'), w.seen);
    gl.uniform1i(A.u('uFrom'), w.from);
    gl.uniform1i(A.u('uN'), w.n);
    gl.uniform1i(A.u('uFlat'), w.floor);
    f('uPlan', away ? 0 : 1);
    gl.uniform3fv(
      A.u('uD'),
      DOOR.flatMap(([x, z]) => [x, z - 0.8 + Z, Math.sign(x)])
    );
  };
  const draw = c => {
    const { leaving, here, pull, work, W, H } = state;
    FG = here === 'about' ? ABOUT_FIG : FIG;
    const v = view(),
      back = pull * ({ contact: 0.2, works: work < 0 ? 1.6 : 0.1 }[here] || 0);
    v.C = v.C.map((x, i) => x - v.F[i] * back);
    v.below = (deepest - H) / v.S;
    state.project = q => {
      const d = q.map((x, i) => x - v.C[i]),
        dot = a => a[0] * d[0] + a[1] * d[1] + a[2] * d[2],
        z = dot(v.F),
        k = cv.clientWidth / W;
      return [(W / 2 + (dot(v.X) / z) * v.S) * k, (H / 2 - (dot(v.U) / z) * v.S + v.shift) * k];
    };
    layers();
    const [A1, B1] = lights();
    if (here === 'home') ruler(A1.C, v);
    plot(v, [A1.C, B1.C]);
    gl.clearColor(0, 0, 0, 0);
    if (c) {
      shadows(A1, B1);
      setting(v, A1, B1);
      gl.useProgram(G.p);
      gl.uniform1f(G.u('uSoft'), pic.big ? 0 : 0.8);
      cam(G, v, W, deepest, 1, v.S, 0, 0);
    }
    const him = !outside(v, [FG[0] - 0.6, -0.1, FG[2] - 0.6, FG[0] + 0.6, 1.3, FG[2] + 0.6]); // the statue stands within this box
    let bare = false;
    gl.viewport(0, 0, W, deepest);
    while (c--) {
      pic.m = pic.n ? pic.m + 1 : 1;
      pic.n++;
      const j = pic.pen ? ++seq : pic.n,
        round = pic.pen && pic.sways,
        k = j % 8,
        seed = round ? [van(k, 2) + 0.0625, (k + 0.5) / 8, (((k * 3) % 8) + 0.5) / 8] : [5, 7, 11].map(b => van(j, b)),
        jx = round ? [-0.375, -0.125, 0.125, 0.375][k % 4] : van(j, 2) - 0.5,
        jy = (round ? [0.125, -0.375, 0.375, -0.125][k % 4] : van(j, 3) - 0.5) + v.shift - (deepest - H) / 2;
      if (!bare) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, gb.b);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        bare = !him;
      }
      if (him) {
        gl.bindVertexArray(body().a);
        gl.useProgram(G.p);
        gl.uniform2f(G.u('uJ'), jx, jy);
        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.drawElements(gl.TRIANGLES, body().n, gl.UNSIGNED_SHORT, 0);
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);
      }
      gl.bindVertexArray(full);
      gl.useProgram(A.p);
      gl.uniform2f(A.u('uJ'), jx, jy);
      gl.uniform3fv(A.u('uSeed'), seed);
      gl.bindFramebuffer(gl.FRAMEBUFFER, acc.b);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
      gl.blendColor(0, 0, 0, 1 / pic.n);
      if (beside() && state.read === 1 && !leaving) {
        const [x, y] = W < H ? [1, 0.4] : [0.61, 1];
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, Math.floor(deepest * (1 - y)), Math.ceil(W * x), Math.ceil(deepest * y));
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.BLEND);
    }
    if (pic.quiet && pic.n < 24) return;
    pic.quiet = false; // refine out of sight, then swap: the eye sees no grain
    gl.bindVertexArray(full);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.useProgram(B.p);
    gl.bindTexture(gl.TEXTURE_2D, acc.t);
    gl.uniform1i(B.u('uT'), 0);
    gl.uniform2f(B.u('uR'), cv.width, cv.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    settle();
  };
  return { draw, size, use, still, swap };
};
