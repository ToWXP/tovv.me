// node render.mjs [names...] [--screens] [--draft] [--spp N] [--scale 0..1]
//   --screens : reuse the cached path-traced picture, only re-apply the screen textures from screens.json (seconds)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core'; import { comp } from './comp.mjs';
import { mkdirSync } from 'node:fs';
for (const dir of ['cache', 'prev', 'out']) mkdirSync(dir, { recursive: true });
const R = path.dirname(fileURLToPath(import.meta.url)), a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a.splice(i, 2)[1]; }, flag = k => { const i = a.indexOf('--' + k); if (i < 0) return false; a.splice(i, 1); return true; };
const draft = flag('draft'), only = flag('screens'), spp = +opt('spp', draft ? 48 : 420), scale = +opt('scale', draft ? 0.5 : 1);
const names = a.length ? a : ['uso', 'cisco', 'info', 'hero'], screens = JSON.parse(fs.readFileSync(R + '/screens.json')), suffix = draft ? '.draft' : '';
const mime = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.json': 'application/json' };
const srv = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u.startsWith('/post/')) { const w = fs.createWriteStream(path.join(R, 'cache', path.basename(u)), { flags: q.url.endsWith('?append') ? 'a' : 'w' }); q.pipe(w); w.on('finish', () => s.end('ok')); return; }
  const f = u.startsWith('/tex/') ? path.resolve(R, screens[u.slice(5)]) : path.join(R, u);
  fs.readFile(f, (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': mime[path.extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); s.end(e ? '' : d); });
}).listen(0, '127.0.0.1'); await new Promise(r => srv.once('listening', r)); const base = `http://127.0.0.1:${srv.address().port}`;
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu', '--force-color-profile=srgb'] });
try {
  if (names.includes('hero')) { const p = await b.newPage({ viewport: { width: 1024, height: 768 } }); await p.goto(base + '/hero-screen.html'); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: R + '/hero-screen.png' }); await p.close(); }
  for (const n of names) for (const job of only ? ['masks'] : ['beauty', 'masks']) {
    const p = await b.newPage(); p.setDefaultTimeout(0); p.on('console', m => console.log(' ', m.text().slice(0, 400))); p.on('pageerror', e => console.log('pageerror', e.stack));
    await p.goto(base + '/page.html'); await p.waitForFunction('window.ready');
    const sc = only ? JSON.parse(fs.readFileSync(`${R}/cache/${n}.json`)).scale : scale;
    const m = await p.evaluate(([j, n, sc, spp]) => j === 'beauty' ? window.beauty(n, sc, spp) : window.masks(n, sc, '/tex/' + n), [job, n, sc, spp]); console.log(n, job, JSON.stringify(m)); await p.close();
    if (job === 'masks') console.log(await comp(R, n, suffix));
  }
} finally { await b.close(); srv.close(); srv.closeAllConnections(); }
