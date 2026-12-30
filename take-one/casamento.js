// Casamento na praia, montado à mão. É o modelo que a automação vai aprender a variar.
// Medidas em metros, vistas por quem chega: x para a direita, y para a frente (o mar), a partir do centro da passarela.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { barrador, criarAndar } from './andar.js';
import { motor } from './inicio.js';

const { PI, sin, cos, hypot } = Math, rad = g => g * PI / 180;
export const LUGAR = { x: 30, z: 96 }; // na areia seca, no trecho reto da praia

export function plano() {
  let s = 5; const sorte = (a, b) => { s = (s * 16807) % 2147483647; return a + (b - a) * s / 2147483647; }; // sempre o mesmo resultado
  const p = [], por = (id, x, y, giro = 0, e = 1, alto = 0) => p.push({ id, x, y, giro, e, alto });
  // cerimônia
  por('arco', 0, 6.2, 0, 1.12); por('samambaia', -1.75, 6, 30, 1.3); por('samambaia', 1.55, 6.05, 200, 1.2); por('vaso_flor', -2.15, 5.4, 20, .95); por('vaso_flor', 2.05, 5.4, 120, .95);
  por('mesa_lado', 0, 5.5, 0, 1.35); por('candelabro', 0, 5.5, 10, .8, .7);
  for (let f = 0; f < 7; f++) {
    const y = 3.1 - f * 1.12;
    for (const l of [-1, 1]) {
      for (let k = 0; k < 5; k++) por('cadeira_festa', l * (1.28 + k * .62) + sorte(-.015, .015), y + k * .11 + sorte(-.02, .02), 180 - l * (6 + k * 4) + sorte(-2, 2));
      f % 2 ? por('lanterna', l * .95, y, sorte(-20, 20), .95) : por('vaso_flor', l * .98, y - .1, sorte(0, 360), .62);
    }
  }
  // festa
  const mesas = [[8.2, 3.6], [12.2, 4.6], [8, -.7], [12, .2], [8.4, -5], [12.6, -4.1]];
  for (const [x, y] of mesas) { por('mesa_festa', x, y, sorte(0, 360)); por('centro_mesa', x, y, sorte(0, 60), 1, .725); for (let k = 0; k < 8; k++) { const a = 2 * PI * k / 8 + .2; por('cadeira_festa', x + 1.12 * cos(a), y + 1.12 * sin(a), a * 180 / PI - 90 + sorte(-6, 6)); } }
  por('mesa_jantar', 15.6, 1, 90, 1.15); por('bolo', 15.6, 1, 0, 1.25, .865); por('vaso_flor', 15.6, 2.7, 0, .8); por('vaso_flor', 15.6, -.7, 90, .8);
  // canto das fotos
  por('sofa', -7.4, 1.6, 62); por('mesa_centro_b', -6, .9); por('poltrona', -6.7, -1.1, 150); por('planta_b', -8.4, 3.2, 0, 1.3);
  const postes = [[5.9, 6.2], [14.6, 6.8], [5.7, -7.2], [14.9, -6.8], [5.8, -.6], [14.8, 3.4]], varais = [[0, 1], [0, 4], [4, 2], [2, 3], [1, 5], [5, 3], [0, 5], [4, 5], [4, 3], [2, 5]];
  return { pecas: p, postes, varais, passarela: [-6.6, 5], sorte };
}

