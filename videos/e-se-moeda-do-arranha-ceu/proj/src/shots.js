import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks } from './props.js';
import { coin, city, tower, drop, windLines, ruler, ring, arrow3, cmats } from './coinprops.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';

export const DURATION = 38.4;

export const CAPTIONS = [
  [0.00, 'E se você'], [0.51, 'soltasse uma moeda'], [1.48, 'do alto de'], [2.05, 'um arranha-céu?'],
  [3.00, 'Muita gente acha'], [3.89, 'que ela chega'], [4.62, 'lá embaixo'], [5.20, 'como uma bala'],
  [6.12, 'Mas o ar'], [6.68, 'não deixa'],
  [7.50, 'Depois de uns'], [8.25, 'quinze metros'], [8.95, 'caindo'], [9.42, 'ela para'], [9.85, 'de acelerar'],
  [10.73, 'Isso tem nome'], [11.62, 'velocidade terminal'],
  [12.95, 'Uma gota'], [13.40, 'de chuva grande'], [14.25, 'trava'], [14.59, 'em uns 36 km/h'],
  [17.01, 'Uma moeda pequena'], [17.97, 'em uns 40'],
  [18.96, 'Um paraquedista'], [19.80, 'de barriga'], [20.40, 'pra baixo'], [21.11, 'em uns 216!'],
  [22.90, 'A moeda é'], [23.43, 'leve e chata'], [24.19, 'Ela gira'], [24.60, 'feito folha'], [25.37, 'e o ar freia'],
  [26.27, 'Um físico americano'], [27.31, 'testou'], [27.73, 'a moeda quicou'], [28.52, 'no rosto dele'], [29.31, 'E nem doeu'],
  [30.08, 'Resposta'], [30.61, 'parece um peteleco'], [31.60, 'na testa'],
  [32.30, 'Mas, por via'], [32.75, 'das dúvidas'], [33.50, 'não jogue nada'], [34.29, 'da janela'],
  [35.00, 'Manda pra quem'], [35.82, 'jurava que a moeda'], [36.85, 'furava a cabeça', 38.3],
];
export const FADES = [[5.98, 6.1, 6.2, 6.34]];

const H = 120; // tower height (stylized ~100 andares)
const idle = (t, k = 1) => Math.sin(t * 1.6) * 0.012 * k;
const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07] };
function standPose(h, t, extra = {}) { const p = { ...STAND, ...extra }; p.chest = [idle(t) + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0]; h.setPose(p); }

// screen projection shared with the overlay
const P = {};
const _v = new THREE.Vector3();
function proj(c, p) { _v.copy(p).project(c); return [(_v.x * 0.5 + 0.5) * 720, (-_v.y * 0.5 + 0.5) * 1280]; }

function worldCity(scene, { withTower = true } = {}) {
  const cty = city({ seed: 3 }); cty.rotation.y = -Math.PI / 2; scene.add(cty);
  if (withTower) {
    const tw = tower(20, H, 20, 0xffffff, 16); tw.position.z = -10; scene.add(tw);
    // roof slab + parapet
    const M = cmats();
    const roof = new THREE.Mesh(new THREE.BoxGeometry(20.6, 0.6, 20.6), M.concrete); roof.position.set(0, H + 0.3, -10); scene.add(roof);
    const par = new THREE.Mesh(new THREE.BoxGeometry(20.6, 1.0, 0.3), M.concrete); par.position.set(0, H + 1.1, 0.15); scene.add(par);
  }
  return cty;
}
function coinFall(c, t, spin = 1) { c.rotation.set(t * 7.3 * spin, t * 2.1, t * 4.7 * spin); }

