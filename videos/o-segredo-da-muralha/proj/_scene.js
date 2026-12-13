
// ============================================================ O Segredo da Muralha (cena própria, texturas em código)
const fz = (x) => Math.round(2.6 * Math.sin(x / 5.5));
const TX0 = 11, TX1 = 14, TZ0 = fz(12) - 1, TZ1 = TZ0 + 3;      // torre 4x4
const R = 36;
function heightAt(i, j) {
  const dh = Math.hypot(i - 12.5, j - (TZ0 + 1.5));
  if (dh < 4.2) return 5;
  if (dh < 6.2) return 4;
  const d = Math.abs(j - fz(i) - .5) + (vnoise(i * .3, j * .3, 3) - .5) * 1.6;
  if (i >= -19 && i <= 10 && Math.abs(j - fz(i) - .5) < 2.6) return 3;
  if (i < -24 || i > 22) { return vnoise(i * .23 + 40, j * .23, 7) > .72 ? 1 : 0; }
  if (d < 3.4) return 3;
  if (d < 5.6) return 2;
  if (d < 8.2) return 1;
  if (d > 10 && vnoise(i * .23 + 40, j * .23, 7) > .72) return 1;
  return 0;
}
const HT = new Map();
const hAt = (i, j) => { const k = i * 1000 + j; if (!HT.has(k)) HT.set(k, (Math.abs(i) > R || Math.abs(j) > R) ? 0 : heightAt(i, j)); return HT.get(k); };
const grassCells = [], dirtCells = [];
for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) {
  const h = hAt(i, j); if (h < 1) continue;
  grassCells.push([i, h - .5, j]);
  const mn = Math.min(hAt(i + 1, j), hAt(i - 1, j), hAt(i, j + 1), hAt(i, j - 1));
  for (let k = h - 1; k >= 1; k--) if (mn < k) dirtCells.push([i, k - .5, j]);
}
staticInst(boxGeo, MAT_GRASS, grassCells);
staticInst(boxGeo, MAT_DIRT, dirtCells);
const farTex = texGrassTop.clone(); farTex.wrapS = farTex.wrapT = THREE.RepeatWrapping; farTex.repeat.set(2400, 2400); farTex.needsUpdate = true;
const field = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), lam(farTex));
field.rotation.x = -Math.PI / 2; field.receiveShadow = true; scene.add(field);

const onWall = (x, z) => (x >= -19.5 && x <= 10.5 && z > fz(Math.round(x)) - .7 && z < fz(Math.round(x)) + 1.7) || (x > TX0 - .7 && x < TX1 + .7 && z > TZ0 - .7 && z < TZ1 + .7);
const POT_X = -1, POT_Z = fz(-1) + 5;
const nearPot = (x, z) => Math.abs(x - POT_X) < 2.2 && Math.abs(z - POT_Z) < 2.2;

// árvores
const trunks = [], leaves = [], farTrunks = [], farLeaves = [];
function oak(x, z, base, h, tl, ll) {
  for (let k = 0; k < h; k++) tl.push([x, base + k + .5, z]);
  const top = base + h, occ = new Set();
  const put = (a, y, b) => { const key = a + ',' + y + ',' + b; if (occ.has(key)) return; occ.add(key); ll.push([a, y + .5, b]); };
  for (let y = top - 2; y <= top - 1; y++) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
    if (a === 0 && b === 0) continue;
    if (Math.abs(a) === 2 && Math.abs(b) === 2 && rnd() < .6) continue;
    put(x + a, y, z + b);
  }
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (a === 0 && b === 0) continue; if (Math.abs(a) + Math.abs(b) === 2 && rnd() < .35) continue; put(x + a, top, z + b); }
  put(x, top, z); put(x, top + 1, z); put(x + 1, top + 1, z); put(x - 1, top + 1, z); put(x, top + 1, z + 1); put(x, top + 1, z - 1);
}
for (const [x, z] of [[-14, -9], [18, 8], [-24, 7], [20, -6]]) oak(x, z, hAt(x, z), 4 + (Math.abs(x) % 2), trunks, leaves);
for (let n = 0; n < 46; n++) {
  const a = rnd() * Math.PI * 2, r = 50 + rnd() * 110;
  const x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r);
  oak(x, z, 0, 4 + Math.floor(rnd() * 3), farTrunks, farLeaves);
}
const bushes = [];
for (let n = 0; n < 30; n++) { const a = rnd() * Math.PI * 2, r = 30 + rnd() * 20; const x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r); if (onWall(x, z) || nearPot(x, z)) continue; bushes.push([x, hAt(x, z) + .5, z]); }
staticInst(boxGeo, MAT_LOG, trunks);
staticInst(boxGeo, MAT_LEAF, leaves.concat(bushes));
staticInst(boxGeo, MAT_LOG, farTrunks, { cast: false });
staticInst(boxGeo, MAT_LEAF_FAR, farLeaves, { cast: false });

