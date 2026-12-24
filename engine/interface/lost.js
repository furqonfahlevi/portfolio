import { calm, el, ss } from '../basics.js';
// An address that does not exist: a frame on the wall of the works with nothing in it. Left of the seam it is a drawing, right of it the real thing. The seam follows the pointer.
// Drawn in 2D and shown at once, so nobody waits for the statue to read that a page is missing.

// a wall and a floor, as a drawing or as stone
const grain = () => {
  const make = k => Object.assign(document.createElement('canvas'), { width: k, height: k }),
    n = make(512),
    g = n.getContext('2d');
  let s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 512, 512);
  g.imageSmoothingQuality = 'high';
  for (const k of [5, 11, 23, 47, 97, 512]) {
    const t = make(k),
      x = t.getContext('2d'),
      m = x.createImageData(k, k);
    for (let i = 0; i < m.data.length; i += 4) {
      m.data[i] = m.data[i + 1] = m.data[i + 2] = rnd() * 255;
      m.data[i + 3] = 255;
    }
    x.putImageData(m, 0, 0);
    g.globalAlpha = k === 512 ? 0.1 : 0.32;
    g.drawImage(t, 0, 0, 512, 512);
  }
  return n;
};
const room = (stone, W, H, d, fy, built) => {
  const k = Object.assign(document.createElement('canvas'), { width: W * d, height: H * d }),
    c = k.getContext('2d'),
    X = W / 2,
    Y = fy * 0.5,
    M = Math.max(W, H);
  c.scale(d, d);
  c.fillStyle = built ? '#94938f' : '#454543';
  c.fillRect(0, 0, W, fy);
  c.fillStyle = built ? '#454543' : '#1f1f1e';
  c.fillRect(0, fy, W, H - fy);
  c.globalCompositeOperation = 'soft-light';
  c.globalAlpha = built ? 0.34 : 0.15;
  c.drawImage(stone, 0, 0, M * 1.5, M * 1.5);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  if (!built) {
    const st = M / 16,
      to = (H - Y) / (fy - Y);
    c.lineWidth = 1;
    c.strokeStyle = '#e5e4e00e';
    c.beginPath();
    for (let x = X % st; x < W; x += st) {
      c.moveTo(x, 0);
      c.lineTo(x, fy);
    }
    for (let y = fy - st; y > 0; y -= st) {
      c.moveTo(0, y);
      c.lineTo(W, y);
    }
    c.stroke();
    c.strokeStyle = '#e5e4e026';
    c.beginPath();
    for (let i = -20; i <= 20; i++) {
      c.moveTo(X + i * st, fy);
      c.lineTo(X + i * st * to, H);
    }
    for (let j = 1, y; (y = Y + (fy - Y) / (1 - j * 0.055)) < H && j < 18; j++) {
      c.moveTo(0, y);
      c.lineTo(W, y);
    }
    c.stroke();
  }
  const l = c.createRadialGradient(X, Y * 0.8, 0, X, Y, M * 0.72);
  l.addColorStop(0, '#ffffff1c');
  l.addColorStop(0.35, '#ffffff00');
  l.addColorStop(0.35, '#00000000');
  l.addColorStop(1, '#00000090');
  c.fillStyle = l;
  c.fillRect(0, 0, W, H);
  return k;
};