// ============ 1: hook, coin dropped from the top ============
function shot1({ makeStage }) {
  const scene = makeStage({ shadowSize: 3, sunDir: [-3, 8, 5] });
  worldCity(scene);
  const cn = coin(0.06); scene.add(cn);
  const gl = glowSprite(0xffd060, 0.25); scene.add(gl);
  const c = cam(40); c.far = 900;
  return {
    scene, camera: c,
    update(t) {
      const s0 = V(0.1, H + 1.7, 1.25);
      const fall = t < 0.15 ? 0 : 0.5 * 9.8 * ((t - 0.15) * 0.75) ** 2;
      cn.position.set(s0.x + t * 0.05, s0.y - fall, s0.z + t * 0.35);
      coinFall(cn, t);
      gl.position.copy(cn.position); gl.material.opacity = 0.35 + 0.4 * range(t, 0.5, 2);
      gl.scale.setScalar(0.18 + fall * 0.03);
      const sh = shake(t, 1.2);
      const k = easeInOut(range(t, 0, 3));
      place(c, [0.2 + sh[0], H + 2.3 + sh[1] - k * 0.2, 0.9], [0.4, lerp(H - 8, H - 60, k), lerp(5.5, 4.0, k)]);
      return { bloom: 0.6 };
    },
  };
}

// ============ 2: myth: dummy below, scared ============
function shot2({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 });
  worldCity(scene);
  const d = makeHuman('dummy'); d.root.position.set(0, 0, 1.6); scene.add(d.root);
  const cn = coin(0.03); scene.add(cn); const gl = glowSprite(0xffd060, 0.2); scene.add(gl);
  const st = windLines(16, { w: 0.05, h: 6, len: 0.9, speed: 0, op: 0.0 }); scene.add(st);
  const c = cam(36); c.far = 900;
  return {
    scene, camera: c,
    update(t) {
      const fear = easeOut(range(t, 0.2, 0.7));
      const up = { lSh: [-2.5 * fear, 0, 0.35], rSh: [-2.5 * fear, 0, -0.35], lEl: [-1.1 * fear, 0, 0], rEl: [-1.1 * fear, 0, 0], head: [-0.45, 0, 0], neck: [-0.15, 0, 0] };
      standPose(d, t, up);
      d.setMouth(0.35 + 0.3 * fear + 0.1 * Math.sin(t * 20) * fear);
      d.root.position.x = Math.sin(t * 25) * 0.006 * fear;
      const yy = lerp(9, 2.6, easeIn(range(t, 0, 3.1)));
      cn.position.set(0.05, yy, 1.62); coinFall(cn, t, 2);
      gl.position.copy(cn.position);
      const k = smooth(range(t, 0, 3.1));
      place(c, [lerp(0.9, 0.6, k), lerp(0.55, 0.7, k), lerp(4.6, 4.1, k)], [0, lerp(2.4, 2.1, k), 1.6]);
      P.s2 = proj(c, V(0, 2.1, 1.6));
      return { dof: { focus: c.position.distanceTo(V(0, 1.6, 1.6)), aperture: 0.002, maxblur: 0.006 } };
    },
  };
}

// ============ 3: "But the air won't let it": behind the falling coin, wind lines ============
function shot3({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 });
  worldCity(scene);
  const cn = coin(0.08); scene.add(cn);
  const wl = windLines(46, { w: 0.6, h: 3, len: 0.35, speed: 7, op: 0.9, color: 0x3d7fe0 }); scene.add(wl);
  const c = cam(38); c.far = 900;
  return {
    scene, camera: c,
    update(t) {
      const y = H - 20 - t * 6;
      cn.position.set(2, y, 6); coinFall(cn, t * 0.7);
      wl.position.copy(cn.position); wl.update(t);
      const sh = shake(t, 2.5, 3);
      place(c, [2 + 0.25 + sh[0], y + 0.75 + sh[1], 6 - 0.65], [2, y - 0.6, 6 + 0.25], 0.08);
      return { bloom: 0.5 };
    },
  };
}

