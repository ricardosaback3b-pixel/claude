//@@LAJE
const LY = 3.0, laje = new THREE.Group(); laje.position.set(0, LY, -8.6); scene.add(laje);
box(scene, 150, .1, 60, M.dark, 0, -.08, 0);
const mPar = lam({ color: 0xe2d4b0 }), mPiso = lam({ color: 0x9a6a50 });
box(laje, 5.3, 0.04, 5.9, mPiso, 0, 0.02, 0);
for (const [w, d, x, z] of [[5.4, 0.14, 0, -2.93], [0.14, 6, -2.63, 0], [0.14, 6, 2.63, 0]]) box(laje, w, 0.55, d, mPar, x, 0.27, z);
box(laje, 5.4, 0.22, 0.14, mPar, 0, 0.11, 2.93);
box(laje, 2.3, 0.09, 0.5, M.wood, 0, 0.375, 1.6); box(laje, 0.1, 0.36, 0.42, M.wood, -0.95, 0.18, 1.6); box(laje, 0.1, 0.36, 0.42, M.wood, 0.95, 0.18, 1.6);
const mPot = lam({ color: 0xb5532e }), mLeaf = lam({ color: 0x3f8a3a });
for (const x of [-2.1, 2.1]) { box(laje, 0.4, 0.36, 0.4, mPot, x, 0.2, 0.9); box(laje, 0.55, 0.45, 0.55, mLeaf, x, 0.6, 0.9, 0, 0.6, 0); box(laje, 0.35, 0.35, 0.35, mLeaf, x, 0.95, 0.9, 0, 0.2, 0); }
// varal de luzinhas
for (const x of [-2.5, 2.5]) box(laje, 0.07, 2.1, 0.07, M.pole, x, 1.05, -2.6);
const LUZ = [0xffd98a, 0xff8a6a, 0x8ae0ff, 0xb8ff8a].map(c => basic({ color: c }));
for (let i = 0; i <= 12; i++) { const k = i / 12, y = 2.05 - 0.45 * Math.sin(k * Math.PI); box(laje, 0.09, 0.12, 0.09, LUZ[i % 4], -2.5 + 5 * k, y, -2.6); }
for (let i = 0; i < 12; i++) { const k = (i + .5) / 12, y = 2.12 - 0.45 * Math.sin(k * Math.PI); box(laje, 0.44, 0.02, 0.02, M.dark, -2.5 + 5 * k, y, -2.6, 0, 0, -Math.cos(k * Math.PI) * 0.28); }
//@@FOGOS
const Ls = SPEC.L, T0 = i => Ls[i].s;
const TB = T0(1) + (T0(2) - T0(1)) * 0.80, TM = T0(10) + 0.35;   // estouro do ano passado / meia-noite deste ano
[[-0.5, -5, 11, -26, 0], [-0.15, 4.5, 14, -28, 1], [0.35, -1, 15, -30, 2], [0.8, 6, 10, -26, 3], [1.2, -5.5, 14, -28, 5], [1.65, 2, 12, -27, 4], [2.1, -2.5, 11.5, -29, 1], [2.45, 4, 14, -27, 0]].forEach(b => addBurst(b[0], b[1], b[2], b[3], FWC[b[4]], 3.8, 150));
addBurst(TB, 1, 8, -14, 0xffffff, 4.0, 120);
for (let i = 0; i < 34; i++) { const t0 = TM + i * 0.24 + rnd() * 0.1; const N = i % 2 === 0 || t0 > T0(12) - 1.2; addBurst(t0, (N ? 0 : 0) - 8 + rnd() * 16 + (t0 < T0(11) && N ? 4 : 0), 11 + rnd() * 5, N ? -26 - rnd() * 4 : 16 + rnd() * 6, FWC[i % 6], 3.4 + rnd() * 1.2, 140); }
//@@RESTO
// ---------- Téo + Pipoca com o Téo (dono, 27/12/2026)
const FULL = Number(document.getElementById('root').dataset.duration);
const $ = id => document.getElementById(id), show = (el, on) => el.style.visibility = on ? 'visible' : 'hidden';
const pop = (t, a) => { const k = clamp((t - a) / 0.22, 0, 1); return k >= 1 ? 1 : 1 + 3.2 * Math.pow(k - 1, 3) + 2.2 * Math.pow(k - 1, 2); };
dog.scale.setScalar(0.66);
const DS = 0.66;
const lant2 = new THREE.SpotLight(0xfff4d0, 0, 9, 0.5, 0.5, 1.0); scene.add(lant2, lant2.target);
const fillL = new THREE.PointLight(0xffe2c0, 0, 7, 1.4); scene.add(fillL);
TEO.head.position.y = .655; TEO.g.scale.setScalar(.72);
const lantT = box(TEO.armR, 0.12, 0.12, 0.3, M.phone, 0, -0.72, 0.1), lantV = box(TEO.armR, 0.1, 0.1, 0.03, M.bulb, 0, -0.72, 0.26); lantT.rotation.x = lantV.rotation.x = 0;
const papel = box(TEO.armR, 0.42, 0.5, 0.02, basic({ color: 0xfffbe8 }), 0, -0.85, 0.12); for (let i = 0; i < 3; i++) box(papel, 0.3, 0.04, 0.03, i ? M.dark : M.collar, 0, 0.13 - i * 0.12, 0);
// faísca das caixinhas de luz
const FA = NB.map(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(40 * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffe27a, size: 3, sizeAttenuation: false })); p.frustumCulled = false; scene.add(p); return p; });
NB.forEach(p => { p.userData.arms.forEach(a => a.children.filter(m => m.material === M.boxF).forEach(m => m.visible = false)); p.userData.cx = box(p.userData.body, 0.2, 0.16, 0.16, M.boxF, 0, 0.2, 0.26); });
// porta aberta dos vizinhos
const abre = new THREE.Group(); scene.add(abre); box(abre, 0.8, 1.75, 0.02, M.winOn, 0, 0.9, 0.12); box(abre, 0.05, 1.75, 0.75, M.door, -0.42, 0.9, 0.45);