export async function montarCasamento() {
  const { cena, r } = motor, { chao } = cena.userData; await motor.hora('tarde'); cena.userData.reservar(LUGAR.x, LUGAR.z - 5, 20, 48);
  const glb = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('assets/pecas-festa.glb'), P = plano(), grupo = new T.Group();
  const lugar = (x, y) => [LUGAR.x - y, LUGAR.z - x], alto = (x, y) => chao(LUGAR.x - y), m = new T.Matrix4(), g = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0);
  const add = (o, sombra = true) => { o.castShadow = sombra; o.receiveShadow = true; grupo.add(o); return o; };
  // cada peça repetida vira um lote só: 118 cadeiras custam quase o mesmo que uma
  const por = Object.groupBy ? Object.groupBy(P.pecas, p => p.id) : P.pecas.reduce((o, p) => ((o[p.id] ||= []).push(p), o), {}); glb.scene.updateMatrixWorld(true);
  for (const [id, l] of Object.entries(por)) {
    const no = glb.scene.getObjectByName(id); if (!no) { console.error('peça sem modelo', id); continue; }
    no.traverse(o => {
      if (!o.isMesh) return; const i = add(new T.InstancedMesh(o.geometry, o.material, l.length)); i.frustumCulled = false; for (const t of [o.material.map, o.material.normalMap]) if (t) t.anisotropy = r.capabilities.getMaxAnisotropy();
      l.forEach((p, k) => { const [x, z] = lugar(p.x, p.y); m.compose(new T.Vector3(x, alto(p.x, p.y) + p.alto, z), q.setFromAxisAngle(Y, rad(p.giro + 90)), new T.Vector3(p.e, p.e, p.e)); i.setMatrixAt(k, g.multiplyMatrices(m, o.matrixWorld)); });
    });
  }
  const std = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: .85, ...o });
  // passarela de tecido apoiada na areia, com pétalas nas bordas
  const v = [], ix = [], [a, b] = P.passarela, N = 90; for (let j = 0; j <= N; j++) for (let i = 0; i <= 8; i++) { const y = a + (b - a) * j / N, x = (i / 8 - .5) * 1.5, [X, Z] = lugar(x, y); v.push(X, alto(x, y) + .035 + .006 * sin(y * 5 + x * 3) + .008 * sin(y * 1.7), Z); }
  for (let j = 0; j < N; j++) for (let i = 0; i < 8; i++) { const k = j * 9 + i; ix.push(k, k + 1, k + 10, k, k + 10, k + 9); }
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(v, 3)); pg.setIndex(ix); pg.computeVertexNormals(); add(new T.Mesh(pg, std(0xe9e4d9, { side: T.DoubleSide })), false);
  const petala = new T.CircleGeometry(.03, 6).rotateX(-PI / 2), pet = add(new T.InstancedMesh(petala, std(0xffffff, { side: T.DoubleSide, roughness: .7 }), 1300), false), cores = [0xe8c4b8, 0xcf6f6f, 0xf2e9dc].map(c => new T.Color(c)), e = new T.Euler(); pet.frustumCulled = false;
  for (let k = 0; k < 1300; k++) { const l = P.sorte(0, 1) < .5 ? -1 : 1, x = l * (.78 - Math.abs(P.sorte(-1, 1) + P.sorte(-1, 1)) * .16), y = P.sorte(a + .1, b - .1), [X, Z] = lugar(x, y), t = P.sorte(.7, 1.25); m.compose(new T.Vector3(X, alto(x, y) + .058, Z), q.setFromEuler(e.set(P.sorte(-.45, .45), P.sorte(0, 6), P.sorte(-.45, .45))), new T.Vector3(t, t, t * .75)); pet.setMatrixAt(k, m); pet.setColorAt(k, cores[k % 3]); }
  // postes e varal de luzes
  const madeira = std(0x6b4a30, { roughness: .8 }), poste = new T.CylinderGeometry(.045, .055, 3.6, 14).translate(0, 1.5, 0), topo = P.postes.map(([x, y]) => { const [X, Z] = lugar(x, y), h = alto(x, y), o = add(new T.Mesh(poste, madeira)); o.position.set(X, h, Z); return new T.Vector3(X, h + 3.25, Z); }), luzes = [];
  for (const [i, j] of P.varais) { const A = topo[i], B = topo[j], d = A.distanceTo(B), em = t => A.clone().lerp(B, t).setY(A.y + (B.y - A.y) * t - .55 * 4 * t * (1 - t)); add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([...Array(17)].map((_, k) => em(k / 16))), 40, .007, 4), std(0x0a0a0a)), false); for (let t = .3; t < d; t += .55) luzes.push(em(t / d).add(new T.Vector3(0, -.07, 0))); }
  const bulbo = new T.InstancedMesh(new T.SphereGeometry(.04, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(6, 3.6, 1.7) }), luzes.length); luzes.forEach((p, i) => bulbo.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z))); bulbo.frustumCulled = false; grupo.add(bulbo);
  cena.userData.folhagem.push(...grupo.children.filter(o => o.isInstancedMesh && (o === pet || /petala|folha/.test(o.material.name)))); motor.brilho.strength = .09; // flor não entra na sombra de contato
  cena.add(grupo); cena.userData.sol.shadow.needsUpdate = true;

  // o que barra o corpo: cadeiras, mesas e postes são redondos
  const R = { cadeira_festa: .2, mesa_festa: .82, vaso_flor: .14, lanterna: .12, sofa: .95, poltrona: .45, mesa_centro_b: .45, mesa_jantar: .75, mesa_lado: .38, planta_b: .25 }, red = P.pecas.filter(p => R[p.id]).map(p => [...lugar(p.x, p.y), R[p.id] * p.e]);
  for (const [x, y] of P.postes) red.push([...lugar(x, y), .06]); for (const x of [-1.34, 1.34]) red.push([...lugar(x, 6.2), .08]);
  const [ix0, iz0] = lugar(0, -8.4), [ox, oz] = lugar(0, 7), andar = criarAndar({ barrar: barrador([17, LUGAR.z - 30, 43, LUGAR.z + 22], [], red, .22), chao, x: ix0, z: iz0, olha: [ox, chao(ox) + 1.7, oz], passada: 2 });
  motor.guia = (dt, cam) => andar.passo(dt, cam); motor.medir(); return Object.assign(andar, { lugar });
}