// ============ 4: ruler 15 m + speedometer locks at 40 ============
function shot4({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 });
  worldCity(scene);
  const r = ruler(15, 1); r.position.set(-2, H - 15, 0.1); scene.add(r);
  const cn = coin(0.25); scene.add(cn);
  const gl = glowSprite(0xffd060, 1.6); scene.add(gl);
  const c = cam(36); c.far = 900;
  return {
    scene, camera: c,
    update(t) {
      // accelerates over the ruler, then constant
      const fall = t < 1.9 ? 15 * (t / 1.9) ** 2 : 15 + (t - 1.9) * 15.8;
      cn.position.set(0, H + 0.5 - fall, 1.2); coinFall(cn, t);
      gl.position.copy(cn.position); gl.material.opacity = 0.7;
      const k = easeInOut(range(t, 0, 3.2));
      const cy = lerp(H - 6, H - 12, k);
      place(c, [lerp(14, 12, k), cy, 24], [0, cy - 1, 0]);
      P.s4 = { top: proj(c, V(-2, H, 0.1)), bot: proj(c, V(-2, H - 15, 0.1)), coin: proj(c, cn.position), t };
      return { bloom: 0.6 };
    },
  };
}

// ============ 5: terminal velocity: weight = air ============
function shot5({ makeStage }) {
  const scene = makeStage({ shadowSize: 2 });
  const cn = coin(0.12); cn.position.set(0, 1.5, 0); scene.add(cn);
  const down = arrow3(0.45, 0xe5262e, 0.025); down.rotation.z = Math.PI; down.position.set(-0.07, 1.44, 0); scene.add(down);
  const up = arrow3(0.45, 0x2563eb, 0.025); up.position.set(0.07, 0.95, 0); scene.add(up);
  const wl = windLines(30, { w: 0.4, h: 2.2, len: 0.25, speed: 3, op: 0.6 }); wl.position.set(0, 1.4, 0); scene.add(wl);
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      cn.rotation.set(0.35 + Math.sin(t * 2) * 0.15, t * 0.8, 0.15); cn.position.y = 1.5 + Math.sin(t * 3) * 0.01;
      const a = easeOut(range(t, 0.1, 0.5)), b = easeOut(range(t, 0.35, 0.75));
      down.scale.set(1, Math.max(0.001, a), 1); up.scale.set(1, Math.max(0.001, b), 1);
      wl.update(t);
      const k = smooth(range(t, 0, 2.3));
      place(c, [lerp(0.25, -0.15, k), lerp(1.45, 1.35, k), lerp(1.85, 1.65, k)], [0, 1.3, 0]);
      P.s5 = { dn: proj(c, V(0, 1.12, 0)), up: proj(c, V(0, 1.05, 0)) };
      return { bloom: 0.4 };
    },
  };
}

// ============ 6: big raindrop 36 km/h ============
function shot6({ makeStage }) {
  const scene = makeStage({ shadowSize: 2 });
  const dr = drop(0.12); scene.add(dr);
  const small = [];
  for (let i = 0; i < 14; i++) { const s = drop(0.03 + (i % 3) * 0.01); s.position.set(-1.2 + (i * 0.37) % 2.4, 0, -1.5 - (i % 4) * 0.6); scene.add(s); small.push(s); }
  const wl = windLines(26, { w: 0.5, h: 2.4, len: 0.3, speed: 4, op: 0.5 }); scene.add(wl);
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      const y = 1.5 - t * 0.05;
      dr.position.set(0, y, 0); dr.scale.set(1.15 + Math.sin(t * 9) * 0.03, 0.8 - Math.sin(t * 9) * 0.03, 1.15);
      small.forEach((s, i) => { s.position.y = y + 1.2 - ((t * (1.2 + i * 0.07) + i * 0.4) % 2.6); });
      wl.position.set(0, y, 0); wl.update(t);
      const k = smooth(range(t, 0, 4));
      place(c, [lerp(-0.25, 0.2, k), y + lerp(0.15, 0.05, k), lerp(1.0, 0.8, k)], [0, y + 0.1, 0]);
      return { dof: { focus: c.position.distanceTo(dr.position), aperture: 0.02, maxblur: 0.012 }, bloom: 0.4 };
    },
  };
}

// ============ 7: coin 40 km/h ============
function shot7({ makeStage }) {
  const scene = makeStage({ shadowSize: 2 });
  const cn = coin(0.1); scene.add(cn);
  const wl = windLines(30, { w: 0.5, h: 2.4, len: 0.3, speed: 4.5, op: 0.55 }); scene.add(wl);
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      cn.position.set(0, 1.5, 0); coinFall(cn, t * 0.6);
      wl.position.set(0, 1.5, 0); wl.update(t);
      const k = smooth(range(t, 0, 2));
      place(c, [lerp(0.3, -0.1, k), lerp(1.62, 1.55, k), lerp(0.9, 0.75, k)], [0, 1.58, 0]);
      return { bloom: 0.5 };
    },
  };
}

