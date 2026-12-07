import site from '../data/site.json';
import { esc } from '../lib/dom.js';

export default {
  name: 'contact',
  title: 'Contact — Reem Sleem',
  html() {
    const c = site.contact;
    return (
      '<article class="route" data-route="contact">' +
        '<section class="sec contact">' +
          '<p class="sticker sticker--fill">' + esc(c.eyebrow) + '</p>' +
          '<h1 class="d1 contact__title" data-reveal>' +
            esc(c.heading[0]) + '<br><em>' + esc(c.heading[1]) + '</em><br><mark>' + esc(c.heading[2]) + '</mark>' +
          '</h1>' +
          '<p class="about-lead" data-reveal>' + esc(c.intro) + '</p>' +
          '<div class="contact__row" data-reveal>' +
            '<a class="contact__mail" href="mailto:' + esc(c.email) + '" data-cursor="link" data-cursor-text="Write">' + esc(c.email) + '</a>' +
          '</div>' +
          '<div class="contact__row" data-reveal>' +
            '<a class="btn btn--light" href="' + esc(c.instagram) + '" target="_blank" rel="noopener" data-magnet>Instagram ↗</a>' +
            '<a class="btn btn--light" href="#/index">The index</a>' +
            '<span class="label muted">' + esc(c.note) + '</span>' +
          '</div>' +
        '</section>' +
      '</article>'
    );
  }
};
