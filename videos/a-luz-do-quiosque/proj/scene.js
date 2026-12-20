// ======================= A LUZ DO QUIOSQUE (low-poly, fábrica @mundoemhistorias) =======================
const CAPS = SPEC.caps;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false });
renderer.setPixelRatio(1); renderer.setSize(RW, RH, false);
const scene = new THREE.Scene();
const FOG = 0x1b2440;
scene.background = new THREE.Color(FOG);
scene.fog = new THREE.Fog(FOG, 14, 48);
const camera = new THREE.PerspectiveCamera(55, RW / RH, 0.05, 120);

// ---------- textures
const T = {};
T.sand = tex(32, 32, (g) => { noise(g, 0, 0, 32, 32, 0xc9ae7e, .06); for (let k = 0; k < 40; k++) px(g, rnd() * 32 | 0, rnd() * 32 | 0, col(rnd() < .5 ? 0xa98f62 : 0xe0c895)); for (let k = 0; k < 5; k++) px(g, rnd() * 30 | 0, rnd() * 30 | 0, col(0xf2e6cc), 2, 1); });
T.wetsand = tex(32, 32, (g) => { noise(g, 0, 0, 32, 32, 0x8a7656, .06); for (let k = 0; k < 20; k++) px(g, rnd() * 32 | 0, rnd() * 32 | 0, col(0x6f5e43)); });
T.water = tex(32, 32, (g) => { noise(g, 0, 0, 32, 32, 0x1f4b6e, .07); for (let k = 0; k < 26; k++) { const x = rnd() * 28 | 0, y = rnd() * 32 | 0; px(g, x, y, col(0x3c7aa0), 4, 1); } for (let k = 0; k < 8; k++) px(g, rnd() * 30 | 0, rnd() * 32 | 0, col(0x8fc3dc), 2, 1); });
T.foam = tex(32, 8, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 32; x++) { const r = rnd(); if (r < .75 - y * .08) px(g, x, y, col(0xe8f2f6, .9 + rnd() * .1)); else g.clearRect(x, y, 1, 1); } });
T.wood = tex(32, 32, (g) => { for (let y = 0; y < 32; y++) { const b = [0x8a5a34, 0x7a4e2c, 0x956238, 0x815330][(y / 8) | 0]; for (let x = 0; x < 32; x++) px(g, x, y, col(b, .9 + rnd() * .14)); } for (let y = 7; y < 32; y += 8) for (let x = 0; x < 32; x++) px(g, x, y, col(0x4a2e18)); });
T.thatch = tex(32, 32, (g) => { for (let x = 0; x < 32; x++) for (let y = 0; y < 32; y++) px(g, x, y, col([0xc79a4a, 0xb08238, 0xd8ae5c, 0x9c7030][(x + (y >> 2)) % 4], .9 + rnd() * .15)); for (let y = 0; y < 32; y += 6) for (let x = 0; x < 32; x++) px(g, x, y, col(0x7a5420)); });
T.shell = tex(32, 32, (g) => { noise(g, 0, 0, 32, 32, 0x5b4a2c, .08); for (let y = 2; y < 32; y += 10) for (let x = (y % 20 ? 0 : 5); x < 32; x += 10) { px(g, x, y, col(0x7d6a3e), 8, 7); px(g, x + 1, y + 1, col(0x8f7a48), 6, 5); } });
T.skin = tex(16, 16, (g) => { noise(g, 0, 0, 16, 16, 0x6f7f5a, .08); for (let k = 0; k < 10; k++) px(g, rnd() * 15 | 0, rnd() * 15 | 0, col(0xb9b48a), 2, 1); });
T.babyshell = tex(16, 16, (g) => { noise(g, 0, 0, 16, 16, 0x3b3328, .1); for (let k = 0; k < 6; k++) px(g, rnd() * 14 | 0, rnd() * 14 | 0, col(0x52483a), 3, 2); });
T.sky = tex(16, 64, (g) => { const st = [0x0d1330, 0x121a3c, 0x182348, 0x1f2d56, 0x283a64, 0x33476e]; for (let y = 0; y < 64; y++) for (let x = 0; x < 16; x++) { const f = y / 63 * 5 + (((x + y) & 1) ? .3 : -.3); px(g, x, y, col(st[clamp(Math.round(f), 0, 5)])); } for (let k = 0; k < 28; k++) px(g, rnd() * 16 | 0, rnd() * 44 | 0, col(0xfff6d8, .7 + rnd() * .3)); });
T.signNina = tex(96, 20, (g) => { noise(g, 0, 0, 96, 20, 0x2f6e8a, .05); for (let i = 0; i < 96; i++) { px(g, i, 0, col(0xf2e2b0)); px(g, i, 19, col(0xf2e2b0)); } bitText(g, 'DA NINA', Math.round((96 - (7 * 12 - 2)) / 2), 3, 2, col(0xffe27a)); });
T.signPai = tex(96, 20, (g) => { noise(g, 0, 0, 96, 20, 0x8a3a2f, .05); for (let i = 0; i < 96; i++) { px(g, i, 0, col(0xf2e2b0)); px(g, i, 19, col(0xf2e2b0)); } bitText(g, 'QUIOSQUE', Math.round((96 - (8 * 12 - 2)) / 2), 3, 2, col(0xffe27a)); });