// ============ 8: skydiver 216 km/h ============
function shot8({ makeStage }) {
  const scene = makeStage({ shadowSize: 2.5, sunDir: [-2, 8, 3] });
  const d = makeHuman('dummy'); scene.add(d.root);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.45, 0.16), cmats().pack); pack.position.set(0, 0.38, -0.2); d.j.spine.add(pack);
  const clouds = [];
  const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.35 });
  for (let i = 0; i < 10; i++) { const g = new THREE.Group(); for (let k = 0; k < 5; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.5 + (k % 3) * 0.2, 20, 14), cm); s.position.set(k * 0.55 - 1.1, Math.sin(k) * 0.2, Math.cos(k * 2) * 0.3); g.add(s); } g.userData = { x: ((i * 3.7) % 10) - 5, z: -3 - (i % 4) * 2.5, o: i * 1.7 }; scene.add(g); clouds.push(g); }
  const wl = windLines(50, { w: 1.4, h: 6, len: 0.8, speed: 16, op: 0.6 }); scene.add(wl);
  const c = cam(38);
  return {
    scene, camera: c,
    update(t) {
      // belly down (body horizontal), arms and legs spread
      d.root.position.set(0, 0, 0); d.root.rotation.set(Math.PI / 2 * 0.92, 0, 0);
      d.setPose({ lSh: [-0.2, 0, 1.25], rSh: [-0.2, 0, -1.25], lEl: [-0.9, 0, 0], rEl: [-0.9, 0, 0], lHip: [0.2, 0, 0.35], rHip: [0.2, 0, -0.35], lKn: [0.9, 0, 0], rKn: [0.9, 0, 0], head: [-0.7, 0, 0], neck: [-0.4, 0, 0] });
      d.setMouth(0.55 + 0.25 * Math.sin(t * 13));
      d.root.updateMatrixWorld(true);
      const ctr = V(0, 0, 0.9);
      clouds.forEach(g => { const y = 6 - ((t * 9 + g.userData.o) % 14); g.position.set(g.userData.x, y, g.userData.z); });
      wl.position.copy(ctr); wl.update(t);
      const sh = shake(t, 4, 2);
      const k = smooth(range(t, 0, 3.9));
      place(c, [lerp(1.5, 0.9, k) + sh[0] * 2, lerp(-3.1, -2.7, k) + sh[1] * 2, lerp(3.0, 3.3, k)], [0, 0.35, 0.75]);
      return { bloom: 0.4 };
    },
  };
}

// ============ 9: coin flips like a leaf, air brakes (red rings) ============
function shot9({ makeStage }) {
  const scene = makeStage({ shadowSize: 2 });
  const cn = coin(0.1); scene.add(cn);
  const rings = [0, 1, 2, 3].map(() => { const r = ring(0xff2a2a); scene.add(r); return r; });
  const wl = windLines(24, { w: 0.4, h: 2.2, len: 0.25, speed: 2.5, op: 0.5 }); scene.add(wl);
  const c = cam(32);
  return {
    scene, camera: c,
    update(t) {
      const sw = Math.sin(t * 1.9);
      cn.position.set(sw * 0.12, 1.5 + Math.abs(sw) * 0.02, 0);
      cn.rotation.set(sw * 0.9, t * 0.6, Math.cos(t * 1.9) * 0.5);
      rings.forEach((r, i) => { const p = ((t * 0.7 + i * 0.25) % 1); r.position.set(cn.position.x, 1.5 - 0.02 - p * 0.25, 0); r.rotation.x = Math.PI / 2; r.scale.setScalar(0.06 + p * 0.22); r.material.opacity = 0.75 * (1 - p); });
      wl.position.set(0, 1.5, 0); wl.update(t);
      const k = smooth(range(t, 0, 3.4));
      place(c, [lerp(0.55, 0.35, k), lerp(1.75, 1.62, k), lerp(0.55, 0.45, k)], [cn.position.x * 0.6, 1.46, 0]);
      return { dof: { focus: c.position.distanceTo(cn.position), aperture: 0.02, maxblur: 0.01 }, bloom: 0.55 };
    },
  };
}

