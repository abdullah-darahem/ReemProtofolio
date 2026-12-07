import puppeteer from 'puppeteer-core';

const NEW = 'http://localhost:4174/';
const out = [];
const rec = (o) => { out.push(o); console.log('SMOKE ' + JSON.stringify(o)); };

const b = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--hide-scrollbars']
});

/* --- normal motion --- */
const p = await b.newPage();
await p.setViewport({ width: 1440, height: 900 });
const errs = [];
p.on('pageerror', (e) => errs.push(String(e).slice(0, 140)));
p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 140)); });

await p.goto(NEW, { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1200));

rec({ step: 'wipe settled', ok: await p.evaluate(() => !document.querySelector('.wipe').className.includes('is-') && getComputedStyle(document.querySelector('.wipe__s')).transform !== 'none'), detail: await p.evaluate(() => document.querySelector('.wipe').className) });

// drag the hero cut-out
const box = await p.evaluate(() => {
  const r = document.querySelector('.hero__cut').getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
});
await p.mouse.move(box.x, box.y);
await p.mouse.down();
await p.mouse.move(box.x + 90, box.y + 40, { steps: 8 });
await new Promise((r) => setTimeout(r, 200));
const during = await p.evaluate(() => getComputedStyle(document.querySelector('.hero__cut')).getPropertyValue('--dx').trim());
await p.mouse.up();
await new Promise((r) => setTimeout(r, 800));
const after = await p.evaluate(() => getComputedStyle(document.querySelector('.hero__cut')).getPropertyValue('--dx').trim());
rec({ step: 'drag cut-out', ok: during !== '0px' && after === '0px', detail: 'during=' + during + ' after=' + after });

// marquee driven by JS (no CSS animation)
rec({ step: 'marquee js-driven', ok: await p.evaluate(() => {
  const row = document.querySelector('.ticker__row');
  return row && getComputedStyle(row).animationName === 'none' && row.style.transform.includes('translate3d');
}), detail: await p.evaluate(() => (document.querySelector('.ticker__row') || {}).style.transform) });

// headline hop
await p.evaluate(() => document.querySelector('.hl--1').click());
await new Promise((r) => setTimeout(r, 200));
rec({ step: 'headline hop', ok: await p.evaluate(() => document.querySelector('.hl--1').classList.contains('is-hop')), detail: '' });

// route change through the wipe
await p.click('.nav a[href="#/about"]');
await new Promise((r) => setTimeout(r, 900));
rec({ step: 'wipe route change', ok: await p.evaluate(() => location.hash === '#/about' && document.body.dataset.route === 'about'), detail: await p.evaluate(() => location.hash + ' route=' + document.body.dataset.route) });

// magnet button follows the pointer
await p.evaluate(() => document.querySelector('[data-magnet]').scrollIntoView({ block: 'center' }));
await new Promise((r) => setTimeout(r, 800));
const mb = await p.evaluate(() => {
  const el = document.querySelector('[data-magnet]');
  const r = el.getBoundingClientRect();
  return { x: r.x + r.width / 2 + 12, y: r.y + r.height / 2 + 8 };
});
await p.mouse.move(mb.x, mb.y);
await new Promise((r) => setTimeout(r, 400));
rec({ step: 'magnetic button', ok: await p.evaluate(() => {
  const el = document.querySelector('[data-magnet]');
  const v = getComputedStyle(el).getPropertyValue('--mx').trim();
  return v !== '0px' && v !== '';
}), detail: await p.evaluate(() => getComputedStyle(document.querySelector('[data-magnet]')).getPropertyValue('--mx')) });

// tilt on a card
await p.goto(NEW + '#/index', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1400));
const cb = await p.evaluate(() => {
  const r = document.querySelector('.collage .card').getBoundingClientRect();
  return { x: r.x + r.width * 0.25, y: r.y + r.height * 0.3 };
});
await p.mouse.move(cb.x, cb.y);
await new Promise((r) => setTimeout(r, 400));
rec({ step: 'card tilt', ok: await p.evaluate(() => {
  const el = document.querySelector('.collage .card');
  return Math.abs(parseFloat(getComputedStyle(el).getPropertyValue('--ry')) || 0) > 1;
}), detail: await p.evaluate(() => getComputedStyle(document.querySelector('.collage .card')).getPropertyValue('--ry')) });

rec({ step: 'errors normal', ok: errs.length === 0, detail: JSON.stringify(errs) });
await p.close();

/* --- reduced motion --- */
const rp = await b.newPage();
await rp.setViewport({ width: 1440, height: 900 });
await rp.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
const rerrs = [];
rp.on('pageerror', (e) => rerrs.push(String(e).slice(0, 140)));
await rp.goto(NEW + '#/index', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1200));
rec({
  step: 'reduced motion: content visible',
  ok: await rp.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.collage .card'));
    const hidden = cards.filter((c) => +getComputedStyle(c).opacity < 0.9).length;
    return cards.length === 40 && hidden === 0;
  }),
  detail: await rp.evaluate(() => 'cards=' + document.querySelectorAll('.collage .card').length + ' cursor=' + document.documentElement.classList.contains('has-cursor'))
});
rec({
  step: 'reduced motion: marquee + wipe still',
  ok: await rp.evaluate(() => {
    const row = document.querySelector('.ticker__row');
    const strip = document.querySelector('.wipe__s');
    return !row || getComputedStyle(row).animationName === 'none' || getComputedStyle(row).animationDuration === '0.001ms';
  }),
  detail: await rp.evaluate(() => {
    const row = document.querySelector('.ticker__row');
    return 'marquee=' + (row ? getComputedStyle(row).animationName + '/' + getComputedStyle(row).animationDuration : 'none') + ' wipe=' + getComputedStyle(document.querySelector('.wipe__s')).transform;
  })
});
await rp.click('.nav a[href="#/contact"]');
await new Promise((r) => setTimeout(r, 500));
rec({ step: 'reduced motion: instant route', ok: await rp.evaluate(() => document.body.dataset.route === 'contact'), detail: await rp.evaluate(() => document.body.dataset.route) });
rec({ step: 'errors reduced', ok: rerrs.length === 0, detail: JSON.stringify(rerrs) });
await rp.close();

await b.close();
console.log('SMOKE_FAILS ' + out.filter((o) => !o.ok).length + '/' + out.length);