const M = {
  sand: lam({ map: T.sand }), wetsand: lam({ map: T.wetsand }), water: lam({ map: T.water, emissive: 0x06121f }), foam: basic({ map: T.foam, transparent: true, alphaTest: 0.4, color: 0xdfeaf2 }),
  wood: lam({ map: T.wood }), thatch: lam({ map: T.thatch }), sky: basic({ map: T.sky, fog: false }), moon: basic({ color: 0xfff6d6, fog: false }), moonGlow: basic({ color: 0xfff2c8, transparent: true, opacity: 0.18, fog: false, depthWrite: false }),
  glint: basic({ color: 0xfff1c0, transparent: true, opacity: 0.55, depthWrite: false }), bulbOn: basic({ color: 0xffe28a }), bulbOff: lam({ color: 0x4a4436 }), dark: lam({ color: 0x15110e }),
  palm: lam({ color: 0x7a5a3a }), leaf: lam({ color: 0x2f6b3a, side: THREE.DoubleSide }), white: lam({ color: 0xf0eadb }), red: lam({ color: 0xb03a2e }),
  signNina: lam({ map: T.signNina, emissive: 0x101010 }), signPai: lam({ map: T.signPai, emissive: 0x101010 }),
  shell: lam({ map: T.shell }), tskin: lam({ map: T.skin }), baby: lam({ map: T.babyshell, emissive: 0x0a0806 }), babyskin: lam({ color: 0x3a3a34, emissive: 0x0a0a08 }), eye: basic({ color: 0x050505 }),
  shirt: lam({ color: 0xf3c62f, emissive: 0x2a2000 }), shorts: lam({ color: 0x2f5fa8 }), skinN: lam({ color: 0x9a6542, emissive: 0x1a0e06 }), hair: lam({ color: 0x1c120c }), tie: lam({ color: 0xe0443a }), sandal: lam({ color: 0xe0443a }),
};

// ---------- lights
const hemi = new THREE.HemisphereLight(0x8aa0d8, 0x3a2e28, 1.25); scene.add(hemi);
const moonL = new THREE.DirectionalLight(0xc9d6ff, 1.25); moonL.position.set(4, 9, 20); scene.add(moonL);
const kioskL = new THREE.PointLight(0xffb85a, 26, 18, 1.6); kioskL.position.set(-3, 2.6, -5.2); scene.add(kioskL);

