// ============================================================ TÉO em blocos (moletom amarelo com globo-livro, topete preto, relógio azul, calça azul, tênis preto)
const MOUTH = window.__MOUTH || [];
const TEO_X = -9, TEO_Z = 1;
const TEO_G = hAt(TEO_X, TEO_Z);
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
}
const SKIN = '#b9774f', HOOD = '#f2b632', PANTS = '#2f4f8f', SHOE = '#2a2a30', HAIR = '#2b1a12', CUFF = '#2f8cff';
function face(expr, open) {
  return canvasTex(32, 32, (g) => {
    g.fillStyle = SKIN; g.fillRect(0, 0, 32, 32);
    g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 28, 32, 4);
    // olhos
    const eye = (x) => { g.fillStyle = '#fff'; g.fillRect(x, 12, 5, 6); g.fillStyle = '#1b1410'; g.fillRect(x + (expr === 'desconf' ? 2 : 1), 13 + (expr === 'chocado' ? 0 : 1), 3, 4); };
    if (expr === 'chocado') { g.fillStyle = '#fff'; g.fillRect(7, 11, 6, 8); g.fillRect(19, 11, 6, 8); g.fillStyle = '#1b1410'; g.fillRect(9, 13, 3, 4); g.fillRect(21, 13, 3, 4); }
    else { eye(7); eye(20); }
    // sobrancelhas
    g.fillStyle = HAIR;
    if (expr === 'decidido') { g.fillRect(6, 9, 7, 2); g.fillRect(19, 9, 7, 2); g.fillRect(11, 10, 2, 1); g.fillRect(19, 10, 2, 1); }
    else if (expr === 'desconf') { g.fillRect(6, 10, 7, 2); g.fillRect(19, 8, 7, 2); }
    else if (expr === 'chocado') { g.fillRect(6, 7, 7, 2); g.fillRect(19, 7, 7, 2); }
    else { g.fillRect(6, 9, 7, 2); g.fillRect(19, 9, 7, 2); }
    // boca
    g.fillStyle = '#4a1d14';
    if (expr === 'chocado') { g.fillRect(13, 22, 6, 6); g.fillStyle = '#c4554a'; g.fillRect(14, 25, 4, 2); }
    else if (open) { g.fillRect(11, 22, 10, 5); g.fillStyle = '#fff'; g.fillRect(12, 22, 8, 1); g.fillStyle = '#c4554a'; g.fillRect(13, 25, 6, 2); }
    else if (expr === 'desconf') { g.fillRect(12, 24, 8, 2); g.fillRect(20, 23, 2, 1); }
    else { g.fillRect(10, 23, 2, 1); g.fillRect(11, 24, 10, 2); g.fillRect(20, 23, 2, 1); }
  });
}
const FACES = {};
for (const e of ['feliz', 'decidido', 'chocado', 'desconf']) for (const o of [0, 1]) FACES[e + o] = face(e, o);
const hoodFront = canvasTex(32, 32, (g) => {
  g.fillStyle = HOOD; g.fillRect(0, 0, 32, 32);
  g.fillStyle = '#e09d1e'; g.fillRect(8, 21, 16, 7);                   // bolso canguru
  g.fillStyle = '#e8a923'; g.fillRect(0, 0, 32, 3);                    // gola
  // globo-livro do canal
  g.fillStyle = '#1e2d5c'; g.beginPath(); g.arc(16, 12, 7, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; g.beginPath(); g.arc(16, 12, 4.6, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(11.4, 12); g.lineTo(20.6, 12); g.moveTo(16, 7.4); g.lineTo(16, 16.6); g.stroke();
  g.fillStyle = '#f2b632'; g.fillRect(12, 13, 3.6, 3); g.fillRect(16.4, 13, 3.6, 3);
});
const L = (c, map) => new THREE.MeshLambertMaterial(map ? { map } : { color: c });
const mSkin = L(SKIN), mHood = L(HOOD), mHoodDk = L('#e4a62a'), mPants = L(PANTS), mShoe = L(SHOE), mHair = L(HAIR), mCuff = L(CUFF);
const mFace = new THREE.MeshLambertMaterial({ map: FACES.feliz0 });
const mHoodFront = L(null, hoodFront);
const box = (w, h, d, mats) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.castShadow = true; m.receiveShadow = true; return m; };
const teo = new THREE.Group(); scene.add(teo);
const S = 1.3;   // escala (≈ 2,4 blocos de altura)
teo.scale.setScalar(S);
// pernas (pivô no quadril)
function limb(w, h, d, matTop, matBot, botH) {
  const g = new THREE.Group();
  const a = box(w, h - botH, d, matTop); a.position.y = -(h - botH) / 2; g.add(a);
  const b = box(w * 1.02, botH, d * 1.02, matBot); b.position.y = -(h - botH) - botH / 2; g.add(b);
  return g;
}
const legL = limb(.27, .72, .3, mPants, mShoe, .14), legR = limb(.27, .72, .3, mPants, mShoe, .14);
legL.position.set(-.14, .72, 0); legR.position.set(.14, .72, 0); teo.add(legL, legR);
const body = new THREE.Group(); body.position.y = .72; teo.add(body);
const torso = box(.6, .66, .32, [mHood, mHood, mHood, mHood, mHoodFront, mHoodDk]); torso.position.y = .33; body.add(torso);
function arm(side) {
  const g = new THREE.Group(); g.position.set(side * .42, .62, 0);
  const up = box(.22, .5, .26, mHood); up.position.y = -.25; g.add(up);
  const cuff = box(.235, .07, .275, mCuff); cuff.position.y = -.53; g.add(cuff);
  const hand = box(.2, .14, .22, mSkin); hand.position.y = -.63; g.add(hand);
  body.add(g); return g;
}
const armL = arm(-1), armR = arm(1);
const head = new THREE.Group(); head.position.y = .68; body.add(head);
const skull = box(.5, .5, .48, [mSkin, mSkin, mSkin, mSkin, mFace, mSkin]); skull.position.y = .25; head.add(skull);
const hair1 = box(.54, .14, .52, mHair); hair1.position.set(0, .54, 0); head.add(hair1);
const hair2 = box(.54, .3, .1, mHair); hair2.position.set(0, .36, -.23); head.add(hair2);
const hair3 = box(.22, .12, .2, mHair); hair3.position.set(-.1, .62, .14); hair3.rotation.z = .25; head.add(hair3);   // topete
const hair4 = box(.18, .1, .16, mHair); hair4.position.set(.12, .63, .1); hair4.rotation.z = -.3; head.add(hair4);
teo.position.set(TEO_X, TEO_G, TEO_Z);

// poses por tempo NOVO (T): [t0, t1, pose, expressão]
const POSES = [
  [0, 1.5, 'acena', 'feliz'], [1.5, 3.3, 'aponta', 'desconf'], [3.3, 6.5, 'abre', 'feliz'], [6.5, 7.8, 'soco', 'decidido'],
  [7.8, 11.9, 'aponta', 'feliz'], [11.9, 13.75, 'cabeca', 'chocado'], [13.75, 16.2, 'aponta', 'feliz'], [16.2, 17.9, 'pensa', 'desconf'],
  [17.9, 20.3, 'abre', 'feliz'], [20.3, 25.2, 'aponta', 'feliz'], [25.2, 27.5, 'abre', 'chocado'], [27.5, 29.9, 'aponta', 'feliz'],
  [29.9, 33.4, 'abre', 'feliz'], [33.4, 34.25, 'vibra', 'feliz'], [34.25, 99, 'acena', 'feliz'],
];
const POSE = {   // [braçoE x, z, braçoD x, z]
  neutro: [0, .08, 0, -.08], acena: [0, .1, -2.7, -.35], aponta: [0, .08, -1.45, -.15], abre: [-.3, 1.15, -.3, -1.15],
  soco: [0, .1, -3.0, -.1], cabeca: [-2.5, -.6, -2.5, .6], pensa: [0, .08, -2.1, .55], vibra: [-2.9, .35, -2.9, -.35],
};
let lastFace = '';
function updateTeo(T, camPos) {
  let k = 0; for (let i = 0; i < POSES.length; i++) if (T >= POSES[i][0]) k = i;
  const [p0, , pose, expr] = POSES[k], prev = POSES[Math.max(0, k - 1)][2];
  const bl = smooth(p0, p0 + .22, T);
  const A = POSE[pose], B = POSE[k ? prev : pose];
  const v = (i) => lerp(B[i], A[i], bl);
  let wav = 0; if (pose === 'acena') wav = .35 * Math.sin(T * 11);
  let jump = 0; if (pose === 'vibra' || pose === 'soco') jump = Math.max(0, Math.sin((T - p0) * 9)) * .18;
  armL.rotation.set(v(0), 0, v(1)); armR.rotation.set(v(2), 0, v(3) + wav);
  const f = Math.floor(T * 30), talk = MOUTH[f] || 0;
  const key = expr + (expr === 'chocado' ? 0 : talk);
  if (key !== lastFace) { mFace.map = FACES[key]; mFace.needsUpdate = true; lastFace = key; }
  // respira / quica um pouco
  body.position.y = .72 + .012 * Math.sin(T * 3.1);
  head.rotation.x = talk ? .05 * Math.sin(T * 17) : 0;
  head.rotation.z = .06 * Math.sin(T * 1.7);
  teo.position.y = TEO_G + jump;
  // sempre virado para a câmera (narrador)
  const yaw = Math.atan2(camPos.x - TEO_X, camPos.z - TEO_Z);
  teo.rotation.y = yaw;
}

// ============================================================ muralha inteira até o horizonte (abertura e final)
const farCob = [], farBri = [];
const zFar = (x) => fz(x) + (x < XW0 ? Math.round(12 * Math.sin((x - XW0) / 46)) : Math.round(10 * Math.sin((x - XW1) / 52)));
const towersAt = new Set([-60, -110, -170, -235, -300, 52, 105, 165, 230, 300]);
for (let x = -340; x <= 340; x++) {
  if (x >= XW0 && x <= XW1) continue;
  const z0 = zFar(x), zp = zFar(x - Math.sign(x));
  const base = Math.max(0, hAt(x, z0));
  const dist = x < XW0 ? XW0 - x : x - XW1;
  const tw = towersAt.has(x);
  for (const dz of [0, 1]) {
    const z = z0 + dz;
    const topY = G + 5;   // mesma altura do topo da muralha perto
    for (let y = base; y < topY + ((x & 1) === 0 ? 1 : 0) + (tw ? 3 : 0); y++) (y < G + 2 ? farCob : farBri).push({ x, y, z, d: dist });
    // preenche degraus quando a curva anda em z
    if (zp !== z0) for (let y = base; y < topY; y++) farBri.push({ x, y, z: zp + dz, d: dist });
  }
}
const farMeshes = [[farCob, MAT_COBBLE], [farBri, MAT_BRICK]].map(([list, mat]) => {
  const im = new THREE.InstancedMesh(boxGeo, mat, list.length); im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); return [im, list];
});
function farScale(oldT, b) {
  // some na rebobinada (1.85–2.3) e volta crescendo a partir do trecho perto (36.6 → 38.6)
  const out = smooth(1.85 + Math.min(.4, b.d / 800), 2.05 + Math.min(.4, b.d / 800), oldT);
  const back = smooth(36.6 + b.d / 170, 36.9 + b.d / 170, oldT);
  return oldT < 20 ? 1 - out : back;
}
let farState = -1;
function updateFar(oldT) {
  const key = oldT < 1.8 ? 'on' : oldT > 2.9 && oldT < 36.5 ? 'off' : oldT > 40 ? 'on' : 'anim';
  if (key === farState && key !== 'anim') return; farState = key;
  for (const [im, list] of farMeshes) {
    list.forEach((b, i) => {
      const s = key === 'on' ? 1 : key === 'off' ? 0 : farScale(oldT, b);
      im.setMatrixAt(i, s <= .001 ? ZERO : m4.compose(v4.set(b.x, b.y + .5 * s + (1 - s) * 3, b.z), q4.identity(), s4.set(s, s, s)));
    });
    im.instanceMatrix.needsUpdate = true;
  }
}

// ============================================================ câmeras novas (tempo NOVO) por cima das antigas
const TH = TEO_G + 1.6 * S;   // altura do rosto
const NEWSH = [   // [t0, t1, az0, az1, el0, el1, d0, d1, tx, ty, tz]
  [0.0, 1.545, 62, 70, 26, 22, 70, 58, -8, 6, 0],
  [1.545, 3.354, 8, 18, 6, 8, 6.4, 5.4, TEO_X + .3, TH - .2, TEO_Z],
  [3.354, 6.535, -25, -5, 10, 32, 16, 44, -6, 6, 0],
  [6.535, 7.81, 30, 22, 16, 20, 21, 27, -6, 5, 0],
  [12.95, 13.758, 15, 25, 6, 9, 6.2, 5.4, TEO_X + .3, TH - .2, TEO_Z],
  [16.258, 17.94, -10, 5, 8, 10, 8, 7, TEO_X + 2, TH - .3, TEO_Z - 1],
  [34.255, 39, 38, 52, 12, 22, 14, 34, TEO_X + 1, TH, TEO_Z - 1],
];
function newShot(T) { for (const s of NEWSH) if (T >= s[0] && T < s[1]) return s; return null; }
