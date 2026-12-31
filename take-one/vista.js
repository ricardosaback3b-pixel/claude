// Só desenha o que a câmera vê. A sombra continua recebendo tudo que pode fazer sombra na tela.
import * as THREE from 'three';
export function criarVista() {
  const f = new THREE.Frustum(), f2 = new THREE.Frustum(), M = new THREE.Matrix4(), P = new THREE.Matrix4(), e = new THREE.Sphere(), pos = new THREE.Vector3(1e9), dir = new THREE.Vector3(), p = new THREE.Vector3(), d = new THREE.Vector3();
  return {
    mudou: true, foco: null, pos, cam2: null, // segunda câmera (tripé) filmando ao mesmo tempo
    outra(c) { this.cam2 = c; this.suja = true; if (c) { c.updateMatrixWorld(); f2.setFromProjectionMatrix(M.multiplyMatrices(c.projectionMatrix, M.copy(c.matrixWorld).invert())); } },
    atualiza(cam) { // folga de 20% na abertura: girar a câmera não mostra buraco
      cam.updateMatrixWorld(); p.setFromMatrixPosition(cam.matrixWorld); cam.getWorldDirection(d); P.copy(cam.projectionMatrix); this.mudou = this.suja || p.distanceToSquared(pos) > 2.25 || d.dot(dir) < .9994 || this.fov !== P.elements[5]; if (!this.mudou) return;
      this.andou = p.distanceToSquared(pos) < 400; this.suja = false; this.fov = P.elements[5]; pos.copy(p); dir.copy(d); P.elements[0] *= .8; P.elements[5] *= .8; f.setFromProjectionMatrix(M.multiplyMatrices(P, M.copy(cam.matrixWorld).invert()));
    },
    ve(x, y, z, r) { e.center.set(x, y, z); e.radius = r + 1.5; return f.intersectsSphere(e) || !!this.cam2 && f2.intersectsSphere(e); },
    faz(x, z, r) { const c = this.foco; return !c || Math.hypot(x - c.x, z - c.z) < c.r + 12 + r; }, // pode lançar sombra na área nítida?
  };
}
/** lista de { m: matriz, c: cor, x, y, z, r } → visíveis primeiro, depois quem só faz sombra */
export function recorta(i, lista, vista, extra = () => true) {
  let n = 0; const poe = q => { i.setMatrixAt(n, q.m); if (q.c && i.instanceColor) i.setColorAt(n, q.c); n++; }, resto = [];
  for (const q of lista) if (q.r) { if (vista.ve(q.x, q.y, q.z, q.r) && extra(q)) poe(q); else if (i.castShadow && vista.faz(q.x, q.z, q.r)) resto.push(q); }
  const ve = n; resto.forEach(poe); const tudo = n; i.count = ve; i.onBeforeShadow = () => { i.count = tudo; }; i.onAfterShadow = () => { i.count = ve; }; i.instanceMatrix.needsUpdate = true; if (i.instanceColor) i.instanceColor.needsUpdate = true;
}