// ---------- world: sea at +z, kiosk at -z
plane(scene, 80, 26, M.sand, 0, 0, -9, -Math.PI / 2, 0, 80 / 2, 26 / 2, 40, 13);
plane(scene, 80, 3.2, M.wetsand, 0, 0.004, 5.4, -Math.PI / 2, 0, 80 / 2, 3.2 / 2, 40, 2);
const sea = plane(scene, 90, 70, M.water, 0, -0.03, 41.5, -Math.PI / 2, 0, 90 / 3, 70 / 3, 30, 20);
const foam = plane(scene, 80, 0.9, M.foam, 0, 0.02, 6.6, -Math.PI / 2, 0, 80 / 2, 1, 40, 1);
const foam2 = plane(scene, 80, 0.6, M.foam, 0, 0.015, 9.5, -Math.PI / 2, 0, 80 / 2, 1, 40, 1);
// sky dome as a big backdrop + moon over the sea
const skyBack = plane(scene, 200, 60, M.sky, 0, 22, 70, 0, Math.PI, 1, 1); 
const skyFront = plane(scene, 200, 60, M.sky, 0, 22, -40, 0, 0, 1, 1);
const skyL = plane(scene, 120, 60, M.sky, -60, 22, 15, 0, Math.PI / 2, 1, 1); const skyR = plane(scene, 120, 60, M.sky, 60, 22, 15, 0, -Math.PI / 2, 1, 1);
const moon = new THREE.Mesh(new THREE.CircleGeometry(2.2, 10), M.moon); moon.position.set(3, 10, 66); moon.rotation.y = Math.PI; scene.add(moon);
const glow = new THREE.Mesh(new THREE.CircleGeometry(4.2, 10), M.moonGlow); glow.position.set(3, 10, 66.2); glow.rotation.y = Math.PI; scene.add(glow);
const glints = [];
for (let i = 0; i < 26; i++) { const g = plane(scene, 0.5 + rnd() * 1.4, 0.12, M.glint, 3 + (rnd() - .5) * (1 + i * 0.12), 0.0, 10 + i * 2.1, -Math.PI / 2, 0); glints.push({ m: g, ph: rnd() * 6.28, x: g.position.x }); }
// palms
function palm(x, z, h, lean) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.z = lean; scene.add(g);
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.16 - i * 0.012, 0.19 - i * 0.012, h / 6, 5), M.palm); s.position.set(i * i * 0.02, h / 12 + i * h / 6, 0); g.add(s); }
  for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.4, 3), M.leaf); l.position.set(0.5 + Math.cos(k) * 0.9, h + 0.05, Math.sin(k * 1.05) * 0.9); l.rotation.set(Math.sin(k * 1.05) * 1.1, 0, -Math.cos(k) * 1.2 - 0.3); g.add(l); }
  return g;
}
palm(-8, -7, 5.2, 0.12); palm(3.5, -8.5, 4.6, -0.1); palm(9, -6, 5.6, -0.16); palm(-14, -5, 4.8, 0.2);
// dune grass tufts
for (let i = 0; i < 40; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.35 + rnd() * 0.3, 3), M.leaf); c.position.set(-18 + rnd() * 36, 0.18, -3.5 - rnd() * 6); scene.add(c); }

// ---------- kiosk at (-3, 0, -6)
const KX = -3, KZ = -6;
const kiosk = new THREE.Group(); kiosk.position.set(KX, 0, KZ); scene.add(kiosk);
for (const [dx, dz] of [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.2], [1.6, 1.2]]) box(kiosk, 0.18, 2.6, 0.18, M.wood, dx, 1.3, dz);
box(kiosk, 3.4, 1.0, 0.25, M.wood, 0, 0.5, 1.15); box(kiosk, 3.6, 0.1, 0.5, M.wood, 0, 1.05, 1.15);
box(kiosk, 3.4, 1.4, 0.15, M.wood, 0, 0.7, -1.2);
{ const r = new THREE.Mesh(new THREE.ConeGeometry(3.0, 1.4, 4), M.thatch); r.position.y = 3.25; r.rotation.y = Math.PI / 4; kiosk.add(r); }
const signP = plane(kiosk, 2.4, 0.5, M.signPai, 0, 2.35, 1.27); const signN = plane(kiosk, 2.4, 0.5, M.signNina, 0, 2.35, 1.28);
box(kiosk, 0.5, 0.35, 0.3, M.red, -0.9, 1.28, 1.15); box(kiosk, 0.3, 0.45, 0.3, M.white, 0.8, 1.32, 1.15);
// string of bulbs along the front + a lamp pole toward the sand
const bulbs = [];
for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 0), M.bulbOn); b.position.set(-1.6 + i * 0.4, 2.55 - 0.12 * Math.sin(i / 8 * Math.PI), 1.32); kiosk.add(b); bulbs.push(b); }
box(kiosk, 0.12, 3.4, 0.12, M.dark, 2.4, 1.7, 2.2);
const lampHead = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), M.bulbOn); lampHead.position.set(2.4, 3.45, 2.2); kiosk.add(lampHead); bulbs.push(lampHead);
const sw = box(kiosk, 0.14, 0.2, 0.06, M.white, 1.6, 1.3, 1.32); const swLever = box(kiosk, 0.04, 0.08, 0.05, M.red, 1.6, 1.33, 1.36);
// light cone on the sand
const pool = new THREE.Mesh(new THREE.CircleGeometry(3.6, 12), basic({ color: 0xffc46a, transparent: true, opacity: 0.22, depthWrite: false }));
pool.rotation.x = -Math.PI / 2; pool.position.set(KX + 0.6, 0.01, KZ + 2.6); scene.add(pool);

