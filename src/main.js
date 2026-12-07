import './style.css';
import projects from './data/projects.json';
import site from './data/site.json';
import dims from './data/images.json';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const A = 'assets/';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const baseOf = (f) => String(f || '').replace(/^.*?assets\//, '').replace(/-960\.webp$/, '').replace(/\.(webp|jpg|jpeg|png)$/i, '');
const sizeOf = (f) => (dims[baseOf(f)] || { '-1400': [1200, 800], '-480': [480, 320] })['-1400'];

function imgEl(field, alt) {
  const b = baseOf(field);
  const [w, h] = sizeOf(field);
  const img = document.createElement('img');
  img.srcset = A + b + '-480.webp 480w, ' + A + b + '-1400.webp ' + w + 'w';
  img.sizes = '(max-width: 900px) 92vw, 52vw';
  img.src = A + b + '-1400.webp';
  img.width = w;
  img.height = h;
  img.alt = alt || '';
  img.decoding = 'async';
  img.loading = 'lazy';
  return img;
}

const GROUPS = ['Illustration', 'Graphic design', 'Background art', 'Animation'];
const byGroup = (g) => projects.filter((p) => p.group === g);
const pad2 = (n) => String(n).padStart(2, '0');

/* ---------------- build the work reels ---------------- */

const reels = [];

function buildReel(group) {
  const items = byGroup(group);
  if (!items.length) return;

  const wrap = document.createElement('div');
  wrap.className = 'sec-wrap';
  wrap.dataset.wrap = '';
  wrap.style.setProperty('--len', String(items.length * 0.5));

  const sec = document.createElement('section');
  sec.className = 'sec';
  sec.dataset.sec = 'reel';
  sec.id = 'work-' + group.toLowerCase().replace(/\s+/g, '-');

  sec.innerHTML =
    '<div class="sec__inner">' +
      '<div class="reel">' +
        '<div class="reel__left">' +
          '<div class="reel__head">' +
            '<h2 class="reel__title">' + esc(group) + '</h2>' +
            '<span class="reel__count" data-count>01 / ' + pad2(items.length) + '</span>' +
          '</div>' +
          '<div class="reel__window"><div class="reel__track" data-track>' +
            items.map((p) => '<p class="reel__item">' + esc(p.title) + '</p>').join('') +
          '</div></div>' +
          '<p class="reel__desc" data-desc></p>' +
        '</div>' +
        '<div class="reel__stage">' +
          '<figure class="frame" data-frame></figure>' +
          '<div class="reel__meta"><span data-cat></span><span>' + esc(site.hero.eyebrow) + '</span></div>' +
        '</div>' +
      '</div>' +
    '</div>';

  document.getElementById('work').appendChild(wrap);
  wrap.appendChild(sec);

  const node = {
    wrap,
    sec,
    items,
    nodes: [...sec.querySelectorAll('.reel__item')],
    track: sec.querySelector('[data-track]'),
    window: sec.querySelector('.reel__window'),
    frame: sec.querySelector('[data-frame]'),
    count: sec.querySelector('[data-count]'),
    desc: sec.querySelector('[data-desc]'),
    cat: sec.querySelector('[data-cat]'),
    offsets: [],
    images: [],
    active: -1
  };
  reels.push(node);
  return node;
}

GROUPS.forEach(buildReel);

/* ---------------- about ---------------- */

(function buildAbout() {
  const a = site.about;
  const wrap = document.createElement('div');
  wrap.className = 'sec-wrap';
  wrap.dataset.wrap = '';
  wrap.dataset.sec = 'about';
  wrap.style.setProperty('--len', '1.1');
  const sec = document.createElement('section');
  sec.className = 'sec';
  sec.dataset.sec = 'about';
  sec.id = 'about-section';
  sec.innerHTML =
    '<div class="sec__inner">' +
      '<div class="about">' +
        '<div>' +
          '<p class="eyebrow">' + esc(a.eyebrow) + '</p>' +
          '<p class="about__lead" style="margin-top:1rem">' + esc(a.lead) + '</p>' +
          '<p class="about__body">' + esc(a.body) + '</p>' +
        '</div>' +
        '<div class="about__list">' +
          a.facts.map((f) => '<div class="about__row"><span>' + esc(f.label) + '</span><span>' + esc(f.value) + '</span></div>').join('') +
          '<div class="about__row"><span>Disciplines</span><span>' + a.disciplines.map(esc).join(' · ') + '</span></div>' +
        '</div>' +
      '</div>' +
    '</div>';
  const anchor = document.getElementById('about');
  anchor.appendChild(wrap);
  wrap.appendChild(sec);
})();

/* ---------------- reel state ---------------- */

function measure() {
  reels.forEach((r) => {
    const first = r.nodes[0];
    if (!first) return;
    r.offsets = r.nodes.map((n) => n.offsetTop + n.offsetHeight / 2);
    r.windowH = r.window.offsetHeight;
  });
}

function setActive(r, i) {
  if (i === r.active) return;
  r.active = i;
  const p = r.items[i];
  r.nodes.forEach((n, k) => n.classList.toggle('is-on', k === i));
  r.count.textContent = pad2(i + 1) + ' / ' + pad2(r.items.length);
  r.desc.textContent = p.description || '';
  r.cat.textContent = p.category;

  const show = (img) => {
    [...r.frame.children].forEach((c) => c.classList.remove('is-on'));
    img.classList.add('is-on');
  };

  if (!r.images[i]) {
    const img = imgEl(p.images[0].full, p.title + ' — ' + p.category.toLowerCase());
    r.images[i] = img;
    if (RM) {
      show(img);
    } else {
      img.addEventListener(
        'load',
        () => {
          if (r.active === i) show(img);
        },
        { once: true }
      );
    }
    r.frame.appendChild(img);
  } else if (r.active === i) {
    show(r.images[i]);
  }

  const next = i + 1 < r.items.length ? i + 1 : i - 1;
  if (next >= 0 && !r.images[next]) {
    const img = imgEl(r.items[next].images[0].full, '');
    r.images[next] = img;
    r.frame.appendChild(img);
  }
}

/* ---------------- scroll engine ---------------- */

const wraps = [...document.querySelectorAll('[data-wrap]')];
const secs = [...document.querySelectorAll('[data-sec]')];
const progress = document.querySelector('.progress span');
let tops = [];
let range = [];
let docRange = 1;
let smooth = window.scrollY;
let raf = 0;

function layout() {
  const vh = innerHeight;
  tops = wraps.map((w) => w.getBoundingClientRect().top + window.scrollY);
  range = wraps.map((w) => Math.max(1, w.offsetHeight - vh));
  docRange = Math.max(1, document.documentElement.scrollHeight - vh);
  measure();
  update(window.scrollY, true);
}

function update(y, force) {
  const vh = innerHeight;
  wraps.forEach((w, i) => {
    const p = clamp((y - tops[i]) / range[i], 0, 1);
    w.style.setProperty('--p', p.toFixed(4));
    const sec = secs[i];
    if (sec) sec.classList.toggle('is-on', p > 0.001 && p < 0.999);
  });

  reels.forEach((r) => {
    const i = wraps.indexOf(r.wrap);
    if (i < 0) return;
    const p = clamp((y - tops[i]) / range[i], 0, 1);
    const t = p * (r.items.length - 1);
    const i0 = Math.floor(t);
    const i1 = Math.min(r.items.length - 1, i0 + 1);
    const f = t - i0;
    if (r.offsets.length) {
      const cy = (r.offsets[i0] + (r.offsets[i1] - r.offsets[i0]) * f);
      const shift = r.windowH / 2 - cy;
      r.track.style.transform = 'translate3d(0,' + shift.toFixed(1) + 'px,0)';
    }
    const active = Math.round(t);
    if (active !== r.active || force) setActive(r, active);
  });

  if (progress) progress.style.setProperty('--progress', clamp(y / docRange, 0, 1).toFixed(4));
}

function tick() {
  raf = 0;
  const target = window.scrollY;
  const delta = target - smooth;
  if (RM || Math.abs(delta) < 0.4) {
    smooth = target;
  } else {
    smooth += delta * 0.18;
  }
  update(smooth, false);
  if (smooth !== target) raf = requestAnimationFrame(tick);
}

function onScroll() {
  if (!raf) raf = requestAnimationFrame(tick);
}

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', () => {
  layout();
});
window.addEventListener('load', layout);
layout();
requestAnimationFrame(() => {
  document.documentElement.classList.add('is-ready');
});

/* ---------------- menu ---------------- */

const burger = document.querySelector('.burger');
const menu = document.getElementById('menu');
if (burger && menu) {
  const setOpen = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = false;
    menu.dataset.open = String(open);
    document.body.classList.toggle('is-locked', open);
    if (!open) setTimeout(() => { if (menu.dataset.open === 'false') menu.hidden = true; }, 320);
  };
  burger.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));
  menu.querySelectorAll('[data-menu-link]').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      burger.focus();
    }
  });
}

/* ---------------- anchors that land inside sticky wraps ---------------- */

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  const id = a.getAttribute('href').slice(1);
  if (!id || id === 'top') return;
  a.addEventListener('click', (e) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const y = id === 'about' ? tops[wraps.length - 1] : target.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
    history.replaceState(null, '', '#' + id);
  });
});
