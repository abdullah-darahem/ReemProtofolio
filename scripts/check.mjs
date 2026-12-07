import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const NEW = 'http://localhost:4174/';
const OLD = 'http://localhost:4173/';
const OUT = '/downloads/shots2';
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--force-color-profile=srgb']
});

const log = [];
const say = (...a) => { console.log(...a); };

/* ---------------- performance ---------------- */
async function perf(base, label, { width, height, dpr, cpu, net }) {
  const p = await browser.newPage();
  const cdp = await p.target().createCDPSession();
  await cdp.send('Network.enable');
  const sizes = {};
  const reqs = new Map();
  cdp.on('Network.responseReceived', (e) => reqs.set(e.requestId, { url: e.response.url, type: e.type }));
  cdp.on('Network.loadingFinished', (e) => {
    const r = reqs.get(e.requestId);
    if (!r) return;
    const k = /\.js(\?|$)/.test(r.url) ? 'js'
      : /\.css(\?|$)/.test(r.url) ? 'css'
      : /\.(webp|png|jpe?g|svg|avif)/.test(r.url) ? 'img'
      : /\.woff2?/.test(r.url) ? 'font'
      : r.url.includes('youtube') ? 'yt' : 'html';
    sizes[k] = (sizes[k] || 0) + e.encodedDataLength;
  });
  if (cpu) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  if (net) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: net.latency, downloadThroughput: net.down, uploadThroughput: net.up });
  await p.setViewport({ width, height, deviceScaleFactor: dpr, isMobile: width < 600, hasTouch: width < 600 });
  await p.evaluateOnNewDocument(() => {
    window.__m = { lcp: 0, fcp: 0, cls: 0, lt: [], lcpEl: '' };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__m.lcp = e.startTime; window.__m.lcpEl = e.element ? e.element.tagName + '.' + (e.element.className || '') : ''; } }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lt.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') window.__m.fcp = e.startTime; }).observe({ type: 'paint', buffered: true });
  });
  const t0 = Date.now();
  await p.goto(base, { waitUntil: 'load', timeout: 120000 });
  const loadMs = Date.now() - t0;
  await new Promise((r) => setTimeout(r, 6500));
  const m = await p.evaluate(() => ({
    lcp: Math.round(window.__m.lcp), fcp: Math.round(window.__m.fcp), cls: +window.__m.cls.toFixed(3),
    longTasks: window.__m.lt.length, tbt: window.__m.lt.reduce((a, b) => a + b, 0), lcpEl: window.__m.lcpEl,
    dcl: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd)
  }));
  const total = Object.values(sizes).reduce((a, b) => a + b, 0);
  const res = { label, loadMs, ...m, totalKB: Math.round(total / 1024), byType: Object.fromEntries(Object.entries(sizes).map(([k, v]) => [k, Math.round(v / 1024)])) };
  say('PERF ' + JSON.stringify(res));
  await p.close();
  return res;
}

const perfResults = {};
perfResults.oldDesktop = await perf(OLD, 'old-1440', { width: 1440, height: 900, dpr: 1 });
perfResults.newDesktop = await perf(NEW, 'new-1440', { width: 1440, height: 900, dpr: 1 });
const slow = { latency: 150, down: (1.6 * 1024 * 1024) / 8, up: (750 * 1024) / 8 };
perfResults.oldMobile = await perf(OLD, 'old-390', { width: 390, height: 844, dpr: 2, cpu: 4, net: slow });
perfResults.newMobile = await perf(NEW, 'new-390', { width: 390, height: 844, dpr: 2, cpu: 4, net: slow });

/* ---------------- screenshots ---------------- */
const ROUTES = [
  ['home', '/', true],
  ['index', '/#/index', false],
  ['work', '/#/work/frankenstein-ouroboros', true],
  ['about', '/#/about', true],
  ['contact', '/#/contact', false],
  ['404', '/#/no-such-page', false]
];

