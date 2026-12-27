GL[':'] = ['.....', '..#..', '..#..', '.....', '..#..', '..#..', '.....'];
// ======================= A VIRADA DO PIPOCA =======================
const CAPS = SPEC.caps;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false });
renderer.setPixelRatio(1); renderer.setSize(RW, RH, false);
const scene = new THREE.Scene();
const NIGHT = new THREE.Color(0x151b33), DAY = new THREE.Color(0x9cc8ee);
scene.background = NIGHT.clone();
scene.fog = new THREE.Fog(0x151b33, 16, 60);
const camera = new THREE.PerspectiveCamera(55, RW / RH, 0.05, 160);

// ---------- textures
const T = {};
T.asph = tex(32, 32, (g) => { noise(g, 0, 0, 32, 32, 0x3a3a40, .08); for (let k = 0; k < 30; k++) px(g, rnd() * 32 | 0, rnd() * 32 | 0, col(rnd() < .5 ? 0x2c2c31 : 0x4a4a52)); });
T.walk = tex(32, 32, (g) => { noise(g, 0, 0, 32, 32, 0x9c968a, .05); for (let i = 0; i < 32; i++) { px(g, i, 15, col(0x77726a)); px(g, 15, i, col(0x77726a)); px(g, i, 31, col(0x77726a)); px(g, 31, i, col(0x77726a)); } });
T.grass = tex(32, 32, (g) => { noise(g, 0, 0, 32, 32, 0x4f7a3a, .1); for (let k = 0; k < 40; k++) px(g, rnd() * 32 | 0, rnd() * 32 | 0, col(0x6a9a48)); });
T.roofT = tex(32, 32, (g) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) px(g, x, y, col(((y >> 2) & 1) ? 0xa8442e : 0xb85236, .9 + rnd() * .14)); });
T.night = tex(16, 64, (g) => { const st = [0x0a0f26, 0x0e1530, 0x131b3a, 0x182243, 0x1e2a4c, 0x253256]; for (let y = 0; y < 64; y++) for (let x = 0; x < 16; x++) { const f = y / 63 * 5 + (((x + y) & 1) ? .3 : -.3); px(g, x, y, col(st[clamp(Math.round(f), 0, 5)])); } for (let k = 0; k < 30; k++) px(g, rnd() * 16 | 0, rnd() * 44 | 0, col(0xfff6d8, .6 + rnd() * .4)); });
T.day = tex(16, 64, (g) => { const st = [0x5f9fd8, 0x6eaade, 0x7db5e4, 0x8dc0ea, 0x9ecbee, 0xb2d6f2]; for (let y = 0; y < 64; y++) for (let x = 0; x < 16; x++) { const f = y / 63 * 5 + (((x + y) & 1) ? .3 : -.3); px(g, x, y, col(st[clamp(Math.round(f), 0, 5)])); } for (let k = 0; k < 4; k++) { const x = rnd() * 10 | 0, y = 6 + rnd() * 30 | 0; px(g, x, y, col(0xf4f8fc), 6, 2); px(g, x + 1, y - 1, col(0xf4f8fc), 3, 1); } });
T.clock = tex(48, 16, (g) => { px(g, 0, 0, '#111', 48, 16); bitText(g, '00:00', 10, 4, 1, col(0xff3a2a)); });
T.tag = tex(64, 24, (g) => { px(g, 0, 0, col(0xe8b830), 64, 24); px(g, 0, 0, col(0xb88a18), 64, 1); px(g, 0, 23, col(0xb88a18), 64, 1); bitText(g, 'PIPOCA', 14, 3, 1, col(0x3a2a08)); bitText(g, 'LIGUE CAIO', 2, 13, 1, col(0x3a2a08)); });
T.sky = T.night;

const WALLS = [0xe8c87a, 0x9fd0c0, 0xe89a7a, 0xd6d0f0, 0xf2e6c8, 0x9cc0e8, 0xf0b8c8, 0xc8e09a];
const M = {
  asph: lam({ map: T.asph }), walk: lam({ map: T.walk }), grass: lam({ map: T.grass }), roof: lam({ map: T.roofT }), line: lam({ color: 0xe8e0c0 }),
  sky: basic({ map: T.night, fog: false }), winOn: basic({ color: 0xffd98a }), winOff: lam({ color: 0x2a3550 }), winDay: lam({ color: 0x5f86b8, emissive: 0x0c1830 }),
  door: lam({ color: 0x6a4428 }), frame: lam({ color: 0xf2efe6 }), dark: lam({ color: 0x1a1a1e }), pole: lam({ color: 0x3a3e46 }), bulb: basic({ color: 0xfff0b8 }),
  clock: basic({ map: T.clock }), tag: basic({ map: T.tag }), rail: lam({ color: 0xf0f0f0 }),
  dog: lam({ color: 0xd08a3c }), dogL: lam({ color: 0xf2d6a6 }), dogE: lam({ color: 0x9c5a24 }), nose: basic({ color: 0x141010 }), eye: basic({ color: 0x050505 }), shine: basic({ color: 0xffffff }), collar: lam({ color: 0xd8302a }),
  shirt: lam({ color: 0x3aa65a, emissive: 0x062010 }), shorts: lam({ color: 0x2f4f9a }), skinC: lam({ color: 0xa8714a, emissive: 0x1a0e06 }), hair: lam({ color: 0x1a120c }), shoe: lam({ color: 0xf0f0f0 }),
  phone: lam({ color: 0x202024 }), boxF: lam({ color: 0xffd24a, emissive: 0x2a2000 }), wood: lam({ color: 0x8a5a34 }),
  ring: basic({ color: 0xfff21a, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, fog: false }),
  eyeG: basic({ color: 0x050505 }),
  cone: basic({ color: 0xfff6c8, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }),
};
const carCols = [0xc8342c, 0x2c6cc8, 0xe8e8e8, 0x3a8a4a];

