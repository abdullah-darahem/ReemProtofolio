import { projects } from '../lib/data.js';
import { indexRow } from '../components/indexRow.js';
import { ctaBlock } from '../components/cta.js';

const GROUPS = ['All', 'Illustration', 'Graphic design', 'Background art', 'Animation'];

export function viewIndex() {
  return `
  <section class="section section--paper" data-theme="paper" style="padding-top:clamp(6rem,14vh,9rem)">
    <div class="wrap">
      <p class="eyebrow">ILLUSTRATION · DESIGN · BACKGROUNDS · ANIMATION</p>
      <div class="section-head">
        <h1 class="h-display">The <em>index.</em></h1>
        <p class="lede" style="max-width:30ch;opacity:.65">${projects.length} projects. Hover to preview, click to open.</p>
      </div>
      <div class="filters" role="group" aria-label="Filter work by discipline">
        ${GROUPS.map((g, i) => `<button class="filter${i === 0 ? ' is-active' : ''}" data-filter="${g}" type="button">${g}</button>`).join('')}
      </div>
      <div class="index-list" style="margin-top:1.6rem">
        ${projects.map((p, i) => indexRow(p, i)).join('')}
      </div>
    </div>
    <div class="index-preview" id="indexPreview"><img alt="" src="" /></div>
  </section>
  ${ctaBlock()}`;
}
