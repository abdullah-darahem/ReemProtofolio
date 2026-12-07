/* Drag a paper cut-out around the page; it springs back when you let go. */
import { reducedMotion } from './dom.js';

const SPRING = 380;

export function initDrag(root = document) {
  if (reducedMotion()) return;

  root.querySelectorAll('[data-drag]').forEach((el) => {
    let dragging = false;
    let sx = 0;
    let sy = 0;
    let dx = 0;
    let dy = 0;
    let raf = 0;

    const write = (x, y) => {
      el.style.setProperty('--dx', x.toFixed(1) + 'px');
      el.style.setProperty('--dy', y.toFixed(1) + 'px');
      el.style.setProperty('--dr', (x * 0.03).toFixed(2) + 'deg');
    };

    const spring = () => {
      const x0 = dx;
      const y0 = dy;
      const t0 = performance.now();
      cancelAnimationFrame(raf);
      const step = (t) => {
        const k = Math.min(1, (t - t0) / SPRING);
        const e = 1 - Math.pow(1 - k, 3);
        dx = x0 * (1 - e);
        dy = y0 * (1 - e);
        write(dx, dy);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    const move = (e) => {
      if (!dragging) return;
      dx = e.clientX - sx;
      dy = e.clientY - sy;
      write(dx, dy);
    };

    const up = () => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove('is-dragging');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      spring();
    };

    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.pointerType === 'touch') return;
      cancelAnimationFrame(raf);
      dragging = true;
      sx = e.clientX - dx;
      sy = e.clientY - dy;
      el.classList.add('is-dragging');
      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerup', up);
    });
  });
}