const S = { hook: 0, rua: T0(1), bum: TB, corre: T0(3) - 0.05, busca: T0(4) - .05, vi: T0(5) - .05, carro: T0(5) + 1.15, ouv: T0(6) - .1, susto: T0(6) + (T0(7) - T0(6)) * .50, ideia: T0(7) - .1, bilhete: T0(7) + 1.0, p1: T0(8) - .1, depois: Ls[8].e + .12, viz: T0(9) + 1.05, meia: T0(10) - .1, quieto: T0(11) - .15, colo: T0(12) - .15 };
const PD = (S.depois - S.p1) / 3; S.p2 = S.p1 + PD; S.p3 = S.p2 + PD;
const ORD = Object.entries(S).sort((a, b) => a[1] - b[1]);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PORTAS = { p1: ['n7', 0, '12 CASAS'], p2: ['n3', 1, '23 CASAS'], p3: ['n8', 3, '32 CASAS'] };
const dd = k => DOORS[PORTAS[k][0]];
const SZ = -7.0;   // banco da laje
const CAM = {
  hook: [V(.55, LY + 1.0, -3.55), V(.35, LY + 1.0, -3.85), V(0, LY + 1.02, SZ), V(0, LY + 1.0, SZ)],
  rua: [V(1.8, 1.0, 1.0), V(1.3, 1.0, .5), V(2.0, 1.45, -4.2), V(1.9, 1.3, -4.2)],
  busca: [V(-22.9, 1.0, .5), V(-23.7, 1.0, .7), V(-19.7, .95, 3.5), V(-20.5, .95, 3.5)],
  vi: [V(-30.2, .85, 5.6), V(-29.9, .8, 5.4), V(-27.75, .66, 4.05), V(-27.8, .62, 4.0)],
  carro: [V(-28.0, .3, 4.7), V(-28.0, .27, 4.0), V(-28.0, .3, 2.2), V(-28.0, .27, 2.2)],
  ouv: [V(-27.45, .95, 7.1), V(-27.45, .9, 6.9), V(-27.3, .72, 4.0), V(-27.3, .72, 4.0)],
  susto: [V(-27.3, .85, 6.9), V(-27.3, .82, 6.55), V(-27.3, .68, 4.1), V(-27.32, .68, 4.1)],
  ideia: [V(1.2, 1.2, .1), V(1.1, 1.2, -.3), V(.75, 1.02, -3.9), V(.75, 1.02, -3.9)],
  bilhete: [V(1.05, 1.3, .2), V(1.0, 1.3, .1), V(.9, 1.62, -3.9), V(.9, 1.62, -3.9)],
  depois: [V(.2, 1.9, 5.2), V(.1, 1.8, 4.5), V(0, 2.2, -5), V(0, 2.35, -5)],
  viz: [V(-1.0, 1.35, -.2), V(-1.25, 1.35, -.6), V(-1.47, 1.2, -3.9), V(-1.47, 1.2, -3.9)],
  meia: [V(7.0, 1.5, 2.6), V(7.0, 2.0, 3.2), V(7.1, 2.6, -3.5), V(6.2, 6.2, -14)],
  quieto: [V(0, LY + 1.35, -10.4), V(0, LY + 1.25, -9.9), V(0, LY + 2.2, 0), V(0, LY + 2.35, 0)],
  colo: [V(-.42, LY + .84, -5.25), V(.15, LY + 1.0, -3.35), V(-.47, LY + .8, SZ), V(.1, LY + 1.0, SZ)],
};
const POSE = { neutro: [0, -.06, 0, .06], acena: [0, -.06, -2.8, .4], aponta: [0, .08, -1.5, -.1], abre: [-.4, -.75, -.4, .75], cabeca: [-2.5, -.6, -2.5, .6], ideia: [0, -.06, -3.0, .12], colo: [-.75, .05, -.75, -.05], lanterna: [0, .08, -1.35, -.05], papel: [0, .08, -1.45, .25], ceu: [-.5, .05, -2.3, -.25], toca: [0, .08, -1.7, 0] };
function teoAt(t, x, y, z, ry, pose, expr, o = {}) {
  const A = POSE[pose]; TEO.g.visible = true; TEO.g.position.set(x, y, z); TEO.g.rotation.y = ry;
  TEO.armL.rotation.set(A[0], 0, A[1]); TEO.armR.rotation.set(A[2], 0, A[3] + (pose === 'acena' ? .22 * Math.sin(t * 11) : 0));
  const w = o.anda || 0; TEO.legL.rotation.x = o.senta ? -1.5 : w * .6 * Math.sin(t * 9); TEO.legR.rotation.x = o.senta ? -1.5 : -w * .6 * Math.sin(t * 9); if (w) TEO.armL.rotation.x = -w * .5 * Math.sin(t * 9);
  TEO.body.position.y = .72 + .01 * Math.sin(t * 3); TEO.body.rotation.x = o.inclina || 0;
  const fala = SPEC.boca[Math.floor(t * 30)] || 0; TEO.mFace.map = TEO.FACES[expr + (expr === 'chocado' ? 0 : fala)];
  TEO.head.rotation.set(o.olha || 0, o.vira || 0, .04 * Math.sin(t * 1.7));
}
function caioAt(x, y, z, ry, feliz) { caio.visible = true; caio.position.set(x, y, z); caio.rotation.y = ry; caio.userData.smile.forEach(s => s.visible = feliz); caio.userData.mouth.scale.x = feliz ? 1.4 : 1; }
function dogAt(x, y, z, ry, m, t, amt = 1) { dog.visible = true; dog.position.set(x, y, z); dog.rotation.y = ry; dogPose(dog, t, m, amt); }
function trioLaje(t, final) {   // banco da laje: Pipoca no colo do Caio, Téo do lado
  caioAt(-.42, LY - .03, SZ, .12, true); sitP(caio); caio.userData.arms.forEach((a, i) => a.rotation.set(-1.0, 0, i ? -.35 : .35)); caio.userData.head.rotation.x = -.18;
  dogAt(-.5, LY + .44, SZ + .3, .2, 'sit', t, 1.2); dog.scale.setScalar(.54); dog.userData.head.rotation.x = .3; dog.userData.legs.forEach((l, i) => { if (i < 2) l.rotation.x = .35; });
  const ac = final && t > S.colo + 2.6;
  teoAt(t, .42, LY - .1, SZ, -.12, ac ? 'acena' : t < S.rua || final ? 'neutro' : 'ceu', 'feliz', { senta: 1, olha: ac ? 0 : -.12, vira: 0 });
}
const LIX = 8.0;
function corridaX(t) { return lerp(1.5, -22, clamp((t - S.bum - .25) / (S.busca - S.bum - .25), 0, 1)); }