const make = () => {
  const box = el('lost'),
    cv = box.querySelector('canvas'),
    c = cv.getContext('2d'),
    [bl, br] = box.querySelectorAll('b'),
    stone = grain();
  let W = 0,
    H = 0,
    d = 1,
    fy = 0, // where the floor begins: the top of the caption
    F,
    left,
    right,
    x = 0,
    to = 0,
    wait = 0,
    on = false,
    last = 0;
  const size = () => {
    d = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width = W * d;
    cv.height = H * d;
    fy = box.querySelector('.cap').offsetTop;
    const tall = W < H,
      h = tall ? fy * 0.66 : fy * 0.72,
      w = Math.min(W * (tall ? 0.84 : 0.62), h * (tall ? 0.8 : 1.55)),
      t = Math.max(13, Math.min(W, H) * 0.027),
      X = (W - w) / 2,
      Y = tall ? fy * 0.17 : fy * 0.125,
      corner = i => [
        [X + i, Y + i],
        [X + w - i, Y + i],
        [X + w - i, Y + h - i],
        [X + i, Y + h - i]
      ],
      ring = g => {
        g.beginPath();
        g.rect(X, Y, w, h);
        g.rect(X + t, Y + t, w - 2 * t, h - 2 * t);
      },
      line = (g, ...p) => {
        g.moveTo(p[0], p[1]);
        g.lineTo(p[2], p[3]);
      };
    F = [X, X + w];
    // the drawing: hatched bars, and the cross that stands for "nothing here" on a plan and in a wireframe alike
    left = room(stone, W, H, d, fy, false);
    let g = left.getContext('2d');
    g.strokeStyle = '#e5e4e0';
    g.globalAlpha = 0.32;
    g.lineWidth = 1;
    g.beginPath();
    line(g, X + t, Y + t, X + w - t, Y + h - t);
    line(g, X + t, Y + h - t, X + w - t, Y + t);
    const o = t * 1.6;
    for (const y of [Y, Y + h]) line(g, X - o, y, X + w + o, y);
    for (const v of [X, X + w]) line(g, v, Y - o, v, Y + h + o);
    g.stroke();
    g.save();
    ring(g);
    g.clip('evenodd');
    g.globalAlpha = 0.75;
    g.beginPath();
    for (let i = -h; i < w; i += t * 0.42) line(g, X + i, Y + h, X + i + h, Y);
    g.stroke();
    g.restore();
    g.globalAlpha = 1;
    g.lineWidth = 2;
    ring(g);
    g.stroke();
    g.globalAlpha = 0.5;
    g.lineWidth = 1.5;
    g.beginPath();
    line(g, 0, fy, W, fy);
    g.stroke();
    // the real thing: four stone bars, lit from the upper left
    right = room(stone, W, H, d, fy, true);
    g = right.getContext('2d');
    g.save();
    g.shadowColor = '#000000b0';
    g.shadowBlur = t * 1.1 * d;
    g.shadowOffsetX = t * 0.75 * d;
    g.shadowOffsetY = t * 0.95 * d;
    ring(g);
    g.fillStyle = '#d6d5d0';
    g.fill('evenodd');
    g.restore();
    ['#ecebe7', '#c3c2bd', '#b4b3ae', '#dcdbd6'].forEach((tone, i) => {
      const n = (i + 1) % 4;
      g.beginPath();
      for (const p of [corner(0)[i], corner(0)[n], corner(t)[n], corner(t)[i]]) g.lineTo(...p);
      g.fillStyle = tone;
      g.fill();
    });
    g.strokeStyle = '#00000040';
    g.lineWidth = 1;
    g.strokeRect(X + t, Y + t, w - 2 * t, h - 2 * t);
    for (const b of [bl, br]) b.style.top = Y + h + (fy - Y - h) * 0.42 + 'px';
  };
  const draw = () => {
    const X = W / 2,
      Y = fy * 0.5,
      b = X + ((x - X) * (H - Y)) / (fy - Y); // on the floor the seam runs towards the eye
    c.drawImage(right, 0, 0);
    c.save();
    c.beginPath();
    for (const [u, v] of [
      [0, 0],
      [x, 0],
      [x, fy],
      [b, H],
      [Math.min(0, b), H]
    ])
      c.lineTo(u * d, v * d);
    c.clip();
    c.drawImage(left, 0, 0);
    c.restore();
    const l = bl.offsetWidth + 14,
      r = br.offsetWidth + 14;
    bl.style.transform = `translateX(${x - l}px)`;
    br.style.transform = `translateX(${x + 14}px)`;
    bl.style.opacity = ss(0, 40, x - l - F[0]);
    br.style.opacity = ss(0, 40, F[1] - x - r);
  };
  const tick = now => {
    const dt = Math.min(0.05, (now - last) / 1e3);
    last = now;
    wait -= dt;
    if (wait <= 0) x += (to - x) * (calm.matches ? 1 : 1 - Math.exp(-dt * 7));
    draw();
    on = Math.abs(to - x) > 0.3;
    if (on) requestAnimationFrame(tick);
  };
  const go = () => {
    if (on) return;
    on = true;
    last = performance.now();
    requestAnimationFrame(tick);
  };
  const aim = e => {
    if (wait > 0) return;
    to = e.clientX;
    go();
  };
  box.addEventListener('pointermove', aim);
  box.addEventListener('pointerdown', aim);
  document.documentElement.addEventListener('pointerleave', () => {
    to = W / 2;
    go();
  });
  new ResizeObserver(() => {
    if (cv.clientWidth === W && cv.clientHeight === H) return;
    size();
    x = to = W / 2;
    draw();
  }).observe(cv);
  // first it is all drawing, then the right half gets built
  return () => {
    size();
    to = W / 2;
    x = calm.matches ? to : F[1] + 60;
    wait = calm.matches ? 0 : 0.6;
    draw();
    go();
  };
};
let begin;
export const showLost = () => (begin ??= make())();