// ---------- lights
const hemi = new THREE.HemisphereLight(0x8aa0d8, 0x3a2e28, 1.15); scene.add(hemi);
const moonL = new THREE.DirectionalLight(0xc9d6ff, 1.0); moonL.position.set(6, 12, 10); scene.add(moonL);
const fwL = new THREE.PointLight(0xffffff, 0, 60, 1.2); fwL.position.set(0, 12, 2); scene.add(fwL);
const phoneL = new THREE.SpotLight(0xfff4d0, 0, 8, 0.45, 0.4, 1.2); scene.add(phoneL); scene.add(phoneL.target);
const lampLs = [];
for (const x of [-24, 4, 22]) { const l = new THREE.PointLight(0xffc878, 10, 12, 1.5); l.position.set(x, 3.6, -3.8); scene.add(l); lampLs.push(l); }

// ---------- street (along x), north side z<0, south side z>0
plane(scene, 140, 6, M.asph, 0, 0, 0, -Math.PI / 2, 0, 140 / 2, 3, 70, 3);
for (let x = -68; x < 70; x += 3) box(scene, 1.4, 0.01, 0.12, M.line, x, 0.006, 0);
box(scene, 140, 0.16, 2.2, M.walk, 0, 0.08, -4.1); box(scene, 140, 0.16, 2.2, M.walk, 0, 0.08, 4.1);
plane(scene, 140, 30, M.grass, 0, 0.002, -20, -Math.PI / 2, 0, 70, 15, 40, 8); plane(scene, 140, 30, M.grass, 0, 0.002, 20, -Math.PI / 2, 0, 70, 15, 40, 8);
const skyM = M.sky;
plane(scene, 260, 90, skyM, 0, 30, -70, 0, 0, 16, 1); plane(scene, 260, 90, skyM, 0, 30, 70, 0, Math.PI, 16, 1);
plane(scene, 160, 90, skyM, -90, 30, 0, 0, Math.PI / 2, 10, 1); plane(scene, 160, 90, skyM, 90, 30, 0, 0, -Math.PI / 2, 10, 1);

const WIN = [];
const DOORS = {};
function house(x, side, w, h, wc, idx) {
  const g = new THREE.Group(); g.position.set(x, 0, side * 8.6); g.rotation.y = side > 0 ? Math.PI : 0; scene.add(g);
  const wall = lam({ color: wc });
  box(g, w, h, 6, wall, 0, h / 2, 0);
  const r = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 1.3, 4), M.roof); r.position.y = h + 0.65; r.rotation.y = Math.PI / 4; r.scale.z = 6 / w; g.add(r);
  // door + frame on the front (z=+3 local)
  box(g, 0.95, 1.85, 0.08, M.frame, -w * 0.22, 0.95, 3.02); box(g, 0.8, 1.75, 0.1, M.door, -w * 0.22, 0.9, 3.04);
  box(g, 0.06, 0.06, 0.06, M.dark, -w * 0.22 + 0.3, 0.95, 3.1);
  box(g, 0.1, 0.1, 0.04, M.frame, -w * 0.22 + 0.6, 1.3, 3.04); // bell
  for (let fl = 0; fl < Math.round(h / 2.6); fl++) {
    const wx = fl === 0 ? w * 0.18 : [-w * 0.22, w * 0.2][0];
    for (const xx of (fl === 0 ? [wx] : [-w * 0.25, w * 0.25])) { box(g, 1.0, 0.85, 0.08, M.frame, xx, 1.35 + fl * 2.6, 3.02); const wm = box(g, 0.84, 0.7, 0.1, M.winOn, xx, 1.35 + fl * 2.6, 3.04); WIN.push({ m: wm, on: rnd() < 0.8 }); }
  }
  // low wall/fence in front
  box(g, w, 0.5, 0.15, wall, 0, 0.25 + 0.16, 4.0).visible = false;
  DOORS[idx] = new THREE.Vector3(x + side * w * 0.22, 0, side * (8.6 - 3.1));
  return g;
}
// Caio's house: 2 floors at x=0, north
const HX = [-34, -27, -20, -13, -6.5, 0, 6.5, 13, 20, 27, 34];
let hi = 0;
for (const x of HX) { const two = x === 0; house(x, -1, two ? 5.4 : 5.2 + rnd() * 0.8, two ? 5.2 : 2.7 + rnd() * 0.6, two ? 0xf2e6c8 : WALLS[hi % 8], 'n' + hi); hi++; }
hi = 0;
for (const x of HX) { house(x + 3, 1, 5 + rnd(), 2.7 + rnd() * 0.7, WALLS[(hi + 3) % 8], 's' + hi); hi++; }
// balcony on Caio's house (front at z=-5.6)
const balc = new THREE.Group(); balc.position.set(0.6, 2.6, -5.6); scene.add(balc);
box(balc, 2.6, 0.14, 1.3, M.frame, 0, -0.07, 0.62);
for (let i = 0; i <= 10; i++) box(balc, 0.05, 0.75, 0.05, M.rail, -1.25 + i * 0.25, 0.38, 1.24);
box(balc, 2.6, 0.06, 0.08, M.rail, 0, 0.76, 1.24);
box(balc, 1.2, 0.08, 0.4, M.wood, 0, 0.36, 0.7); box(balc, 0.08, 0.36, 0.36, M.wood, -0.5, 0.18, 0.7); box(balc, 0.08, 0.36, 0.36, M.wood, 0.5, 0.18, 0.7);
box(balc, 1.0, 1.9, 0.08, M.frame, 0, 1.0, 0.02); box(balc, 0.86, 1.8, 0.1, M.winOn, 0, 0.95, 0.04);