function crossGeo(sz) {
  const g1 = new THREE.PlaneGeometry(sz, sz); g1.rotateY(Math.PI / 4); g1.translate(0, sz / 2, 0);
  const g2 = new THREE.PlaneGeometry(sz, sz); g2.rotateY(-Math.PI / 4); g2.translate(0, sz / 2, 0);
  const pos = [], uv = [], nor = [], idx = [];
  [g1, g2].forEach((g, gi) => { const p = g.attributes.position.array, u = g.attributes.uv.array; for (let i = 0; i < p.length / 3; i++) { pos.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); uv.push(u[i * 2], u[i * 2 + 1]); nor.push(0, 1, 0); } g.index.array.forEach((x) => idx.push(x + gi * 4)); });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}
const tufts = [];
for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) {
  if (rnd() > .36) continue;
  const x = i + (rnd() - .5) * .7, z = j + (rnd() - .5) * .7;
  if (onWall(x, z) || nearPot(x, z)) continue;
  tufts.push([x, hAt(i, j), z, .75 + rnd() * .45, rnd() * Math.PI]);
}
const crossG = crossGeo(1);
staticInst(crossG, lam(tuftTex, { alphaTest: .35, side: THREE.DoubleSide }), tufts, { cast: false });
const flowers = [[], [], []];
for (let n = 0; n < 90; n++) {
  const x = Math.round(-22 + rnd() * 40), z = Math.round(-12 + rnd() * 24);
  if (onWall(x, z) || nearPot(x, z)) continue;
  flowers[n % 3].push([x + (rnd() - .5) * .3, hAt(x, z), z + (rnd() - .5) * .3, .62 + rnd() * .18, rnd() * Math.PI]);
}
[texPoppy, texDand, texBlue].forEach((tx, k) => staticInst(crossG, lam(tx, { alphaTest: .35, side: THREE.DoubleSide }), flowers[k], { cast: false }));

// ------------------------------------------------------------ texturas novas
const RAM = ['#a5774c', '#9a6d44', '#b0835a', '#8e6440'].map(C);
const texRam = makeTex((x, y) => { const band = Math.floor(y / 4) % 2 ? .9 : 1.04; return mul(pick(RAM), band * (y % 4 === 3 ? .85 : 1) * (.94 + rnd() * .1)); });
const texBrick = makeTex((x, y) => {
  const row = Math.floor(y / 4), off = row % 2 ? 4 : 0;
  if (y % 4 === 3 || (x + off) % 8 === 7) return mul(C('#5d5a55'), .9 + rnd() * .15);
  return mul(pick(['#7f7c78', '#8a8782', '#74716d', '#93908a'].map(C)), .92 + rnd() * .12);
});
const texMortar = makeTex(() => mul(pick(['#f3ead2', '#ece0c0', '#fbf4e2'].map(C)), .95 + rnd() * .08));
const texSoup = makeTex(() => mul(pick(['#fffaf0', '#f4ecd8', '#ffffff', '#efe4c8'].map(C)), .97 + rnd() * .05));
const MAT_RAM = lam(texRam), MAT_BRICK = lam(texBrick);
const MAT_MORTAR = lam(texMortar, { emissive: new THREE.Color(0xffe9a8), emissiveMap: texMortar, emissiveIntensity: 0 });
const MAT_SOUP = lam(texSoup, { emissive: new THREE.Color(0xfff3d0), emissiveMap: texSoup, emissiveIntensity: .25 });
const MAT_GLASS2 = lam(texGlass, { transparent: true, depthWrite: false, emissive: new THREE.Color(0xffa63c), emissiveMap: texGlass, emissiveIntensity: 0 });

