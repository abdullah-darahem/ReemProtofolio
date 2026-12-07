import projects from '../data/projects.json';
import { card } from '../lib/card.js';
import { $$, esc } from '../lib/dom.js';
import { dealIn } from '../lib/motion.js';

const GROUPS = ['All', 'Illustration', 'Graphic design', 'Background art', 'Animation'];
const counts = (g) => (g === 'All' ? projects.length : projects.filter((p) => p.group === g).length);

export default {
  name: 'index',
  title: 'Index — Reem Sleem',
  html() {
    return (
      '<section class="index-head">' +
        '<p class="sticker sticker--fill">The index</p>' +
        '<h1 class="d1" data-reveal>Every <em>piece</em>,<br>cut out.</h1>' +
        '<p class="muted index-head__note">' + projects.length + ' projects · illustration, graphic design, background art and animation</p>' +
      '</section>' +
      '<div class="chips" role="group" aria-label="Filter projects">' +
        GROUPS.map(
          (g, i) =>
            '<button class="chip" type="button" data-filter="' + esc(g) + '" aria-pressed="' + (i === 0) + '">' +
              esc(g) + '<span class="chip__n">' + counts(g) + '</span>' +
            '</button>'
        ).join('') +
      '</div>' +
      '<p class="visually-hidden" role="status" aria-live="polite" id="filterStatus"></p>' +
      '<div class="collage">' +
        projects.map((p) => card(p)).join('') +
      '</div>'
    );
  },
  mount(root) {
    const chips = $$('.chip', root);
    const cards = $$('.card', root);
    const status = root.querySelector('#filterStatus');

    const apply = (group) => {
      let shown = 0;
      const visible = [];
      cards.forEach((c) => {
        const on = group === 'All' || c.dataset.group === group;
        c.hidden = !on;
        if (on) {
          shown++;
          visible.push(c);
        }
      });
      chips.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === group)));
      if (status) status.textContent = shown + ' projects shown' + (group === 'All' ? '' : ' in ' + group);
      dealIn(visible, { stagger: 22, duration: 420 });
    };

    chips.forEach((b) => b.addEventListener('click', () => apply(b.dataset.filter)));

    dealIn(cards, { stagger: 30, duration: 520 });
  }
};