// street lamps + clock
for (const x of [-24, 4, 22]) { box(scene, 0.12, 3.8, 0.12, M.pole, x, 1.9, -3.4); box(scene, 0.9, 0.08, 0.12, M.pole, x, 3.8, -3.6); box(scene, 0.3, 0.12, 0.3, M.bulb, x, 3.72, -3.95); }
const CLK = new THREE.Vector3(7.5, 0, -3.5);
box(scene, 0.14, 2.6, 0.14, M.pole, CLK.x, 1.3, CLK.z); box(scene, 1.3, 0.5, 0.2, M.dark, CLK.x, 2.75, CLK.z); plane(scene, 1.2, 0.4, M.clock, CLK.x, 2.75, CLK.z + 0.11);

// cars
function car(x, z, c, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const body = lam({ color: c });
  box(g, 3.2, 0.55, 1.5, body, 0, 0.72, 0); box(g, 1.8, 0.5, 1.36, body, -0.15, 1.24, 0);
  box(g, 1.7, 0.4, 1.4, M.winOff, -0.15, 1.24, 0);
  for (const [dx, dz] of [[-1.05, 0.72], [1.05, 0.72], [-1.05, -0.72], [1.05, -0.72]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 8), M.dark); w.rotation.x = Math.PI / 2; w.position.set(dx, 0.32, dz); g.add(w); }
  box(g, 0.05, 0.14, 0.3, M.bulb, 1.61, 0.78, 0.45); box(g, 0.05, 0.14, 0.3, M.bulb, 1.61, 0.78, -0.45);
  return g;
}
const HIDE = new THREE.Vector3(-28, 0, 2.2);
car(HIDE.x, HIDE.z, carCols[1]); car(-12, 2.2, carCols[0]); car(14, 2.2, carCols[2]); car(28, -2.2, carCols[3], Math.PI);

// ---------- Pipoca (caramel mutt)
function makeDog() {
  const g = new THREE.Group(); scene.add(g);
  const body = new THREE.Group(); body.position.y = 0.42; g.add(body);
  box(body, 0.32, 0.3, 0.7, M.dog, 0, 0, 0); box(body, 0.24, 0.06, 0.4, M.dogL, 0, -0.15, 0.08);
  const head = new THREE.Group(); head.position.set(0, 0.24, 0.36); body.add(head);
  box(head, 0.3, 0.28, 0.28, M.dog, 0, 0.04, 0.02);
  box(head, 0.17, 0.14, 0.17, M.dogL, 0, -0.04, 0.22); box(head, 0.07, 0.06, 0.05, M.nose, 0, 0.0, 0.31);
  const eyes = []; for (const s of [-1, 1]) { eyes.push(box(head, 0.05, 0.06, 0.02, M.eye, s * 0.075, 0.08, 0.165)); box(head, 0.02, 0.02, 0.01, M.shine, s * 0.075 + 0.012, 0.095, 0.176); }
  const ears = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.15, 0.16, -0.02); head.add(e); box(e, 0.06, 0.2, 0.13, M.dogE, s * 0.03, -0.08, 0); e.rotation.z = s * 0.35; ears.push(e); }
  box(body, 0.34, 0.06, 0.1, M.collar, 0, 0.16, 0.3).rotation.x = 0.5;
  const tagM = box(body, 0.1, 0.07, 0.015, M.tag, 0, 0.08, 0.37); tagM.rotation.x = 0.2;
  const tail = new THREE.Group(); tail.position.set(0, 0.1, -0.34); body.add(tail); box(tail, 0.07, 0.07, 0.3, M.dog, 0, 0, -0.14); tail.rotation.x = 0.7;
  const legs = []; for (const [s, z] of [[-1, 0.24], [1, 0.24], [-1, -0.24], [1, -0.24]]) { const l = new THREE.Group(); l.position.set(s * 0.1, -0.1, z); body.add(l); box(l, 0.09, 0.3, 0.09, M.dog, 0, -0.14, 0); box(l, 0.1, 0.05, 0.12, M.dogL, 0, -0.29, 0.02); legs.push(l); }
  g.userData = { body, head, ears, tail, legs, eyes, tagM }; return g;
}
const dog = makeDog();
function dogPose(d, t, mode, amt = 1) {
  const u = d.userData;
  u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0.42, 0); u.head.rotation.set(0, 0, 0); u.body.scale.set(1, 1, 1);
  u.legs.forEach(l => l.rotation.set(0, 0, 0)); u.ears.forEach((e, i) => { e.rotation.x = 0; e.rotation.z = (i ? 1 : -1) * 0.35; });
  u.tail.rotation.set(0.7, 0, 0);
  if (mode === 'sit') {
    u.body.rotation.x = -0.55; u.body.position.y = 0.36; u.body.position.z = -0.05;
    u.legs[0].rotation.x = 0.55; u.legs[1].rotation.x = 0.55; u.legs[2].rotation.x = -1.0; u.legs[3].rotation.x = -1.0;
    u.head.rotation.x = 0.5;
    u.tail.rotation.set(0.2, Math.sin(t * 9) * 0.6 * amt, 0);
  } else if (mode === 'run') {
    const ph = t * 16;
    for (let i = 0; i < 4; i++) u.legs[i].rotation.x = 0.9 * Math.sin(ph + (i < 2 ? 0 : Math.PI) + (i % 2) * 0.5);
    u.body.position.y = 0.44 + 0.05 * Math.abs(Math.sin(ph)); u.body.rotation.x = 0.06 * Math.sin(ph);
    u.ears.forEach((e, i) => { e.rotation.x = -0.9; }); u.tail.rotation.set(-0.3, 0, 0);
  } else if (mode === 'hide') {
    u.body.position.y = 0.22; u.body.scale.set(1, 0.8, 1);
    for (let i = 0; i < 4; i++) u.legs[i].rotation.x = i < 2 ? -1.35 : 1.35;
    u.head.rotation.x = 0.25; u.ears.forEach((e, i) => { e.rotation.x = -1.0; e.rotation.z = (i ? 1 : -1) * 0.1; });
    u.tail.rotation.set(-0.6, 0, 0);
    u.body.position.x = 0.012 * Math.sin(t * 70) * amt; u.head.rotation.z = 0.03 * Math.sin(t * 55) * amt;
  } else if (mode === 'stand') {
    u.head.rotation.x = 0.1; u.tail.rotation.set(0.6, Math.sin(t * 8) * 0.4 * amt, 0);
  }
}

