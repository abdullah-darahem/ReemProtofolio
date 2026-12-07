import './style.css';
import { initMenu } from './lib/menu.js';
import { initCursor } from './lib/cursor.js';
import { observeReveals, resetReveals } from './lib/reveal.js';
import { reducedMotion } from './lib/dom.js';
import { initMotion, refreshMotion } from './lib/motion.js';
import { initDrag } from './lib/drag.js';
import { playWipe } from './lib/wipe.js';

const ROUTES = [
  { name: 'home', re: /^\/?$/, load: () => import('./routes/home.js') },
  { name: 'index', re: /^\/index\/?$/, load: () => import('./routes/index.js') },
  { name: 'work', re: /^\/work\/([a-z0-9-]+)\/?$/i, load: () => import('./routes/work.js') },
  { name: 'about', re: /^\/about\/?$/, load: () => import('./routes/about.js') },
  { name: 'contact', re: /^\/contact\/?$/, load: () => import('./routes/contact.js') }
];

const rest = document.getElementById('rest');
const home = document.getElementById('home');
let cleanup = null;
let renderToken = 0;

const path = () => {
  const h = location.hash.replace(/^#/, '');
  return h === '' ? '/' : h;
};

const match = (p) => {
  for (const r of ROUTES) {
    const m = p.match(r.re);
    if (m) return { route: r, params: m.slice(1) };
  }
  return null;
};

function setNav(name) {
  document.querySelectorAll('.nav a, .sheet__nav a, .foot__nav a').forEach((a) => {
    const href = a.getAttribute('href') || '';
    const target = href.replace(/^#\/?/, '').split('/')[0] || 'home';
    const key = target === '' ? 'home' : target;
    if (key === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function prefetch(p) {
  const hit = match(p);
  if (hit) hit.route.load().catch(() => {});
}

async function render() {
  const token = ++renderToken;
  const p = path();
  const hit = match(p);
  const mod = await (hit ? hit.route.load() : import('./routes/notFound.js'));
  if (token !== renderToken) return;

  const page = mod.default;
  const params = hit ? hit.params : [];
  const body = page.html ? page.html(params) : null;

  if (body === null && hit && hit.route.name === 'work') {
    const nf = (await import('./routes/notFound.js')).default;
    return swap(nf, []);
  }
  return swap(page, params);
}

function swap(page, params) {
  if (typeof cleanup === 'function') cleanup();
  resetReveals();

  const isHome = page.name === 'home';
  home.hidden = !isHome;
  document.documentElement.classList.toggle('is-home', isHome);

  rest.innerHTML = page.html(params) || '';
  document.title = page.title || 'Reem Sleem';
  setNav(page.name);
  document.body.dataset.route = page.name;

  if (page.mount) cleanup = page.mount(rest, params) || null;

  observeReveals(rest);
  refreshMotion(document);
  window.scrollTo(0, 0);

  requestAnimationFrame(() => {
    document.body.classList.remove('is-swapping');
  });
}

function go() {
  document.body.classList.add('is-swapping');
  playWipe(render);
}

initMenu();
initCursor();
initMotion();
initDrag(document);

document.addEventListener('mouseover', (e) => {
  const a = e.target.closest('a[href^="#/"]');
  if (a) prefetch(a.getAttribute('href').slice(1));
});

window.addEventListener('hashchange', go);

// first paint: the static hero is already on screen for "/"
go();