// ------------------------------------------------------------ blocos com intervalos [entra, sai, modo]
const blocks = [];
const add = (type, x, y, z, o = {}) => { const b = Object.assign({ type, x, y, z, iv: [], D: .2, h0: 2.4, sq: .22, spin: (rnd() - .5) * .9, hs: 1, yo: 0 }, o); blocks.push(b); return b; };
const sched = (list, t0, t1) => list.forEach((b, i) => { b._t = t0 + (t1 - t0) * (list.length < 2 ? 0 : i / (list.length - 1)) + (rnd() - .5) * .02; });
const XW0 = -19, XW1 = 10;
const G = 3;   // chão da muralha
// HOOK: muralha pronta aparece e é rebobinada. BUILD 2 reconstrói os mesmos blocos.
const REW0 = 1.85, REW1 = 2.30;
const finalWall = [];
const MORT = .16;
for (let x = XW0; x <= XW1; x++) for (const dz of [0, 1]) {
  const z = fz(x) + dz;
  for (let L = 0; L <= 1; L++) finalWall.push(add('cobble', x, G + L, z, { L }));
  for (let L = 2; L <= 4; L++) {
    finalWall.push(add('mortar', x, G + L, z, { L, hs: MORT, mort: 1 }));
    finalWall.push(add('brick', x, G + L + MORT, z, { L, hs: 1 - MORT }));
  }
  if ((x & 1) === 0) {
    finalWall.push(add('mortar', x, G + 5, z, { L: 5, hs: MORT, mort: 1 }));
    finalWall.push(add('brick', x, G + 5 + MORT, z, { L: 5, hs: 1 - MORT }));
  }
}
// torre (chão 5)
const TG = 5, tower = [];
for (let L = 0; L <= 7; L++) for (let x = TX0; x <= TX1; x++) for (let z = TZ0; z <= TZ1; z++) {
  const edge = x === TX0 || x === TX1 || z === TZ0 || z === TZ1;
  if (!edge && L < 7) continue;
  const win = L === 5 && ((x === TX0 + 1 || x === TX0 + 2) && (z === TZ0 || z === TZ1) || (z === TZ0 + 1 || z === TZ0 + 2) && (x === TX0 || x === TX1));
  tower.push(add(win ? 'glass' : L < 3 ? 'cobble' : 'brick', x, TG + L, z, { L }));
}
for (const [x, z] of [[TX0, TZ0], [TX1, TZ0], [TX0, TZ1], [TX1, TZ1], [TX0 + 1, TZ0], [TX1, TZ0 + 2], [TX0, TZ1 - 2]]) tower.push(add('brick', x, TG + 8, z, { L: 8 }));
const towerTop = add('cobble', (TX0 + TX1) / 2, TG + 8, (TZ0 + TZ1) / 2, { L: 8, D: .24, h0: 6, sq: .4, spin: 0, slam: 1 });
tower.push(towerTop);
// intervalo do gancho: todos prontos, rebobinados de cima para baixo
const hookSet = finalWall.concat(tower);
const maxL = 9;
hookSet.forEach((b) => { b.iv.push([-9, REW0 + (REW1 - REW0) * (1 - b.L / maxL) * .85 + rnd() * .05, 'rew']); });
// BUILD 2: pedra (13.5–16.4), tijolo+argamassa escura (16.4–19.4), ameias (19.4–20.3)
const bySweep = (l) => l.sort((a, b) => (a.x - b.x) || (a.z - b.z));
const stoneL = (L) => bySweep(finalWall.filter((b) => b.type === 'cobble' && b.L === L));
sched(stoneL(0), 13.55, 15.0); sched(stoneL(1), 14.9, 16.35);
for (const [L, t0, t1] of [[2, 16.3, 17.4], [3, 17.3, 18.4], [4, 18.3, 19.4], [5, 19.35, 20.25]]) {
  const l = bySweep(finalWall.filter((b) => b.type === 'brick' && b.L === L)); sched(l, t0, t1);
}
finalWall.forEach((b) => { if (b.type !== 'mortar') b.iv.push([b._t, null]); });
// argamassa (cal + arroz) entra entre os tijolos de 23.0 a 24.9, a partir da panela
const morts = finalWall.filter((b) => b.mort).sort((a, b) => Math.abs(a.x - POT_X) - Math.abs(b.x - POT_X) || a.L - b.L);
sched(morts, 23.0, 24.9);
morts.forEach((b) => { Object.assign(b, { h0: .9, D: .16, sq: .1 }); b.iv.push([b._t, null]); });
// visão em corte: fileira da frente some no meio (25.6) e volta (30.3)
finalWall.forEach((b) => {
  if (b.z === fz(b.x) + 1 && b.x >= -5 && b.x <= 4 && b.L >= 2) {
    const last = b.iv[b.iv.length - 1];
    const tc = 25.6 + (b.x + 5) * .03, tr = 30.3 + (b.x + 5) * .025;
    last[1] = tc; last[2] = 'shrink'; b.iv.push([tr, null]);
  }
});
// torre: 33.7–35.8, último bloco 36.0
const T_SLAM = 36.0;
const tw = tower.filter((b) => !b.slam).sort((a, b) => a.L - b.L || Math.atan2(a.z - TZ0 - 1.5, a.x - TX0 - 1.5) - Math.atan2(b.z - TZ0 - 1.5, b.x - TX0 - 1.5));
sched(tw, 33.7, 35.75);
tw.forEach((b) => b.iv.push([b._t, null]));
towerTop.iv.push([T_SLAM, null]);
// BUILD 1: terra socada (3 camadas), chuva esfarela as beiradas, resto rebobina
const earth = [];
for (let L = 0; L <= 2; L++) for (let x = XW0; x <= XW1; x++) for (const dz of [0, 1]) earth.push(add('ram', x, G + L, fz(x) + dz, { L, h0: 3, sq: .3 }));
[[0, 7.25, 8.45], [1, 8.4, 9.6], [2, 9.55, 10.75]].forEach(([L, t0, t1]) => sched(bySweep(earth.filter((b) => b.L === L)), t0, t1));
earth.forEach((b) => {
  const crumble = (b.L === 2 && hash2(b.x, b.z, 9) < .75) || (b.L === 1 && hash2(b.x, b.z, 4) < .3) || (b.x <= XW0 + 1 || b.x >= XW1 - 1) && b.L > 0;
  if (crumble) b.iv.push([b._t, 11.75 + hash2(b.x, b.L, 2) * 1.1, 'crumble']);
  else b.iv.push([b._t, 13.1 + (1 - b.L / 3) * .25 + rnd() * .05, 'rew']);
});
// panela de pedra com sopa de arroz (22.55) até 30.6
const pot = [];
const PG = hAt(POT_X, POT_Z);
for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) {
  if (a === 0 && c === 0) { pot.push(add('soup', POT_X, PG + 1, POT_Z, { hs: .8 })); pot.push(add('cobble', POT_X, PG, POT_Z)); continue; }
  pot.push(add('cobble', POT_X + a, PG, POT_Z + c)); pot.push(add('cobble', POT_X + a, PG + 1, POT_Z + c));
}
sched(pot.sort((p, q) => p.y - q.y || (p.type === 'soup') - (q.type === 'soup')), 22.45, 22.95);
pot.forEach((b) => b.iv.push([b._t, 30.7 + rnd() * .2, 'shrink']));