// ============ 10: physicist in the wind tunnel, coin bounces off his face ============
function shot10({ makeStage }) {
  const scene = makeStage({ shadowSize: 2.5, sunDir: [-1, 6, 4] });
  const M = cmats();
  const tun = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 8, 48, 1, true), M.tunnel); tun.rotation.x = Math.PI / 2; tun.position.set(0, 1.4, -1); scene.add(tun);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(3, 8), M.concrete); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.0, -1); fl.receiveShadow = true; scene.add(fl);
  const d = makeHuman('jaleco'); scene.add(d.root);
  const cn = coin(0.035); scene.add(cn);
  const wl = windLines(36, { w: 1.2, h: 3, len: 0.4, speed: 5, op: 0.45 }); wl.rotation.x = Math.PI / 2; wl.position.set(0, 1.6, 0.4); scene.add(wl);
  const sp = sparks(30, { speed: 0.6, spread: 1.2, gravity: -2, life: 0.4, size: 0.012, dir: V(0, 0.3, 1), seed: 5, color: [1, 0.85, 0.4] });
  const forehead = V(0, 1.735, 0.1); sp.position.copy(forehead); scene.add(sp);
  const c = cam(34);
  const TI = 1.95; // hit at 28.2 s global (word "quicou")
  return {
    scene, camera: c,
    update(t) {
      const it = t - TI;
      const flinch = it > 0 ? Math.exp(-it * 4) * Math.sin(it * 18) : 0;
      const smile = range(t, 3.0, 3.4);
      standPose(d, t, { head: [-0.15 + flinch * 0.25, 0, 0], neck: [-0.05, 0, 0], lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16] });
      d.setMouth(it > 0 && it < 0.4 ? 0.5 : 0.15 + smile * 0.25);
      let p;
      if (it < 0) { const k = range(t, 0, TI); p = V(lerp(0.05, 0, k), lerp(2.6, forehead.y, easeIn(k)), lerp(0.25, forehead.z + 0.02, k)); }
      else { p = V(0.02 + it * 0.2, forehead.y + it * 1.6 - 4.9 * it * it, forehead.z + 0.02 + it * 0.55); }
      cn.position.copy(p); coinFall(cn, t * 0.8);
      sp.update(it);
      wl.update(t);
      const k = smooth(range(t, 0, 3.8));
      place(c, [lerp(0.75, 0.55, k), lerp(1.75, 1.72, k), lerp(1.35, 1.05, k)], [0, 1.68, 0]);
      P.s10 = proj(c, V(0, 1.98, 0));
      return { dof: { focus: c.position.distanceTo(forehead), aperture: 0.004, maxblur: 0.008 }, bloom: 0.45 };
    },
  };
}

// ============ 11: payoff peteleco on the dummy ============
function shot11({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 });
  worldCity(scene);
  const d = makeHuman('dummy'); d.root.position.set(0, 0, 1.6); scene.add(d.root);
  const cn = coin(0.03); scene.add(cn);
  const sp = sparks(24, { speed: 0.7, spread: 1.3, gravity: -2, life: 0.35, size: 0.02, dir: V(0, 1, 0.3), seed: 7, color: [1, 0.85, 0.4] });
  const top = V(0, 1.9, 1.7); sp.position.copy(top); scene.add(sp);
  const c = cam(34); c.far = 900;
  const TI = 0.95; // ~31.0 s global
  return {
    scene, camera: c,
    update(t) {
      const it = t - TI;
      const knock = it > 0 ? Math.exp(-it * 3.5) * Math.sin(it * 14) : 0;
      const laugh = range(t, 1.5, 1.8);
      standPose(d, t, { head: [-0.35 + knock * 0.35, 0, 0], neck: [-0.1, 0, 0], rSh: [-2.0 * laugh, 0, -0.3], rEl: [-1.6 * laugh, 0, 0] });
      d.setMouth(it < 0 ? 0.1 : it < 0.5 ? 0.7 : 0.35 + 0.3 * laugh * Math.abs(Math.sin(t * 11)));
      let p;
      if (it < 0) p = V(0.02, lerp(6, top.y, easeIn(range(t, 0, TI))), 1.72);
      else p = V(0.02 + it * 0.35, top.y + it * 1.5 - 4.9 * it * it, 1.72 + it * 0.3);
      if (p.y < 0.02) p.y = 0.02;
      cn.position.copy(p); coinFall(cn, t);
      sp.update(it);
      const k = smooth(range(t, 0, 2.3));
      place(c, [lerp(0.55, 0.45, k), lerp(1.75, 1.7, k), lerp(3.1, 2.75, k)], [0, 1.72, 1.6]);
      P.s11 = proj(c, V(0.25, 2.15, 1.6));
      return { dof: { focus: c.position.distanceTo(top), aperture: 0.002, maxblur: 0.006 } };
    },
  };
}

