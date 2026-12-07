import { pic } from './img.js';
import { esc } from './dom.js';

export function card(p, opts = {}) {
  const {
    sizes = '(max-width: 620px) 88vw, (max-width: 900px) 46vw, 31vw',
    eager = false
  } = opts;
  return (
    '<article class="card" data-reveal data-tilt data-group="' + esc(p.group) + '">' +
      '<a class="card__link" href="#/work/' + esc(p.id) + '" data-cursor="view" data-cursor-text="View work">' +
        '<div class="card__media">' +
          pic(p.cover, { alt: p.title + ' — ' + p.category.toLowerCase(), sizes, eager }) +
        '</div>' +
        '<div class="card__body">' +
          '<h3 class="card__title">' + esc(p.title) + '</h3>' +
          '<span class="card__cat">' + esc(p.category) + '</span>' +
        '</div>' +
      '</a>' +
    '</article>'
  );
}
