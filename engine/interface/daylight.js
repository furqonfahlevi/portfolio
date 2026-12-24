import { el, root, ss } from '../basics.js';
import { state } from '../state.js';
// ---------- the hour in Jakarta, for the light in Contact. ?hour=16.5 in the address shows another hour
const HOUR = 36e5; // in milliseconds
const jakarta = () => {
  const ask = parseFloat(new URLSearchParams(location.search).get('hour')),
    // Jakarta is seven hours ahead of UTC, all year. 17 hours into 1 January 1970 it was midnight there
    now = ask >= 0 && ask < 24 ? Math.round((ask + 17) * HOUR) : Date.now(),
    time = new Date(now).toLocaleTimeString('en-US', { timeZone: 'Asia/Jakarta', hour: 'numeric', minute: '2-digit' }),
    say = `It’s ${time.replace(/\s/, '\u00a0')} in Jakarta`, // 3:05 PM stays on one line
    e = el('hour');
  if (e.textContent === say) return;
  e.textContent = say;
  state.hour = (now / HOUR + 7) % 24;
  state.dusk = 1 - ss(5.4, 6.6, state.hour) * (1 - ss(17.4, 18.6, state.hour));
  root.classList.toggle('night', state.dusk > 0.5);
  if (state.here === 'contact') state.redo();
};
jakarta();
setInterval(jakarta, 5000);