// ---------- people
function makePerson(shirt, shorts, skin, hair, long = false) {
  const g = new THREE.Group(); scene.add(g);
  const legs = []; for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.09, 0.5, 0); g.add(l); box(l, 0.12, 0.22, 0.13, shorts, 0, -0.08, 0); box(l, 0.1, 0.3, 0.1, skin, 0, -0.33, 0); box(l, 0.12, 0.05, 0.18, M.shoe, 0, -0.48, 0.03); legs.push(l); }
  const body = new THREE.Group(); body.position.y = 0.5; g.add(body);
  box(body, 0.34, 0.42, 0.2, shirt, 0, 0.22, 0);
  const arms = []; for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.22, 0.38, 0); body.add(a); box(a, 0.1, 0.14, 0.11, shirt, 0, -0.04, 0); box(a, 0.08, 0.3, 0.08, skin, 0, -0.22, 0); arms.push(a); }
  const head = new THREE.Group(); head.position.y = 0.48; body.add(head);
  box(head, 0.26, 0.28, 0.24, skin, 0, 0.14, 0);
  box(head, 0.28, 0.08, 0.26, hair, 0, 0.3, -0.01); box(head, 0.28, 0.16, 0.06, hair, 0, 0.2, -0.11);
  if (long) box(head, 0.3, 0.34, 0.08, hair, 0, 0.08, -0.13);
  for (const s of [-1, 1]) box(head, 0.04, 0.05, 0.02, M.eye, s * 0.065, 0.15, 0.125);
  const mouth = box(head, 0.08, 0.02, 0.02, M.eye, 0, 0.06, 0.125);
  const smile = [box(head, 0.025, 0.04, 0.02, M.eye, -0.055, 0.075, 0.125), box(head, 0.025, 0.04, 0.02, M.eye, 0.055, 0.075, 0.125)];
  g.userData = { legs, arms, head, body, mouth, smile }; return g;
}
function resetP(p) { const u = p.userData; u.legs.forEach(l => l.rotation.set(0, 0, 0)); u.arms.forEach(a => a.rotation.set(0, 0, 0)); u.head.rotation.set(0, 0, 0); u.body.position.y = 0.5; u.body.rotation.set(0, 0, 0); u.mouth.scale.set(1, 1, 1); u.smile.forEach(s => s.visible = false); }
function walkP(p, t, amt) { const u = p.userData; for (let i = 0; i < 2; i++) { u.legs[i].rotation.x = amt * 0.7 * Math.sin(t * 9 + i * Math.PI); u.arms[i].rotation.x = -amt * 0.6 * Math.sin(t * 9 + i * Math.PI); } u.body.position.y = 0.5 + amt * 0.03 * Math.abs(Math.sin(t * 9)); }
function sitP(p) { const u = p.userData; u.legs.forEach(l => l.rotation.x = -1.5); u.body.position.y = 0.5; }
const caio = makePerson(M.shirt, M.shorts, M.skinC, M.hair);
const phone = box(caio.userData.arms[1], 0.06, 0.1, 0.02, M.phone, 0, -0.4, 0.05);
const beam = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.2, 10, 1, true), M.cone); scene.add(beam);
const NB = [
  makePerson(lam({ color: 0xe0443a }), lam({ color: 0x2a2a30 }), lam({ color: 0xe0b08a }), lam({ color: 0x6a4a2a }), true),
  makePerson(lam({ color: 0x3a6ad0 }), lam({ color: 0x3a3a3a }), lam({ color: 0x6a4026 }), lam({ color: 0x141010 })),
  makePerson(lam({ color: 0xf0a030 }), lam({ color: 0x4a3a6a }), lam({ color: 0xc89068 }), lam({ color: 0xd8d8d8 })),
  makePerson(lam({ color: 0xa04ac0 }), lam({ color: 0x2a2a30 }), lam({ color: 0x8a5634 }), lam({ color: 0x2a1a10 }), true),
];
const NBX = [-4.6, -3.2, 3.6, 5.0];
NB.forEach((p, i) => { p.scale.setScalar(1.42); p.position.set(NBX[i], 0.16, -3.9 + (i % 2) * 0.3); box(p.userData.arms[i % 2], 0.16, 0.12, 0.12, M.boxF, 0, -0.42, 0.06); });

