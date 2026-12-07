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

  document.getElementById('stage').appendChild(sec);

  const node = {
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

const queue = GROUPS.slice();
const builtGroups = [];
function buildNext() {
  const g = queue.shift();
  if (!g) return false;
  buildReel(g);
  builtGroups.push(g);
  return true;
}
/* first reel is part of the initial paint path; the rest are deferred */
buildNext();

/* ---------------- about ---------------- */

function buildAbout() {
  const a = site.about;
  const sec = document.createElement('section');
  sec.className = 'sec sec--flow';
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
  document.getElementById('about').appendChild(sec);
}

/* ---------------- reel state ---------------- */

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

const story = document.getElementById('story');
const stage = document.getElementById('stage');
let sections = [...stage.querySelectorAll('.sec')];
const progress = document.querySelector('.progress span');
let docRange = 1;
let smooth = window.scrollY;
let raf = 0;
let spans = [];
const heroSec = document.querySelector('.sec--hero');
let revealTimer = 0;

function revealHero() {
  if (!heroSec || RM) return;
  heroSec.classList.remove('is-reveal');
  void heroSec.offsetWidth;
  heroSec.classList.add('is-reveal');
  clearTimeout(revealTimer);
  revealTimer = setTimeout(() => heroSec.classList.remove('is-reveal'), 900);
}
let totalLen = 0;
let storyTop = 0;
let activeSec = null;
let lastY = 0;

function lenFor(sec) {
  if (sec.dataset.sec === 'hero') return 2700;
  const r = reels.find((x) => x.sec === sec);
  return r ? 4200 + r.items.length * 40 : 4200;
}

function measure() {
  reels.forEach((r) => {
    const first = r.nodes[0];
    if (!first) return;
    r.offsets = r.nodes.map((n) => n.offsetTop + n.offsetHeight / 2);
    r.windowH = r.window.offsetHeight;
  });
}

function layout() {
  sections = [...stage.querySelectorAll('.sec')];
  const vh = innerHeight;
  spans = [];
  totalLen = 0;
  sections.forEach((s) => {
    const len = lenFor(s);
    spans.push({ el: s, start: totalLen, len });
    totalLen += len;
  });
  story.style.height = totalLen + vh + 'px';
  storyTop = story.getBoundingClientRect().top + window.scrollY;
  docRange = Math.max(1, document.documentElement.scrollHeight - vh);
  measure();
  update(window.scrollY, true);
}

function update(y, force) {
  const local = clamp(y - storyTop, 0, totalLen);
  let idx = 0;
  for (let k = 0; k < spans.length; k++) if (local >= spans[k].start) idx = k;
  const cur = spans[idx];
  if (!cur) return;
  const p = clamp((local - cur.start) / cur.len, 0, 1);
  cur.el.style.setProperty('--p', p.toFixed(4));
  if (force || cur.el !== activeSec) {
    const prev = activeSec;
    activeSec = cur.el;
    spans.forEach((s) => s.el.classList.toggle('is-on', s.el === cur.el));
    if (cur.el === heroSec && prev && prev !== heroSec && y < lastY) revealHero();
  }
  lastY = y;
  const r = reels.find((x) => x.sec === cur.el);
  if (r) {
    const t = p * (r.items.length - 1);
    const i0 = Math.floor(t);
    const i1 = Math.min(r.items.length - 1, i0 + 1);
    const f = t - i0;
    if (r.offsets.length) {
      const cy = r.offsets[i0] + (r.offsets[i1] - r.offsets[i0]) * f;
      const shift = r.windowH / 2 - cy;
      r.track.style.transform = 'translate3d(0,' + shift.toFixed(1) + 'px,0)';
    }
    const active = Math.round(t);
    if (active !== r.active || force) setActive(r, active);
  }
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
  revealHero();
});

/* ---------------- deferred section init ---------------- */
const idle = window.requestIdleCallback || ((fn) => setTimeout(() => fn({ didTimeout: true, timeRemaining: () => 0 }), 120));
let initDone = false;
function pumpInit() {
  if (initDone) return;
  const more = buildNext();
  if (!more) {
    if (!document.getElementById('about-section')) buildAbout();
    initDone = true;
  }
  layout();
  if (!initDone) idle(pumpInit);
}
idle(pumpInit);
setTimeout(() => { if (!initDone) pumpInit(); }, 800);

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
    let y;
    if (id === 'work') y = storyTop + (spans[0] ? spans[0].len : 0);
    else if (id === 'about') {
      const sp = spans.find((x) => x.el.dataset.sec === 'about');
      y = sp ? storyTop + sp.start : target.getBoundingClientRect().top + window.scrollY;
    } else y = target.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
    history.replaceState(null, '', '#' + id);
  });
});
