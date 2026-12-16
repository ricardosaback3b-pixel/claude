import * as THREE from 'three';

const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
let MM = null;
export function cmats() {
  if (MM) return MM;
  MM = {
    gold: new THREE.MeshPhysicalMaterial({ color: 0xf2b632, metalness: 1, roughness: 0.22, clearcoat: 0.6, emissive: 0x4a2a00, emissiveIntensity: 0.35 }),
    goldDark: new THREE.MeshPhysicalMaterial({ color: 0xc88a1a, metalness: 1, roughness: 0.3 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0xb9bcc2, roughness: 0.9 }),
    asphalt: new THREE.MeshStandardMaterial({ color: 0x4a4d55, roughness: 0.95 }),
    sidewalk: new THREE.MeshStandardMaterial({ color: 0x9c9890, roughness: 0.9 }),
    park: new THREE.MeshStandardMaterial({ color: 0x6fae5a, roughness: 0.95 }),
    stripe: new THREE.MeshStandardMaterial({ color: 0xf5f5f0, roughness: 0.8 }),
    water: new THREE.MeshPhysicalMaterial({ color: 0x3aa0ff, roughness: 0.05, transmission: 0.2, clearcoat: 1, emissive: 0x0a3a80, emissiveIntensity: 0.5 }),
    rail: new THREE.MeshStandardMaterial({ color: 0x6b7280, metalness: 0.6, roughness: 0.4 }),
    ruler: new THREE.MeshStandardMaterial({ color: 0xffd21f, roughness: 0.6 }),
    rulerMark: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.6 }),
    tunnel: new THREE.MeshStandardMaterial({ color: 0xdfe6ee, roughness: 0.5, metalness: 0.2, side: THREE.BackSide }),
    pack: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.7 }),
  };
  return MM;
}

// coin: a gold disc, faces along +y, radius 1 unit * scale (real ~1 cm)
export function coin(r = 0.1) {
  const M = cmats();
  const g = new THREE.Group();
  const th = r * 0.14;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, th, 64), M.gold); g.add(body);
  for (const s of [1, -1]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.9, r * 0.05, 10, 64), M.goldDark);
    rim.rotation.x = Math.PI / 2; rim.position.y = s * th / 2; g.add(rim);
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.42, r * 0.46, th * 0.5, 48), M.goldDark);
    boss.position.y = s * (th / 2 + th * 0.2); g.add(boss);
    // little star relief
    const sh = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, rr = (i % 2 ? 0.14 : 0.32) * r; const x = Math.sin(a) * rr, y = Math.cos(a) * rr; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
    const st = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: th * 0.25, bevelEnabled: false }), M.gold);
    st.rotation.x = -s * Math.PI / 2; st.position.y = s * (th / 2 + th * 0.45); g.add(st);
  }
  g.r = r;
  return shadow(g);
}

