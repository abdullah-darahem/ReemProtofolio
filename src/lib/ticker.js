export function buildTicker(items) {
  const row = document.querySelector('.ticker__row');
  if (!row) return;
  const seq = items.concat(items, items, items);
  row.innerHTML = seq.map((t) => '<span class="ticker__item">' + t + '</span>').join('');
}
