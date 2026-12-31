// Portas que abrem de verdade: a folha sai do modelo do apartamento (com a luz já gravada) e gira ou corre no trilho.
import * as T from 'three';
import { toca as som } from './som.js';
const { PI, min, max } = Math, macio = k => k * k * (3 - 2 * k), V = (x, y, z) => new T.Vector3(x, y, z);

/** tira do modelo os triângulos que cabem inteiros na caixa e devolve uma peça solta, com o eixo em `eixo` */
function solta(raiz, malha, [x0, y0, z0, x1, y1, z1], eixo) {
  const g = malha.geometry, ix = g.index, P = g.attributes.position, v = V(0, 0, 0), dentro = new Uint8Array(P.count), fica = [], sai = []; malha.updateWorldMatrix(true, false); const M = raiz.matrixWorld.clone().invert().multiply(malha.matrixWorld);
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); dentro[i] = v.x >= x0 && v.x <= x1 && v.y >= y0 && v.y <= y1 && v.z >= z0 && v.z <= z1 ? 1 : 0; }
  for (let i = 0; i < ix.count; i += 3) { const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; (t.every(k => dentro[k]) ? sai : fica).push(...t); }
  if (!sai.length) return null; g.setIndex(fica); const novo = new Map(), lista = []; const idx = sai.map(k => { if (!novo.has(k)) { novo.set(k, lista.length); lista.push(k); } return novo.get(k); }), q = new T.BufferGeometry(); q.setIndex(idx);
  for (const [n, a] of Object.entries(g.attributes)) { const d = new Float32Array(lista.length * a.itemSize); lista.forEach((k, i) => { for (let c = 0; c < a.itemSize; c++) d[i * a.itemSize + c] = a.getComponent(k, c); }); q.setAttribute(n, new T.BufferAttribute(d, a.itemSize)); }
  q.applyMatrix4(M); q.translate(-eixo[0], -eixo[1], -eixo[2]); const m = new T.Mesh(q, malha.material); m.castShadow = malha.castShadow; m.receiveShadow = false; return m;
}
const varias = (raiz, malhas, caixa, eixo) => malhas.map(m => solta(raiz, m, caixa, eixo)).filter(Boolean);