// window texture for skyscraper facades
let _win;
function windowTex() {
  if (_win) return _win;
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#8fa3b8'; x.fillRect(0, 0, 256, 512);
  for (let r = 0; r < 16; r++) for (let k = 0; k < 8; k++) {
    const v = 0.75 + 0.25 * Math.sin(r * 7.1 + k * 3.3);
    x.fillStyle = `rgb(${Math.round(70 * v)},${Math.round(120 * v)},${Math.round(175 * v)})`;
    x.fillRect(k * 32 + 4, r * 32 + 5, 24, 24);
    x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(k * 32 + 4, r * 32 + 5, 24, 5);
  }
  _win = new THREE.CanvasTexture(c); _win.colorSpace = THREE.SRGBColorSpace;
  _win.wrapS = _win.wrapT = THREE.RepeatWrapping;
  return _win;
}
// skyscraper: w x h x d, base at y=0
export function tower(w, h, d, tint = 0xffffff, floorsPerTex = 16) {
  const t = windowTex().clone(); t.needsUpdate = true;
  t.repeat.set(Math.max(1, Math.round(w / 2)), h / (floorsPerTex * 0.5));
  const mat = new THREE.MeshStandardMaterial({ map: t, color: tint, roughness: 0.35, metalness: 0.3 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.y = h / 2; m.castShadow = m.receiveShadow = true;
  return m;
}

// ground with street, sidewalks and a few towers: centred at origin, street along z
export function city({ towers = true, seed = 1 } = {}) {
  const M = cmats();
  const g = new THREE.Group();
  const grd = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), M.sidewalk); grd.rotation.x = -Math.PI / 2; grd.receiveShadow = true; g.add(grd);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(8, 400), M.asphalt); st.rotation.x = -Math.PI / 2; st.position.set(5, 0.005, 0); st.receiveShadow = true; g.add(st);
  for (let i = -40; i < 40; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 1.5), M.stripe); s.rotation.x = -Math.PI / 2; s.position.set(5, 0.01, i * 4); g.add(s); }
  if (towers) {
    let r = seed * 9301;
    const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 70; i++) {
      const side = i % 2 ? 1 : -1;
      const x = side > 0 ? 12 + rnd() * 60 : -3 - rnd() * 60, z = 140 - rnd() * 280;
      if (side < 0 && x > -14 && Math.abs(z) < 16) continue;
      if (i % 9 === 0) { const pk = new THREE.Mesh(new THREE.PlaneGeometry(10, 12), MM.park); pk.rotation.x = -Math.PI / 2; pk.position.set(x, 0.01, z); g.add(pk); continue; }
      const h = 15 + rnd() * 60;
      const tw = tower(6 + rnd() * 5, h, 6 + rnd() * 5, [0xffffff, 0xe8f0ff, 0xfff2e0][i % 3]);
      tw.position.x = x; tw.position.z = z; g.add(tw);
    }
  }
  return g;
}

// raindrop (tip up), height ~ 2*r
export function drop(r = 0.1) {
  const M = cmats();
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const a = i / 24 * Math.PI;
    const y = -Math.cos(a) * r;
    let rad = Math.sin(a) * r;
    if (a > Math.PI / 2) { const k = (a - Math.PI / 2) / (Math.PI / 2); rad *= 1 - k * 0.15; }
    pts.push(new THREE.Vector2(rad, y));
  }
  // flattened bottom like a real big drop (hamburger bun)
  const geo = new THREE.LatheGeometry(pts, 48);
  const m = new THREE.Mesh(geo, M.water);
  m.scale.set(1.15, 0.8, 1.15);
  m.castShadow = true;
  return m;
}

// wind streak lines that move along +y relative to group; update(t)
export function windLines(n = 40, { w = 1.5, h = 4, len = 0.4, speed = 6, seed = 3, color = 0xffffff, op = 0.55 } = {}) {
  const g = new THREE.Group();
  let r = seed * 7919;
  const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const L = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, len * (0.6 + rnd() * 0.8), 6), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, toneMapped: false }));
    const a = rnd() * Math.PI * 2, rr = 0.25 + rnd() * w;
    m.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr);
    L.push({ m, y0: rnd() * h, sp: speed * (0.7 + rnd() * 0.6) });
    g.add(m);
  }
  g.update = (t) => { for (const l of L) { const y = ((l.y0 + t * l.sp) % h) - h / 2; l.m.position.y = y; l.m.material.opacity = op * Math.min(1, (h / 2 - Math.abs(y)) * 2); } };
  g.update(0);
  return g;
}

// yellow vertical measuring tape with marks, height H (base at y=0), label marks every 'step'
export function ruler(H = 15, step = 1) {
  const M = cmats();
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, H, 0.08), M.ruler); b.position.y = H / 2; g.add(b);
  for (let i = 0; i <= H / step; i++) {
    const big = i % 5 === 0;
    const m = new THREE.Mesh(new THREE.BoxGeometry(big ? 0.35 : 0.18, 0.06, 0.09), M.rulerMark);
    m.position.set(-0.25 + (big ? 0.175 : 0.09), i * step, 0.01); g.add(m);
  }
  return g;
}

// red ring (air pressure)
export function ring(color = 0xff3030) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 10, 64), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
  return m;
}

// simple arrow (points +y), length L
export function arrow3(L = 1, color = 0xff3030, r = 0.06) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.4, emissive: color, emissiveIntensity: 0.35 });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L * 0.72, 16), mat); sh.position.y = L * 0.36; g.add(sh);
  const hd = new THREE.Mesh(new THREE.ConeGeometry(r * 2.4, L * 0.28, 20), mat); hd.position.y = L * 0.86; g.add(hd);
  return shadow(g);
}
