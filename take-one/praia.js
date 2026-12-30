// O que se leva para a areia: guarda-sol de gomos, cadeira de alumínio com pano, caixa térmica e canga.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const { PI, sin, cos } = Math, v = (x, y, z) => new THREE.Vector3(x, y, z);
const malha = (P, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const n = g.toNonIndexed(); n.computeVertexNormals(); return n; };
const tubo = (pts, r, n = 3, lados = 5) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .08), n * (pts.length - 1), r, lados).toNonIndexed(); g.deleteAttribute('uv'); return g; };
export function guardaSol() { // pano esticado entre as varetas, com aba caída; pares e ímpares separados para alternar a cor
  const R = 1.22, N = 8, meio = [[], []];
  for (let k = 0; k < N; k++) { const P = [], I = [], C = 6, L = 5; for (let i = 0; i <= L; i++) for (let j = 0; j <= C; j++) { const aba = i === L, t = Math.min(1, i / (L - 1)), u = j / C * 2 - 1, a = (k + j / C) / N * 2 * PI, r = R * t * (1 - .055 * (1 - u * u) * t) + (aba ? .015 : 0); P.push(cos(a) * r, 2.5 - .52 * t ** 1.35 - .035 * (1 - u * u) * t - (aba ? .13 + .035 * (1 - u * u) : 0), sin(a) * r); }
    for (let i = 0; i < L; i++) for (let j = 0; j < C; j++) { const q = i * 7 + j; I.push(q, q + 1, q + 8, q, q + 8, q + 7); } meio[k % 2].push(malha(P, I)); }
  const ferro = [tubo([v(0, 0, 0), v(0, 2.56, 0)], .017, 1, 7), tubo([v(0, 2.54, 0), v(0, 2.62, 0)], .028, 1, 6)]; for (let k = 0; k < N; k++) { const a = k / N * 2 * PI, p = (r, y) => v(cos(a) * r, y, sin(a) * r); ferro.push(tubo([p(0, 2.485), p(R * .55, 2.27), p(R * .99, 1.97)], .006, 1, 3), tubo([p(0, 2.02), p(R * .55, 2.26)], .005, 1, 3)); }
  return [mergeGeometries(meio[0]), mergeGeometries(meio[1]), mergeGeometries(ferro)];
}
export function cadeira() { // frente em +z, assento a 36 cm
  const ferro = [], X = .27; for (const s of [-1, 1]) { const x = s * X; ferro.push(tubo([v(x, .0, .30), v(x, .37, .22), v(x, .33, -.17), v(x, .90, -.47)], .0115, 2, 5), tubo([v(x * 1.06, .56, .24), v(x * 1.06, .575, -.05), v(x * 1.06, .56, -.33)], .012, 1, 5), tubo([v(x * 1.05, .56, .20), v(x * 1.05, .30, -.02), v(x * 1.05, 0, -.30)], .0105, 1, 5)); const b = new THREE.BoxGeometry(.045, .018, .30).translate(x * 1.06, .588, -.03).toNonIndexed(); b.deleteAttribute('uv'); ferro.push(b); }
  for (const [y, z] of [[.012, .30], [.012, -.30], [.90, -.47], [.37, .22]]) ferro.push(tubo([v(-X, y, z), v(X, y, z)], .0105, 1, 5));
  const faixa = (de, ate, barriga) => { const P = [], I = [], A = 5, B = 6; for (let i = 0; i <= B; i++) for (let j = 0; j <= A; j++) { const t = i / B, u = j / A * 2 - 1, k = barriga * 4 * t * (1 - t) * (1 - .4 * u * u); P.push(u * (X - .008), de[0] + (ate[0] - de[0]) * t - k * .9, de[1] + (ate[1] - de[1]) * t - k * .35); } for (let i = 0; i < B; i++) for (let j = 0; j < A; j++) { const q = i * 6 + j; I.push(q, q + 7, q + 1, q, q + 6, q + 7); } return malha(P, I); };
  return [mergeGeometries([faixa([.37, .215], [.335, -.165], .035), faixa([.345, -.18], [.895, -.465], .04)]), mergeGeometries(ferro)];
}
export function caixa() { const f = (w, h, d, y) => { const g = new THREE.BoxGeometry(w, h, d).translate(0, y, 0).toNonIndexed(); g.deleteAttribute('uv'); return g; }; return [f(.42, .27, .27, .135), mergeGeometries([f(.44, .055, .29, .295), f(.30, .02, .03, .335)])]; }
export function canga() { const P = [], I = []; for (let i = 0; i <= 12; i++) for (let j = 0; j <= 8; j++) { const x = (j / 8 - .5) * 1.05, z = (i / 12 - .5) * 1.7; P.push(x + .02 * sin(z * 5), .035 + .012 * sin(x * 9 + z * 3) + .012 * sin(z * 11), z + .015 * sin(x * 7)); } for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) { const q = i * 9 + j; I.push(q, q + 9, q + 1, q + 1, q + 9, q + 10); } return malha(P, I); }