// ---------- a conta de cada tipo de porta, em qualquer parede ----------
// E: dobradiça no meio da parede · c: da dobradiça para o trinco · n: para onde a folha abre · w: largura · zc: folha fora do eixo
const giroDe = (x, z) => Math.atan2(-z, x);
export function gira({ nome, E, c, n, w, esp = .14, zc = 0, g, alav }) {
  const fecha = giroDe(...c), abre0 = giroDe(...n), dif = ((abre0 - fecha + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, lz = Math.sin(fecha) * n[0] + Math.cos(fecha) * n[1] > 0 ? 1 : -1, H = [E[0] + n[0] * esp / 2, E[1] + n[1] * esp / 2]; g.position.set(H[0], 0, H[1]);
  const uv = (x, z) => [(x - E[0]) * c[0] + (z - E[1]) * c[1], (x - E[0]) * n[0] + (z - E[1]) * n[1]], pt = (u, v) => [E[0] + c[0] * u + n[0] * v, E[1] + c[1] * u + n[1] * v], cx = [pt(0, -.05), pt(w, .05)], UP = V(0, 1, 0), mao = -(-n[1] * c[0] + n[0] * c[1]) > 0 ? 'R' : 'L';
  const d = { nome, tipo: 'gira', g, k: 0, quer: 0, dura: 1.15, n, caixa: [min(cx[0][0], cx[1][0]), min(cx[0][1], cx[1][1]), max(cx[0][0], cx[1][0]), max(cx[0][1], cx[1][1])], meio: pt(w / 2, 0), corta: (a, b) => { const p = uv(...a), q = uv(...b); if (p[1] * q[1] >= 0) return false; const u = p[0] - p[1] * (q[0] - p[0]) / (q[1] - p[1]); return u > -.1 && u < w + .1; },
    onde: (x, z) => uv(x, z)[1] < 0 ? { p: pt(w * .93, -.6), mao, empurra: true } : { p: pt(w + .14, .66), mao: mao === 'R' ? 'L' : 'R' }, lado: (x, z) => uv(x, z)[1] < 0 ? -1 : 1, giro: () => fecha + dif * d.a,
    punho: (s, v) => v.set(w - .1, 1.02, zc + s * lz * .035).applyAxisAngle(UP, d.giro()).add(g.position), normal: (s, v) => v.set(0, 0, -s * lz).applyAxisAngle(UP, d.giro()), poe() { g.rotation.y = d.giro(); }, trava(v) { alav.rotation.z = -v * .55; }, sons: ['trinco', 'porta', 'encosta'] }; return d;
}
/** a..b: vão que a folha fecha · anda: lado para onde ela corre (+1 ou -1) · z0: parede · zf: trilho da folha */
export function corre({ nome, a, b, anda, z0 = 0, zf = -.028, g }) {
  const L = b - a, ponta = anda < 0 ? b : a, x0 = a, px = anda < 0 ? L - .045 : .045, sx = ponta + anda * .58, d = { nome, tipo: 'corre', g, anda, k: 0, quer: 0, dura: 1.45, caixa: [a - .02, z0 - .08, b + .02, z0 + .06], meio: [(a + b) / 2, z0], corta: (p, q) => { const u = p[1] - z0, v = q[1] - z0; if (u * v >= 0) return false; const x = p[0] - u * (q[0] - p[0]) / (v - u); return x > a - .1 && x < b + .1; },
    onde: (x, z) => z > z0 ? { p: [sx, z0 + .44], mao: anda < 0 ? 'R' : 'L' } : { p: [sx, z0 - .46], mao: anda < 0 ? 'L' : 'R' }, lado: (x, z) => z > z0 ? 1 : -1, punho: (s, v) => v.set(px + g.position.x, 1.05, s * .045 + zf), normal: (s, v) => v.set(0, 0, -s), poe() { g.position.set(x0 + anda * L * d.a, 0, z0 + zf); }, trava() {}, sons: ['travinha', 'abre_correr', null] }; return d;
}
const ferro = () => new T.MeshStandardMaterial({ color: 0x24262a, roughness: .35, metalness: .7 });
export function puxadores(g, x) { const met = ferro(); for (const s of [-1, 1]) { const m = new T.Mesh(new T.CapsuleGeometry(.011, .2, 3, 10), met); m.position.set(x, 1.05, s * .045); g.add(m); for (const y of [-.08, .08]) { const b = new T.Mesh(new T.CylinderGeometry(.007, .007, .03, 8), met); b.rotation.x = PI / 2; b.position.set(x, 1.05 + y, s * .03); g.add(b); } } }
export function alavancas(w) { const a = new T.Group(), met = new T.MeshStandardMaterial({ color: 0x3a3a3c, roughness: .3, metalness: .85 }); a.position.set(w - .06, 1.02, 0); for (const s of [-1, 1]) { const m = new T.Mesh(new T.CapsuleGeometry(.009, .105, 3, 10).rotateZ(PI / 2), met), e = new T.Mesh(new T.CylinderGeometry(.009, .009, .04, 10).rotateX(PI / 2), met), r = new T.Mesh(new T.CylinderGeometry(.024, .024, .006, 20).rotateX(PI / 2), met); m.position.set(-.05, 0, s * .06); e.position.z = s * .04; r.position.z = s * .023; a.add(m, e, r); } return a; }

/** as portas do Maré Alta, tiradas do modelo pronto */
export function criarPortas(raiz, malhas, vidro) {
  const E = [1.24, 0, 4.35], g = new T.Group(), alav = new T.Group(), folha = varias(raiz, malhas.filter(m => m.userData.mat === 'porta'), [1.2, 0, 4.2, 2.2, 2.2, 4.4], E), mac = varias(raiz, malhas.filter(m => m.userData.mat === 'macaneta'), [1.9, .95, 4.2, 2.2, 1.1, 4.36], [2.07, 1.02, 4.35]);
  g.add(...folha, alav); alav.position.set(2.07 - E[0], 1.02, 0); for (const m of mac) { alav.add(m); const o = m.clone(); o.scale.z = -1; o.position.z = -.04; o.material = m.material; alav.add(o); } raiz.add(g);
  const E2 = [-2.4, 0, -.028], g2 = new T.Group(); g2.name = 'porta-varanda'; g2.add(...varias(raiz, malhas.filter(m => m.userData.mat === 'aluminio'), [-2.412, .01, -.049, -.888, 2.4, -.007], E2)); const p = new T.Mesh(new T.PlaneGeometry(1.43, 2.3), vidro); p.position.set(.75, 1.2, 0); p.userData.vidro = true; g2.add(p); puxadores(g2, 1.455); raiz.add(g2);
  return ligar([gira({ nome: 'quarto', E: [1.17, 4.35], c: [0, -1], n: [1, 0], w: .85, zc: -.02, g, alav }), corre({ nome: 'varanda', a: -.9, b: .6, anda: -1, g: g2 })]);
}
export function ligar(todas) {
  const w = V(0, 0, 0);
  for (const d of todas) {
    d.a = 0; d.fechada = () => d.a < .72; const onde = () => { d.g.getWorldPosition(w); return [w.x, w.y + 1, w.z]; };
    d.abrir = () => { if (d.quer) return; d.quer = 1; som(d.sons[1], { vol: .9, em: onde() }); }; d.fechar = (ja) => { d.quer = 0; if (ja) d.k = 0; else if (d.k > .05) som(d.tipo === 'gira' ? d.sons[1] : 'fecha_correr', { vol: .6, em: onde() }); }; d.puxa = v => d.trava(v); d.clica = () => som(d.sons[0], { vol: .9, em: onde() });
    d.passo = dt => { const era = d.k; d.k = d.quer ? min(1, d.k + dt / d.dura) : max(0, d.k - dt / d.dura); d.a = macio(d.k); if (d.tipo === 'gira' && d.k > .82) d.a += Math.sin((d.k - .82) / .18 * PI) * .012; d.poe(); if (era !== d.k) { if (d.k === 0 && era > 0) som(d.tipo === 'gira' ? 'encosta' : 'travinha', { vol: .8, em: onde() }); if (d.k === 1 && d.sons[2]) som(d.sons[2], { vol: .35, em: onde() }); return true; } return false; }; d.poe();
  }
  return todas;
}
