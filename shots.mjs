import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve('dist');
const OUT = '/downloads/shots';
fs.mkdirSync(OUT, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  let file = path.join(ROOT, url === '/' ? 'index.html' : url);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    file = path.join(ROOT, 'index.html');
  }
  const ext = path.extname(file);
  res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(file).pipe(res);
});

await new Promise((r) => server.listen(4599, r));

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--force-color-profile=srgb'],
});

const errors = [];
const shot = async (name, { width, height, dpr = 1, hash = '#/', wait = 3200, actions } = {}) => {
  const page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${name} console: ${m.text()}`); });
  await page.setViewport({ width, height, deviceScaleFactor: dpr, isMobile: width < 600, hasTouch: width < 600 });
  await page.goto(`http://127.0.0.1:4599/${hash}`, { waitUntil: 'networkidle2', timeout: 45000 });
  await new Promise((r) => setTimeout(r, wait));
  if (actions) await actions(page);
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
  await page.close();
  console.log('shot', name);
};

const moveOver = async (page, x, y) => {
  await page.mouse.move(x, y, { steps: 24 });
  await new Promise((r) => setTimeout(r, 900));
};

// desktop
await shot('01-home-desktop', {
  width: 1440, height: 900,
  actions: async (p) => { await moveOver(p, 1050, 430); },
});
await shot('02-index-desktop', { width: 1440, height: 900, hash: '#/index', actions: async (p) => { await moveOver(p, 700, 420); } });
await shot('03-work-desktop', { width: 1440, height: 900, hash: '#/work/bolaq-el-qatqout' });
await shot('04-about-desktop', { width: 1440, height: 900, hash: '#/about' });
await shot('05-contact-desktop', { width: 1440, height: 900, hash: '#/contact' });
// mobile
await shot('06-home-mobile', { width: 390, height: 844, dpr: 2 });
await shot('07-index-mobile', { width: 390, height: 844, dpr: 2, hash: '#/index' });

console.log('ERRORS', errors.length ? errors : 'none');
await browser.close();
server.close();
