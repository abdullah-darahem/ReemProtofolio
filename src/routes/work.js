import projects from '../data/projects.json';
import { pic, baseOf } from '../lib/img.js';
import { esc } from '../lib/dom.js';

const A = 'assets/';

export default {
  name: 'work',
  title: 'Work — Reem Sleem',
  html([slug]) {
    const i = projects.findIndex((p) => p.id === slug);
    if (i < 0) return null;
    const p = projects[i];
    const prev = projects[(i - 1 + projects.length) % projects.length];
    const next = projects[(i + 1) % projects.length];

    const stack = p.images
      .map((im, idx) => {
        const alt = im.alt || p.title + ' — image ' + (idx + 1);
        if (idx === 0 && p.sketch) {
          return (
            '<figure class="stack__item cut" data-reveal data-tilt>' +
              '<div class="duo" data-sketch="false">' +
                pic(im.full, { alt, sizes: '(max-width: 900px) 92vw, 70vw', cls: 'duo__final', eager: true }) +
                pic(p.sketch, { alt: p.title + ' — sketch', sizes: '(max-width: 900px) 92vw, 70vw', cls: 'duo__sketch' }) +
              '</div>' +
              '<button class="sketch-toggle" type="button" aria-pressed="false">Show the sketch</button>' +
            '</figure>'
          );
        }
        return (
          '<figure class="stack__item cut" data-reveal data-tilt>' +
            pic(im.full, { alt, sizes: '(max-width: 900px) 92vw, 70vw', eager: idx === 0 && !p.sketch }) +
          '</figure>'
        );
      })
      .join('');

    const videos = (p.youtube || [])
      .map(
        (id) =>
          '<div class="stack__item video" data-reveal>' +
            '<button class="video__btn" type="button" data-yt="' + esc(id) + '" aria-label="Play the film: ' + esc(p.title) + '">' +
              pic('assets/video-' + id + '.jpg', { alt: '', sizes: '(max-width: 900px) 92vw, 70vw' }) +
              '<span class="video__play" aria-hidden="true">▶</span>' +
            '</button>' +
          '</div>'
      )
      .join('');

    return (
      '<article class="route" data-route="work">' +
        '<header class="work-head">' +
          '<div class="work-head__meta">' +
            '<a class="label muted" href="#/index" data-cursor="link" data-cursor-text="Back">← The index</a>' +
            '<span class="sticker sticker--fill" style="--r:2deg">' + esc(p.category) + '</span>' +
          '</div>' +
          '<h1 class="d1 work-head__title" data-reveal>' + esc(p.title) + '</h1>' +
          (p.description ? '<p class="work-head__desc" data-reveal>' + esc(p.description) + '</p>' : '') +
        '</header>' +
        '<div class="stack">' + stack + videos + '</div>' +
        '<nav class="work-nav" aria-label="More work">' +
          '<a href="#/work/' + esc(prev.id) + '" data-cursor="link" data-cursor-text="Previous">' +
            '<span class="label">Previous</span><strong>← ' + esc(prev.title) + '</strong>' +
          '</a>' +
          '<a href="#/work/' + esc(next.id) + '" data-cursor="link" data-cursor-text="Next">' +
            '<span class="label">Next</span><strong>' + esc(next.title) + ' →</strong>' +
          '</a>' +
        '</nav>' +
      '</article>'
    );
  },
  mount(root, [slug]) {
    root.querySelectorAll('.sketch-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const duo = btn.parentElement.querySelector('.duo');
        const on = duo.dataset.sketch !== 'true';
        const flip = (a, b, opts) => duo.animate(a, b, opts);
        const quick = { duration: 150, easing: 'cubic-bezier(.5,0,.7,1)', fill: 'forwards' };
        const out = flip([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.02)' }], quick);
        out.onfinish = () => {
          duo.dataset.sketch = String(on);
          btn.setAttribute('aria-pressed', String(on));
          btn.textContent = on ? 'Show the finished piece' : 'Show the sketch';
          const back = flip([{ transform: 'scaleX(0.02)' }, { transform: 'scaleX(1)' }], {
            duration: 210,
            easing: 'cubic-bezier(.2,.8,.2,1)',
            fill: 'forwards'
          });
          back.onfinish = () => {
            out.cancel();
            back.cancel();
          };
        };
      });
    });

    root.querySelectorAll('.video__btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.yt;
        const wrap = btn.parentElement;
        wrap.innerHTML =
          '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" ' +
          'title="Film" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture" ' +
          'allowfullscreen loading="lazy"></iframe>';
      });
    });

    const p = projects.find((x) => x.id === slug);
    if (p) document.title = p.title + ' — Reem Sleem';
  }
};