async function shoot(width, height, tag, dpr) {
  const p = await browser.newPage();
  await p.setViewport({ width, height, deviceScaleFactor: dpr, isMobile: width < 600, hasTouch: width < 600 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 120)));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 120)); });
  for (const [name, url, full] of ROUTES) {
    errs.length = 0;
    await p.goto(NEW + url.replace(/^\//, ''), { waitUntil: 'networkidle2', timeout: 60000 });
    await new Promise((r) => setTimeout(r, 1400));
    // reveal everything for a full-page capture
    if (full) {
      await p.evaluate(async () => {
        const h = document.body.scrollHeight;
        for (let y = 0; y < h; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
        window.scrollTo(0, 0);
      });
      await new Promise((r) => setTimeout(r, 900));
    }
    const file = OUT + '/' + name + '-' + tag + '.png';
    await p.screenshot({ path: file, fullPage: full });
    const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    say('SHOT ' + file + ' overflow=' + over + ' errs=' + JSON.stringify(errs));
  }
  await p.close();
}

await shoot(1440, 900, '1440', 1);
await shoot(390, 844, '390', 2);

/* ---------------- interaction audit ---------------- */
async function audit() {
  const p = await browser.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  const errs = [];
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + String(e).slice(0, 140)));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 140)); });
  p.on('requestfailed', (r) => errs.push('REQFAIL ' + r.url().slice(-50) + ' ' + (r.failure() || {}).errorText));
  const results = [];
  const step = async (name, fn) => {
    const before = errs.length;
    let ok = true;
    let detail = '';
    try {
      detail = (await fn()) || '';
    } catch (e) {
      ok = false;
      detail = 'THREW ' + String(e).slice(0, 140);
    }
    const newErrs = errs.slice(before);
    results.push({ name, ok: ok && newErrs.length === 0, detail, errs: newErrs });
    say('AUDIT ' + JSON.stringify(results[results.length - 1]));
  };

  await p.goto(NEW, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1150));

  for (const [label, sel] of [['nav Home', '.nav a[href="#/"]'], ['nav Index', '.nav a[href="#/index"]'], ['nav About', '.nav a[href="#/about"]'], ['nav Contact', '.nav a[href="#/contact"]']]) {
    await step(label, async () => {
      await p.click(sel);
      await new Promise((r) => setTimeout(r, 1150));
      return (await p.evaluate(() => location.hash + ' | ' + document.querySelector('h1').textContent.replace(/\s+/g, ' ').trim().slice(0, 30) + ' | current=' + (document.querySelector('.nav a[aria-current]') || {}).textContent));
    });
  }

  await step('logo returns home', async () => {
    await p.click('.brand');
    await new Promise((r) => setTimeout(r, 1150));
    return p.evaluate(() => location.hash + ' heroVisible=' + !document.querySelector('#home').hidden);
  });

  await step('hero CTA to index', async () => {
    await p.click('.hero__actions .btn');
    await new Promise((r) => setTimeout(r, 1150));
    return p.evaluate(() => location.hash + ' cards=' + document.querySelectorAll('.collage .card').length);
  });

  for (const g of ['Illustration', 'Graphic design', 'Background art', 'Animation', 'All']) {
    await step('filter ' + g, async () => {
      await p.evaluate((gg) => document.querySelector('.chip[data-filter="' + gg + '"]').click(), g);
      await new Promise((r) => setTimeout(r, 250));
      return p.evaluate(() => 'visible=' + [...document.querySelectorAll('.collage .card')].filter((c) => !c.hidden).length + ' pressed=' + document.querySelector('.chip[aria-pressed="true"]').dataset.filter + ' status=' + document.querySelector('#filterStatus').textContent);
    });
  }

  await step('card opens work', async () => {
    await p.evaluate(() => document.querySelector('.collage .card a').click());
    await new Promise((r) => setTimeout(r, 900));
    return p.evaluate(() => location.hash + ' | ' + document.querySelector('.work-head__title').textContent);
  });

  await step('sketch toggle', async () => {
    const has = await p.evaluate(() => !!document.querySelector('.sketch-toggle'));
    if (!has) return 'no sketch on this project (skipped)';
    await p.evaluate(() => document.querySelector('.sketch-toggle').click());
    await new Promise((r) => setTimeout(r, 500));
    return p.evaluate(() => 'sketch=' + document.querySelector('.duo').dataset.sketch + ' pressed=' + document.querySelector('.sketch-toggle').getAttribute('aria-pressed') + ' label=' + document.querySelector('.sketch-toggle').textContent);
  });

  await step('prev project', async () => {
    const before = await p.evaluate(() => location.hash);
    await p.click('.work-nav a:first-child');
    await new Promise((r) => setTimeout(r, 1150));
    return p.evaluate((b) => b + ' -> ' + location.hash + ' | ' + document.querySelector('.work-head__title').textContent, before);
  });

  await step('next project', async () => {
    await p.click('.work-nav a:last-child');
    await new Promise((r) => setTimeout(r, 1150));
    return p.evaluate(() => location.hash + ' | ' + document.querySelector('.work-head__title').textContent);
  });

  await step('video facade plays', async () => {
    await p.goto(NEW + '#/work/blue-feet', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 900));
    const has = await p.evaluate(() => !!document.querySelector('.video__btn'));
    if (!has) return 'no video block';
    await p.evaluate(() => document.querySelector('.video__btn').click());
    await new Promise((r) => setTimeout(r, 1200));
    return p.evaluate(() => 'iframe=' + !!document.querySelector('.video iframe') + ' src=' + (document.querySelector('.video iframe') || {}).src);
  });

  await step('back to index link', async () => {
    await p.evaluate(() => document.querySelector('.work-head__meta a').click());
    await new Promise((r) => setTimeout(r, 1150));
    return p.evaluate(() => location.hash + ' rows=' + document.querySelectorAll('.collage .card').length);
  });

  await step('about CTA', async () => {
    await p.goto(NEW + '#/about', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1150));
    await p.evaluate(() => [...document.querySelectorAll('a')].find((a) => a.textContent.includes('Say hello')).click());
    await new Promise((r) => setTimeout(r, 1150));
    return p.evaluate(() => location.hash + ' | ' + document.querySelector('h1').textContent.replace(/\s+/g, ' ').trim().slice(0, 30));
  });

  await step('contact links', async () => {
    return p.evaluate(() => {
      const mail = document.querySelector('a[href^="mailto:"]');
      const ig = [...document.querySelectorAll('a')].find((a) => a.href.includes('instagram'));
      return 'mail=' + (mail && mail.getAttribute('href')) + ' ig=' + (ig && ig.getAttribute('href')) + ' target=' + (ig && ig.target);
    });
  });

  await step('404 route', async () => {
    await p.goto(NEW + '#/definitely-not-a-page', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1150));
    return p.evaluate(() => document.body.dataset.route + ' | ' + document.querySelector('h1').textContent.replace(/\s+/g, ' ').trim());
  });

  await step('deep link cold load', async () => {
    await p.goto(NEW + '#/index', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1150));
    return p.evaluate(() => 'route=' + document.body.dataset.route + ' cards=' + document.querySelectorAll('.collage .card').length + ' heroHidden=' + document.querySelector('#home').hidden);
  });

  await step('keyboard skip link', async () => {
    await p.goto(NEW, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 500));
    await p.keyboard.press('Tab');
    return p.evaluate(() => 'focus=' + document.activeElement.className + ' text=' + document.activeElement.textContent.trim());
  });

  /* mobile */
  const m = await browser.newPage();
  await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const merrs = [];
  m.on('pageerror', (e) => merrs.push('PAGEERROR ' + String(e).slice(0, 120)));
  m.on('console', (e) => { if (e.type() === 'error') merrs.push(e.text().slice(0, 120)); });
  const mstep = async (name, fn) => {
    const b = merrs.length;
    let detail = '';
    try { detail = (await fn()) || ''; } catch (e) { detail = 'THREW ' + String(e).slice(0, 120); }
    results.push({ name: 'mobile: ' + name, ok: merrs.length === b && !detail.startsWith('THREW'), detail, errs: merrs.slice(b) });
    say('AUDIT ' + JSON.stringify(results[results.length - 1]));
  };

  await m.goto(NEW, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1150));

  await mstep('burger opens sheet', async () => {
    await m.click('.burger');
    await new Promise((r) => setTimeout(r, 1150));
    return m.evaluate(() => 'expanded=' + document.querySelector('.burger').getAttribute('aria-expanded') + ' open=' + document.querySelector('#sheet').dataset.open + ' locked=' + document.body.classList.contains('is-locked') + ' top=' + document.querySelector('#sheet').getBoundingClientRect().top);
  });

  await mstep('sheet link navigates + closes', async () => {
    await m.evaluate(() => document.querySelector('#sheet a[href="#/index"]').click());
    await new Promise((r) => setTimeout(r, 900));
    return m.evaluate(() => 'hash=' + location.hash + ' open=' + document.querySelector('#sheet').dataset.open + ' expanded=' + document.querySelector('.burger').getAttribute('aria-expanded') + ' locked=' + document.body.classList.contains('is-locked') + ' cards=' + document.querySelectorAll('.collage .card').length);
  });

  await mstep('sheet esc closes', async () => {
    await m.click('.burger');
    await new Promise((r) => setTimeout(r, 600));
    await m.keyboard.press('Escape');
    await new Promise((r) => setTimeout(r, 600));
    return m.evaluate(() => 'expanded=' + document.querySelector('.burger').getAttribute('aria-expanded') + ' locked=' + document.body.classList.contains('is-locked'));
  });

  await mstep('mobile chips filter', async () => {
    await m.evaluate(() => document.querySelector('.chip[data-filter="Animation"]').click());
    await new Promise((r) => setTimeout(r, 300));
    return m.evaluate(() => 'visible=' + [...document.querySelectorAll('.collage .card')].filter((c) => !c.hidden).length);
  });

  await mstep('mobile no horizontal scroll', async () => {
    const out = [];
    for (const u of ['#/', '#/index', '#/about', '#/contact', '#/work/trax']) {
      await m.goto(NEW + u, { waitUntil: 'networkidle2' });
      await new Promise((r) => setTimeout(r, 600));
      out.push(u + ':' + (await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)));
    }
    return out.join(' ');
  });

  await m.close();
  await p.close();
  return results;
}

const auditResults = await audit();
fs.writeFileSync('/tmp/perf2.json', JSON.stringify(perfResults, null, 1));
fs.writeFileSync('/tmp/audit2.json', JSON.stringify(auditResults, null, 1));
say('AUDIT_FAILS ' + auditResults.filter((r) => !r.ok).length + '/' + auditResults.length);
await browser.close();
