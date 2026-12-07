import dims from '../data/images.json';
import { esc } from './dom.js';

const A = 'assets/';
const FALLBACK = { '-480': [480, 320], '-1400': [1200, 800] };

export function baseOf(field) {
  return String(field || '')
    .replace(/^.*?assets\//, '')
    .replace(/-960\.webp$/, '')
    .replace(/\.(webp|jpg|jpeg|png)$/i, '');
}

export function dimsOf(field) {
  const d = dims[baseOf(field)] || FALLBACK;
  return { small: d['-480'], large: d['-1400'] };
}

export function pic(field, opts = {}) {
  const {
    alt = '',
    sizes = '(max-width: 620px) 92vw, (max-width: 900px) 46vw, 31vw',
    cls = '',
    eager = false
  } = opts;
  const b = baseOf(field);
  const { large, small } = dimsOf(field);
  return (
    '<img class="' + cls + '"' +
    ' src="' + A + b + '-1400.webp"' +
    ' srcset="' + A + b + '-480.webp ' + small[0] + 'w, ' + A + b + '-1400.webp ' + large[0] + 'w"' +
    ' sizes="' + sizes + '"' +
    ' width="' + large[0] + '" height="' + large[1] + '"' +
    ' alt="' + esc(alt) + '"' +
    ' loading="' + (eager ? 'eager' : 'lazy') + '"' +
    ' decoding="async">'
  );
}
