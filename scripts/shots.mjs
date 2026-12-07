import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const BASE = 'http://localhost:4174/';
const OUT = '/downloads/shots2';
fs.mkdirSync(OUT, { recursive: true });

const ROUTES = [
  ['home', '/', 'full'],
  ['index', '/#/index', 'scroll'],
  ['work', '/#/work/frankenstein-ouroboros', 'full'],
  ['about', '/#/about', 'full'],
  ['contact', '/#/contact', 'view'],
  ['404', '/#/no-such-page', 'view']
];

const b = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--force-color-profile=srgb']
});

async function run(width, height, tag, dpr) {
  const p = await b.newPage();
  await p.setViewport({ width, height, deviceScaleFactor: dpr, isMobile: width < 600, hasTouch: width < 600 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 120)));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 120)); });

  for (const [name, url, mode] of ROUTES) {
    errs.length = 0;
    await p.goto(BASE + url.replace(/^\//, ''), { waitUntil: 'networkidle2', timeout: 60000 });
    await new Promise((r) => setTimeout(r, 900));
    // force every reveal so the capture shows the finished page
    await p.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-in')));
    await new Promise((r) => setTimeout(r, 900));

    if (mode === 'scroll') {
      await p.screenshot({ path: OUT + '/' + name + '-' + tag + '-top.png' });
      await p.evaluate(() => window.scrollTo(0, 1500));
      await new Promise((r) => setTimeout(r, 700));
      await p.screenshot({ path: OUT + '/' + name + '-' + tag + '-mid.png' });
      await p.evaluate(() => window.scrollTo(0, 0));
    } else {
      await p.screenshot({ path: OUT + '/' + name + '-' + tag + '.png', fullPage: mode === 'full' });
    }
    const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    console.log('SHOT', name, tag, 'overflow=' + over, 'errs=' + JSON.stringify(errs));
  }
  await p.close();
}

await run(1440, 900, '1440', 1);
await run(390, 844, '390', 2);

// mobile menu open state
const m = await b.newPage();
await m.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await m.goto(BASE, { waitUntil: 'networkidle2' });
await m.click('.burger');
await new Promise((r) => setTimeout(r, 800));
await m.screenshot({ path: OUT + '/menu-390.png' });
console.log('SHOT menu-390');
await m.close();

await b.close();
