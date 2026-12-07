import { $$, reducedMotion } from './dom.js';

let io = null;

export function observeReveals(root = document) {
  const items = $$('[data-reveal]', root);
  if (!items.length) return;
  if (reducedMotion() || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  if (!io) {
    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
    );
  }
  items.forEach((el, i) => {
    el.style.setProperty('--delay', Math.min(i, 6) * 55 + 'ms');
    io.observe(el);
  });
}

export function resetReveals() {
  if (io) {
    io.disconnect();
    io = null;
  }
}