const TYPES = { cobble: MAT_COBBLE, brick: MAT_BRICK, mortar: MAT_MORTAR, glass: MAT_GLASS2, ram: MAT_RAM, soup: MAT_SOUP };
const build = {};
for (const [k, mat] of Object.entries(TYPES)) {
  const list = blocks.filter((b) => b.type === k); list.forEach((b, i) => { b.i = i; });
  const im = new THREE.InstancedMesh(boxGeo, mat, Math.max(1, list.length));
  im.castShadow = k !== 'glass'; im.receiveShadow = true; im.frustumCulled = false; scene.add(im);
  build[k] = im;
}
function blockMatrix(b, t) {
  let I = null;
  for (const iv of b.iv) { const tin = iv[0], tout = iv[1]; const outDur = iv[2] === 'crumble' ? .9 : iv[2] === 'rew' ? .32 : .25; if (t >= tin - b.D && (tout == null || t < tout + outDur)) { I = iv; break; } }
  if (!I) return ZERO;
  const [T, TO, mode] = I;
  let yOff = 0, sy = 1, sxz = 1, rot = 0, rx = 0, dx = 0;
  if (t < T) { const p = (t - (T - b.D)) / b.D; yOff = b.h0 * (1 - p * p); const sc = .5 + .5 * p; sy = sxz = sc; rot = (1 - p) * (1 - p) * b.spin; }
  else if (TO != null && t >= TO) {
    if (mode === 'rew') { const p = (t - TO) / .32; yOff = 7 * p * p; sy = sxz = 1 - .6 * p; rot = p * b.spin * 2; }
    else if (mode === 'crumble') { const p = (t - TO) / .9; yOff = -3.5 * p * p; dx = (hash2(b.x, b.L, 5) - .5) * 2.4 * p; sy = sxz = Math.max(.001, 1 - p); rot = p * 2.5 * (b.spin + .4); rx = p * 2; }
    else { const p = (t - TO) / .25; sy = sxz = Math.max(.001, 1 - p); }
  } else {
    const v = t - T;
    yOff = v < .16 ? (b.sq > .3 ? .06 : .2) * Math.sin(Math.PI * v / .16) * b.hs : 0;
    const sq = b.sq * Math.exp(-v * 15) * Math.cos(v * 36);
    sy = 1 - sq; sxz = 1 + sq * .45;
  }
  const h = b.hs * sy;
  q4.setFromEuler(e4.set(rot * .4 + rx, rot, 0));
  return m4.compose(v4.set(b.x + dx, b.y + yOff + .5 * h, b.z), q4, s4.set(sxz, h, sxz));
}

