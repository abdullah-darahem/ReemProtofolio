import { $ } from './dom.js';

export function initClock() {
  const el = $('#clock');
  if (!el) return;
  const tick = () => {
    const cairo = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: false,
    }).format(new Date());
    el.textContent = `CAIRO ${cairo}`;
  };
  tick();
  setInterval(tick, 15000);
}
