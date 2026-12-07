import { projects, byId, projectIndex } from '../lib/data.js';
import { pad } from '../lib/dom.js';
import { viewNotFound } from './notFound.js';

export function viewWork(id) {
  const p = byId(id);
  if (!p) return viewNotFound();
  const i = projectIndex(id);
  const next = projects[(i + 1) % projects.length];
  const prev = projects[(i - 1 + projects.length) % projects.length];

  const first = p.images[0];
  const rest = p.images.slice(1);

  const compare = p.sketch && first
    ? `<div class="detail__figure">
         <div class="compare" data-compare>
           <img src="./${first.src}" alt="${first.alt || p.title}" />
           <div class="compare__sketch" data-compare-sketch><img src="./${p.sketch}" alt="" aria-hidden="true" /></div>
           <div class="compare__handle" data-compare-handle></div>
           <div class="compare__knob" aria-hidden="true">DRAG</div>
           <span class="compare__hint">Finished piece ⟷ pencil sketch</span>
         </div>
       </div>`
    : first
      ? `<figure class="detail__figure"><img src="./${first.src}" alt="${first.alt || p.title}" /></figure>`
      : '';

  const gallery = rest.map((m) => `
    <figure class="detail__figure${m.w && m.h && m.w / m.h < 1 ? ' detail__figure--narrow' : ''}" data-parallax>
      <img src="./${m.src}" alt="${m.alt || p.title}" loading="lazy" decoding="async" width="${m.w || ''}" height="${m.h || ''}" />
    </figure>`).join('');

  const video = p.youtube && p.youtube.length
    ? `<div class="detail__figure">
         <div class="embed">
           <iframe src="https://www.youtube-nocookie.com/embed/${p.youtube[0]}" title="${p.title} — animation" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
         </div>
       </div>`
    : '';

  return `
  <section class="section section--paper detail" data-theme="paper">
    <div class="wrap">
      <a class="mono link-underline" href="#/index" data-link style="opacity:.6">← Back to the index</a>
      <div class="detail__head">
        <p class="eyebrow" style="margin:0">${p.category}</p>
        <h1 class="detail__title">${p.title}</h1>
        <div class="detail__meta">
          <span class="mono" style="opacity:.5">${pad(i + 1)} / ${projects.length}</span>
          <span class="mono" style="opacity:.5">${p.group}</span>
          ${p.sketch ? '<span class="mono" style="opacity:.5">SKETCH AVAILABLE</span>' : ''}
        </div>
        ${p.description
          ? `<p class="detail__desc">${p.description}</p>`
          : `<p class="detail__desc detail__empty">Reem has not written a description for this project on her site. Text left empty rather than invented.</p>`}
      </div>
      <div class="detail__media">
        ${video}
        ${compare}
        ${gallery}
      </div>
      <div class="detail__nav">
        <a href="#/work/${prev.id}" data-link><small>PREVIOUS</small><strong>← ${prev.title}</strong></a>
        <a href="#/work/${next.id}" data-link style="text-align:right"><small>NEXT</small><strong>${next.title} →</strong></a>
      </div>
    </div>
  </section>`;
}