// ------------------------------------------------------------ chuva, poeira, bolhas, fumaça
const NR = 520, rain = new THREE.InstancedMesh(boxGeo, new THREE.MeshBasicMaterial({ color: 0x6f9ee8, transparent: true, opacity: .75 }), NR);
rain.frustumCulled = false; scene.add(rain);
const rainOn = (t) => Math.max(smooth(11.1, 11.4, t) * (1 - smooth(13.1, 13.35, t)), smooth(26.9, 27.2, t) * (1 - smooth(30.2, 30.5, t)));
const NDUST = 40, dust = [];
for (let i = 0; i < NDUST; i++) dust.push({ a: i / NDUST * Math.PI * 2 + (rnd() - .5) * .5, r0: .5 + rnd() * .4, y0: rnd() * .5, v: 2.4 + rnd() * 4, u: .6 + rnd() * 2.6, s: .22 + rnd() * .22, life: .55 + rnd() * .35, spin: (rnd() - .5) * 8 });
const dustMesh = new THREE.InstancedMesh(boxGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), NDUST);
{ const cc = new THREE.Color(); dust.forEach((d, i) => dustMesh.setColorAt(i, cc.set(pick(['#d9d6d0', '#bdb8b0', '#efece6', '#a8a39b'])))); }
dustMesh.frustumCulled = false; scene.add(dustMesh);
const NB = 14, bub = new THREE.InstancedMesh(boxGeo, MAT_SOUP, NB); bub.frustumCulled = false; scene.add(bub);
const NSMOKE = 16, smoke = [];
for (let i = 0; i < NSMOKE; i++) {
  const m = new THREE.Mesh(boxGeo, new THREE.MeshLambertMaterial({ color: 0xcccccc, transparent: true, opacity: 0, depthWrite: false }));
  m.userData = { ph: rnd() * 6.28, sz: .35 + rnd() * .15, rx: rnd() * 3, ry: rnd() * 3 }; scene.add(m); smoke.push(m);
}
const SMOKE_A = new THREE.Color(0x777777), SMOKE_B = new THREE.Color(0xdddddd);
const TOP = new THREE.Vector3((TX0 + TX1) / 2, TG + 9, (TZ0 + TZ1) / 2);

