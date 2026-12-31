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

/** lugar: onde fica quem abre, de cada lado · punho(p): ponto da maçaneta agora, na planta */
export function criarPortas(raiz, malhas, vidro) {
  const quarto = (() => {
    const E = [1.24, 0, 4.35], g = new T.Group(), alav = new T.Group(); g.position.set(...E); g.name = 'porta-quarto'; const folha = varias(raiz, malhas.filter(m => m.userData.mat === 'porta'), [1.2, 0, 4.2, 2.2, 2.2, 4.4], E), mac = varias(raiz, malhas.filter(m => m.userData.mat === 'macaneta'), [1.9, .95, 4.2, 2.2, 1.1, 4.36], [2.07, 1.02, 4.35]);
    g.add(...folha, alav); alav.position.set(2.07 - E[0], 1.02, 0); for (const m of mac) { alav.add(m); const o = m.clone(); o.scale.z = -1; o.position.z = -.04; o.material = m.material; alav.add(o); } raiz.add(g);
    const d = { nome: 'quarto', tipo: 'gira', g, k: 0, quer: 0, dura: 1.15, caixa: [1.15, 3.48, 1.25, 4.38], meio: [1.2, 3.92], corta: (a, b) => (a[0] - 1.2) * (b[0] - 1.2) < 0 && (() => { const z = a[1] + (b[1] - a[1]) * (1.2 - a[0]) / (b[0] - a[0]); return z > 3.4 && z < 4.45; })(),
      onde: x => x < 1.2 ? { p: [.60, 3.56], mao: 'R', empurra: true } : { p: [1.86, 3.36], mao: 'L' }, lado: x => x < 1.2 ? -1 : 1,
      punho: (s, v) => { const a = PI / 2 * (1 - d.a); v.set(.75, 1.02, s < 0 ? -.055 : .015).applyAxisAngle(V(0, 1, 0), a); return v.add(g.position); }, normal: (s, v) => v.set(0, 0, s < 0 ? 1 : -1).applyAxisAngle(V(0, 1, 0), PI / 2 * (1 - d.a)),
      poe() { g.rotation.y = PI / 2 * (1 - d.a); }, trava(v) { alav.rotation.z = -v * .55; }, sons: ['trinco', 'porta', 'encosta'] }; return d;
  })();
  const varanda = (() => {
    const E = [-2.4, 0, -.028], g = new T.Group(); g.position.set(...E); g.name = 'porta-varanda'; const folha = varias(raiz, malhas.filter(m => m.userData.mat === 'aluminio'), [-2.412, .01, -.049, -.888, 2.4, -.007], E); g.add(...folha);
    const p = new T.Mesh(new T.PlaneGeometry(1.43, 2.3), vidro); p.position.set(.75, 1.2, 0); g.add(p); motorFolha(p); const met = new T.MeshStandardMaterial({ color: 0x24262a, roughness: .35, metalness: .7 }); for (const s of [-1, 1]) { const m = new T.Mesh(new T.CapsuleGeometry(.011, .2, 3, 10), met); m.position.set(1.455, 1.05, s * .045); g.add(m); for (const y of [-.08, .08]) { const b = new T.Mesh(new T.CylinderGeometry(.007, .007, .03, 8), met); b.rotation.x = PI / 2; b.position.set(1.455, 1.05 + y, s * .03); g.add(b); } } raiz.add(g);
    const d = { nome: 'varanda', tipo: 'corre', g, k: 0, quer: 0, dura: 1.45, caixa: [-.92, -.08, .62, .06], meio: [-.15, 0], corta: (a, b) => a[1] * b[1] < 0 && (() => { const x = a[0] - a[1] * (b[0] - a[0]) / (b[1] - a[1]); return x > -1 && x < .7; })(),
      onde: (x, z) => z > 0 ? { p: [.02, .44], mao: 'R' } : { p: [.02, -.46], mao: 'L' }, lado: (x, z) => z > 0 ? 1 : -1,
      punho: (s, v) => v.set(1.455 + g.position.x, 1.05, s * .045 - .028), normal: (s, v) => v.set(0, 0, -s), poe() { g.position.x = E[0] + 1.5 * (1 - d.a); }, trava() {}, sons: ['trinco', 'correr', null] }; return d;
  })();
  function motorFolha(p) { p.userData.vidro = true; }
  const todas = [quarto, varanda], w = V(0, 0, 0);
  for (const d of todas) {
    d.a = 0; d.fechada = () => d.a < .72; const onde = () => { d.g.getWorldPosition(w); return [w.x, w.y + 1, w.z]; };
    d.abrir = () => { if (d.quer) return; d.quer = 1; som(d.sons[1], { vol: .9, em: onde() }); }; d.fechar = (ja) => { d.quer = 0; if (ja) d.k = 0; else if (d.k > .05) som(d.sons[1], { vol: .6, em: onde() }); }; d.puxa = v => d.trava(v); d.clica = () => som('trinco', { vol: .9, em: onde() });
    d.passo = dt => { const era = d.k; d.k = d.quer ? min(1, d.k + dt / d.dura) : max(0, d.k - dt / d.dura); d.a = macio(d.k); if (d.tipo === 'gira' && d.k > .82) d.a += Math.sin((d.k - .82) / .18 * PI) * .012; d.poe(); if (era !== d.k) { if (d.k === 0 && era > 0) som(d.tipo === 'gira' ? 'encosta' : 'trinco', { vol: .8, em: onde() }); if (d.k === 1 && d.sons[2]) som(d.sons[2], { vol: .35, em: onde() }); return true; } return false; }; d.poe();
  }
  return todas;
}
