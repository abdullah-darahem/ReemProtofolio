import './style.css';
import { $ } from './lib/dom.js';
import { lenis } from './lib/motion.js';
import { initCursor } from './lib/cursor.js';
import { initClock } from './lib/clock.js';
import { boot } from './lib/boot.js';
import { route } from './router.js';
import { heroScroll, scrollProgress } from './lib/effects.js';

window.addEventListener('hashchange', () => route());

boot().then(() => {
  initCursor();
  initClock();
  scrollProgress();
  route({ instant: true });

  let last = 0;
  lenis.on('scroll', ({ scroll }) => {
    const header = $('#siteHeader');
    if (!header) return;
    header.classList.toggle('is-hidden', scroll > 200 && scroll > last);
    last = scroll;
    heroScroll(scroll);
  });
});