const caps = [];   // legendas de até 3 palavras, no tempo da voz
{ // texto do roteiro (não da transcrição), repartido pelo tamanho das palavras; vírgula e ponto contam como pausa
  for (const l of SPEC.L) { const ws = l.texto.split(' '), peso = w => w.replace(/[.,!:]/g, '').length + 1.5 + (/[.!:]$/.test(w) ? 5 : /,$/.test(w) ? 2.5 : 0); const tot = ws.reduce((x, w) => x + peso(w), 0) - 5; let p = 0, g = [], g0 = 0;
    const fecha = () => { if (g.length) caps.push({ t: l.s + (l.e - l.s) * g0 / tot, e: l.s + (l.e - l.s) * p / tot + .25, txt: g.join(' ').toLowerCase().replace(/[.,!:]/g, '').replace('caio', 'Caio').replace('pipoca', 'Pipoca') }); g = []; g0 = p; };
    const MIUDA = /^(o|a|e|é|do|de|um|em|que|nem|os|as)$/i;
    for (const w of ws) { g.push(w); p += peso(w); if (/[.,!:]$/.test(w)) { fecha(); continue; }
      if (g.length === 3 || g.join(' ').length > 13) { const sobra = g.length > 1 && MIUDA.test(w) ? g.pop() : null; if (sobra) p -= peso(sobra); fecha(); if (sobra) { g.push(sobra); p += peso(sobra); } } } fecha(); } }