// ---------- nest
const nest = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.18, 7), M.sand); nest.position.set(1.0, 0.09, 1.2); scene.add(nest);

// ---------- turtles
const frustum = (parent, wt, wb, h, dz, mat, x, y, z) => { const geo = new THREE.CylinderGeometry(wt / Math.SQRT2, wb / Math.SQRT2, h, 6, 1); geo.scale(1, 1, dz); const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
function makeTurtle(shellMat, skinMat) {
  const g = new THREE.Group();
  frustum(g, 0.34, 0.62, 0.16, 1.25, shellMat, 0, 0.12, 0);
  frustum(g, 0.6, 0.66, 0.05, 1.22, skinMat, 0, 0.03, 0);
  const head = new THREE.Group(); head.position.set(0, 0.09, 0.42); g.add(head);
  box(head, 0.16, 0.12, 0.2, skinMat, 0, 0, 0.06);
  for (const s of [-1, 1]) box(head, 0.03, 0.03, 0.03, M.eye, s * 0.075, 0.025, 0.1);
  const fl = [];
  for (const [s, z, len] of [[-1, 0.22, 0.42], [1, 0.22, 0.42], [-1, -0.28, 0.2], [1, -0.28, 0.2]]) {
    const p = new THREE.Group(); p.position.set(s * 0.26, 0.05, z); g.add(p);
    box(p, len, 0.03, 0.13, skinMat, s * len / 2, 0, 0); p.userData = { s, front: z > 0 }; fl.push(p);
  }
  g.userData = { head, fl }; scene.add(g); return g;
}
const baby = makeTurtle(M.baby, M.babyskin); baby.scale.setScalar(0.32);
const big = makeTurtle(M.shell, M.tskin); big.scale.setScalar(2.3);
function paddle(tur, t, speed) {
  for (const p of tur.userData.fl) { const ph = t * speed * 6.28 + (p.userData.front ? 0 : Math.PI); p.rotation.y = p.userData.s * (0.5 * Math.sin(ph)); p.rotation.z = p.userData.s * 0.15 * Math.cos(ph); }
  tur.userData.head.rotation.y = 0.12 * Math.sin(t * 1.7);
}

// ---------- Nina (child = scale 1; adult = scale 1.45, same yellow shirt, red hair tie)
function makeNina() {
  const g = new THREE.Group(); scene.add(g);
  const legs = []; for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.09, 0.5, 0); g.add(l); box(l, 0.12, 0.22, 0.13, M.shorts, 0, -0.08, 0); box(l, 0.1, 0.3, 0.1, M.skinN, 0, -0.33, 0); box(l, 0.12, 0.04, 0.18, M.sandal, 0, -0.48, 0.03); legs.push(l); }
  const body = new THREE.Group(); body.position.y = 0.5; g.add(body);
  box(body, 0.34, 0.4, 0.2, M.shirt, 0, 0.22, 0);
  const arms = []; for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.22, 0.38, 0); body.add(a); box(a, 0.1, 0.14, 0.11, M.shirt, 0, -0.04, 0); box(a, 0.08, 0.3, 0.08, M.skinN, 0, -0.22, 0); arms.push(a); }
  const head = new THREE.Group(); head.position.y = 0.48; body.add(head);
  box(head, 0.26, 0.28, 0.24, M.skinN, 0, 0.14, 0);
  box(head, 0.29, 0.1, 0.27, M.hair, 0, 0.29, -0.01); box(head, 0.29, 0.22, 0.08, M.hair, 0, 0.17, -0.12);
  box(head, 0.06, 0.06, 0.06, M.tie, 0, 0.27, -0.17); box(head, 0.09, 0.22, 0.08, M.hair, 0, 0.12, -0.2);
  for (const s of [-1, 1]) box(head, 0.04, 0.05, 0.02, M.eye, s * 0.065, 0.15, 0.125);
  const mouth = box(head, 0.08, 0.02, 0.02, M.eye, 0, 0.06, 0.125);
  g.userData = { legs, arms, head, body, mouth }; return g;
}
const kid = makeNina(); const adult = makeNina(); adult.scale.setScalar(1.45);
function walk(n, t, amt) { const u = n.userData; for (let i = 0; i < 2; i++) { u.legs[i].rotation.x = amt * 0.7 * Math.sin(t * 9 + i * Math.PI); u.arms[i].rotation.x = -amt * 0.6 * Math.sin(t * 9 + i * Math.PI); } u.body.position.y = 0.5 + amt * 0.03 * Math.abs(Math.sin(t * 9)); }