// ---------- fireworks (light only: no smoke)
const FWC = [0xff4a6a, 0x4ad8ff, 0xfff04a, 0x7aff6a, 0xff8a2a, 0xc86aff, 0xffffff];
const BURSTS = [];
function addBurst(t0, x, y, z, c, R = 3.2, n = 90) {
  const dirs = []; for (let i = 0; i < n; i++) { const u = rnd() * 2 - 1, a = rnd() * 6.283, s = Math.sqrt(1 - u * u); dirs.push([s * Math.cos(a), u, s * Math.sin(a), 0.75 + rnd() * 0.3]); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const mat = new THREE.PointsMaterial({ color: c, size: 4, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);
  const tr = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)), new THREE.PointsMaterial({ color: 0xfff2c0, size: 2, sizeAttenuation: false, fog: false }));
  tr.frustumCulled = false; scene.add(tr);
  BURSTS.push({ t0, x, y, z, c: new THREE.Color(c), R, dirs, pts, tr });
}
// hook (era B, at the balcony): around the house
const hookB = [[-0.3, -18, 8, -3, 0], [0.25, -22, 10, 3, 1], [0.7, -16, 11, -8, 2], [1.15, -24, 7.5, -1, 3], [1.6, -19, 10.5, 5, 5], [2.05, -21, 9, -6, 4], [2.5, -17, 11.5, 1, 1], [2.85, -23, 8.5, -4, 0]];
hookB.forEach(b => addBurst(b[0], b[1], b[2], b[3], FWC[b[4]], 3.6, 130));
// last year: one big bang right over the street
addBurst(5.45, 2, 9, -6, 0xffffff, 4.0, 120); addBurst(6.1, -6, 11, -10, 0xffd8a0, 3.4); addBurst(6.6, 9, 10, -12, 0xffd8a0, 3.4);
// this year, midnight (from 27.3)
for (let i = 0; i < 26; i++) { const t0 = 27.4 + i * 0.27 + rnd() * 0.12; const back = i < 14 || rnd() < 0.5; addBurst(t0, -12 + rnd() * 24, 9 + rnd() * 5, back ? -11 - rnd() * 10 : 15 + rnd() * 8, FWC[i % 6], 3.2 + rnd() * 1.2, 130); }
function updBursts(t) {
  let li = 0; const lc = new THREE.Color(0, 0, 0);
  for (const b of BURSTS) {
    const dt = t - b.t0, rise = 0.55;
    const pa = b.pts.geometry.attributes.position.array;
    b.tr.visible = dt > -rise && dt < 0;
    if (b.tr.visible) { const k = 1 + dt / rise; const a = b.tr.geometry.attributes.position.array; a[0] = b.x; a[1] = b.y * (0.25 + 0.75 * k); a[2] = b.z; b.tr.geometry.attributes.position.needsUpdate = true; }
    const vis = dt >= 0 && dt < 2.4; b.pts.visible = vis;
    if (!vis) continue;
    const r = b.R * (1 - Math.exp(-4.5 * dt)), dr = 0.45 * dt * dt;
    for (let i = 0; i < b.dirs.length; i++) { const d = b.dirs[i]; pa[i * 3] = b.x + d[0] * r * d[3]; pa[i * 3 + 1] = b.y + d[1] * r * d[3] - dr; pa[i * 3 + 2] = b.z + d[2] * r * d[3]; }
    b.pts.geometry.attributes.position.needsUpdate = true;
    const op = dt < 1.1 ? 1 : clamp(1 - (dt - 1.1) / 1.3, 0, 1);
    b.pts.material.opacity = op * (0.75 + 0.25 * Math.sin(dt * 40 + b.x));
    const e = Math.exp(-2.2 * dt); li += e; lc.r += b.c.r * e; lc.g += b.c.g * e; lc.b += b.c.b * e;
  }
  if (li > 0) { fwL.color.setRGB(lc.r / li, lc.g / li, lc.b / li); }
  fwL.intensity = Math.min(li, 1.6) * 30;
}

// sound-wave rings for the ear shot
const RINGS = []; for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.235, 16, 1, -0.9, 1.8), M.ring); scene.add(r); RINGS.push(r); }

