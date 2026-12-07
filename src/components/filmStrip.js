import { animations } from '../lib/data.js';

export function filmStrip() {
  const films = animations();
  if (!films.length) return '';
  return `
  <section class="section section--ink" data-theme="ink">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="eyebrow">MOVING IMAGE</p>
          <h2 class="h-section">${films.length} films, <em>in motion.</em></h2>
        </div>
        <p class="lede" style="max-width:32ch;opacity:.6">Background art and animation for music films, PSAs and shorts. Each one plays on its project page.</p>
      </div>
      <div class="films">
        ${films.map((p) => `
          <a class="film" href="#/work/${p.id}" data-link data-cursor="Play" data-reveal>
            <span class="film__poster"><img src="./${p.cover}" alt="${p.title}" loading="lazy" decoding="async" /><span class="film__play" aria-hidden="true">▶</span></span>
            <span class="film__meta"><span class="film__title">${p.title}</span><span class="film__cat">${p.category}</span></span>
          </a>`).join('')}
      </div>
    </div>
  </section>`;
}
