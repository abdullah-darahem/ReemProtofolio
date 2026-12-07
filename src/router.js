import { $, $$, app, reduced } from './lib/dom.js';
import { gsap, ScrollTrigger, lenis } from './lib/motion.js';
import { viewHome } from './views/home.js';
import { viewIndex } from './views/index.js';
import { viewWork } from './views/work.js';
import { viewAbout } from './views/about.js';
import { viewContact } from './views/contact.js';
import { viewNotFound } from './views/notFound.js';
import {
  mountHero, unmountHero, sketchLenses, compareSlider, indexPreview,
  filters, themeWatcher, reveals, magnetic, parallax,
} from './lib/effects.js';

const VIEWS = {
  home: viewHome,
  index: viewIndex,
  about: viewAbout,
  contact: viewContact,
  notFound: viewNotFound,
};

export function parseRoute() {
  const hash = location.hash.replace(/^#/, '') || '/';
  const parts = hash.split('/').filter(Boolean);
  if (!parts.length) return { name: 'home' };
  if (parts[0] === 'index') return { name: 'index' };
  if (parts[0] === 'about') return { name: 'about' };
  if (parts[0] === 'contact') return { name: 'contact' };
  if (parts[0] === 'work' && parts[1]) return { name: 'work', id: parts[1] };
  return { name: 'home' };
}

export function render(route) {
  unmountHero();
  ScrollTrigger.getAll().forEach((t) => t.kill());

  const html = route.name === 'work' ? viewWork(route.id) : (VIEWS[route.name] || viewNotFound)();
  app.innerHTML = html;
  document.body.dataset.route = route.name;

  $$('.nav a').forEach((a) => {
    const target = a.getAttribute('href').replace('#', '');
    const isActive = (target === '/' && route.name === 'home')
      || (target === '/index' && (route.name === 'index' || route.name === 'work'))
      || (target === '/about' && route.name === 'about')
      || (target === '/contact' && route.name === 'contact');
    if (isActive) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  if (route.name === 'home') mountHero();
  sketchLenses();
  compareSlider();
  indexPreview();
  filters();
  themeWatcher();
  reveals();
  magnetic();
  parallax();
  ScrollTrigger.refresh();
}

export function navigate(next, { instant = false } = {}) {
  const wipe = $('#routeWipe');
  const doSwap = () => {
    render(next);
    lenis.scrollTo(0, { immediate: true });
  };
  if (instant || reduced || !wipe) { doSwap(); return; }
  gsap.timeline({ defaults: { overwrite: true } })
    .set(wipe, { transformOrigin: 'bottom', scaleY: 0 })
    .to(wipe, { scaleY: 1, duration: 0.42, ease: 'power4.inOut' })
    .add(doSwap)
    .set(wipe, { transformOrigin: 'top' })
    .to(wipe, { scaleY: 0, duration: 0.5, ease: 'power4.inOut' })
    .set(wipe, { scaleY: 0 });
}

export function route(opts = {}) {
  navigate(parseRoute(), opts);
}