// ---------- overlays
const $ = (id) => document.getElementById(id);
const hook = $('hook'), card = $('card'), cap = $('cap'), flash = $('flash'), note = $('note');
const L = { a: $('labA'), b: $('labB'), top: $('labTop') };
const v3 = new THREE.Vector3();
function place(el, x, y, z, dy = 0) { v3.set(x, y, z).project(camera); el.style.left = ((v3.x + 1) / 2 * 1080) + 'px'; el.style.top = ((1 - v3.y) / 2 * 1920 + dy) + 'px'; }
const pop = (t, a) => { const k = clamp((t - a) / 0.25, 0, 1); if (k >= 1) return 1; const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
function show(el, on, txt, t0) { el.style.visibility = on ? 'visible' : 'hidden'; if (on && txt !== undefined && el.textContent !== txt) el.textContent = txt; if (on && t0 !== undefined) el.dataset.s = pop(SPEC_T, t0); }
let SPEC_T = 0;

// ---------- timeline (s) — voice offsets: +0.5 s pause before "1 ANO DEPOIS"
const S = { hook: 0, rua: 2.99, bum: 4.85, quad: 6.99, carro: 8.07, lant: 9.9, plaq: 12.77, ouv: 14.64, doi: 17.2, dia: 18.19, portas: 20.61, depois: 22.73, viz: 24.95, meia: 27.07, quieto: 28.94, colo: 30.33 };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const D = { x: 0, z: 0 };   // dog position helpers
const SHOTS = [
  [S.hook, V(3.5, 3.45, -4.25), V(2.75, 3.55, -4.3), V(0.3, 3.85, -4.7), V(0.2, 4.15, -4.7)],
  [S.rua, V(10.5, 1.5, 3.2), V(9.8, 1.6, 2.4), V(5.5, 1.6, -3.6), V(5.2, 1.7, -3.7)],
  [S.bum, V(5.0, 0.55, -1.0), V(4.8, 0.5, -1.4), V(3.4, 0.45, -3.6), V(3.4, 0.45, -3.6)],
  [S.quad, null],
  [S.carro, V(-26.4, 0.32, 4.4), V(-26.8, 0.3, 3.9), V(-28, 0.22, 2.2), V(-28, 0.22, 2.2)],
  [S.lant, V(-24.3, 1.6, 4.95), V(-24.8, 1.35, 4.8), V(-27.8, 0.4, 2.8), V(-27.9, 0.35, 2.5)],
  [S.plaq, V(-27.56, 0.44, 4.5), V(-27.585, 0.45, 4.4), V(-27.6, 0.5, 3.97), V(-27.6, 0.5, 3.97)],
  [S.ouv, V(-28.75, 0.72, 3.62), V(-28.6, 0.72, 3.62), V(-27.6, 0.68, 3.62), V(-27.6, 0.68, 3.62)],
  [S.doi, V(-27.4, 0.55, 5.3), V(-27.5, 0.5, 5.0), V(-27.6, 0.35, 3.9), V(-27.6, 0.35, 3.9)],
  [S.dia, null],
  [S.portas, null],
  [S.depois, V(0.6, 4.2, 9.5), V(0.6, 3.6, 8.0), V(0.6, 1.5, -3.5), V(0.6, 1.6, -3.5)],
  [S.viz, V(-2.4, 1.55, -1.0), V(-2.7, 1.5, -1.5), V(-4.0, 1.25, -3.9), V(-4.0, 1.25, -3.9)],
  [S.meia, V(10.8, 1.4, 2.8), V(10.2, 3.2, 5.2), V(7.5, 2.6, -3.5), V(4.0, 9.0, -14)],
  [S.quieto, V(0.6, 1.1, 6.5), V(0.6, 1.3, 5.4), V(0.6, 6.0, -10), V(0.6, 6.5, -10)],
  [S.colo, V(1.55, 3.62, -2.95), V(1.3, 3.64, -3.3), V(0.5, 3.58, -4.7), V(0.5, 3.6, -4.7)],
];
const END = DUR;
const cp = new THREE.Vector3(), ct = new THREE.Vector3();
const PORTAS = [[S.portas, 'n2', '12 CASAS'], [S.portas + 0.7, 's4', '23 CASAS'], [S.portas + 1.4, 'n8', '32 CASAS']];

function dogRunX(t) { return t < 5.7 ? 3.4 : lerp(3.4, HIDE.x, smooth(5.7, 8.05, t)); }

function renderAt(t) {
  SPEC_T = t;
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  const s = SHOTS[i], t1 = i + 1 < SHOTS.length ? SHOTS[i + 1][0] : END, k = smooth(s[0], t1, t) * 0.85 + clamp((t - s[0]) / (t1 - s[0]), 0, 1) * 0.15;
  const day = t >= S.dia && t < S.depois;
  const eraB = t < S.rua || t >= S.depois;
  // --- camera
  if (s[1]) { cp.lerpVectors(s[1], s[2], k); ct.lerpVectors(s[3], s[4], k); }
  else if (s[0] === S.quad) { const dx = dogRunX(t); cp.set(dx + 2.5, 8.5, 4.5); ct.set(dx - 1.5, 0, 0.5); }
  else if (s[0] === S.dia) { const d = DOORS['n7']; const e = smooth(S.dia, S.portas, t); cp.set(d.x + 3.4 - e * 1.0, 1.5, d.z + 4.0 - e * 0.4); ct.set(d.x + 0.4 - e * 0.2, 0.95, d.z); }
  else { let j = 0; while (j + 1 < PORTAS.length && t >= PORTAS[j + 1][0]) j++; const d = DOORS[PORTAS[j][1]]; const sd = Math.sign(d.z); const e = clamp((t - PORTAS[j][0]) / 0.7, 0, 1); cp.set(d.x + 2.4 - e * 0.5, 1.4, d.z - sd * 3.6); ct.set(d.x + 0.2, 1.0, d.z); }
  camera.position.copy(cp);
  // shake on the bang
  if (t >= 5.45 && t < 6.05) { const a = 0.06 * (1 - (t - 5.45) / 0.6); camera.position.x += a * Math.sin(t * 90); camera.position.y += a * Math.cos(t * 77); }
  camera.lookAt(ct);

  // --- day / night
  scene.background.copy(day ? DAY : NIGHT); scene.fog.color.copy(day ? DAY : NIGHT);
  skyM.map = day ? T.day : T.night;
  hemi.intensity = day ? 2.2 : 1.15; hemi.color.setHex(day ? 0xdfeeff : 0x8aa0d8); hemi.groundColor.setHex(day ? 0x8a7a5a : 0x3a2e28);
  moonL.color.setHex(day ? 0xfff0d0 : 0xc9d6ff); moonL.intensity = day ? 2.0 : 1.0;
  lampLs.forEach(l => l.intensity = day ? 0 : 10);
  for (const w of WIN) w.m.material = day ? M.winDay : (w.on ? M.winOn : M.winOff);

  updBursts(t);

  // --- dog
  dog.visible = true; let dmode = 'sit', dx = 0, dz = 0, dy = 0, dry = 0;
  if (t < S.rua || t >= S.colo || (t >= S.depois && t < S.meia)) { // on Caio's lap on the balcony
    dx = 0.33; dz = -4.62; dy = 2.6 + 0.46; dry = 0.3; dmode = 'sit';
  } else if (t < 5.45) { dx = 3.4; dz = -3.6; dy = 0.16; dry = 0.6; dmode = 'sit'; }
  else if (t < S.carro) { dx = dogRunX(t); dz = lerp(-3.6, HIDE.z, smooth(5.8, 7.95, t)); dy = t < 5.7 ? 0.16 + 0.25 * Math.sin(clamp((t - 5.47) / 0.23, 0, 1) * Math.PI) : 0; dry = -Math.PI / 2 + 0.25 * smooth(6.5, 7.6, t); dmode = t < 5.5 ? 'sit' : 'run'; }
  else if (t < S.plaq) { dx = HIDE.x; dz = HIDE.z; dmode = 'hide'; dry = Math.PI / 2 - 0.2; }
  else if (t < S.dia) { dx = -27.6; dz = 3.6; dmode = t >= S.doi ? 'hide' : 'stand'; dry = 0; }
  else if (t < S.depois) { if (t < S.portas) { dx = 11.3; dz = -4.4; dry = Math.PI * 0.85; } else { let j = 0; while (j + 1 < PORTAS.length && t >= PORTAS[j + 1][0]) j++; const d = DOORS[PORTAS[j][1]]; const sd = Math.sign(d.z); dx = d.x + 0.9; dz = d.z - sd * 1.2; dry = sd < 0 ? Math.PI : 0; } dy = 0.16; dmode = 'sit'; }
  else { dx = 0.33; dz = -4.62; dy = 2.6 + 0.46; dry = 0.3; dmode = 'sit'; }
  dog.position.set(dx, dy, dz); dog.rotation.y = dry;
  dogPose(dog, t, dmode, eraB ? 1 : (dmode === 'hide' ? 1 : 0.3));
  if (dmode === 'sit' && dy > 2) { dog.userData.head.rotation.x = t >= S.colo ? 0.38 : 0.05; dog.userData.ears.forEach((e, i) => e.rotation.x = -0.2); }   // looking up at the sky
  if (t >= S.doi && t < S.dia) { dog.userData.head.rotation.x = 0.1; }
  if (t >= S.plaq && t < S.ouv) { dog.userData.head.rotation.x = -0.55; }
  if (t >= 4.85 && t < 5.45) dog.userData.head.rotation.x = -0.25;
  // pupils glint colours (reflection of the sky)
  const glint = eraB && (t < S.rua || t >= S.meia);
  M.eyeG.color.copy(fwL.color).multiplyScalar(0.4); dog.userData.eyes.forEach(e => e.material = glint ? M.eyeG : M.eye);

  // --- Caio
  resetP(caio); caio.visible = true; phone.visible = false; phoneL.intensity = 0; beam.visible = false;
  if (t < S.rua || t >= S.colo || (t >= S.depois && t < S.meia) || (t >= S.meia && t < S.colo)) { caio.position.set(0.6, 2.6 + 0.36 - 0.5 + 0.02, -4.85); caio.rotation.y = 0; sitP(caio); caio.userData.arms.forEach(a => a.rotation.x = -0.9); caio.userData.head.rotation.x = -0.25; caio.userData.mouth.scale.x = 1.4; caio.userData.smile.forEach(s => s.visible = true); }
  else if (t >= S.lant && t < S.dia) {
    const e = smooth(S.lant, S.lant + 1.6, t);
    caio.position.set(lerp(-25.6, -27.3, e), 0.16, lerp(4.7, 4.1, e)); caio.rotation.y = Math.PI + 0.35; walkP(caio, t, t < S.lant + 1.6 ? 1 : 0);
    caio.userData.arms[1].rotation.x = -1.2; phone.visible = t < S.plaq;
    if (t < S.plaq) { phone.getWorldPosition(phoneL.position); phoneL.target.position.set(-28, 0.2, 2.2); phoneL.intensity = 30; beam.visible = true; beam.position.copy(phoneL.position).lerp(phoneL.target.position, 0.5); beam.lookAt(phoneL.target.position); beam.rotateX(-Math.PI / 2); }
    if (t >= S.plaq) { caio.position.set(-27.0, 0, 4.7); sitP(caio); caio.userData.legs.forEach(l => l.rotation.x = -1.2); caio.position.y = -0.18; caio.userData.arms.forEach(a => a.rotation.x = -1.1); caio.userData.mouth.scale.x = 1.4; }
  } else if (day) {
    let d; if (t < S.portas) d = DOORS['n7'] ? V(12.0, 0, -5.5) : null; else { let j = 0; while (j + 1 < PORTAS.length && t >= PORTAS[j + 1][0]) j++; d = DOORS[PORTAS[j][1]]; }
    if (t < S.portas) d = DOORS['n7'];
    const sd = Math.sign(d.z);
    caio.position.set(d.x + 0.3, 0.16, d.z - sd * 0.9); caio.rotation.y = sd < 0 ? Math.PI : 0;
    const ring = (t - (t < S.portas ? S.dia + 0.6 : 0)) % 0.7;
    caio.userData.arms[1].rotation.x = -1.6; if (t >= S.portas) caio.userData.arms[0].rotation.x = -1.0;
  } else caio.visible = false;
  if (t < S.portas && day) { const d = DOORS['n7']; dog.position.set(d.x + 1.0, 0.16, d.z + 1.0); dog.rotation.y = Math.PI; }

  // neighbours (only this year, before/at midnight)
  NB.forEach((p, i) => { p.visible = eraB && t >= S.depois; resetP(p); p.rotation.y = 0; p.userData.arms[i % 2].rotation.x = -0.9; if (t >= S.meia) { p.userData.head.rotation.x = -0.4; p.userData.mouth.scale.x = 1.4; p.userData.smile.forEach(s => s.visible = true); } });

  // ear rings
  RINGS.forEach((r, j) => { const on = t >= S.ouv && t < S.doi; r.visible = on; if (!on) return; const ph = ((t - S.ouv) * 1.3 + j / RINGS.length) % 1; r.position.set(-28.45 + ph * 0.7, 0.68, 3.66); r.rotation.y = Math.PI / 2; r.scale.setScalar(1.6 - ph * 1.1); r.material.opacity = 0.9 * Math.sin(ph * Math.PI); });

  camera.updateMatrixWorld();
  renderer.render(scene, camera);

  // --- overlays
  hook.style.visibility = t < S.rua ? 'visible' : 'hidden'; hook.style.transform = `translateX(-50%) scale(${pop(t, 0)})`;
  let cardTxt = null, c0 = 0;
  if (t >= S.rua && t < S.rua + 1.0) { cardTxt = '1 ANO ANTES'; c0 = S.rua; }
  if (t >= S.depois && t < S.depois + 1.7) { cardTxt = '1 ANO DEPOIS'; c0 = S.depois; }
  card.style.visibility = cardTxt ? 'visible' : 'hidden'; if (cardTxt) { card.innerHTML = cardTxt.replace(/ (\S+)$/, '<br>$1'); card.style.transform = `translate(-50%,-50%) scale(${pop(t, c0)})`; }
  flash.style.opacity = t >= 5.45 && t < 5.8 ? (1 - (t - 5.45) / 0.35) * 0.95 : 0;
  // labels
  let la = null, lb = null, lt = null;
  if (t >= S.rua + 1.0 && t < S.bum) { la = ['00:00 · VIRADA', CLK.x, 3.25, CLK.z, 0, '#fff21a']; }
  if (t >= 5.45 && t < S.quad) { lt = ['BUM!', '#ff4a3a', 0]; }
  if (t >= S.quad && t < S.carro) { const n = 1 + Math.min(2, Math.floor((t - S.quad) / 0.34)); lt = [n === 1 ? '1 QUADRA' : n + ' QUADRAS', '#fff21a', S.quad + (n - 1) * 0.34]; }
  if (t >= S.lant && t < S.plaq) { lt = ['02:00', '#cfe0ff', S.lant]; }
  if (t >= S.plaq + 0.2 && t < S.ouv) { lt = ['PLAQUINHA', '#fff21a', S.plaq + 0.2]; lb = ['PIPOCA · LIGUE PRO CAIO', -27.6, 0.4, 3.97, 120, '#ffe08a']; }
  if (t >= S.ouv + 0.2 && t < S.doi) { lt = ['OUVIDO DE CACHORRO > O NOSSO', '#fff21a', S.ouv + 0.2]; }
  if (t >= S.portas && t < S.depois) { let j = 0; while (j + 1 < PORTAS.length && t >= PORTAS[j + 1][0]) j++; lt = [PORTAS[j][2], '#fff21a', PORTAS[j][0]]; }
  if (t >= S.viz + 0.15 && t < S.meia) { lt = ['FOGOS DE LUZ · SEM ESTOURO', '#fff21a', S.viz + 0.15]; }
  if (t >= S.meia && t < S.quieto) { la = ['00:00', CLK.x, 3.25, CLK.z, 0, '#fff21a']; }
  if (t >= S.quieto + 0.25 && t < S.colo) { lt = ['0 ESTOUROS', '#7aff6a', S.quieto + 0.25]; }
  for (const [el, v] of [[L.a, la], [L.b, lb]]) { el.style.visibility = v ? 'visible' : 'hidden'; if (v) { if (el.textContent !== v[0]) el.textContent = v[0]; place(el, v[1], v[2], v[3], v[4]); el.style.color = v[5]; el.style.borderColor = v[5]; } }
  L.top.style.visibility = lt ? 'visible' : 'hidden';
  if (lt) { if (L.top.textContent !== lt[0]) L.top.textContent = lt[0]; L.top.style.color = lt[1]; L.top.style.borderColor = lt[1]; L.top.style.transform = `translateX(-50%) scale(${pop(t, lt[2])})`; L.top.style.fontSize = lt[0] === 'BUM!' ? '120px' : '54px'; }
  note.style.visibility = t >= S.portas + 1.15 && t < S.depois ? 'visible' : 'hidden';
  note.style.transform = `translateX(-50%) rotate(-3deg) scale(${pop(t, S.portas + 1.15)})`;
  // captions
  let c = null; for (const x of CAPS) if (t >= x.t && t < x.e + 0.02) c = x;
  if (t < S.rua || cardTxt) c = null;
  if (t >= 33.1) c = { txt: 'do colo do caio' };
  cap.style.visibility = c ? 'visible' : 'hidden'; if (c) cap.textContent = c.txt;
}
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);
