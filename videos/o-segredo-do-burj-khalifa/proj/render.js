// node render.js <w> <h> <start> <end> <step> <outdir>   (ou: node render.js <w> <h> snap t1,t2,... <outdir>)
const { chromium } = require('/home/claude/claude/skills/minecraft/kit/node_modules/playwright');
const fs = require('fs');
(async () => {
  const [w, h, s, e, step, out0] = process.argv.slice(2);
  const snap = s === 'snap'; const out = snap ? step : out0;
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('console', m => { if (m.type() === 'error') console.log('ERR', m.text()); });
  p.on('pageerror', m => console.log('PAGEERR', m.message));
  await p.goto(`http://127.0.0.1:8765/index.html?w=${w}&h=${h}`);
  await p.waitForFunction('window.__ready === true', null, { timeout: 120000 });
  const t0 = Date.now();
  const list = snap ? e.split(',').map(Number) : [];
  if (!snap) for (let f = +s; f < +e; f += +step) list.push(f / 30);
  for (const T of list) {
    const fn = snap ? `${out}/s_${T.toFixed(2)}.jpg` : `${out}/f${String(Math.round(T * 30)).padStart(5, '0')}.jpg`;
    if (!snap && fs.existsSync(fn)) continue;
    const d = await p.evaluate((a) => { window.renderAt(a, a); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, T);
    fs.writeFileSync(fn, Buffer.from(d.split(',')[1], 'base64'));
  }
  console.log('done', s, e, ((Date.now() - t0) / 1000).toFixed(1), 's', list.length);
  await b.close();
})();
