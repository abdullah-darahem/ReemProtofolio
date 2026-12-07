import { reducedMotion } from './dom.js';

export function initCursor() {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const el = document.querySelector('.cursor');
  if (!fine || reducedMotion() || !el) return;

  const html = document.documentElement;
  html.classList.add('has-cursor');

  const tag = el.querySelector('.cursor__tag');
  let x = -100;
  let y = -100;
  let tx = x;
  let ty = y;
  let raf = 0;

  const loop = () => {
    x += (tx - x) * 0.18;
    y += (ty - y) * 0.18;
    el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    raf = Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4 ? requestAnimationFrame(loop) : 0;
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      const hit = e.target.closest('[data-cursor]');
      const mode = hit ? hit.dataset.cursor : '';
      if (document.body.dataset.cursor !== mode) {
        document.body.dataset.cursor = mode || '';
        tag.textContent = hit ? hit.dataset.cursorText || '' : '';
      }
      if (!raf) raf = requestAnimationFrame(loop);
    },
    { passive: true }
  );

  document.addEventListener('pointerleave', () => {
    el.style.opacity = '0';
  });
  document.addEventListener('pointerenter', () => {
    el.style.opacity = '1';
  });
}