// ---------- overlays
const hook = document.getElementById('hook'), card = document.getElementById('card'), cap = document.getElementById('cap');
const lab1 = document.getElementById('lab1'), lab2 = document.getElementById('lab2'), lab3 = document.getElementById('lab3');
const v3 = new THREE.Vector3();
function place(el, x, y, z, dy = 0) { v3.set(x, y, z).project(camera); el.style.left = ((v3.x + 1) / 2 * 1080) + 'px'; el.style.top = ((1 - v3.y) / 2 * 1920 + dy) + 'px'; }
const pop = (t, a) => { const k = clamp((t - a) / 0.22, 0, 1); return k < 1 ? 0.4 + 0.8 * k - 0.2 * Math.sin(k * Math.PI) * -1 : 1; };

// ---------- shots: [t0, camFrom, camTo, tgtFrom, tgtTo]
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SHOTS = [
  [0.00, V(-1.2, 0.9, -0.6), V(-0.8, 0.75, 0.4), V(0, 0.5, 4.2), V(0, 0.5, 3.6)],       // hook: big turtle rising from the surf toward camera
  [2.52, V(1.3, 0.25, 2.1), V(1.15, 0.22, 1.2), V(1.0, 0.1, 0.4), V(0.6, 0.1, -1.4)],     // baby out of nest, kiosk glowing ahead
  [4.40, V(5.2, 2.2, 3.4), V(4.6, 2.0, 2.4), V(0.0, 0.2, -1.0), V(-0.6, 0.2, -2.2)],      // wide: going the wrong way (sea behind)
  [6.10, V(0.6, 7.5, 7.5), V(0.4, 8.5, 6.0), V(-0.5, 0, -1.5), V(-0.5, 0, -1.0)],          // top: labels light vs moon
  [8.60, V(-1.0, 1.25, -2.1), V(-1.25, 1.15, -2.35), V(-1.9, 1.05, -4.3), V(-1.9, 1.0, -4.3)], // Nina close
  [10.58, V(1.6, 1.4, -1.2), V(0.9, 1.3, -1.8), V(-1.2, 1.2, -4.6), V(-1.4, 1.25, -4.8)],   // running to the switch
  [12.52, V(0.2, 0.3, 0.1), V(0.0, 0.28, -0.3), V(-0.4, 0.08, -1.9), V(-0.4, 0.08, -1.9)],  // dark: baby turns
  [14.06, V(-2.6, 1.6, -2.8), V(-2.2, 1.9, -3.6), V(0.4, 0.2, 4.5), V(0.6, 0.2, 6.2)],      // baby reaches the sea, Nina watching
  [16.10, V(0.0, 1.2, 8.0), V(0.0, 2.6, 9.5), V(2.0, 4.5, 60), V(2.0, 8.0, 60)],            // 25 years: sea + moon
  [20.38, V(-1.6, 1.7, -2.2), V(-2.1, 1.75, -2.7), V(-3.0, 1.7, -4.8), V(-3.0, 1.75, -4.8)], // adult Nina at the kiosk
  [22.06, V(0.4, 1.4, -1.0), V(-0.1, 1.5, -1.6), V(-1.4, 1.5, -4.7), V(-1.4, 1.4, -4.7)],    // she switches off
  [24.88, V(-3.5, 1.4, 0.2), V(-3.0, 1.2, 0.9), V(0.4, 0.5, 5.0), V(0.3, 0.5, 3.6)],         // big turtle out of the sea
  [27.70, V(-0.3, 2.3, -2.4), V(-0.2, 2.1, -2.0), V(0.2, 0.3, 2.2), V(0.2, 0.3, 2.0)],       // over her shoulder: right in front
  [28.90, V(0.5, 0.65, 4.2), V(0.35, 0.6, 3.8), V(0.1, 0.5, 2.0), V(0.1, 0.5, 2.0)],         // turtle face
  [30.66, V(2.6, 1.3, 2.9), V(3.4, 2.2, 4.4), V(0.1, 0.7, 0.4), V(0.1, 0.9, 0.2)],           // both, pull back with moon
];
const END = DUR;
const cp = new THREE.Vector3(), ct = new THREE.Vector3();

