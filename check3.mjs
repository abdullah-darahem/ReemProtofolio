import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const B = 'http://localhost:4175/';
const OUT = '/downloads/shots3';
fs.mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--force-color-profile=srgb']
});

async function perf(label, w, h, dpr, cpu, net) {
  const p = await b.newPage();
  const cdp = await p.target().createCDPSession();
  await cdp.send('Network.enable');
  const sizes = {};
  const reqs = new Map();
  cdp.on('Network.responseReceived', (e) => reqs.set(e.requestId, e.response.url));
  cdp.on('Network.loadingFinished', (e) => {
    const u = reqs.get(e.requestId) || '';
    const k = /\.js/.test(u) ? 'js' : /\.css/.test(u) ? 'css' : /\.(webp|png|jpe?g|svg)/.test(u) ? 'img' : /\.woff2?/.test(u) ? 'font' : 'html';
    sizes[k] = (sizes[k] || 0) + e.encodedDataLength;
  });
  if (cpu) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  if (net) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: net.latency, downloadThroughput: net.down, uploadThroughput: net.up });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 600, hasTouch: w < 600 });
  await p.evaluateOnNewDocument(() => {
    window.__m = { lcp: 0, cls: 0, lt: [], el: '' };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__m.lcp = e.startTime; window.__m.el = e.element ? e.element.tagName + '.' + (e.element.className || '') : ''; } }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lt.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true });
  });
  await p.goto(B, { waitUntil: 'load', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 5000));
  const m = await p.evaluate(() => ({ lcp: Math.round(window.__m.lcp), cls: +window.__m.cls.toFixed(3), tbt: window.__m.lt.reduce((a, b) => a + b, 0), el: window.__m.el }));
  const total = Object.values(sizes).reduce((a, c) => a + c, 0);
  console.log('PERF', JSON.stringify({ label, ...m, totalKB: Math.round(total / 1024), byType: Object.fromEntries(Object.entries(sizes).map(([k, v]) => [k, Math.round(v / 1024)])) }));
  await p.close();
}

await perf('1440', 1440, 900, 1);
await perf('390', 390, 844, 2, 4, { latency: 150, down: (1.6 * 1024 * 1024) / 8, up: (750 * 1024) / 8 });

async function shoot(w, h, tag, dpr) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 600, hasTouch: w < 600 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 140)));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 140)); });
  await p.goto(B, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1200));
  const docH = await p.evaluate(() => document.documentElement.scrollHeight);
  const vh = h;
  const stops = 8;
  const info = [];
  for (let i = 0; i < stops; i++) {
    const y = Math.round(((docH - vh) * i) / (stops - 1));
    await p.evaluate((v) => window.scrollTo(0, v), y);
    await new Promise((r) => setTimeout(r, 1400));
    const st = await p.evaluate(() => {
      const on = [...document.querySelectorAll('.reel__item.is-on')].map((e) => e.textContent);
      const imgs = [...document.querySelectorAll('.frame img.is-on')].map((i) => i.currentSrc.split('/').pop() + ' ' + i.naturalWidth + 'x' + i.naturalHeight);
      const sec = [...document.querySelectorAll('.sec.is-on')].map((s) => s.id || s.dataset.sec);
      return { on, imgs, sec, over: document.documentElement.scrollWidth - window.innerWidth };
    });
    await p.screenshot({ path: OUT + '/' + tag + '-s' + i + '.png' });
    info.push({ i, y, ...st });
    console.log('SHOT', tag, i, y, JSON.stringify(st));
  }
  console.log('ERRS', tag, JSON.stringify(errs.slice(0, 3)), 'DOC', docH);
  await p.close();
  return info;
}

await shoot(1440, 900, '1440', 1);
await shoot(390, 844, '390', 2);
await b.close();
