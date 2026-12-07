export function initMenu() {
  const burger = document.querySelector('.burger');
  const sheet = document.querySelector('#sheet');
  if (!burger || !sheet) return;

  const setOpen = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    sheet.dataset.open = String(open);
    document.body.classList.toggle('is-locked', open);
    if (open) {
      sheet.hidden = false;
      const first = sheet.querySelector('a');
      if (first) first.focus({ preventScroll: true });
    } else {
      const done = () => {
        if (sheet.dataset.open === 'false') sheet.hidden = true;
      };
      setTimeout(done, 520);
    }
  };

  burger.addEventListener('click', () => {
    setOpen(burger.getAttribute('aria-expanded') !== 'true');
  });

  sheet.querySelectorAll('[data-sheet-link]').forEach((a) =>
    a.addEventListener('click', () => setOpen(false))
  );

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      burger.focus();
    }
  });

  window.addEventListener('hashchange', () => {
    if (burger.getAttribute('aria-expanded') === 'true') setOpen(false);
  });

  return { close: () => setOpen(false) };
}
