// The sound effects, worked out by code: no files to load, no rights to ask for. They are what the site is made of: a pencil, keys, paper, stone. EFFECTS(rate) gives ten functions; each returns the samples of one sound.
export const EFFECTS = R => {
  const TAU = 2 * Math.PI,
    sm = x => {
      x = Math.min(1, Math.max(0, x));
      return x * x * (3 - 2 * x);
    },
    mix = (a, b, k) => a + (b - a) * k;
  // the noise is the same on every visit; every sound starts its own
  const noise = s => () => (s = (s * 16807) % 2147483647) / 1073741823.5 - 1;
  // a filter whose centre may move: [low, band]
  const filter = () => {
    let p = 0,
      q = 0;
    return (x, f, Q) => {
      const g = Math.tan((Math.PI * Math.min(f, R * 0.45)) / R),
        k = 1 / Q,
        a = 1 / (1 + g * (g + k)),
        v = x - q,
        b = a * p + g * a * v,
        l = q + g * b;
      p = 2 * b - p;
      q = 2 * l - q;
      return [l, b * k];
    };
  };
  // uneven rustle between 0 and 1, a new value every few milliseconds
  const rustle = (n, ms) => {
    let a = 0,
      b = 0,
      k = 1;
    const d = 1000 / ms / R;
    return () => {
      k += d;
      if (k >= 1) {
        k -= 1;
        a = b;
        b = ((n() + 1) / 2) ** 2;
      }
      return mix(a, b, k);
    };
  };
  const hill = (u, top) => (u < top ? sm(u / top) : sm((1 - u) / (1 - top)));
  const ring = (t, list) =>
    t < 0 ? 0 : list.reduce((s, [f, tau, v]) => s + v * Math.sin(TAU * f * t) * Math.exp(-t / tau), 0);
  // db: the loudest sample. The ends are rounded off, so nothing clicks that should not
  const make = (sec, db, f) => {
    const a = new Float32Array(Math.round(sec * R));
    let top = 1e-9;
    for (let i = 0; i < a.length; i++) a[i] = f(i / R);
    const up = 0.0008 * R,
      down = Math.min(0.03, sec * 0.3) * R;
    for (let i = 0; i < a.length; i++) {
      a[i] *= Math.min(1, i / up) * Math.min(1, (a.length - 1 - i) / down);
      top = Math.max(top, Math.abs(a[i]));
    }
    const k = 10 ** (db / 20) / top;
    return a.map(v => v * k);
  };
  const paper = (sec, db, from, to, top, land) => () => {
    const n = noise(11),
      r = rustle(noise(5), 7),
      A = filter(),
      B = filter();
    return make(sec, db, t => {
      const u = Math.min(1, t / (sec * 0.92)),
        x = n(),
        h = hill(u, top) * (0.25 + 0.75 * r());
      return (
        h * (A(x, mix(from, to, sm(u)), 0.8)[1] + 0.14 * B(x, 4600, 1)[1]) +
        (land
          ? 0.5 *
            ring(t - sec * 0.74, [
              [170, 0.02, 1],
              [290, 0.012, 0.6]
            ])
          : 0)
      );
    });
  };
  const sheet = (from, to) => () => {
    const n = noise(23),
      r = rustle(noise(9), 16),
      A = filter(),
      B = filter();
    return make(0.7, -17, t => {
      const u = Math.min(1, t / 0.66),
        x = n(),
        h = hill(u, 0.38);
      return h * (1.6 * A(x, 240, 0.7)[0] + (0.5 + 0.5 * r()) * B(x, mix(from, to, sm(u)), 0.7)[1]);
    });
  };
  const air = (from, to) => () => {
    const n = noise(31),
      A = filter(),
      B = filter();
    return make(1, -18, t => {
      const f = mix(from, to, sm(t / 0.8));
      return B(A(n(), f, 0.7)[0], f, 0.9)[0] * Math.min(1, t / 0.09) * Math.exp(-t / 0.26);
    });
  };
  return {
    pencil: () => {
      const n = noise(17),
        A = filter();
      return make(
        0.06,
        -17,
        t =>
          A(n(), 3600, 1.1)[1] * Math.exp(-t / 0.007) +
          0.25 *
            ring(t, [
              [1180, 0.011, 1],
              [2350, 0.007, 0.6]
            ])
      );
    },
    key: () => {
      const n = noise(19),
        A = filter();
      return make(
        0.07,
        -15,
        t =>
          0.6 * A(n(), 1900, 0.9)[1] * Math.exp(-t / 0.004) +
          0.5 *
            ring(t, [
              [235, 0.014, 1],
              [440, 0.01, 0.6],
              [910, 0.006, 0.3]
            ])
      );
    },
    stone: () => {
      const n = noise(29);
      return make(
        0.1,
        -12,
        t =>
          0.35 * n() * Math.exp(-t / 0.0025) +
          ring(t, [
            [780, 0.02, 0.8],
            [1530, 0.013, 0.5],
            [2480, 0.008, 0.35],
            [3900, 0.005, 0.2]
          ])
      );
    },
    touch: paper(0.2, -21, 1000, 1700, 0.4),
    open: paper(0.5, -18, 650, 2100, 0.36),
    close: paper(0.44, -16, 1900, 600, 0.45, true),
    up: sheet(420, 1300),
    down: sheet(1300, 420),
    forward: air(230, 560),
    back: air(560, 230)
  };
};
