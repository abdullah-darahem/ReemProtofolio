export default {
  name: 'not-found',
  title: 'Lost the thread — Reem Sleem',
  html() {
    return (
      '<article class="route" data-route="not-found">' +
        '<section class="sec">' +
          '<p class="sticker sticker--red">404</p>' +
          '<h1 class="d1" data-reveal>A little<br><em>strange.</em></h1>' +
          '<p class="about-lead" style="margin-top:1.4rem" data-reveal>That page got cut out of the collage. Everything real is one click away.</p>' +
          '<div class="contact__row" style="margin-top:2rem">' +
            '<a class="btn" href="#/">Home</a>' +
            '<a class="btn btn--light" href="#/index">The index</a>' +
          '</div>' +
        '</section>' +
      '</article>'
    );
  }
};
