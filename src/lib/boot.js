import { $, pad, reduced } from './dom.js';
import { gsap } from './motion.js';

export function boot() {
  // watchdog: never leave a visitor behind the boot screen or the route wipe
  setTimeout(() => {
    const b = document.getElementById('boot');
    if (b) b.remove();
    const rw = document.querySelector('#routeWipe');
    if (rw) rw.style.transform = 'scaleY(0)';
  }, 3500);

  const el = $('#boot');
  if (!el) return Promise.resolve();
  const num = $('#bootNum');
  const wipe = $('.boot__wipe');
  if (reduced) { el.remove(); return Promise.resolve(); }
  return new Promise((resolve) => {
    const state = { v: 0 };
    gsap.timeline()
      .to(state, {
        v: 100, duration: 1.1, ease: 'power2.inOut',
        onUpdate: () => { if (num) num.textContent = pad(Math.round(state.v)); },
      })
      .to('.boot__inner > *', { y: -18, opacity: 0, duration: 0.5, stagger: 0.05, ease: 'power2.in' })
      .to(wipe, { scaleY: 1, duration: 0.6, ease: 'power4.inOut' }, '-=0.15')
      .to(el, { opacity: 0, duration: 0.4, onComplete: () => el.remove() })
      .add(resolve);
  });
}