function renderAt(t) {
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  const s = SHOTS[i], t1 = i + 1 < SHOTS.length ? SHOTS[i + 1][0] : END, k = smooth(s[0], t1, t) * 0.85 + clamp((t - s[0]) / (t1 - s[0]), 0, 1) * 0.15;
  cp.lerpVectors(s[1], s[2], k); ct.lerpVectors(s[3], s[4], k);
  camera.position.copy(cp); camera.lookAt(ct);

  const eraB = t < 2.52 || t >= 16.1;
  // lights: era A on until 12.15; era B on 20.38..23.55, else off
  const on = eraB ? (t >= 20.38 && t < 23.55) : (t < 12.15);
  for (const b of bulbs) b.material = on ? M.bulbOn : M.bulbOff;
  kioskL.intensity = on ? 26 : 0; pool.visible = on;
  swLever.position.y = on ? 1.33 : 1.27;
  signP.visible = !eraB; signN.visible = eraB;

  // sea
  T.water.offset.set(t * 0.02, -t * 0.05);
  const wave = Math.sin(t * 1.1); foam.position.z = 6.4 + 0.8 * wave; foam2.position.z = 9.2 + 0.6 * Math.sin(t * 1.1 + 1.5);
  for (const g of glints) { g.m.position.x = g.x + 0.25 * Math.sin(t * 1.3 + g.ph); g.m.visible = Math.sin(t * 3 + g.ph) > -0.4; }
  // time-lapse moon in shot 8
  const tl = smooth(16.1, 20.3, t);
  moon.position.set(3 - 14 * tl * (t < 20.38 ? 1 : 0), 10 + 6 * Math.sin(tl * Math.PI) * (t < 20.38 ? 1 : 0), 66); glow.position.set(moon.position.x, moon.position.y, 66.2);

  // baby (era A only)
  baby.visible = !eraB && t < 16.0;
  if (baby.visible) {
    let x, z, yaw, y = 0;
    if (t < 3.2) { const e = smooth(2.52, 3.2, t); x = 1.0; z = 1.2; y = -0.06 + 0.12 * e; yaw = Math.PI; }
    else if (t < 12.6) { const e = clamp((t - 3.2) / (12.6 - 3.2), 0, 1); x = lerp(1.0, -0.4, e); z = lerp(1.0, -1.9, e); yaw = Math.PI + 0.45; }
    else if (t < 13.9) { const e = smooth(12.6, 13.9, t); x = -0.4; z = -1.9; yaw = Math.PI + 0.45 - e * (Math.PI + 0.45); }
    else { const e = clamp((t - 13.9) / (16.0 - 13.9), 0, 1); x = lerp(-0.4, 0.6, e); z = lerp(-1.9, 6.6, e); yaw = 0.1; }
    baby.position.set(x, y, z); baby.rotation.y = yaw; paddle(baby, t, 1.8);
    if (t > 15.3) baby.position.y = -0.06 * smooth(15.3, 16.0, t);
  }
  // big turtle (era B): emerging/crawling
  big.visible = eraB && (t < 2.52 || t >= 24.88);
  if (big.visible) {
    let z, y;
    if (t < 2.52) { const e = clamp(t / 2.52, 0, 1); z = lerp(7.6, 6.0, e); y = lerp(-0.25, 0, e); }
    else { const e = smooth(24.88, 28.6, t); z = lerp(8.0, 2.0, e); y = lerp(-0.3, 0, smooth(24.88, 26.2, t)); }
    big.position.set(0.1, y, z); big.rotation.y = Math.PI; paddle(big, t, t < 28.6 ? 0.9 : 0.35);
    big.userData.head.rotation.x = -0.15 * smooth(29, 30, t);
  }
  // kid Nina (era A)
  kid.visible = !eraB && t >= 8.6;
  if (kid.visible) {
    let x = -1.9, z = -4.3, ry = 0.5, w = 0;
    if (t >= 10.58 && t < 12.1) { const e = smooth(10.7, 12.0, t); x = lerp(-1.9, -1.4, e); z = lerp(-4.3, -4.6, e); ry = lerp(0.5, Math.PI * 0.9, smooth(10.6, 10.9, t)); w = 1; }
    else if (t >= 12.1 && t < 14.06) { x = -1.4; z = -4.6; ry = Math.PI * 0.9 - 2.2 * smooth(12.5, 13.2, t); }
    else if (t >= 14.06) { x = -1.2; z = -4.0; ry = 0.05; }
    kid.position.set(x, 0, z); kid.rotation.y = ry; walk(kid, t, w);
    const u = kid.userData; u.head.rotation.x = (t < 10.58) ? 0.45 : 0.05;
    if (t >= 11.7 && t < 12.3) u.arms[1].rotation.x = -1.4;
    if (t >= 14.06) { u.arms[0].rotation.x = -0.3; u.mouth.scale.x = 1.4; }
  }
  // adult Nina (era B)
  adult.visible = eraB && t >= 20.38;
  if (adult.visible) {
    let x = -3.0, z = -4.95, ry = 0, w = 0, crouch = 0;
    if (t >= 22.06 && t < 24.88) { x = -1.4; z = -4.6; ry = Math.PI * 0.95; if (t > 22.4 && t < 23.6) adult.userData.arms[1].rotation.x = -1.4; }
    else if (t >= 24.88) { const e = smooth(25.2, 27.4, t); x = lerp(-1.4, 0.1, e); z = lerp(-4.2, -0.2, e); ry = 0; w = (t > 25.2 && t < 27.4) ? 0.6 : 0; crouch = smooth(29.0, 30.6, t); }
    adult.position.set(x, -0.28 * crouch * 1.45, z); adult.rotation.y = ry; walk(adult, t, w);
    const u = adult.userData; u.legs.forEach(l => { if (crouch > 0) l.rotation.x = -1.1 * crouch; });
    u.head.rotation.x = 0.25 * crouch; u.mouth.scale.x = t > 30.6 ? 1.6 : 1;
    if (t > 30.6) { u.arms[0].rotation.x = -0.6; u.arms[1].rotation.x = -0.6; }
  }

  camera.updateMatrixWorld();
  renderer.render(scene, camera);

  // overlays
  hook.style.visibility = t < 2.52 ? 'visible' : 'hidden';
  hook.style.transform = `translateX(-50%) scale(${pop(t, 0)})`;
  card.style.visibility = (t >= 16.1 && t < 18.3) ? 'visible' : 'hidden';
  card.style.transform = `translate(-50%,-50%) scale(${pop(t, 16.1)})`;
  const showL = t >= 6.25 && t < 8.6;
  lab1.style.visibility = showL ? 'visible' : 'hidden'; lab2.style.visibility = (t >= 7.4 && t < 8.6) ? 'visible' : 'hidden';
  if (showL) { place(lab1, KX + 0.6, 3.0, KZ + 2.0, -40); place(lab2, 2.2, 0.0, 6.0, 0); }
  lab3.style.visibility = (t >= 22.6 && t < 24.88) ? 'visible' : 'hidden';
  let c = null; for (const x of CAPS) if (t >= x.t && t < x.e + 0.02) c = x;
  if (t < 2.52 || (t >= 16.1 && t < 18.3)) c = null;
  if (t >= 32.4) c = { txt: 'a nina tem certeza que sim' };
  cap.style.visibility = c ? 'visible' : 'hidden'; if (c) cap.textContent = c.txt;
}
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);