// ------------------------------------------------------------ câmera em planos (cortes secos)
const wz = (x) => fz(x) + .5;
const SH = [
  [0.0, -35, -15, 18, 17, 34, 30, -2, 6.5, 0],
  [1.0, 150, 175, 14, 15, 34, 30, 8, 7, 1],
  [2.35, 10, 25, 50, 48, 50, 46, -4, 3, 0],
  [4.6, 70, 85, 20, 18, 40, 36, -4, 3.5, 0],
  [7.05, -30, -15, 28, 26, 32, 28, -5, 4, 0],
  [9.0, 35, 50, 16, 15, 22, 20, -3, 4.5, wz(-3)],
  [11.1, -10, -4, 14, 13, 20, 18, -6, 5, wz(-6)],
  [12.1, 70, 80, 14, 13, 21, 19, -11, 4.5, wz(-11)],
  [12.75, 8, 14, 28, 28, 40, 38, -4, 4, 0],
  [13.45, -50, -26, 26, 24, 34, 30, -4, 3.8, 0],
  [16.45, 18, 40, 18, 17, 26, 24, -4, 5.2, 0],
  [18.4, 100, 122, 34, 32, 32, 30, -2, 6, 0],
  [20.5, 4, 0, 6, 5, 9, 7, -3, G + 2.4, fz(-3) + 1.5],
  [22.55, -24, -6, 22, 20, 20, 16.5, -2, 4.4, 2.5],
  [25.45, 14, 24, 10, 9, 12, 10, 0, 5.6, wz(0)],
  [28.0, -28, -40, 15, 14, 17, 16, 2, 5.5, wz(2)],
  [30.65, 40, 70, 30, 28, 46, 42, -2, 5, 0],
  [33.55, 140, 165, 20, 18, 30, 26, 12.5, 8, TZ0 + 1.5],
  [36.6, -60, -36, 22, 21, 50, 46, -2, 5, 0],
  [39.0, 200, 216, 12, 12, 34, 32, 8, 7, 0],
  [40.75, -30, 0, 22, 20, 40, 44, 2, 7, 0],
];
function shotAt(t) { let k = 0; for (let i = 0; i < SH.length; i++) if (t >= SH[i][0]) k = i; const s = SH[k], t1 = k + 1 < SH.length ? SH[k + 1][0] : DUR; return { s, p: clamp((t - s[0]) / (t1 - s[0]), 0, 1) }; }
const shakeAt = (t) => { let a = 0; for (const [t0, amp, k] of [[T_SLAM, .35, 12], [40.8, .45, 10], [11.8, .12, 6], [12.2, .12, 6]]) { const d = t - t0; if (d > 0) a += amp * Math.exp(-d * k); } return a; };

// luz: céu, chuva e pôr do sol
const C_TOP = new THREE.Color(0x5b93f0), C_HOR = new THREE.Color(0xb9d3f8), R_TOP = new THREE.Color(0x56616f), R_HOR = new THREE.Color(0x9aa3ad), S_TOP = new THREE.Color(0x3d3b7a), S_HOR = new THREE.Color(0xffa05a);
const tc1 = new THREE.Color(), tc2 = new THREE.Color();

