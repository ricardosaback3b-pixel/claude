// Casamento na praia, montado à mão. É o modelo que a automação vai aprender a variar.
// Medidas em metros, vistas por quem chega: x para a direita, y para a frente (o mar), a partir do centro da passarela.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { barrador, criarAndar } from './andar.js';
import { motor } from './inicio.js';
import { montarFesta } from './festa.js';

const { PI, sin, cos, hypot } = Math, rad = g => g * PI / 180;
export const LUGAR = { x: 30, z: 96 }; // na areia seca, no trecho reto da praia

// cada casal tem o próprio estilo: flores, tecidos, cadeiras, tapete, lanternas e o vestido das madrinhas
export const DECOR = [
  { nome: 'Rosa antigo', flor: null, flor2: null, petalas: ['#e8c4b8', '#cf6f6f', '#f2e9dc'], tapete: '#e9e4d9', cadeira: null, toalha: null, madrinha: '#9db09a', luz: .55 },
  { nome: 'Branco e verde', flor: '#fbfaf3', flor2: '#e9efdc', petalas: ['#fdfcf6', '#eef2e2', '#dfe8cf'], tapete: '#f4f2ea', cadeira: '#f3efe6', toalha: '#fbfaf5', madrinha: '#5f7d63', luz: .42 },
  { nome: 'Terracota', flor: '#c8623c', flor2: '#e6a26a', petalas: ['#c8623c', '#e8b088', '#f3dfc6'], tapete: '#dcc3a4', cadeira: '#7a5236', toalha: '#efe2cf', madrinha: '#b0603c', luz: .5 },
  { nome: 'Lavanda', flor: '#a893cf', flor2: '#d9cdea', petalas: ['#a893cf', '#d9cdea', '#f6f2fa'], tapete: '#ebe6ee', cadeira: '#c9c6cc', toalha: '#f3eff7', madrinha: '#8f7bb5', luz: .55 },
  { nome: 'Azul do mar', flor: '#7fa8c9', flor2: '#f4f6f5', petalas: ['#7fa8c9', '#cfe0ea', '#ffffff'], tapete: '#dfe7ea', cadeira: '#f1ede4', toalha: '#e4edf1', madrinha: '#4f7c9c', luz: .6 },
  { nome: 'Amarelo de verão', flor: '#efc046', flor2: '#fbe8ac', petalas: ['#efc046', '#fbe8ac', '#fffaf0'], tapete: '#f2e9d2', cadeira: '#b98a5c', toalha: '#fff6de', madrinha: '#d9a53a', luz: .38 }
];
export function plano(semente = 0) {
  const variar = semente > 0, D = DECOR[semente % DECOR.length], q = variar ? (semente * 7919 >>> 3) % 3 : 0; let s = 5 + (variar ? semente % 9973 : 0); const sorte = (a, b) => { s = (s * 16807) % 2147483647; return a + (b - a) * s / 2147483647; }; // sempre o mesmo resultado
  const p = [], por = (id, x, y, giro = 0, e = 1, alto = 0) => p.push({ id, x, y, giro, e, alto });
  // cerimônia
  por('arco', 0, 6.2, 0, [1.12, 1.2, 1.06][q]); por('samambaia', -1.75, 6, 30, 1.3); por('samambaia', 1.55, 6.05, 200, 1.2); por('vaso_flor', -2.15, 5.4, 20, .95); por('vaso_flor', 2.05, 5.4, 120, .95);
  por('mesa_lado', 0, 5.5, 0, 1.35); por('candelabro', 0, 5.5, 10, .8, .7);
  for (let f = 0; f < 7; f++) {
    const y = 3.1 - f * 1.12;
    for (const l of [-1, 1]) {
      for (let k = 0; k < 5; k++) por('cadeira_festa', l * (1.28 + k * .62) + sorte(-.015, .015), y + k * .11 + sorte(-.02, .02), 180 - l * (6 + k * 4) + sorte(-2, 2));
      (q === 1 ? f % 3 !== 0 : q === 2 ? f % 3 === 1 : f % 2) ? por('lanterna', l * .95, y, sorte(-20, 20), .95) : por('vaso_flor', l * .98, y - .1, sorte(0, 360), .62);
    }
  }
  // festa
  const mesas = [[7.9, -.9], [12.1, -.5], [8.3, -5], [12.4, -4.4]]; // na frente, perto do mar, fica a pista de dança
  for (const [x, y] of mesas) { por('mesa_festa', x, y, sorte(0, 360)); por('centro_mesa', x, y, sorte(0, 60), 1, .725); for (let k = 0; k < 8; k++) { const a = 2 * PI * k / 8 + .2; por('cadeira_festa', x + 1.12 * cos(a), y + 1.12 * sin(a), a * 180 / PI - 90 + sorte(-6, 6)); } }
  por('mesa_jantar', 15.6, 1, 90, 1.15); por('bolo', 15.6, 1, 0, 1.25, .865); por('vaso_flor', 15.6, 2.7, 0, .8); por('vaso_flor', 15.6, -.7, 90, .8);
  // canto das fotos
  por('sofa', -7.4, 1.6, 62); por('mesa_centro_b', -6, .9); por('poltrona', -6.7, -1.1, 150); por('planta_b', -8.4, 3.2, 0, 1.3);
  const postes = [[5.9, 6.2], [14.6, 6.8], [5.7, -7.2], [14.9, -6.8], [5.8, -.6], [14.8, 3.4]], varais = [[0, 1], [0, 4], [4, 2], [2, 3], [1, 5], [5, 3], [0, 5], [4, 5], [4, 3], [2, 5]];
  return { decor: D, pecas: p, postes, varais, mesas, passarela: [-6.6, 5], sorte };
}