for (let i = 0; i + 1 < caps.length; i++) caps[i].e = Math.min(caps[i + 1].t, caps[i].e);

function renderAt(t) {
  let i = 0; while (i + 1 < ORD.length && t >= ORD[i + 1][1]) i++;
  const [n, a] = ORD[i], b = i + 1 < ORD.length ? ORD[i + 1][1] : FULL, u = clamp((t - a) / (b - a), 0, 1), k = u * .5 + smooth(0, 1, u) * .5;
  const day = ['ideia', 'bilhete', 'p1', 'p2', 'p3'].includes(n), porta = PORTAS[n];
  // luz
  scene.background.copy(day ? DAY : NIGHT); scene.fog.color.copy(day ? DAY : NIGHT); skyM.map = day ? T.day : T.night; window.STARS.visible = !day;
  hemi.intensity = day ? 2.2 : 1.6; hemi.color.setHex(day ? 0xdfeeff : 0x9db0e4); hemi.groundColor.setHex(day ? 0x8a7a5a : 0x4a3e38);
  moonL.color.setHex(day ? 0xfff0d0 : 0xc9d6ff); moonL.intensity = day ? 2 : 1.25; lampLs.forEach(l => l.intensity = day ? 0 : 10);
  for (const w of WIN) w.m.material = day ? M.winDay : (w.on ? M.winOn : M.winOff);
  updBursts(t);
  for (const x of BURSTS) if ((x.t0 < S.rua && t >= S.rua) || (x.t0 === TB && t >= S.corre)) x.pts.visible = x.tr.visible = false;
  // zera
  resetP(caio); [caio, dog, phone, beam, abre, papel, lantT, lantV, TEO.g].forEach(o => o.visible = false); phoneL.intensity = lant2.intensity = fillL.intensity = 0; RINGS.forEach(r => r.visible = false);
  dog.scale.setScalar(DS);
  NB.forEach(p => { p.visible = false; resetP(p); p.userData.cx.visible = false; }); FA.forEach(f => f.visible = false);
  // câmera
  let c = CAM[n]; const cp = V(0, 0, 0), ct = V(0, 0, 0);
  if (n === 'colo') { const q = smooth(.28, .62, u) * .92 + u * .08; cp.lerpVectors(c[0], c[1], q); ct.lerpVectors(c[2], c[3], q); }
  else if (c) { cp.lerpVectors(c[0], c[1], k); ct.lerpVectors(c[2], c[3], k); }
  if (porta) { const d = dd(n), lado = 1; cp.set(d.x + lado * (1.9 - .2 * k), 1.45, d.z + 4.1 - .25 * k); ct.set(d.x + lado * .1, .98, d.z + .8); }

  if (n === 'hook' || n === 'colo') { trioLaje(t, n === 'colo'); fillL.position.set(0, LY + 1.6, -4.6); fillL.intensity = 5; }
  if (n === 'quieto') { trioLaje(t, false); fillL.position.set(.2, LY + 1.9, -9.4); fillL.intensity = 5; }
  for (const h of CASAS) h.visible = !['vi', 'carro', 'ouv', 'susto'].includes(n);
  if (n === 'rua' || n === 'bum') {
    const f = n === 'bum', dt = t - S.bum;
    fillL.position.set(1.6, 2, -1.6); fillL.intensity = 5;
    caioAt(1.15, .16, -4.35, .15, !f); teoAt(t, 2.55, .16, -4.35, -.15, f ? (dt < .8 ? 'cabeca' : 'abre') : 'neutro', f ? 'chocado' : 'feliz', { olha: f ? 0 : -.15 });
    if (f) { caio.userData.arms.forEach(x => x.rotation.x = dt < .5 ? -2.4 : -1.5); caio.userData.mouth.scale.set(.7, 3, 1); if (dt > .5) { caio.rotation.y = -.9; TEO.g.rotation.y = -1.0; } }
    else caio.userData.head.rotation.x = -.15;
    if (!f || dt < .22) { dogAt(1.8, .16, -3.75, .1, 'sit', t, .6); if (f) { dog.position.y += .35 * Math.sin(dt / .22 * Math.PI); dog.userData.ears.forEach((e, j) => e.rotation.z = (j ? 1 : -1) * 1.3); } }
    else { const q = (dt - .22) / .95; dogAt(1.8 - 4.2 * q, .16 * (1 - q), -3.75 + 2.3 * q, -Math.PI / 2 + .45, 'run', t); }
    if (f) { const cc = CAM.rua; cp.copy(cc[1]); ct.copy(cc[3]); ct.x -= .45 * smooth(.3, 1.1, dt); const am = .07 * Math.max(0, 1 - dt / .5); cp.x += am * Math.sin(t * 90); cp.y += am * Math.cos(t * 77); }
  }
  if (n === 'corre') { const x = lerp(-3, -19.5, u); dogAt(x, 0, 0, -Math.PI / 2, 'run', t); dog.userData.head.rotation.x = .05; cp.set(x - 2.0, .55, 1.15); ct.set(x + .1, .5, -.1); fillL.position.set(x - 1.5, 1.6, 1.2); fillL.intensity = 6; }
  if (n === 'busca') {
    const x = lerp(-19.4, -20.3, u); fillL.position.set(-22.2, 1.7, 1.6); fillL.intensity = 5;
    teoAt(t, x - .35, .16, 3.4, -Math.PI / 2 - .4, 'lanterna', 'desconf', { anda: 1, vira: .35 * Math.sin(t * 3) }); lantT.visible = lantV.visible = true;
    caioAt(x + .62, .16, 3.75, -Math.PI / 2 - .4, false); walkP(caio, t, 1); caio.userData.head.rotation.y = -.35 * Math.sin(t * 3.4);
    lant2.position.set(x - .6, .85, 3.0); lant2.target.position.set(x - 3.2, 0, 1.6 + Math.sin(t * 3) * .5); lant2.intensity = 25;
  }
  if (n === 'vi' || n === 'carro') {
    dogAt(-28, 0, 2.45, 0, 'hide', t); dog.userData.head.rotation.x = -.05; dog.scale.setScalar(.72);
    lant2.position.set(-27.8, .5, n === 'vi' ? 3.5 : 4.4); lant2.target.position.set(-28, .22, 2.3); lant2.intensity = n === 'vi' ? 8 : 3.2;
    if (n === 'vi') { fillL.position.set(-29.0, 1.5, 5.3); fillL.intensity = 8;
      teoAt(t, -27.5, -.2, 4.35, Math.PI + .75, 'lanterna', 'chocado', { senta: 1, inclina: .12, vira: .95 }); TEO.legL.rotation.x = TEO.legR.rotation.x = -1.35; lantT.visible = lantV.visible = true; }
  }
  if (n === 'ouv' || n === 'susto') {
    fillL.position.set(-26.7, 1.7, 5.9); fillL.intensity = 6;
    caioAt(-27.64, -.17, 4.02, .1, n === 'ouv' && false); sitP(caio); caio.userData.arms.forEach((x, j) => x.rotation.set(-1.0, 0, j ? -.35 : .35)); caio.userData.head.rotation.x = .12;
    dogAt(-27.72, .3, 4.32, .1, 'sit', t, 0); dog.scale.setScalar(.54); dog.userData.head.rotation.x = .55; dog.userData.ears.forEach((e, j) => { e.rotation.z = (j ? 1 : -1) * (.35 + (n === 'ouv' ? .25 * Math.max(0, Math.sin(t * 8)) : .1)); }); dog.position.x += .008 * Math.sin(t * 60);
    teoAt(t, -26.93, -.24, 4.02, -.1, 'neutro', 'desconf', { senta: 1, vira: n === 'ouv' ? 0 : -.5 });
    TEO.armL.rotation.set(-.9, 0, -.45); TEO.armR.rotation.set(-.5, 0, 0);
    RINGS.forEach((r, j) => { r.visible = true; const ph = ((t - S.ouv) * 1.2 + j / RINGS.length) % 1; r.position.set(lerp(-28.75, -27.98, ph), .72, 4.5); r.rotation.set(0, 0, 0); r.scale.setScalar(1.7 - ph * 1.15); r.material.opacity = .85 * Math.sin(ph * Math.PI); });
  }
  if (n === 'ideia' || n === 'bilhete') {
    const v = n === 'ideia'; papel.visible = !v;
    teoAt(t, 1.15, .16 + (v ? Math.max(0, Math.sin((t - S.ideia) * 9)) * .1 : 0), -3.9, -.05, v ? 'ideia' : 'papel', 'feliz'); papel.rotation.x = 1.45;
    caioAt(.2, .16, -3.95, .25, true); caio.userData.head.rotation.y = .5; dogAt(.62, .16, -3.45, .1, 'sit', t, 1);
  }
  if (porta) {
    const d = dd(n), l = 1, NBp = NB[porta[1]];
    abre.visible = true; abre.position.set(d.x, 0, d.z); abre.scale.x = l;
    NBp.visible = true; NBp.position.set(d.x, .16, d.z + .4); NBp.rotation.y = l * .25; NBp.scale.setScalar(1.3); NBp.userData.smile.forEach(s => s.visible = u > .35); NBp.userData.mouth.scale.x = u > .35 ? 1.4 : 1; NBp.userData.arms[1].rotation.x = NBp.userData.arms[0].rotation.x = u > .35 ? -1.2 : 0;
    teoAt(t, d.x - l * .62, .16, d.z + 1.0, Math.PI - l * .75 * -1, 'papel', 'feliz', { vira: 0 }); TEO.g.rotation.y = l * 1.35; papel.visible = true; papel.rotation.x = 1.45;
    caioAt(d.x + l * .72, .16, d.z + 1.15, -l * 1.9, true); caio.userData.arms[0].rotation.x = -.6; dogAt(d.x + l * .12, .16, d.z + 1.35, l * .3, 'sit', t, 1);
  }
  if (['depois', 'viz', 'meia'].includes(n)) {
    trioLaje(t, false);
    NB.forEach((p, j) => { p.visible = true; p.scale.setScalar(1.42); p.position.set(NBX[j], .16, -3.9); p.rotation.y = -NBX[j] * .12; const q = p.userData; q.cx.visible = true; q.arms.forEach((x, s) => x.rotation.set(-1.05, 0, s ? -.3 : .3)); q.smile.forEach(s => s.visible = true); q.mouth.scale.x = 1.4; q.head.rotation.x = n === 'meia' ? -.4 : 0;
      if (n !== 'depois') { FA[j].visible = true; const pa = FA[j].geometry.attributes.position; for (let m = 0; m < 40; m++) { const ph = (t * 1.6 + m * .137) % 1, an = m * 2.4; pa.setXYZ(m, p.position.x + Math.cos(an) * .42 * ph, 1.27 + ph * .5 - ph * ph * .42, p.position.z + .38 + Math.sin(an) * .2 * ph); } pa.needsUpdate = true; } });
    if (n === 'viz') { fillL.position.set(-1.4, 2.2, -1.6); fillL.intensity = 7; } else { fillL.position.set(0, 2.4, -1.4); fillL.intensity = 8; }
    if (n === 'meia') { NB.forEach((p, j) => { if (j > 1) { p.position.set(5.6 + (j - 2) * 1.0 - .3, .16, -3.7); } FA[j].visible = false; }); }
  }
  camera.position.copy(cp); camera.lookAt(ct); camera.updateMatrixWorld(); renderer.render(scene, camera);

  // textos
  show($('hook'), n === 'hook'); $('hook').style.transform = 'translateX(-50%)'; $('hook').style.top = '250px';
  const cd = n === 'rua' && t < S.rua + 1.05 ? ['1 ANO<br>ANTES', S.rua] : t >= S.depois && t < T0(9) + .25 ? ['1 ANO<br>DEPOIS', S.depois] : null;
  show($('card'), !!cd); $('card').style.top = '420px'; if (cd) { if ($('card').innerHTML !== cd[0]) $('card').innerHTML = cd[0]; $('card').style.transform = `translate(-50%,-50%) scale(${pop(t, cd[1])})`; }
  $('flash').style.opacity = t >= S.bum && t < S.bum + .3 ? (1 - (t - S.bum) / .3) * .9 : 0;
  let lt = null;
  if (n === 'rua' && !cd) lt = ['00:00', '#ff6a5a', S.rua + 1.05];
  if (n === 'bum') lt = ['BUM!', '#ff4a3a', S.bum];
  if (n === 'corre') { const q = 1 + Math.min(2, Math.floor(u * 3)); lt = [q + (q > 1 ? ' QUADRAS' : ' QUADRA'), '#fff21a', S.corre + (q - 1) * (b - a) / 3]; }
  if (n === 'busca') lt = ['02:00', '#cfe0ff', S.busca];
  if (n === 'ouv') lt = ['ELE OUVE MUITO MAIS', '#fff21a', S.ouv];
  if (porta) lt = [porta[2], '#fff21a', a];
  if (n === 'viz') lt = ['LUZ SEM ESTOURO', '#fff21a', S.viz];
  if (n === 'quieto') lt = ['0 ESTOUROS', '#7aff6a', S.quieto];
  const el = $('labTop'); show(el, !!lt); el.style.top = '360px';
  if (lt) { if (el.textContent !== lt[0]) el.textContent = lt[0]; el.style.color = el.style.borderColor = lt[1]; el.style.fontSize = lt[0] === 'BUM!' ? '130px' : '66px'; el.style.transform = `translateX(-50%) scale(${pop(t, lt[2])})`; }
  show($('note'), n === 'bilhete'); $('note').style.top = '290px'; $('note').style.transform = `translateX(-50%) rotate(-3deg) scale(${pop(t, S.bilhete)})`;
  let cc = null; if (n !== 'hook' && !(cd && n === 'depois')) for (const x of caps) if (t >= x.t && t < x.e) cc = x;
  show($('cap'), !!cc); $('cap').style.fontSize = '66px'; $('cap').style.top = '1330px'; if (cc) $('cap').textContent = cc.txt;
}
window.renderAt = renderAt; window.S = S; window.FULL = FULL; window.caps = caps;
document.fonts.load('700 60px Inter').then(() => { renderAt(0); window.READY = 1; });
