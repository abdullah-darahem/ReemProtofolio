import site from '../data/site.json';
import { esc } from '../lib/dom.js';

export default {
  name: 'about',
  title: 'About — Reem Sleem',
  html() {
    const a = site.about;
    return (
      '<article class="route" data-route="about">' +
        '<section class="sec">' +
          '<p class="sticker sticker--fill">' + esc(a.eyebrow) + '</p>' +
          '<h1 class="d1" data-reveal>A little more<br><em>about</em> Reem.</h1>' +
          '<div class="about-lead" style="margin-top:clamp(1.4rem,3vw,2.4rem)">' +
            '<p data-reveal>' + esc(a.lead) + '</p>' +
            '<p data-reveal>' + esc(a.body) + '</p>' +
            '<div class="disciplines" data-reveal>' +
              a.disciplines.map((d) => '<span class="sticker sticker--fill">' + esc(d) + '</span>').join('') +
            '</div>' +
          '</div>' +
          '<div class="facts">' +
            a.facts.map((f) =>
              '<div class="fact" data-reveal>' +
                '<p class="fact__label">' + esc(f.label) + '</p>' +
                '<p class="fact__value">' + esc(f.value) + '</p>' +
              '</div>'
            ).join('') +
          '</div>' +
        '</section>' +
        '<section class="sec" style="padding-top:0">' +
          '<div class="sec__head"><h2 class="d2 sec__title" data-reveal>Where the work<br>comes <em>from</em>.</h2></div>' +
          '<ol class="timeline">' +
            site.timeline.map((t) =>
              '<li class="tl" data-reveal>' +
                '<span class="tl__year">' + esc(t.year) + '</span>' +
                '<div>' +
                  '<p class="tl__role">' + esc(t.role) + '</p>' +
                  (t.org ? '<p class="tl__org">' + esc(t.org) + '</p>' : '') +
                  (t.note ? '<p class="tl__note">' + esc(t.note) + '</p>' : '') +
                '</div>' +
              '</li>'
            ).join('') +
          '</ol>' +
        '</section>' +
        '<section class="sec sec--yellow contact contact--band">' +
          '<h2 class="d2 contact__title" data-reveal>Want to work <em>together</em>?</h2>' +
          '<div class="contact__row">' +
            '<a class="btn" href="#/contact" data-magnet data-cursor="link" data-cursor-text="Contact">Say hello ↗</a>' +
            '<a class="btn btn--light" href="#/index">See the index</a>' +
          '</div>' +
        '</section>' +
      '</article>'
    );
  }
};