// ============ 12: safety: dummy wags finger under the tower ============
function shot12({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 });
  worldCity(scene);
  const d = makeHuman('dummy'); d.root.position.set(0, 0, 1.6); d.root.rotation.y = 0.2; scene.add(d.root);
  const c = cam(40); c.far = 900;
  return {
    scene, camera: c,
    update(t) {
      const wag = Math.sin(t * 9) * 0.35;
      standPose(d, t, { rSh: [-1.4, 0, -0.25], rEl: [-1.3, wag, 0], head: [-0.05, wag * 0.2, 0] });
      d.setMouth(0.2 + 0.2 * Math.abs(Math.sin(t * 8)));
      const k = smooth(range(t, 0, 2.7));
      place(c, [lerp(0.4, 0.7, k), lerp(0.7, 0.55, k), lerp(4.2, 4.6, k)], [0, lerp(1.9, 2.7, k), 1.0]);
      return {};
    },
  };
}

// ============ 13: ending: tower + coin on the sidewalk ============
function shot13({ makeStage }) {
  const scene = makeStage({ shadowSize: 2 });
  worldCity(scene);
  const cn = coin(0.04); cn.position.set(0, 0.006, 2.2); cn.rotation.set(0, 0.4, 0); scene.add(cn);
  const gl = glowSprite(0xffd060, 0.1); gl.position.set(0, 0.03, 2.2); scene.add(gl);
  const c = cam(44); c.far = 900;
  return {
    scene, camera: c,
    update(t) {
      gl.material.opacity = 0.25 + 0.3 * Math.sin(t * 4) ** 2;
      const k = easeInOut(range(t, 0, 3.4));
      place(c, [0.15, lerp(0.22, 0.6, k), lerp(3.0, 4.2, k)], [0, lerp(0.1, 30, k), lerp(2.2, -10, k)]);
      return { bloom: 0.6 };
    },
  };
}

export const SHOTS = [
  { start: 0, end: 3.0, build: shot1 },
  { start: 3.0, end: 6.12, build: shot2 },
  { start: 6.12, end: 7.5, build: shot3 },
  { start: 7.5, end: 10.73, build: shot4 },
  { start: 10.73, end: 12.95, build: shot5 },
  { start: 12.95, end: 17.0, build: shot6 },
  { start: 17.0, end: 18.96, build: shot7 },
  { start: 18.96, end: 22.89, build: shot8 },
  { start: 22.89, end: 26.26, build: shot9 },
  { start: 26.26, end: 30.07, build: shot10 },
  { start: 30.07, end: 32.3, build: shot11 },
  { start: 32.3, end: 35.0, build: shot12 },
  { start: 35.0, end: 38.4, build: shot13 },
];

