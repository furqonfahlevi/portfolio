import LINE from './outline.json';
import { calm, root } from '../basics.js';
// The loading bar is one line across the screen: the floor along the back wall, his outline as the left lamp sees it, and the floor again.
// Seen from a lamp, an outline and the shadow it throws are the same line. So when the camera leaves the lamp, this line becomes the shadow in the hero.
export const intro = (() => {
  let seen = false;
  try {
    seen = !!sessionStorage.seen;
  } catch {} // the long opening plays once per tab: a refresh goes straight in, a new tab plays it again
  const home = location.pathname === '/' && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward',
    play = home && !seen && !calm.matches;
  return {
    home,
    play,
    seen,
    real: 0,
    drawn: 0,
    t: 0,
    last: 0,
    lit: play ? 0 : 1,
    pen: play ? 0 : 1,
    cam: play ? 0 : 1,
    go: false,
    fast: false
  };
})();
if (intro.play) {
  root.classList.add('intro');
  history.scrollRestoration = 'manual';
}
export const lampYaw = Math.atan2(-0.3, 1.75),
  framing = (w, h) => {
    const tall = w < h,
      S = tall ? w * 1.3 : Math.min(w, h * 1.6) * 0.9;
    return { S, hor: h * 0.955 - 0.134 * S };
  };
export const drawLine = then => {
  const path = document.querySelector('#pen path'),
    pct = document.getElementById('pct'),
    stage = document.querySelector('.stage'),
    lead = document.getElementById('lead').children;
  let len = 1,
    from = 0;
  const trace = () => {
    const w = stage.clientWidth,
      h = stage.clientHeight,
      { S, hor } = framing(w, h),
      at = (u, v) => [w / 2 + u * S, hor - v * S],
      sn = Math.sin(lampYaw),
      cs = Math.cos(lampYaw),
      K = 1.428 * Math.SQRT1_2;
    const floor = (x, z) => {
        const a = x + 2.12 + K - 0.3,
          b = z + 1.12 + K + 1.75,
          d = a * sn + b * cs;
        return at((a * cs - b * sn) / d, -0.37 / d);
      },
      cut = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    if (!intro.home) path.setAttribute('d', `M0 ${h * 0.955}H${w}`);
    else {
      const p = [];
      for (let i = 0; i < LINE.length; i += 2) p.push(at(LINE[i] / 1e4, LINE[i + 1] / 1e4));
      const l = floor(-7, -1.12),
        c = floor(-2.12, -1.12),
        e = floor(-2.12, -3.4),
        a = cut(l, p[0], Math.max(0, -l[0] / (p[0][0] - l[0]))),
        z =
          c[0] > w
            ? cut(p.at(-1), c, (w - p.at(-1)[0]) / (c[0] - p.at(-1)[0]))
            : cut(c, e, Math.min(1, (w - c[0]) / (e[0] - c[0]), (h - c[1]) / (e[1] - c[1])));
      path.setAttribute(
        'd',
        `M${a}L${p[0]}` +
          p
            .slice(1, -1)
            .map((q, i) => `Q${q} ${cut(q, p[i + 2], 0.5)}`)
            .join('') +
          `L${p.at(-1)}${c[0] > w ? '' : 'L' + c}L${z}`
      );
    }
    path.style.strokeWidth = Math.max(2.5, S * 0.003);
    len = path.getTotalLength();
    path.style.strokeDasharray = len;
  };
  const step = now => {
    const dt = Math.min(50, now - (intro.last || now));
    intro.last = now;
    // a refresh goes straight in: the line only comes when loading takes longer than a second
    from ||= now;
    const early = intro.seen && now - from < 1000;
    path.style.opacity = pct.style.opacity = early ? 0 : '';
    if (early) return intro.real < 1 ? requestAnimationFrame(step) : done();
    intro.t = Math.min(1, intro.t + (dt / (intro.play ? 4400 : 500)) * (intro.fast ? 4 : 1));
    const t = intro.t,
      want = Math.min(intro.real, t * t * (3 - 2 * t));
    intro.drawn += (want - intro.drawn) * (1 - Math.exp(-dt / 70));
    if (want === 1 && intro.drawn > 0.997) intro.drawn = 1;
    const q = path.getPointAtLength(len * intro.drawn),
      n = Math.round(intro.drawn * 100);
    path.style.strokeDashoffset = len * (1 - intro.drawn);
    pct.textContent = n;
    pct.setAttribute('aria-valuenow', n);
    pct.style.transform = `translate(${Math.min(q.x + 14, stage.clientWidth - 44)}px,${Math.max(12, q.y - 28)}px)`;
    lead[0].classList.toggle('on', intro.play && intro.drawn > 0.3);
    lead[1].classList.toggle('on', intro.play && intro.drawn > 0.72);
    if (intro.drawn < 1) return requestAnimationFrame(step);
    done();
  };
  const done = () => {
    removeEventListener('resize', trace);
    then();
  };
  addEventListener('resize', trace);
  trace();
  requestAnimationFrame(step);
  for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown'])
    addEventListener(
      e,
      ev => {
        // answering the question about music is not being in a hurry
        if (ev.key !== 'Tab' && !ev.target.closest?.('#ask')) intro.fast = true;
      },
      { passive: true }
    );
}; // anyone in a hurry gets through faster
// Fetches files and lets the line follow how much has arrived.
export const load = async urls => {
  const replies = await Promise.all(urls.map(url => fetch(url))),
    size = replies.reduce((n, r) => n + +r.headers.get('content-length'), 0);
  let arrived = 0;
  return Promise.all(
    replies.map(async r => {
      if (!r.ok) throw Error(`${r.status} ${r.url}`);
      const parts = [],
        reader = r.body.getReader();
      for (let step; !(step = await reader.read()).done;) {
        parts.push(step.value);
        arrived += step.value.length;
        intro.real = Math.max(intro.real, 0.8 * Math.min(1, arrived / size));
      }
      return new Blob(parts, { type: r.headers.get('content-type') });
    })
  );
};
