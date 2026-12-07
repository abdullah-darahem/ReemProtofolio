export function card(p, size = 'half') {
  const sketch = p.sketch
    ? `<img class="card__sketch" src="./${p.sketch}" alt="" aria-hidden="true" loading="lazy" />`
    : '';
  return `
  <article class="card card--${size}" data-reveal>
    <a class="card__link" href="#/work/${p.id}" data-link aria-label="${p.title} — ${p.group}">
      <div class="card__frame"${p.sketch ? ' data-sketch' : ''}>
        <img src="./${p.cover}" alt="${p.title} — ${p.group.toLowerCase()}" loading="lazy" decoding="async" />
        ${sketch}
        <span class="card__tag">${p.sketch ? 'Reveal sketch' : 'View project'}</span>
      </div>
      <div class="card__meta">
        <h3 class="card__title">${p.title}</h3>
        <span class="card__cat">${p.group}</span>
      </div>
    </a>
  </article>`;
}