export async function montarCasamento(semente = 0) {
  const { cena, r } = motor, { chao } = cena.userData; await motor.hora('tarde'); cena.userData.reservar(LUGAR.x, LUGAR.z - 5, 20, 48);
  const glb = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('assets/pecas-festa.glb'), P = plano(semente), grupo = new T.Group();
  const lugar = (x, y) => [LUGAR.x - y, LUGAR.z - x], alto = (x, y) => chao(LUGAR.x - y), m = new T.Matrix4(), g = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0);
  const add = (o, sombra = true) => { o.castShadow = sombra; o.receiveShadow = true; grupo.add(o); return o; };
  // cada peça repetida vira um lote só: 118 cadeiras custam quase o mesmo que uma
  const por = Object.groupBy ? Object.groupBy(P.pecas, p => p.id) : P.pecas.reduce((o, p) => ((o[p.id] ||= []).push(p), o), {}); glb.scene.updateMatrixWorld(true);
  for (const [id, l] of Object.entries(por)) {
    const no = glb.scene.getObjectByName(id); if (!no) { console.error('peça sem modelo', id); continue; }
    no.traverse(o => {
      if (!o.isMesh) return; const D = P.decor, tom = { petala: D.flor, petala2: D.flor2, toalha: D.toalha, dourado: id === 'cadeira_festa' ? D.cadeira : null }[o.material.name], mat = tom ? o.material.clone() : o.material; if (tom) { mat.color.set(tom); if (o.material.name === 'dourado') Object.assign(mat, { metalness: .05, roughness: .55 }); else mat.map = null; } const i = add(new T.InstancedMesh(o.geometry, mat, l.length)); i.frustumCulled = false; for (const t of [o.material.map, o.material.normalMap]) if (t) t.anisotropy = r.capabilities.getMaxAnisotropy();
      l.forEach((p, k) => { const [x, z] = lugar(p.x, p.y); m.compose(new T.Vector3(x, alto(p.x, p.y) + p.alto, z), q.setFromAxisAngle(Y, rad(p.giro + 90)), new T.Vector3(p.e, p.e, p.e)); i.setMatrixAt(k, g.multiplyMatrices(m, o.matrixWorld)); });
    });
  }
  const std = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: .85, ...o });
  // passarela de tecido apoiada na areia, com pétalas nas bordas
  const v = [], ix = [], [a, b] = P.passarela, N = 90; for (let j = 0; j <= N; j++) for (let i = 0; i <= 8; i++) { const y = a + (b - a) * j / N, x = (i / 8 - .5) * 1.5, [X, Z] = lugar(x, y); v.push(X, alto(x, y) + .035 + .006 * sin(y * 5 + x * 3) + .008 * sin(y * 1.7), Z); }
  for (let j = 0; j < N; j++) for (let i = 0; i < 8; i++) { const k = j * 9 + i; ix.push(k, k + 1, k + 10, k, k + 10, k + 9); }
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(v, 3)); pg.setIndex(ix); pg.computeVertexNormals(); add(new T.Mesh(pg, std(P.decor.tapete, { side: T.DoubleSide })), false);
  const petala = new T.CircleGeometry(.03, 6).rotateX(-PI / 2), pet = add(new T.InstancedMesh(petala, std(0xffffff, { side: T.DoubleSide, roughness: .7 }), 1300), false), cores = P.decor.petalas.map(c => new T.Color(c)), e = new T.Euler(); pet.frustumCulled = false;
  for (let k = 0; k < 1300; k++) { const l = P.sorte(0, 1) < .5 ? -1 : 1, x = l * (.78 - Math.abs(P.sorte(-1, 1) + P.sorte(-1, 1)) * .16), y = P.sorte(a + .1, b - .1), [X, Z] = lugar(x, y), t = P.sorte(.7, 1.25); m.compose(new T.Vector3(X, alto(x, y) + .058, Z), q.setFromEuler(e.set(P.sorte(-.45, .45), P.sorte(0, 6), P.sorte(-.45, .45))), new T.Vector3(t, t, t * .75)); pet.setMatrixAt(k, m); pet.setColorAt(k, cores[k % 3]); }
  // postes e varal de luzes
  const madeira = std(0x6b4a30, { roughness: .8 }), poste = new T.CylinderGeometry(.045, .055, 3.6, 14).translate(0, 1.5, 0), topo = P.postes.map(([x, y]) => { const [X, Z] = lugar(x, y), h = alto(x, y), o = add(new T.Mesh(poste, madeira)); o.position.set(X, h, Z); return new T.Vector3(X, h + 3.25, Z); }), luzes = [];
  for (const [i, j] of P.varais) { const A = topo[i], B = topo[j], d = A.distanceTo(B), em = t => A.clone().lerp(B, t).setY(A.y + (B.y - A.y) * t - .55 * 4 * t * (1 - t)); add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([...Array(17)].map((_, k) => em(k / 16))), 40, .007, 4), std(0x0a0a0a)), false); for (let t = .3; t < d; t += P.decor.luz) luzes.push(em(t / d).add(new T.Vector3(0, -.07, 0))); }
  const bulbo = new T.InstancedMesh(new T.SphereGeometry(.04, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(6, 3.6, 1.7) }), luzes.length); luzes.forEach((p, i) => bulbo.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z))); bulbo.frustumCulled = false; grupo.add(bulbo);
  cena.userData.folhagem.push(...grupo.children.filter(o => o.isInstancedMesh && (o === pet || /petala|folha/.test(o.material.name)))); motor.brilho.strength = .09; // flor não entra na sombra de contato
  cena.add(grupo); cena.userData.sol.shadow.needsUpdate = true;

  // o que barra o corpo: cadeiras, mesas e postes são redondos
  const R = { cadeira_festa: .2, mesa_festa: .82, vaso_flor: .14, lanterna: .12, sofa: .95, poltrona: .45, mesa_centro_b: .45, mesa_jantar: .75, mesa_lado: .38, planta_b: .25 }, red = P.pecas.filter(p => R[p.id]).map(p => [...lugar(p.x, p.y), R[p.id] * p.e]);
  for (const [x, y] of P.postes) red.push([...lugar(x, y), .06]); for (const x of [-1.34, 1.34]) red.push([...lugar(x, 6.2), .08]);
  const [ix0, iz0] = lugar(2.4, -7.8), [ox, oz] = lugar(-.4, 6), andar = criarAndar({ barrar: barrador([17, LUGAR.z - 30, 43, LUGAR.z + 22], [], red, .22), chao, x: ix0, z: iz0, olha: [ox, chao(ox) + 1.7, oz], passada: 2 });
  motor.guia = (dt, cam) => andar.passo(dt, cam); motor.medir(); return Object.assign(andar, { lugar, P, grupo, area: [-10, -17, 18, 9], red: P.pecas.filter(p => R[p.id]).map(p => [p.x, p.y, R[p.id] * p.e]).concat(P.postes.map(([x, y]) => [x, y, .06])) });
}

