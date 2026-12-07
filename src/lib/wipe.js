import { reducedMotion } from './dom.js';

let el = null;
let busy = false;

export function playWipe(swap) {
  if (!el) el = document.querySelector('.wipe');
  if (!el || reducedMotion() || busy) {
    swap();
    return;
  }
  busy = true;
  el.classList.remove('is-out');
  el.classList.add('is-in');
  setTimeout(async () => {
    try {
      await swap();
    } catch (e) {
      /* the page still swaps on the next hash change */
    }
    el.classList.remove('is-in');
    el.classList.add('is-out');
  }, 210);
  setTimeout(() => {
    el.classList.remove('is-out');
    busy = false;
  }, 560);
}
