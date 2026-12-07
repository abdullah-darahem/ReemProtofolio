import { $, $$, reduced } from './dom.js';
import { byId } from './data.js';
import { gsap, ScrollTrigger, lenis } from './motion.js';
import { createHero } from '../hero.js';

let heroScene = null;

export function mountHero() {
  const canvas = $('#heroCanvas canvas');
  const wrapEl = $('#heroCanvas');
  if (!canvas || !wrapEl) return;
  try {
    heroScene = createHero(canvas, {
      finalSrc: './assets/ill-ouroboros-01-960.webp',
      sketchSrc: './assets/ill-ouroboros-01-sketch.webp',
      reduced,
      onReady: () => {
        wrapEl.classList.add('is-ready');
        const fb = $('.hero__fallback');
        if (fb) gsap.to(fb, { opacity: 0, duration: 0.8 });
      },
    });
  } catch (err) {
    console.warn('WebGL unavailable, keeping the still image.', err);
  }
}

export function unmountHero() {
  if (heroScene) { heroScene.dispose(); heroScene = null; }
}

export function heroScroll(scroll) {
  if (heroScene) heroScene.setScroll(Math.min(1, scroll / (window.innerHeight || 1)));
}

export function sketchLenses() {
  $$('.card__frame[data-sketch]').forEach((frame) => {
    const sketch = $('.card__sketch', frame);
    if (!sketch) return;
    let raf = 0;
    frame.addEventListener('pointermove', (e) => {
      const r = frame.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        sketch.style.clipPath = `circle(${Math.min(r.width, r.height) * 0.32}px at ${x}px ${y}px)`;
      });
    });
    frame.addEventListener('pointerleave', () => { sketch.style.clipPath = 'circle(0px at 50% 50%)'; });
  });
}

export function compareSlider() {
  const box = $('[data-compare]');
  if (!box) return;
  const sketch = $('[data-compare-sketch]', box);
  const handle = $('[data-compare-handle]', box);
  const knob = $('.compare__knob', box);
  let dragging = false;
  const set = (clientX) => {
    const r = box.getBoundingClientRect();
    const pct = Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100));
    sketch.style.clipPath = `inset(0 0 0 ${pct}%)`;
    handle.style.left = `${pct}%`;
    knob.style.left = `${pct}%`;
  };
  const start = (e) => { dragging = true; set(e.clientX ?? e.touches[0].clientX); };
  const move = (e) => { if (dragging) set(e.clientX ?? e.touches[0].clientX); };
  const end = () => { dragging = false; };
  box.addEventListener('pointerdown', start);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  box.addEventListener('pointermove', (e) => { if (!dragging) set(e.clientX); });
}

export function indexPreview() {
  const preview = $('#indexPreview');
  if (!preview) return;
  const img = $('img', preview);
  const xTo = gsap.quickTo(preview, 'x', { duration: 0.45, ease: 'power3' });
  const yTo = gsap.quickTo(preview, 'y', { duration: 0.45, ease: 'power3' });
  $$('.index-row').forEach((row) => {
    row.addEventListener('pointerenter', () => {
      const p = byId(row.dataset.id);
      if (!p) return;
      img.src = `./${p.cover}`;
      preview.classList.add('is-on');
    });
    row.addEventListener('pointerleave', () => preview.classList.remove('is-on'));
    row.addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); });
  });
}

export function filters() {
  const buttons = $$('.filter');
  if (!buttons.length) return;
  buttons.forEach((b) => b.addEventListener('click', () => {
    buttons.forEach((o) => o.classList.remove('is-active'));
    b.classList.add('is-active');
    const g = b.dataset.filter;
    $$('.index-row').forEach((row) => {
      const show = g === 'All' || row.dataset.group === g;
      row.classList.toggle('is-hidden', !show);
    });
    ScrollTrigger.refresh();
  }));
}

export function themeWatcher() {
  const sections = $$('[data-theme]');
  if (!sections.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) document.body.dataset.theme = entry.target.dataset.theme;
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
  sections.forEach((s) => io.observe(s));
}

export function reveals() {
  if (reduced) return;
  $$('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 46, opacity: 0, duration: 1.05, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
  const title = $('.hero__title');
  if (title) {
    gsap.from($$('.hero__title .line > span'), {
      yPercent: 115, duration: 1.15, ease: 'power4.out', stagger: 0.08, delay: 0.15,
    });
    gsap.from(['.hero__top', '.hero__bottom'], {
      opacity: 0, y: 22, duration: 1, ease: 'power2.out', stagger: 0.1, delay: 0.55,
    });
  }
  const detailTitle = $('.detail__title');
  if (detailTitle) {
    gsap.from(detailTitle, { yPercent: 30, opacity: 0, duration: 1.1, ease: 'power4.out' });
    gsap.from('.detail__head > *:not(.detail__title)', { y: 20, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'power2.out', delay: 0.15 });
  }
}

/* magnetic pills: they lean toward the pointer, then snap back */
export function magnetic() {
  if (reduced || window.matchMedia('(hover: none)').matches) return;
  $$('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
    });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

/* slow vertical drift on gallery figures as they pass the viewport */
export function parallax() {
  if (reduced) return;
  $$('[data-parallax] img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -3.5 }, {
      yPercent: 3.5, ease: 'none',
      scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

/* thin progress rule under the header */
export function scrollProgress() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  const set = (p) => { bar.style.transform = `scaleX(${p})`; };
  lenis.on('scroll', ({ scroll, limit }) => set(limit > 0 ? scroll / limit : 0));
  set(0);
}
