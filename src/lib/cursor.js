import { $ } from './dom.js';
import { gsap } from './motion.js';

export function initCursor() {
  const cursor = $('#cursor');
  const label = $('#cursorLabel');
  if (!cursor || window.matchMedia('(hover: none)').matches) return;
  const xTo = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });
  window.addEventListener('pointermove', (e) => {
    cursor.classList.add('is-on');
    xTo(e.clientX);
    yTo(e.clientY);
  });
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor], a, button');
    cursor.classList.toggle('is-hover', !!t && !t.dataset.cursor);
    const text = t && t.dataset && t.dataset.cursor;
    cursor.classList.toggle('is-label', !!text);
    if (text) label.textContent = text;
  });
}
