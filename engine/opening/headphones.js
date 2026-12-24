import { calm, el } from '../basics.js';
import { framing, intro, lampYaw } from './opening.js';
// A browser lets a page make sound only after a click, so the page asks for one. Whoever scrolls on, or waits, gets in without music.
// The question is a drawing: the line that drew him goes on and gives him headphones, with the cord down to the button. Without music the cord breaks.
// The headphones, as the left lamp sees them on a screen of 1440 by 900: a cup over the ear and a band up to the top of the hair. The statue never wears them, only its shadows do.
const CUP = (t, k) => [798 - 50 * k * Math.sin(t * 2 * Math.PI), 344 + 66 * k * Math.cos(t * 2 * Math.PI)],
  BAND = (t, side) => {
    const q = Math.min(1, t / 0.85),
      a = ((Math.max(0, t - 0.85) / 0.15) * Math.PI) / 2;
    return [
      798 - 22 * q ** 1.6 + side * (19 + 3 * Math.sin(q * Math.PI)) * Math.cos(a),
      302 - 184 * q - 13 * Math.sin(a)
    ];
  };
// The same points in the room, on an upright sheet through the middle of the statue, facing the lamp; near < 1 is closer to the lamp. The right lamp gets the mirror image.
export const HEADSET = side => {
  const o = [],
    c = [],
    f = [],
    sn = Math.sin(lampYaw),
    cs = Math.cos(lampYaw),
    p = ([x, y], on, near = 1) => {
      const L = Math.hypot(0.3, 1.75) * near,
        u = (x - 720) / 1296,
        X = 0.3 + (sn + u * cs) * L,
        Z = -1.75 + (cs - u * sn) * L,
        k = Math.SQRT1_2 / 0.65625;
      o.push((X - Z) * k * side, (0.37 + ((685.8 - y) / 1296) * L) / 0.65625 - 0.7, -(X + Z) * k, 0, 0, 0);
      c.push(on * 255, 0, 0, 0, 0, 0, 0, 0);
      return o.length / 6 - 1;
    },
    strip = (on, a, b, near) => {
      let u = p(a(0), on, near),
        v = p(b(0), on, near);
      for (let i = 1; i <= 60; i++) {
        const x = p(a(i / 60), on, near),
          y = p(b(i / 60), on, near);
        f.push(u, v, x, v, y, x);
        u = x;
        v = y;
      }
    };
  strip(
    0,
    t => CUP(t, 0),
    t => CUP(t, 0.6),
    0.97
  );
  strip(
    1,
    t => CUP(t, 0.6),
    t => CUP(t, 1)
  );
  strip(
    1,
    t => BAND(t, 1),
    t => BAND(t, -1)
  ); // the inside of the cup first, and closer: it hides the band behind it
  return { o: new Float32Array(o), c: new Uint8Array(c), u: new Float32Array(o.length / 3), f: new Uint16Array(f) };
};
export function ask(enter, sound) {
  const q = el('ask'),
    off = ['wheel', 'touchmove'],
    P = el('phones'),
    [band, cup, inner, cord, rest] = P.children,
    stage = document.querySelector('.stage');
  let timer = 0,
    cut = 0,
    speed = 0,
    to = 0,
    last = 0,
    until = 0,
    t0 = -1e4,
    end;
  q.hidden = false;
  const draw = () => {
    const w = stage.clientWidth,
      h = stage.clientHeight,
      { S, hor } = framing(w, h),
      z = S / 1296,
      k = t0 < 0 ? 9 : (last - t0) / 1e3,
      shake = k < 0.9 ? 34 * z * Math.exp(-k * 4.5) * Math.sin(k * 42) : 0;
    const at = ([x, y]) => [w / 2 + (x - 720) * z, hor + (y - 685.8) * z],
      line = (n, f) => 'M' + Array.from({ length: n + 1 }, (_, i) => at(f(i / n)).map(v => v.toFixed(1))).join('L');
    band.setAttribute(
      'd',
      line(48, t => (t < 0.5 ? BAND(t * 2, 1) : BAND(2 - t * 2, -1)))
    );
    cup.setAttribute('d', line(48, t => CUP(t, 1)) + 'Z');
    inner.setAttribute('d', line(48, t => CUP(t, 0.6)) + 'Z');
    if (!q.hidden) {
      const b = el('loud').getBoundingClientRect();
      end = w < h ? [w / 2 + 18 * z, h + 10] : [b.left + b.width / 2, b.top];
    }
    // the cord is one curve, kept as its two halves: when it breaks, the upper one hangs from his ear and the lower one falls to the side
    const half = (a, b) => a.map((v, i) => (v + b[i]) / 2),
      go = (a, x, y) => [a[0] + x * cut * z, a[1] + y * cut * z],
      A = at(CUP(0, 1)),
      D = end,
      l = D[1] - A[1],
      B = [A[0] + shake, A[1] + l * 0.42],
      C = [D[0] - shake, A[1] + l * 0.55],
      ab = half(A, B),
      bc = half(B, C),
      cd = half(C, D),
      e = half(ab, bc),
      f = half(bc, cd),
      M = half(e, f),
      far = (A[0] - M[0]) / z;
    cord.setAttribute('d', `M${A}C${ab} ${go(e, far * 0.6, -6)} ${go(M, far * 0.9 + 5, -16)}`);
    rest.setAttribute('d', `M${D}C${cd} ${go(f, -16, 2)} ${go(M, -52, 34)}`);
    for (const e of P.children) e.style.strokeWidth = document.querySelector('#pen path').style.strokeWidth;
  };
  const move = now => {
      const dt = Math.min(0.033, (now - last) / 1e3);
      last = now;
      speed += ((to - cut) * 420 - speed * 22) * dt;
      cut += speed * dt;
      draw();
      if (now < until) requestAnimationFrame(move);
      else {
        cut = to;
        speed = 0;
        draw();
      }
    },
    stir = (broken, pull) => {
      if (!intro.home) return;
      to = broken;
      if (calm.matches) {
        cut = to;
        return draw();
      }
      const now = performance.now();
      if (pull) t0 = now;
      if (now >= until) {
        last = now;
        requestAnimationFrame(move);
      }
      until = now + 950;
    };
  const go = o => {
      clearTimeout(timer);
      for (const e of off) removeEventListener(e, quiet);
      removeEventListener('resize', draw);
      q.hidden = true;
      stir(o ? 0 : 1);
      if (o) sound.turn(true);
      else {
        P.classList.add('off');
        setTimeout(() => sound.pluck(), 4400);
      }
      enter();
    },
    quiet = () => go(false);
  if (intro.home) {
    draw();
    addEventListener('resize', draw);
    P.getBoundingClientRect();
    P.classList.add('on');
    for (const e of ['pointerenter', 'focus']) {
      el('loud').addEventListener(e, () => stir(0, true));
      el('mute').addEventListener(e, () => stir(1));
    }
    for (const e of ['pointerleave', 'blur']) el('mute').addEventListener(e, () => q.hidden || stir(0));
  }
  el('loud').onclick = () => go(true);
  el('mute').onclick = quiet;
  for (const e of off) addEventListener(e, quiet, { passive: true });
  timer = setTimeout(quiet, 7000);
}
