import { calm, el } from '../basics.js';
import { EFFECTS } from './effects.js';
import { state } from '../state.js';
// ---------- the sound: the music has a switch, the effects are always there. Nothing is loaded or worked out before the first click
const makeSound = onSwitch => {
  const b = el('bgm'),
    a = new Audio(),
    LOUD = 0.28;
  a.preload = 'none';
  a.loop = true;
  a.src = '/audio/bg-sound.m4a';
  let on = false,
    v = 0,
    timer = 0,
    c,
    all;
  const made = {},
    last = {};
  // A browser gives sound only after a click, so the first click wakes the effects; a hover before that stays silent.
  const ready = () => {
    if (!c) {
      c = new AudioContext();
      all = EFFECTS(c.sampleRate);
    }
    if (c.state !== 'running') c.resume();
  };
  const buffer = k => {
    if (!made[k]) {
      const x = all[k]();
      made[k] = c.createBuffer(1, x.length, c.sampleRate);
      made[k].copyToChannel(x, 0);
    }
    return made[k];
  };
  // no two the same: the pitch shifts a little every time
  const play = (k, much = 1) => {
    if (!c || document.hidden) return;
    const t = performance.now();
    if (t - (last[k] || 0) < 90) return;
    last[k] = t;
    if (on) pluck(0.5 * much);
    const n = c.createBufferSource(),
      g = c.createGain();
    n.buffer = buffer(k);
    n.playbackRate.value = 0.95 + Math.random() * 0.1;
    g.gain.value = much;
    n.connect(g).connect(c.destination);
    n.start();
  };
  // The cord beside the word. Its swing is the real loudness of the song, ten values a second (garis.mjs makes them); every effect plucks it.
  const LEVEL =
      '46776656665544444544332223344675655556676667766676554433444545664433445543566667655666555554444434443536867657565766667666655634554454430000000000000zj776665696544544544332zp334977465555zo766677689765543434444qz654810000000tw6776665695545445454325z633877556565ez96666766a7765543344454ze646734444543ze7766656a5544444554332zl334977475555zk766677698765543344454zr75543zp44543zq776656678554444544332nz334977566565qz766677666775553434445456644334455436z86665555a5444444443332zg325876464555ze655676596665433334444zm644834444433zm666655587444444444332xt333967455554zr655567556665443334444kz754833444443fn3333222222222000000000z9337876565656za6667766a7765543344454zi645834444543zh677665695545544554332zn334977475555zn766677689765543444444tw65493344454356776656565554544545332222343775565656676667766a7765543344454zd647634445444zb7676656a5544445554332zj335977475656zi7666776a7765543344444zp75593444454340000000000000222222111px211222121111rv3233333333222211122225z72121az52221dz5333322232222222221111zd111222121112zb22333333322221112222222321000000000zj666655596544444444332zp333967454554zp655567579665443334444qz654833544442ry6666555594444444443322z733777545555az86656765300000000zp000zf00kz20000000ze666555595444444444332zl333966464555zk655666597665443334444xt654833444442zq666655578544444444332mz433867555554qz7555676566655433344443zb54763444443456666555555444444443332223235764645555665567655666543333444445654333444433556666555554444444443322233346745555466656567556665443334444356544334444434444444433433333233322212222245434343344444454444443322223332344332233333224444444344433333332222223232354443434444444544444343233333322223222233433220000000000000000000000',
    wire = b.querySelector('path'),
    TAU = Math.PI * 2;
  let hit = 0,
    moving = false,
    swell = 0,
    cut = 1;
  const thread = (A, t) => {
    let d = '',
      down = false;
    for (let i = 0; i <= 40; i++) {
      const x = i / 40,
        o = Math.abs(x - 0.5) - 0.13 * cut;
      if (cut > 0.02 && o < 0) {
        down = false;
        continue;
      }
      d +=
        (down ? 'L' : 'M') +
        (x * 80).toFixed(1) +
        ' ' +
        (
          6 +
          3.4 * cut * Math.exp(-Math.max(0, o) / 0.09) +
          A *
            Math.sin(Math.PI * x) *
            (0.75 * Math.sin(TAU * 2 * x) * Math.cos(t * 19) + 0.45 * Math.sin(TAU * 3.5 * x + 1) * Math.cos(t * 27))
        ).toFixed(2);
      down = true;
    }
    wire.setAttribute('d', d);
  };
  const swing = now => {
    const loud = on ? (parseInt(LEVEL[(a.currentTime * 10) | 0] || '0', 36) / 35) * v : 0,
      to = on ? 0 : 1;
    swell += (loud - swell) * 0.2;
    hit *= 0.94;
    cut += (to - cut) * 0.2;
    const rest = !on && hit <= 0.01 && swell <= 0.01 && to - cut < 0.01;
    if (rest) cut = to;
    thread(rest ? 0 : Math.min(5, 3.4 * swell + 4.5 * hit), now / 1e3);
    if (rest) moving = false;
    else requestAnimationFrame(swing);
  };
  const pluck = (x = 1) => {
    if (calm.matches) return;
    hit = Math.max(hit, x);
    if (!moving) {
      moving = true;
      requestAnimationFrame(swing);
    }
  };
  const music = () => {
    if (on) {
      if (a.error) a.load(); // the song did not arrive last time: ask for it again
      a.play().catch(e => {
        if (on && e.name !== 'AbortError') turn(false); // no sound, so the switch does not say there is. Aborted only means paused meanwhile
      });
    }
    pluck(0.6);
    clearInterval(timer);
    timer = setInterval(() => {
      v = Math.max(0, Math.min(1, v + (on ? 0.03 : -0.06)));
      a.volume = v * v * LOUD;
      if (!v) a.pause();
      if (v === +on) clearInterval(timer);
    }, 25);
  };
  const turn = o => {
    on = o;
    b.setAttribute('aria-pressed', o);
    if (calm.matches) {
      cut = o ? 0 : 1;
      thread(0, 0);
    }
    onSwitch();
    music();
  }; // the shadows at Home put their headphones on, or take them off
  b.onclick = () => turn(!on);
  a.onpause = () => {
    if (on && !document.hidden) {
      turn(false);
      v = 0;
    }
  }; // stopped from outside: a media key, headphones pulled out
  a.onerror = () => turn(false); // no song, no headphones
  document.addEventListener('visibilitychange', () => {
    if (on) {
      if (document.hidden) a.pause();
      else music();
    }
  });
  // one ear for the whole page: what can be opened answers when the mouse arrives, every button when it is pressed; the ones in the second list have a sound of their own
  const big = '.hang,.way',
    own = '#nib,#enter,#menu a,.more';
  let mx = -1,
    my = -1;
  document.addEventListener(
    'pointermove',
    e => {
      mx = e.clientX;
      my = e.clientY;
    },
    { passive: true }
  );
  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch' || (e.clientX === mx && e.clientY === my)) return;
    mx = e.clientX;
    my = e.clientY;
    const h = e.target.closest(big);
    if (h && h !== e.relatedTarget?.closest?.(big)) play(h.closest('.side:not(.d)') ? 'tuts' : 'pensil');
    if (e.target.id === 'nib') play('touch');
    if (e.target.closest('#bgm') && !b.contains(e.relatedTarget)) pluck();
  });
  document.addEventListener(
    'click',
    e => {
      ready();
      if (e.target.closest('button,a[href],summary') && !e.target.closest(own)) play('stone');
    },
    true
  );
  return {
    play,
    turn,
    pluck,
    get on() {
      return on;
    }
  };
};
export const sound = makeSound(() => state.wake());