// quanto dura cada parte, em segundos de verdade
const DURA = { montagem: 30, chegada: 55, noivo: 20, cortejo: 40, noiva: 42, cerimonia: 22, aliancas: 14, beijo: 17, saida: 26, festa: 40, valsa: 28, pista: 35, bolo: 20, pista2: 25, despedida: 25 };
const PISTA = [10.2, 4], VOLTA = 2.3;

export async function realizarCasamento(Q, { semente = 7, convidados = matchMedia('(pointer:coarse)').matches || motor.N?.lod < .6 ? 14 : 24, andamento, aoMudar } = {}) {
  const { P } = Q, { chao, sol, folhagem } = motor.cena.userData, cad = P.pecas.filter(p => p.id === 'cadeira_festa' && p.x < 5), mesa = P.pecas.filter(p => p.id === 'cadeira_festa' && p.x > 5);
  const passarela = (x, y) => Math.abs(x) < .76 && y > P.passarela[0] && y < P.passarela[1] ? .04 : 0, mundo = (x, y) => { const [X, Z] = Q.lugar(x, y); return [X, chao(X) + .015 + passarela(x, y), Z]; };
  // lugares marcados: pais na frente, famílias juntas; o mesmo vale para as mesas
  const fila = k => { const f = k / 10 | 0; return cad.find(c => c.i === k); }; cad.forEach((c, i) => c.i = i); const doLado = l => cad.filter(c => Math.sign(c.x) === l).sort((a, b) => b.y - a.y || Math.abs(a.x) - Math.abs(b.x)), porFila = l => { const v = doLado(l), r = []; for (let f = 0; f < 7; f++) r.push(cad.slice(f * 10, f * 10 + 10).filter(c => Math.sign(c.x) === l).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))); return r; }, L = { [-1]: porFila(-1), 1: porFila(1) };
  const cadeira = new Map(), naMesa = new Map(), usada = new Set(); let vez = 0, mv = 0; void fila;
  const pega = (p, l, f0) => { for (let f = f0; f < 7; f++) for (const c of L[l][f]) if (!usada.has(c)) { usada.add(c); cadeira.set(p.id, c); return; } };
  const reserva = lista => { for (const p of lista) { if (/noiva$/.test(p.funcao) && p.funcao !== 'noiva') pega(p, -1, 0); else if (/noivo$/.test(p.funcao) && p.funcao !== 'noivo') pega(p, 1, 0); } let fam, l = -1; for (const p of lista) if (p.familia != null) { if (p.familia !== fam) { fam = p.familia; l = -l; vez++; } pega(p, l, 1); } for (const p of lista) if (p.funcao === 'daminha') pega(p, -1, 0); for (const p of lista) if (!['noivo', 'noiva', 'celebrante', 'garçom'].includes(p.funcao)) { const c = mesa[mv++]; c && naMesa.set(p.id, c); } };
  const par = p => ['madrinha', 'padrinho'].includes(p.funcao) ? (p.i ??= conta[p.funcao]++) : 0, conta = { madrinha: 0, padrinho: 0 };
  const roda = (p, r, c = PISTA, de = 0, ate = 2 * PI) => { const a = de + (ate - de) * ((p.id * .618) % 1); return [c[0] + cos(a) * r, c[1] + sin(a) * r]; };
  const vaga = (p, f, est, e) => {
    const { faz, onde } = f, parte = est.item[1], c = cadeira.get(p.id), noivo = p.funcao === 'noivo', noiva = p.funcao === 'noiva';
    if (noiva && ['noiva'].includes(parte)) return { x: -.3, y: 4.15, trilha: [[-.34, -9.4], [-.34, 3], [-.42, 4.15]], vem: [-.34, -9.4], v: .5, olha: [.5, 4.15], para: 'noivo', buque: true };
    if (p.funcao === 'pai da noiva' && parte === 'noiva') return { x: .36, y: 3.4, trilha: [[.34, -9.4], [.36, 3.3]], vem: [.34, -9.4], v: .5, olha: [-.3, 4.2], para: 'noiva' };
    if (p.funcao === 'daminha' && parte === 'noiva') return { x: -1.5, y: 4.2, trilha: [[0, -7.6], [0, 3], [-1.35, 4.1]], vem: [0, -7.6], v: .52, olha: [0, 0], para: 'noiva', gestoAndando: 'andar' };
    if (parte === 'cortejo' && onde === 'passarela') { const ordem = { 'mãe do noivo': 0, 'pai do noivo': 0, 'mãe da noiva': 1, madrinha: 2 + par(p), padrinho: 2 + par(p) }[p.funcao], x = p.sexo === 'f' ? -.3 : .32, atras = ordem * 5.2, ini = [x, -9.6]; const fim = c ? [c.x, c.y] : [(p.sexo === 'f' ? -1 : 1) * (1.6 + .62 * par(p)), 4.5 + .12 * par(p)]; return { x: fim[0], y: fim[1], trilha: [ini, [x, 3.65], [fim[0], 3.75], fim], vem: ini, espera: atras, v: .85, olha: c ? [c.x, 9] : [0, 4.2], senta: !!c, assento: .47 }; }
    if (noivo && parte === 'noivo') return { x: .5, y: 4.15, trilha: [[.1, -8], [.1, 3.2], [.5, 4.15]], v: .8, olha: [.1, -4], para: 'noiva' };
    if (parte === 'saida' && (noivo || noiva)) { const x = noivo ? .3 : -.32; return { x, y: -8.6, trilha: [[x, 4], [x, -8.6]], v: .55, espera: 2.5, olha: [0, -14], buque: noiva }; }
    if (onde === 'altar') { if (p.funcao === 'celebrante') return { x: 0, y: 4.95, olha: [0, 0], para: ['cerimonia', 'aliancas'].includes(parte) ? null : 'noiva', faz: ['beijo', 'saida'].includes(parte) ? 'aplaudir' : faz }; const s = noivo ? 1 : -1, d = parte === 'beijo' ? .36 : parte === 'cerimonia' || parte === 'aliancas' ? .36 : .5; return { x: s * d, y: 4.15, olha: parte === 'cortejo' ? [0, -4] : [-s, 4.15], para: noivo ? 'noiva' : 'noivo', alcance: .56, k: e => Math.min(1, e.dentroBeijo ?? 1), buque: noiva && parte === 'noiva' }; }
    if (onde === 'cadeiras' && c) { const de = /de pé/.test(faz); return { x: c.x, y: c.y + (de ? .34 : 0), olha: [c.x * .3, faz.includes('noiva') || parte === 'noiva' ? 0 : 12], para: parte === 'noiva' ? 'noiva' : parte === 'noivo' ? 'noivo' : null, senta: !de, assento: .47, solto: parte === 'chegada' }; }
    if (onde === 'lado do altar') { const s = p.funcao === 'madrinha' ? -1 : 1; return { x: s * (1.6 + .62 * par(p)), y: 4.5 + .12 * par(p), olha: [0, 4.2], para: 'noiva' }; }
    if (onde === 'beira da passarela') { const s = c ? Math.sign(c.x) : 1, k = (p.id * 7 % 13) / 13; return { x: s * (1.02 + (p.id % 3) * .28), y: 2.6 - k * 9.2, olha: [0, 2.6 - k * 9.2], para: 'noiva' }; }
    if (onde === 'entrada') return { x: noivo ? 1.5 : (e.f - .5) * 2, y: -7.6, olha: [0, -13] };
    if (onde === 'mesas') {
      if (p.funcao === 'garçom') return { x: 10, y: -2.8, ronda: [[10.1, -2.7], [6.4, -3], [10, -7], [14, -2.4], [10, 1.6]], olha: [10, 0] };
      if (noivo || noiva) { const s = noivo ? .32 : -.32; return { x: 10 + s, y: -2.6, ronda: [[10 + s, -2.6], [6.3, -2.9 + s], [10.3, -7 + s], [14.4 + s, -2.3]], pausa: 7, olha: [9, -1] }; }
      const m = naMesa.get(p.id); if (m) { const t = P.mesas.reduce((a, b) => hypot(b[0] - m.x, b[1] - m.y) < hypot(a[0] - m.x, a[1] - m.y) ? b : a); return { x: m.x, y: m.y, olha: t, senta: true, assento: .47, solto: true }; } const [x, y] = roda(p, 3.4); return { x, y, olha: PISTA };
    }
    if (onde === 'pista') { if (faz === 'valsa') { const s = noivo ? .24 : -.24; return { x: PISTA[0] + s, y: PISTA[1], olha: [PISTA[0] - s * 4, PISTA[1]], para: noivo ? 'noiva' : 'noivo' }; } const [x, y] = roda(p, faz === 'correr' ? 2.2 : .5 + 1.75 * ((p.id * .37) % 1)); return faz === 'correr' ? { x, y, ronda: [roda(p, 2.3), roda(p, 2.3, PISTA, 2, 5), roda(p, 1.6, PISTA, 4, 8)], pausa: .2, olha: PISTA } : { x, y, olha: PISTA, solto: true }; }
    if (onde === 'beira da pista') { const [x, y] = roda(p, VOLTA + .35, PISTA, -.95, 4.1); return { x, y, olha: PISTA, para: 'noiva' }; }
    if (onde === 'mesa do bolo') { if (noivo || noiva) return { x: 16.45, y: 1 + (noivo ? .28 : -.28), olha: [15.6, 1] }; const k = (p.id * .618) % 1; return { x: 13.7 - (p.id % 3) * .55, y: k < .5 ? -1.6 + k * 3 : 2 + (k - .5) * 4, olha: [15.8, 1], para: 'noiva' }; }
    if (onde === 'saída') return noivo || noiva ? { x: 3 + (noivo ? .35 : -.35), y: -9, olha: [3, -14] } : { x: 2 + e.f * 4, y: -16.5, trilha: [[e.x, e.y], [3 + (e.f - .5) * 3, -9.6], [2 + e.f * 4, -16.5]], v: 1.1, espera: e.f * 9, some: true };
    return { x: 0, y: -9, olha: [0, 0] };
  };
  // objetos na mão
  const mat = (c, o) => new T.MeshPhysicalMaterial({ color: c, roughness: .7, ...o }), enfeita = gente => {
    for (const { p, c } of gente) {
      for (const m of c.malhas) if (/cilios|sobr|veu|cabelo/.test(m.name)) folhagem.push(m);
      if (p.funcao === 'noiva') { const b = new T.Group(), g = new T.IcosahedronGeometry(1, 2); for (let i = 0; i < g.attributes.position.count; i++) { const v = new T.Vector3().fromBufferAttribute(g.attributes.position, i), a = Math.atan2(v.z, v.x); v.multiplyScalar(1 + .16 * sin(a * 5 + v.y * 9)); g.attributes.position.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); const cor = ['#fbf4ea', '#f0cfc4', '#fdf8f0', '#d99c94'].map(c => mat(c)), folha = mat('#5f7a55'); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .1 * Math.sqrt(i / 26), o = new T.Mesh(g, cor[i % 4]); o.position.set(cos(a) * r, .075 - r * r * 4, sin(a) * r); o.scale.setScalar(.026 + .008 * sin(i)); o.castShadow = true; b.add(o); } for (let i = 0; i < 9; i++) { const o = new T.Mesh(new T.SphereGeometry(1, 8, 6), folha); o.position.set(cos(i * .7) * .11, .01, sin(i * .7) * .11); o.scale.set(.05, .008, .022); o.rotation.y = -i * .7; b.add(o); } const h = new T.Mesh(new T.CylinderGeometry(.013, .017, .17, 10), folha); h.position.y = -.06; b.add(h); b.position.copy(c.palma.L.f).multiplyScalar(.07).addScaledVector(c.palma.L.n, .045); c.o.maoL.add(b); c.buque = b; }
      if (p.funcao === 'garçom') { const b = new T.Group(), prata = new T.MeshStandardMaterial({ color: '#d5d8db', metalness: 1, roughness: .25 }), d = new T.Mesh(new T.CylinderGeometry(.17, .16, .012, 40), prata), vidro = new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, transparent: true, opacity: .35 }), vinho = mat('#e9c46a', { roughness: .1 }); b.add(d); for (let i = 0; i < 5; i++) { const a = i * 1.26, x = cos(a) * .1, z = sin(a) * .1, v = new T.Mesh(new T.CylinderGeometry(.022, .016, .11, 16, 1, true), vidro), l = new T.Mesh(new T.CylinderGeometry(.018, .014, .06, 14), vinho); v.position.set(x, .062, z); l.position.set(x, .038, z); b.add(v, l); folhagem.push(v); } d.castShadow = true; c.bandeja = b; c.grupo.add(b); }
    }
  };
  // pétalas no ar
  const N = 420, pet = new T.InstancedMesh(new T.SphereGeometry(.021, 9, 4, 0, 2 * PI, 0, .9).translate(0, -.017, 0).scale(.72, .8, 1.05), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .7 }), N), vo = [...Array(N)].map(() => ({ y: -9 })), O = new T.Object3D(), CR = P.decor.petalas.map(c => new T.Color(c)); pet.frustumCulled = false; pet.castShadow = false; vo.forEach((_, i) => pet.setColorAt(i, CR[i % 3])); Q.grupo.add(pet); let sopra = 0;
  // o dia passa de verdade: cai a tarde na festa, e à noite as lâmpadas é que iluminam
  const LUZ = [[10.2, 4], [10, -3], [14.6, 1], [0, 3]].map(([x, y]) => { const l = new T.PointLight('#ffc27a', 0, 14, 1.6), [X, Y, Z] = mundo(x, y); l.position.set(X, Y + 2.7, Z); Q.grupo.add(l); return l; }); let hora = 'tarde', brilha = 0;
  const HORA = { festa: 'anoitecer', valsa: 'anoitecer', pista: 'anoitecer', bolo: 'noite', pista2: 'noite', despedida: 'noite' };
  const cada = (dt, est) => {
    const h = HORA[est.item[1]] ?? 'tarde'; if (h !== hora) { hora = h; motor.cena.userData.mudar(h, est.pulou ? 0 : 18); } est.pulou = false; brilha += ((h === 'tarde' ? 0 : h === 'noite' ? 16 : 9) - brilha) * Math.min(1, dt / 6); LUZ.forEach(l => l.intensity = brilha);
    const parte = est.item[1], n = est.gente.find(e => e.p.funcao === 'noiva'), quando = parte === 'saida' ? n.fio.length : parte === 'beijo'; sopra += quando ? dt * 60 : 0; const [nx, ny, nz] = mundo(n.x, n.y);
    vo.forEach((v, i) => { if (v.y < ny - .02) { if (sopra < 1) { if (v.y > -8 && v.para == null) { v.para = 1; } return; } sopra--; const l = Math.random() < .5 ? -1 : 1; Object.assign(v, { x: nx + (Math.random() - .5) * 2.4, y: ny + 1.3 + Math.random() * .5, z: nz + l * (1.1 + Math.random() * .4), vx: (Math.random() - .5) * .5, vy: 1.6 + Math.random() * .9, vz: -l * (.7 + Math.random() * .8), a: Math.random() * 6, b: Math.random() * 6, para: null }); } v.vy = Math.max(-.75, v.vy - 3.4 * dt); v.vx *= 1 - dt; v.vz *= 1 - dt * .8; v.x += (v.vx + sin(v.a) * .15) * dt; v.y += v.vy * dt; v.z += (v.vz + cos(v.b) * .15) * dt; v.a += dt * 4; v.b += dt * 3; O.position.set(v.x, v.y, v.z); O.rotation.set(v.a, v.b, 0); O.updateMatrix(); pet.setMatrixAt(i, O.matrix); }); pet.instanceMatrix.needsUpdate = true;
    if (n.c.buque) n.c.buque.visible = !!n.vaga?.buque; for (const e of est.gente) if (e.c.bandeja && e.dentro) { const h = e.c.onde('dedoAL'); e.c.bandeja.position.copy(e.c.dentro.position).addScaledVector(h, e.c.k); e.c.bandeja.position.y += .035; }
    if (est.quadro % (est.gente.length < 30 ? 3 : 2) === 0) sol.shadow.needsUpdate = true;
  };
  let est; const dono = await montarFesta({ tipo: 'casamento', tema: P.decor.madrinha, semente, convidados, cena: Q.grupo, vista: motor.cena.userData.vista, mundo, rumo: (dx, dy) => Math.atan2(-dy, -dx), area: Q.area, redondos: Q.red, inicio: [1.6, -15.5], saida: [3, -16.5], dura: DURA, andamento, aoMudar, cada,
    enfeita(g) { reserva(g.map(e => e.p)); enfeita(g); }, vaga: (p, f, e, x) => vaga(p, f, est = e, x) });
  Q.passoLugar = (dt, cam) => dono.passo(dt, cam); const antes = motor.guia; motor.guia = (dt, cam) => { antes(dt, cam); dono.passo(dt, cam); }; dono.mundo = mundo; return dono;
}
