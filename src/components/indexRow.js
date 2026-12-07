import { pad } from '../lib/dom.js';

export function indexRow(p, i) {
  return `
  <a class="index-row" href="#/work/${p.id}" data-link data-group="${p.group}" data-id="${p.id}">
    <span class="index-row__num">${pad(i + 1)}</span>
    <span class="index-row__title">${p.title}</span>
    <span class="index-row__cat">${p.group}</span>
    <span class="index-row__arrow" aria-hidden="true">↗</span>
  </a>`;
}
