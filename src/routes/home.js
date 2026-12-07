import site from '../data/site.json';
import projects from '../data/projects.json';
import { card } from '../lib/card.js';
import { esc } from '../lib/dom.js';

const byId = (id) => projects.find((p) => p.id === id);
const FEATURED = ['frankenstein-ouroboros', 'bolaq-el-qatqout', 'ehkeely'];

export default {
  name: 'home',
  title: 'Reem Sleem — Illustration, animation & background art',
  html() {
    const a = site.about;
    return (
      '<div class="ticker-band"><div class="ticker" aria-hidden="true"><div class="ticker__row"></div></div></div>' +

      '<section class="sec">' +
        '<div class="sec__head">' +
          '<div>' +
            '<p class="sticker sticker--fill" data-parallax="0.04">Selected work</p>' +
            '<h2 class="d2 sec__title" data-reveal>Three from <em>forty</em>.</h2>' +
          '</div>' +
          '<a class="btn btn--light" href="#/index" data-magnet data-cursor="link" data-cursor-text="All 40">All 40 works ↗</a>' +
        '</div>' +
        '<div class="feature">' +
          FEATURED.map((id) => card(byId(id), { sizes: '(max-width: 620px) 88vw, (max-width: 900px) 46vw, 30vw' })).join('') +
        '</div>' +
      '</section>' +

      '<section class="sec sec--sky">' +
        '<div class="about-strip">' +
          '<p class="sticker">' + esc(a.eyebrow) + '</p>' +
          '<h2 class="d3 about-strip__lead" data-reveal>' + esc(a.lead) + '</h2>' +
          '<p class="about-strip__body" data-reveal>' + esc(a.body) + '</p>' +
          '<div class="disciplines" data-reveal>' +
            a.disciplines.map((d) => '<span class="sticker sticker--fill">' + esc(d) + '</span>').join('') +
          '</div>' +
          '<a class="btn" href="#/about" data-magnet data-cursor="link" data-cursor-text="About">More about Reem ↗</a>' +
        '</div>' +
      '</section>' +

      '<section class="sec sec--yellow contact contact--band">' +
        '<p class="sticker sticker--red" data-parallax="0.04">Open for work</p>' +
        '<h2 class="d2 contact__title" data-reveal>Got a story that needs <em>drawing</em>?</h2>' +
        '<div class="contact__row" data-reveal>' +
          '<a class="btn" href="mailto:reemabdulaziz999@gmail.com" data-magnet data-cursor="link" data-cursor-text="Email">reemabdulaziz999@gmail.com</a>' +
          '<a class="btn btn--light" href="https://www.instagram.com/reem.sleem9" target="_blank" rel="noopener">Instagram ↗</a>' +
        '</div>' +
      '</section>'
    );
  },
  mount(root) {
    const ticker = root.querySelector('.ticker__row');
    if (ticker) {
      const items = site.ticker.concat(site.ticker, site.ticker, site.ticker);
      ticker.innerHTML = items.map((t) => '<span class="ticker__item">' + esc(t) + '</span>').join('');
    }
  }
};
