/* One small motion engine: pointer tilt, magnet buttons, scroll parallax,
   a scroll-velocity marquee, and a paper wipe between routes.
   Everything is transform/opacity only, one rAF loop, no libraries. */
import { reducedMotion } from './dom.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

let tilt = [];
let magnets = [];
let parallax = [];
let marquee = null;
let running = false;
let dirty = true;
let scrollVel = 0;
let lastScroll = 0;
let pointer = { x: -999, y: -999 };

function frame() {
  const y = window.scrollY || 0;
  scrollVel += (y - lastScroll - scrollVel) * 0.22;
  lastScroll = y;

  if (marquee) {
    const dir = marquee.offset;
    const speed = 0.45 + clamp(Math.abs(scrollVel) * 0.35, 0, 9);
    const sign = scrollVel < -0.4 ? -1 : 1;
    marquee.offset = (dir + speed * sign) % marquee.half;
    if (marquee.offset < 0) marquee.offset += marquee.half;
    marquee.row.style.transform = 'translate3d(' + -marquee.offset.toFixed(2) + 'px,0,0)';
    dirty = true;
  }

  if (dirty) {
    const vh = window.innerHeight;
    for (const item of parallax) {
      const r = item.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      const off = (r.top + r.height / 2 - vh / 2) * item.factor;
      item.el.style.setProperty('--py', off.toFixed(1) + 'px');
    }
    for (const m of magnets) {
      const r = m.el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = pointer.x - cx;
      const dy = pointer.y - cy;
      const near = Math.abs(dx) < r.width / 2 + 70 && Math.abs(dy) < r.height / 2 + 70;
      const k = near ? 0.16 : 0;
      m.el.style.setProperty('--mx', clamp(dx * k, -9, 9).toFixed(1) + 'px');
      m.el.style.setProperty('--my', clamp(dy * k, -7, 7).toFixed(1) + 'px');
    }
    dirty = false;
  }

  if (marquee || dirty) requestAnimationFrame(frame);
  else running = false;
}

function kick() {
  dirty = true;
  if (!running) {
    running = true;
    requestAnimationFrame(frame);
  }
}

export function refreshMotion(root = document) {
  if (reducedMotion()) return;
  tilt = Array.from(root.querySelectorAll('[data-tilt]')).map((el) => ({ el, rect: null }));
  magnets = Array.from(root.querySelectorAll('[data-magnet]')).map((el) => ({ el }));
  parallax = Array.from(root.querySelectorAll('[data-parallax]')).map((el) => ({
    el,
    factor: parseFloat(el.dataset.parallax) || 0.06
  }));

  const row = root.querySelector('.ticker__row');
  if (row && row.children.length) {
    const half = row.scrollWidth / 2;
    marquee = half > 0 ? { row, half, offset: 0 } : null;
    if (marquee) row.style.animation = 'none';
  } else {
    marquee = null;
  }
  kick();
}

export function dealIn(nodes, opts = {}) {
  const { stagger = 26, duration = 460 } = opts;
  if (reducedMotion()) return;
  nodes.forEach((n, i) => {
    n.getAnimations().forEach((a) => a.cancel());
    n.animate(
      [
        { opacity: 0, translate: '0 22px', rotate: '-2.5deg' },
        { opacity: 1, translate: '0 0', rotate: '0deg' }
      ],
      {
        duration,
        delay: Math.min(i, 9) * stagger,
        easing: 'cubic-bezier(.22,.8,.2,1)',
        fill: 'both'
      }
    );
  });
}

export function initMotion() {
  if (reducedMotion()) return;

  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      const hit = e.target.closest ? e.target.closest('[data-tilt]') : null;
      for (const t of tilt) {
        if (t.el !== hit) {
          if (t.rect) {
            t.rect = null;
            t.el.style.setProperty('--rx', '0deg');
            t.el.style.setProperty('--ry', '0deg');
          }
          continue;
        }
        if (!t.rect) t.rect = t.el.getBoundingClientRect();
        const px = (e.clientX - t.rect.left) / t.rect.width - 0.5;
        const py = (e.clientY - t.rect.top) / t.rect.height - 0.5;
        t.el.style.setProperty('--ry', (px * 8).toFixed(2) + 'deg');
        t.el.style.setProperty('--rx', (-py * 8).toFixed(2) + 'deg');
      }
      kick();
    },
    { passive: true }
  );

  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', () => {
    for (const t of tilt) t.rect = null;
    kick();
  });

  // click a headline word and it hops
  document.addEventListener('click', (e) => {
    const hl = e.target.closest('.hl');
    if (!hl || reducedMotion()) return;
    hl.classList.remove('is-hop');
    void hl.offsetWidth;
    hl.classList.add('is-hop');
  });
}
