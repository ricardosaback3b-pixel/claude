// node render.js <w> <h> <fps> <start> <end> <step> <outdir>   (renderiza quadros start..end-1 de step em step)
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [w, h, fps, s, e, step, out] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('console', m => { if (m.type() === 'error') console.log('ERR', m.text()); });
  p.on('pageerror', m => console.log('PAGEERR', m.message));
  await p.goto(`http://127.0.0.1:8765/index.html?w=${w}&h=${h}`);
  await p.waitForFunction('window.__ready === true', null, { timeout: 120000 });
  const t0 = Date.now();
  for (let f = +s; f < +e; f += +step) {
    if (fs.existsSync(`${out}/f${String(f).padStart(5, '0')}.jpg`)) continue;
    const d = await p.evaluate((t) => { window.renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, f / fps);
    fs.writeFileSync(`${out}/f${String(f).padStart(5, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
  }
  console.log('done', s, e, ((Date.now() - t0) / 1000).toFixed(1), 's');
  await b.close();
})();