window.renderAt = function renderAt(t) {
  t = clamp(t, 0, DUR);
  for (const b of blocks) build[b.type].setMatrixAt(b.i, blockMatrix(b, t));
  for (const k in build) build[k].instanceMatrix.needsUpdate = true;
  const rn = rainOn(t), ss = smooth(36.4, 38.5, t);
  tc1.copy(C_TOP).lerp(R_TOP, rn * .8).lerp(S_TOP, ss * .75); tc2.copy(C_HOR).lerp(R_HOR, rn * .8).lerp(S_HOR, ss * .8);
  sky.material.uniforms.top.value.copy(tc1); sky.material.uniforms.hor.value.copy(tc2);
  scene.fog.color.copy(tc2); scene.background.copy(tc2);
  hemi.intensity = 2.05 * (1 - .35 * rn) * (1 - .4 * ss); sun.intensity = 1.45 * (1 - .7 * rn) * (1 - .3 * ss);
  sun.color.setHex(0xfff3df).lerp(new THREE.Color(0xff9a50), ss);
  sun.position.set(lerp(-22, -40, ss), lerp(46, 18, ss), 30);
  // argamassa brilha na revelação
  MAT_MORTAR.emissiveIntensity = .9 * smooth(23.0, 23.6, t) * (1 - smooth(31.0, 32.0, t)) + .25 * smooth(25.4, 25.9, t) * (1 - smooth(30.0, 31.0, t)) * (.6 + .4 * Math.sin(t * 6));
  MAT_GLASS2.emissiveIntensity = 1.3 * smooth(37.6, 38.4, t);
  // chuva
  for (let i = 0; i < NR; i++) {
    if (rn <= 0) { rain.setMatrixAt(i, ZERO); continue; }
    const hx = hash2(i, 1, 11), hz = hash2(i, 2, 11), hp = hash2(i, 3, 11);
    const cx = t < 20 ? -4 : 1;
    const y = 26 - ((t * 24 + hp * 26) % 26);
    rain.setMatrixAt(i, m4.compose(v4.set(cx - 22 + hx * 44, y + 2, -12 + hz * 26), q4.identity(), s4.set(.07, .75 * rn, .07)));
  }
  rain.instanceMatrix.needsUpdate = true;
  // poeira do último bloco da torre
  const ad = t - T_SLAM;
  dust.forEach((d, i) => {
    if (ad < 0 || ad > d.life) { dustMesh.setMatrixAt(i, ZERO); return; }
    const k = 5, hd = d.v * (1 - Math.exp(-k * ad)) / k, y = TOP.y - 1 + d.y0 + d.u * ad - 2.6 * ad * ad, s = d.s * (1 - Math.pow(ad / d.life, 1.8));
    q4.setFromEuler(e4.set(d.spin * ad, d.spin * ad * .7, 0));
    dustMesh.setMatrixAt(i, m4.compose(v4.set(TOP.x + Math.cos(d.a) * (hd + d.r0), y, TOP.z + Math.sin(d.a) * (hd + d.r0)), q4, s4.set(s, s, s)));
  });
  dustMesh.instanceMatrix.needsUpdate = true;
  // bolhas da sopa
  for (let i = 0; i < NB; i++) {
    const on = t > 22.9 && t < 30.6, a = ((t * .9 + hash2(i, 7, 3)) % 1);
    if (!on) { bub.setMatrixAt(i, ZERO); continue; }
    const s = .16 * Math.sin(Math.PI * a);
    bub.setMatrixAt(i, m4.compose(v4.set(POT_X - .35 + hash2(i, 8, 3) * .7, PG + 1.8 + a * .8, POT_Z - .35 + hash2(i, 9, 3) * .7), q4.identity(), s4.set(s, s, s)));
  }
  bub.instanceMatrix.needsUpdate = true;
  // fumaça de sinal da torre (contínua depois do último bloco)
  smoke.forEach((m, i) => {
    const life = 2.6, a0 = t - (T_SLAM + .15) - i * (life / NSMOKE);
    if (a0 < 0) { m.visible = false; return; }
    const a = a0 % life; m.visible = true;
    m.position.set(TOP.x + .5 * a * a + .25 * Math.sin(u(m).ph + a * 2.6), TOP.y + .3 + 2.6 * a, TOP.z + .2 * Math.sin(u(m).ph * 1.3 + a * 2.1));
    m.scale.setScalar(u(m).sz + .6 * Math.min(1, a / 1.2));
    m.rotation.set(u(m).rx + a * .9, u(m).ry + a * .6, 0);
    m.material.opacity = .9 * smooth(0, .1, a) * (1 - smooth(life * .5, life, a));
    m.material.color.copy(SMOKE_A).lerp(SMOKE_B, clamp(a / 1.4, 0, 1));
  });
  clouds.position.set(t * 1.7, 0, 0);
  // câmera
  let { s, p } = shotAt(t); const e = easeIO(p);
  const az = lerp(s[1], s[2], e) * D2R, el = lerp(s[3], s[4], e) * D2R, dist = lerp(s[5], s[6], e);
  const lift = dist >= 28 ? 2.6 : dist >= 18 ? 1.3 : 0; s = s.slice(); s[8] += lift;
  const sh = shakeAt(t), sx = sh * Math.sin(t * 71), sy = sh * Math.cos(t * 83);
  camera.position.set(s[7] + dist * Math.cos(el) * Math.sin(az) + sx, s[8] + dist * Math.sin(el) + sy, s[9] + dist * Math.cos(el) * Math.cos(az));
  camera.lookAt(s[7] + sx * .6, s[8] + sy * .6, s[9]);
  camera.updateMatrixWorld();
  sky.position.copy(camera.position);
  renderer.render(scene, camera);
  return true;
};
const u = (m) => m.userData;
window.__ready = true;
