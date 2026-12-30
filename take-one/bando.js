// Bando de gaivotas da orla: uma chamada de desenho. O caminho é função só do tempo; as asas batem no vertex shader.
import * as THREE from 'three';
import { gaivotaLeve } from './gaivota.js';

const { sin, cos, PI } = Math, sorte = n => { const s = sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
// volta em forma de pista, na coordenada da costa: x e z do centro, altura, reta, raio (reta 0 = círculo), velocidade
const VOLTAS = [[-10, -70, 30, 0, 34, 9]]; // a única que fica à noite
VOLTAS.push([43, 36, 43, 110, 14, 10], [44, 28, 47, 130, 13, 9], [40, 22, 39, 150, 14, 11]); // passam perto da câmera do menu, à direita
for (const [x, z, h, n] of [[2, -35, 24, 4], [8, -165, 34, 4], [-62, -330, 44, 4], [4, 62, 13, 2]]) for (let i = 0; i < n; i++) { const k = VOLTAS.length; VOLTAS.push([x + 8 * sorte(k), z + 16 * sorte(k + .3), h + i * 4, 0, 22 + 16 * sorte(k + .6), 8 + 2 * sorte(k + .8)]); }
VOLTAS.push([24, -190, 14, 480, 22, 12], [-30, -200, 20, 460, 30, 11], [-75, -190, 11, 440, 32, 12], [-5, -210, 52, 400, 40, 12]);
export const TOTAL = VOLTAS.length;

export function lugar(i, t, v) { // onde a ave i está no instante t
  const [x, z, h, reta, r, vel] = VOLTAS[i], f = sorte(i + 50) * 2 * PI, meia = reta + PI * r;
  let u = (t * vel + sorte(i + 90) * 2 * meia) % (2 * meia), s = 1; if (u < 0) u += 2 * meia; if (u > meia) { u -= meia; s = -1; }
  const q = Math.max(0, u - reta) / r, a = s * (Math.min(u, reta) - reta / 2 + r * sin(q)), b = s * r * cos(q);
  return v.set(x + (i % 2 ? b : -b) + 2.5 * sin(t * .19 + f), h + 2 * sin(t * .23 + f * 2) + sin(t * .61 + f), z + a);
}

export function criarBando(tempo, dobra) {
  const g = gaivotaLeve(); g.setAttribute('ritmo', new THREE.InstancedBufferAttribute(new Float32Array(TOTAL * 2).map((_, i) => sorte(i + 200)), 2));
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 });
  mat.onBeforeCompile = s => { // bate um pouco, plana bastante; a ponta da asa atrasa em relação ao ombro
    s.uniforms.tempo = tempo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float tempo; attribute float asa; attribute vec2 ritmo;')
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
    float lado=sign(asa), fora=max(abs(asa)-.42,0.)*.725, dentro=abs(asa)*.725-fora, f=tempo*(15.+5.*ritmo.x)+ritmo.y*6.28;
    float forca=smoothstep(.35,.75,sin(tempo*(.45+.3*ritmo.y)+ritmo.x*6.28)), a1=forca*.6*sin(f), a2=a1+forca*.5*sin(f-1.), a=lado*(fora>0.?a2:a1);
    objectNormal.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*objectNormal.xy;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
    transformed.xy+=vec2(lado*(dentro*(cos(a1)-1.)+fora*(cos(a2)-1.)), dentro*sin(a1)+fora*sin(a2)-.03*forca*sin(f));`);
  };
  const m = new THREE.InstancedMesh(g, mat, TOTAL); m.frustumCulled = false; m.userData.semAO = true;
  const M = new THREE.Matrix4(), [p, q, w, X, Y, Z] = Array.from({ length: 6 }, () => new THREE.Vector3()), H = .6; let vivas = TOTAL;
  const mundo = (i, t, v) => { lugar(i, t, v); const d = dobra(v.x, v.z); v.x = d.x; v.z = d.z; };
  return {
    malha: m, quantas(k) { vivas = TOTAL * k; m.count = Math.ceil(vivas); },
    passo(dt, t) {
      for (let i = 0; i < m.count; i++) {
        mundo(i, t - H, p); mundo(i, t, q); mundo(i, t + H, w);
        Z.subVectors(p, w).normalize(); Y.addVectors(p, w).addScaledVector(q, -2).divideScalar(H * H); Y.y += 9.8; // curva coordenada: o corpo inclina com a força da curva
        X.crossVectors(Y, Z).normalize(); Y.crossVectors(Z, X); const e = Math.min(1, (vivas - i) * 4); // some e aparece encolhendo na troca de hora
        m.setMatrixAt(i, M.makeBasis(X, Y, Z).scale(X.setScalar(e)).setPosition(q));
      }
      m.instanceMatrix.needsUpdate = true;
    }
  };
}
