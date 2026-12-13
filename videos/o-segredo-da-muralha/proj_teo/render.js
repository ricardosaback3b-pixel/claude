// node render.js <w> <h> <start> <end> <step> <outdir>
const { chromium } = require('playwright');
const fs = require('fs');
const TM = JSON.parse(fs.readFileSync(__dirname + '/times.json'));
(async () => {
  const [w, h, s, e, step, out] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('console', m => { if (m.type() === 'error') console.log('ERR', m.text()); });
  p.on('pageerror', m => console.log('PAGEERR', m.message));
  await p.goto(`http://127.0.0.1:8765/index.html?w=${w}&h=${h}`);
  await p.waitForFunction('window.__ready === true', null, { timeout: 120000 });
  const t0 = Date.now();
  for (let f = +s; f < Math.min(+e, TM.length); f += +step) {
    const fn = `${out}/f${String(f).padStart(5, '0')}.jpg`;
    if (fs.existsSync(fn)) continue;
    const d = await p.evaluate(([a, T]) => { window.renderAt(a, T); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, TM[f]);
    fs.writeFileSync(fn, Buffer.from(d.split(',')[1], 'base64'));
  }
  console.log('done', s, e, ((Date.now() - t0) / 1000).toFixed(1), 's');
  await b.close();
})();