// ---------------- 2D overlays (HTML) ----------------
const backOut = x => { x = clamp(x); const c1 = 2, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const pop = (t, t0, d = 0.25) => backOut((t - t0) / d);
function box(html, x, y, s = 1, rot = 0, cls = '', extra = '') {
  if (s <= 0.001) return '';
  return `<div class="o ${cls}" style="left:${x}px;top:${y}px;transform:translate(-50%,-50%) scale(${s.toFixed(3)}) rotate(${rot}deg);${extra}">${html}</div>`;
}
function speedo(v, label, x, y, s = 1, color = '#ffd21f') {
  const a0 = -210, a1 = 30, a = a0 + (a1 - a0) * clamp(v / 240);
  const R = 92, rad = d => d * Math.PI / 180;
  const pt = (d, r) => `${(110 + Math.cos(rad(d)) * r).toFixed(1)},${(110 + Math.sin(rad(d)) * r).toFixed(1)}`;
  let ticks = '';
  for (let k = 0; k <= 12; k++) { const d = a0 + (a1 - a0) * k / 12; ticks += `<line x1="${pt(d, R - 4).split(',')[0]}" y1="${pt(d, R - 4).split(',')[1]}" x2="${pt(d, R - (k % 3 ? 14 : 24)).split(',')[0]}" y2="${pt(d, R - (k % 3 ? 14 : 24)).split(',')[1]}" stroke="#fff" stroke-width="${k % 3 ? 3 : 5}"/>`; }
  const large = (a - a0) > 180 ? 1 : 0;
  const arc = v > 0.5 ? `<path d="M ${pt(a0, R)} A ${R} ${R} 0 ${large} 1 ${pt(a, R)}" stroke="${color}" stroke-width="12" fill="none" stroke-linecap="round"/>` : '';
  const svg = `<svg width="220" height="220" viewBox="0 0 220 220"><circle cx="110" cy="110" r="104" fill="#14161c" stroke="#111" stroke-width="6"/><circle cx="110" cy="110" r="98" fill="none" stroke="#3a3f4b" stroke-width="3"/>${ticks}${arc}<line x1="110" y1="110" x2="${pt(a, R - 18).split(',')[0]}" y2="${pt(a, R - 18).split(',')[1]}" stroke="#e5262e" stroke-width="7" stroke-linecap="round"/><circle cx="110" cy="110" r="11" fill="#e5262e"/><text x="110" y="168" text-anchor="middle" font-size="44" fill="#fff" font-family="Cap" font-weight="700">${Math.round(v)}</text><text x="110" y="196" text-anchor="middle" font-size="20" fill="#aab" font-family="Cap" font-weight="700">km/h</text></svg>`;
  return box(`<div class="tag" style="font-size:30px;padding:4px 16px;margin:0 auto 8px;display:inline-block">${label}</div><br>${svg}`, x, y, s);
}

export function OVERLAY(t) {
  let h = '';
  // 1: hook title from 0.0
  if (t < 3.0) h += box('MOEDA DO<br><b>100º ANDAR?</b>', 360, 230, pop(t, 0, 0.22), -2, 'big');
  // 2: myth tag with X
  if (t >= 3.6 && t < 6.12) {
    const s = pop(t, 3.6);
    h += box('MITO: FURA A CABEÇA', 360, 220, s, -3, 'tag');
    if (t > 4.9) h += box('<span style="color:#e5262e;font-size:190px;-webkit-text-stroke:6px #111;paint-order:stroke fill">✕</span>', 360, 225, pop(t, 4.9), 0, '');
  }
  // 4: ruler label + speedometer
  if (t >= 7.5 && t < 10.73) {
    const lt = t - 7.5, s4 = P.s4;
    if (s4) {
      h += box('15 m', clamp(s4.bot[0] + 110, 120, 600), clamp(s4.bot[1], 300, 880), pop(lt, 0.7), -4, 'tag');
    }
    const v = lt < 1.9 ? 40 * (lt / 1.9) * (2 - lt / 1.9) : 40;
    h += speedo(v, 'MOEDA', 560, 290, pop(lt, 0.2));
    if (lt > 1.95) h += box('TRAVOU!', 560, 470, pop(lt, 1.95), -6, 'tag red');
  }
  // 5: forces + yellow card
  if (t >= 10.73 && t < 12.95) {
    const lt = t - 10.73, s5 = P.s5;
    if (s5) {
      h += box('PESO ⬇', 170, 650, pop(lt, 0.35), -3, 'tag red');
      h += box('AR ⬆', 560, 720, pop(lt, 0.6), 3, 'tag blue');
    }
    if (t >= 11.62) h += box('VELOCIDADE<br>TERMINAL', 360, 210, pop(t, 11.62, 0.3), -3, 'card');
  }
  // 6/7/8: escalation speedometers
  if (t >= 12.95 && t < 17.0) { const lt = t - 12.95; const v = 36 * clamp(range(lt, 0.3, 2.0) * (2 - range(lt, 0.3, 2.0))); h += speedo(lt > 1.6 ? 36 : v, 'GOTA', 360, 280, pop(lt, 0.2), '#3aa0ff'); }
  if (t >= 17.0 && t < 18.96) { const lt = t - 17.0; const v = 40 * clamp(range(lt, 0.0, 1.0) * (2 - range(lt, 0.0, 1.0))); h += speedo(v, 'MOEDA', 360, 280, pop(lt, 0, 0.18)); }
  if (t >= 18.96 && t < 22.89) {
    const lt = t - 18.96;
    if (lt < 2.75) {
      const k = range(lt, 0.4, 2.3), v = 216 * k * (2 - k);
      const jit = lt > 1.6 ? Math.sin(t * 60) * 5 : 0;
      h += box(speedo(v, 'PARAQUEDISTA', 0, 0, 1, '#e5262e'), 540 + jit, 230 + jit * 0.6, pop(lt, 0.15, 0.18) * 0.85);
    } else {
      const bars = [[36, 'GOTA', '#3aa0ff'], [40, 'MOEDA', '#ffd21f'], [216, 'PARAQUEDISTA', '#e5262e']];
      let inner = '<div style="display:flex;align-items:flex-end;gap:26px;height:380px;background:rgba(20,22,28,.82);border:5px solid #111;border-radius:22px;padding:22px 28px 16px">';
      bars.forEach(([v, n, col], i) => {
        const g = easeOut(range(lt, 2.75 + i * 0.12, 3.1 + i * 0.12));
        inner += `<div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%"><div style="color:#fff;font-size:34px">${v}</div><div style="width:110px;height:${(v / 216 * 250 * g).toFixed(0)}px;background:${col};border:4px solid #111;border-radius:10px 10px 0 0"></div><div style="color:#fff;font-size:${i == 2 ? 17 : 22}px;margin-top:6px">${n}</div></div>`;
      });
      inner += '</div>';
      h += box(inner, 360, 330, pop(lt, 2.7, 0.2));
      if (lt > 3.25) h += box('de longe!', 520, 120, pop(lt, 3.25), -8, 'hand');
    }
  }
  // 9: leaf
  if (t >= 23.9 && t < 26.26) h += box('GIRA FEITO FOLHA 🍂', 360, 230, pop(t, 24.19), -3, 'tag');
  if (t >= 25.5 && t < 26.26) h += box('AR FREIA', 360, 330, pop(t, 25.75), 3, 'tag red');
  // 10: test label
  if (t >= 26.5 && t < 30.07) h += box('TESTE DE UM FÍSICO', 360, 200, pop(t, 26.5), -2, 'tag');
  if (t >= 29.31 && t < 30.07) h += box('NEM DOEU ✔', 360, 300, pop(t, 29.31), 3, 'tag blue');
  // 11: peteleco balloon
  if (t >= 31.0 && t < 32.3 && P.s11) h += box('PETELECO!', 470, 260, pop(t, 31.0, 0.2), -8, 'card', 'font-size:48px');
  // 12: safety sign
  if (t >= 32.3 && t < 35.0) h += box('⚠ NÃO JOGUE<br>NADA DA JANELA', 360, 250, pop(t, 32.4, 0.3), -2, 'card', 'font-size:50px');
  // 13: ending
  if (t >= 35.0) {
    h += box('E SE…?<br><b>NOVO TODA SEMANA</b>', 360, 230, pop(t, 35.2), -2, 'big', 'font-size:52px');
    h += box('@mundoemhistorias', 360, 380, pop(t, 35.6), 0, 'tag');
  }
  return h;
}
