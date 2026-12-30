// A fábrica: pega um modelo base, deforma (idade, peso, traços), veste, pinta a pele e devolve uma pessoa com juntas que se mexem.
import * as THREE from 'three';
const PASTA = new URL('./assets/gente/', import.meta.url).href, V = THREE.Vector3, Q = THREE.Quaternion;
const guarda = new Map(), uma = (k, f) => (guarda.has(k) || guarda.set(k, f()), guarda.get(k));
const TIPO = { f4: Float32Array, u2: Uint16Array, i2: Int16Array, u1: Uint8Array, u4: Uint32Array };
const ler = nome => uma('b' + nome, async () => {
  const r = await fetch(PASTA + nome + '.bin'); if (!r.ok) throw Error('peça ' + nome);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), a = {};
  for (const [k, t, o, c] of h.arrays) a[k] = new TIPO[t](b, 4 + n + o, c);
  return { ...h, a };
});
const cat = () => uma('cat', () => fetch(PASTA + 'roupas.json').then(r => r.json()));
const tex = (n, cor = true) => uma('t' + n, async () => { const t = await new THREE.TextureLoader().loadAsync(PASTA + n); t.colorSpace = cor ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.flipY = false; t.anisotropy = 8; return t; });

function deforma(p, formas) {
  const pos = p.a.pos.slice(), o = p.a.orig, T = p.a.tri;
  for (const [k, e] of p.formas) { const w = formas[k]; if (!w) continue; const d = p.a['formas:' + k]; for (let i = 0; i < pos.length; i++) pos[i] += d[i] * e * w; }
  const m = new Float32Array((o.length + 1) * 3), nor = new Float32Array(pos.length); // normal somada por ponto original, sem emenda
  for (let i = 0; i < T.length; i += 3) {
    const a = T[i] * 3, b = T[i + 1] * 3, c = T[i + 2] * 3, x1 = pos[b] - pos[a], y1 = pos[b + 1] - pos[a + 1], z1 = pos[b + 2] - pos[a + 2], x2 = pos[c] - pos[a], y2 = pos[c + 1] - pos[a + 1], z2 = pos[c + 2] - pos[a + 2];
    const nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2;
    for (const k of [T[i], T[i + 1], T[i + 2]]) { const q = o[k] * 3; m[q] += nx; m[q + 1] += ny; m[q + 2] += nz; }
  }
  for (let i = 0; i < o.length; i++) { const q = o[i] * 3, l = Math.hypot(m[q], m[q + 1], m[q + 2]) || 1; nor[i * 3] = m[q] / l; nor[i * 3 + 1] = m[q + 1] / l; nor[i * 3 + 2] = m[q + 2] / l; }
  return { pos, nor };
}
function geometria(p, formas, tri = p.a.tri) {
  const g = new THREE.BufferGeometry(), { pos, nor } = deforma(p, formas), A = THREE.BufferAttribute;
  g.setAttribute('position', new A(pos, 3)); g.setAttribute('normal', new A(nor, 3)); g.setAttribute('uv', new A(p.a.uv, 2)); g.setAttribute('skinIndex', new A(p.a.osso, 4)); g.setAttribute('skinWeight', new A(p.a.peso, 4, true)); g.setIndex(new A(tri, 1));
  if (p.expr.length) { g.morphTargetsRelative = true; g.morphAttributes.position = p.expr.map(([k, e]) => { const s = p.a['expr:' + k], d = new Float32Array(s.length); for (let i = 0; i < d.length; i++) d[i] = s[i] * e; const at = new A(d, 3); at.name = k; return at; }); }
  return g;
}
// pele: mistura das três texturas num material só, para dar qualquer tom entre elas
async function pele(sexo, faixa, m) {
  const [a, b, c] = await Promise.all(['europeia', 'africana', 'asiatica'].map(e => tex(`pele-${sexo}-${faixa}-${e}.webp`)));
  const mat = new THREE.MeshPhysicalMaterial({ map: a, roughness: .56, specularIntensity: .55, color: '#f7e6dc', sheen: .2, sheenRoughness: .5, sheenColor: new THREE.Color(.5, .2, .13) });
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, { pB: { value: b }, pC: { value: c }, pM: { value: new THREE.Vector2(m.africana, m.asiatica) } });
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D pB, pC; uniform vec2 pM;').replace('#include <map_fragment>', 'vec4 tA = texture2D(map, vMapUv), tB = texture2D(pB, vMapUv), tC = texture2D(pC, vMapUv); diffuseColor.rgb *= tA.rgb * (1. - pM.x - pM.y) + tB.rgb * pM.x + tC.rgb * pM.y;')
    // a luz atravessa um pouco a pele: a borda da sombra fica quente
    .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(.1, .04, .025);'); };
  mat.customProgramCacheKey = () => 'pele'; return mat;
}
async function tecido(id, cor, cabelo) {
  const c = (await cat())[id] ?? {}, tinto = c.tinta && cor, mat = new THREE.MeshPhysicalMaterial({ roughness: cabelo ? .5 : .82, side: c.dois || cabelo ? THREE.DoubleSide : THREE.FrontSide, ...(cabelo ? { specularIntensity: .5 } : { sheen: .35, sheenRoughness: .6, sheenColor: new THREE.Color(.3, .3, .3) }) });
  if (cor && !c.corte) mat.color.set(cor); if (cor && c.corte) { const k = new THREE.Color(cor); mat.onBeforeCompile = s => { s.uniforms.cT = { value: k }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 cT;').replace('#include <map_fragment>', `#include <map_fragment>\nif (vMapUv.y < ${c.corte}${id.startsWith('female_casual') ? ' || (vMapUv.x > .736 && vMapUv.y > .55 && vMapUv.y < .9)' : ''}) diffuseColor.rgb *= cT;`); }; mat.customProgramCacheKey = () => 'camisa' + id; } const m = tinto ? c.tinta : c.cor ?? c.tinta; if (m) mat.map = await tex(m);
  if (c.normal) mat.normalMap = await tex(c.normal, false); if (c.alfa) { mat.alphaTest = cabelo ? .3 : .5; mat.alphaToCoverage = !!cabelo; } return mat;
}

/** spec: { base, formas, tom:{africana,asiatica}, faixa, altura, cabelo, corCabelo, roupa, corRoupa, sapato, corSapato, olhos, dentes, pecas:[[nome, material]] } */
export async function fazPessoa(s) {
  const b = s.base, sx = b === 'mulher' || b === 'menina' ? 'f' : 'm', corpo = await ler(b + '-corpo'), F = s.formas ?? {}, soma = (x, o) => x + Object.entries(F).reduce((t, [k, w]) => t + (o[k] ?? 0) * w, 0);
  const itens = [['olhos', async () => new THREE.MeshPhysicalMaterial({ map: await tex(`eyes_${s.olhos ?? 'brown'}.webp`), roughness: .12, clearcoat: 1, clearcoatRoughness: .04, transparent: false, alphaTest: .2 })]];
  const pelo = f => async () => new THREE.MeshStandardMaterial({ map: await tex(f), color: s.corCabelo ?? '#2a1c14', transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .8 });
  itens.push(['cilios', pelo('eyelashes_eyelashes01.webp')], ['sobrancelha', pelo(`eyebrows_eyebrow0${{ mulher: 10, menina: 10, homem: '06', menino: '01' }[b]}.webp`)]);
  if (s.dentes ?? true) itens.push(['dentes', async () => new THREE.MeshStandardMaterial({ map: await tex('teeth_teeth_base.webp'), roughness: .3 })]);
  if (s.cabelo) itens.push(['cabelo-' + s.cabelo, () => tecido(s.cabelo, s.corCabelo ?? '#2a1c14', true)]);
  if (s.roupa) itens.push(['roupa-' + s.roupa, () => tecido(s.roupa, s.corRoupa)]); if (s.sapato) itens.push(['sapato-' + s.sapato, () => tecido(s.sapato, s.corSapato)]);
  for (const [n, m] of s.pecas ?? []) itens.push([n, async () => m]);
  const pecas = await Promise.all(itens.map(async ([n, m]) => { const [p, mat] = await Promise.all([ler(`${b}-${n}`), m()]); return { n, p, mat }; }));
  // esqueleto
  const J = corpo.juntas.map((j, i) => j.map((x, k) => x + Object.entries(F).reduce((t, [f, w]) => t + (corpo.juntasForma[f]?.[i][k] ?? 0) * w, 0)));
  const ossos = corpo.ossos.map(([n, pai], i) => { const o = new THREE.Bone(); o.name = n; o.position.fromArray(J[i]).sub(pai < 0 ? new V : new V(...J[pai])); return o; }); corpo.ossos.forEach(([, pai], i) => pai >= 0 && ossos[pai].add(ossos[i]));
  const esq = new THREE.Skeleton(ossos, J.map(j => new THREE.Matrix4().makeTranslation(-j[0], -j[1], -j[2]))), g = new THREE.Group(), dentro = new THREE.Group(); g.add(dentro); dentro.add(ossos[0]);
  // sapato sem meia: corta o cano, que atravessaria a calça ou apareceria com vestido
  const sap = pecas.find(p => p.n.startsWith('sapato')); if (sap) { const y = sap.p.a.pos, T = sap.p.a.tri; let y0 = 9; for (let i = 1; i < y.length; i += 3) y0 = Math.min(y0, y[i]); const lim = y0 + (corpo.juntas[corpo.ossos.findIndex(o => o[0] === 'peL')][1] - y0) * 1.02, t = [];
    for (let i = 0; i < T.length; i += 3) if (y[T[i] * 3 + 1] < lim || y[T[i + 1] * 3 + 1] < lim || y[T[i + 2] * 3 + 1] < lim) t.push(T[i], T[i + 1], T[i + 2]); sap.tri = new Uint16Array(t);
    const bv = corpo.a.vert, bp = corpo.a.pos, ok = new Set; for (let i = 0; i < bv.length; i++) if (bp[i * 3 + 1] < lim - .012) ok.add(bv[i]); sap.some = [...sap.p.a.some ?? []].filter(v => ok.has(v)); }
  const some = new Set(pecas.flatMap(p => p.some ?? (p.p.a.some ? [...p.p.a.some] : []))), vt = corpo.a.vert, visivel = T => { const v = []; for (let i = 0; i < T.length; i += 3) if (!(some.has(vt[T[i]]) && some.has(vt[T[i + 1]]) && some.has(vt[T[i + 2]]))) v.push(T[i], T[i + 1], T[i + 2]); return new Uint16Array(v); };
  const malhas = [[geometria(corpo, F, visivel(corpo.a.tri)), await pele(sx, s.faixa ?? 'jovem', { africana: 0, asiatica: 0, ...s.tom }), 'corpo', visivel(corpo.a.tri2)], ...pecas.map(p => [geometria(p.p, F, p.tri), p.mat, p.n, p.tri ?? p.p.a.tri2])].map(([geo, mat, n, leve]) => {
    geo.userData.fino = geo.index; geo.userData.leve = new THREE.BufferAttribute(leve, 1);
    const m = new THREE.SkinnedMesh(geo, mat); m.name = n; mat.envMapIntensity = 1.7; m.castShadow = !/cilios|sobr|olhos|dentes/.test(n); m.receiveShadow = true; m.frustumCulled = false; m.bind(esq, new THREE.Matrix4()); dentro.add(m); return m;
  });
  let chao = soma(corpo.pe, corpo.peForma); for (const m of malhas) if (/sapat|manto/.test(m.name)) { const a = m.geometry.attributes.position.array; for (let i = 1; i < a.length; i += 3) chao = Math.min(chao, a[i]); }
  const alto = soma(corpo.topo, corpo.topoForma) - soma(corpo.pe, corpo.peForma), k = s.altura ? s.altura / alto : 1; dentro.scale.setScalar(k); dentro.position.y = -chao * k;
  return new Corpo(g, dentro, ossos, J, malhas, k, chao);
}

const X = new V(1, 0, 0), Y = new V(0, 1, 0), base = (d, n) => { const x = d.clone().normalize(), z = new V().crossVectors(x, n).normalize(), y = new V().crossVectors(z, x); return new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
export class Corpo { // juntas em metros do próprio corpo, frente = +z, esquerda dele = +x
  constructor(grupo, dentro, ossos, J, malhas, k, chao) {
    Object.assign(this, { grupo, dentro, malhas, k, chao }); this.o = Object.fromEntries(ossos.map(o => [o.name, o])); this.r = Object.fromEntries(ossos.map((o, i) => [o.name, new V(...J[i])])); this.w = {}; this.p = {};
    this.quadril0 = this.r.quadril.clone(); this.rosto = malhas.filter(m => m.morphTargetDictionary); this.piscaEm = 1 + Math.random() * 4;
    const d = (a, b) => this.r[a].distanceTo(this.r[b]); this.L = { b1: d('bracoL', 'anteL'), b2: d('anteL', 'maoL'), c1: d('coxaL', 'canelaL'), c2: d('canelaL', 'peL') }; this.tornozelo = this.r.peL.y - chao;
    this.palma = {}; for (const l of 'LR') { const f = this.r['dedoA' + l].clone().sub(this.r['mao' + l]).normalize(), t = this.r['polA' + l].clone().sub(this.r['mao' + l]); this.palma[l] = { f, n: new V().crossVectors(f, t).multiplyScalar(l === 'L' ? 1 : -1).normalize() }; }
  }
  zera() { for (const n in this.o) this.o[n].quaternion.identity(); this.o.quadril.position.copy(this.quadril0); this.w = {}; this.p = {}; }
  gira(n, x = 0, y = 0, z = 0) { this.o[n].quaternion.setFromEuler(new THREE.Euler(x, y, z, 'YXZ')); return this; }
  rot(n) { return this.w[n] ??= (this.o[n].parent?.isBone ? this.rot(this.o[n].parent.name).clone() : new Q()).multiply(this.o[n].quaternion); } // no espaço do corpo
  onde(n) { const o = this.o[n]; return (this.p[n] ??= o.parent?.isBone ? o.position.clone().applyQuaternion(this.rot(o.parent.name)).add(this.onde(o.parent.name)) : o.position.clone()).clone(); }
  poe(n, q) { const o = this.o[n]; o.quaternion.copy((o.parent?.isBone ? this.rot(o.parent.name).clone().invert() : new Q()).multiply(q)); this.w[n] = q.clone(); }
  dobra(a, b, c, alvo, polo, polo0, L1, L2) { // cinemática inversa de dois ossos
    const S = this.onde(a), d = alvo.clone().sub(S), l = Math.min(d.length(), (L1 + L2) * .999), u = d.normalize(), x = (L1 * L1 - L2 * L2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, L1 * L1 - x * x));
    const p = polo.clone().addScaledVector(u, -polo.dot(u)).normalize(), E = S.clone().addScaledVector(u, x).addScaledVector(p, h), M = S.clone().addScaledVector(u, l), r1 = this.r[b].clone().sub(this.r[a]), r2 = this.r[c].clone().sub(this.r[b]);
    this.poe(a, base(E.clone().sub(S), p).multiply(base(r1, polo0).invert())); this.poe(b, base(M.clone().sub(E), p).multiply(base(r2, polo0).invert()));
  }
  perna(l, pe, ponta = 0, abre = .06) { const s = l === 'L' ? 1 : -1; this.dobra('coxa' + l, 'canela' + l, 'pe' + l, pe, new V(s * .12, 0, 1), new V(0, 0, 1), this.L.c1, this.L.c2); this.poe('pe' + l, new Q().setFromEuler(new THREE.Euler(ponta, s * abre, 0, 'YXZ'))); if (ponta > .15) this.o['ponta' + l].quaternion.setFromAxisAngle(X, -ponta * .8); }
  // mão no lugar pedido, dedos para `f`, palma para `n`
  braco(l, mao, f, n, polo) {
    const s = l === 'L' ? 1 : -1; this.dobra('braco' + l, 'ante' + l, 'mao' + l, mao, polo ?? new V(s * .35, -.4, -1), new V(0, -.25, -1), this.L.b1, this.L.b2);
    if (!f) return; const P = this.palma[l], q = base(f, n).multiply(base(P.f, P.n).invert()), A = this.rot('ante' + l), eixo = this.r['mao' + l].clone().sub(this.r['ante' + l]).normalize(), rel = A.clone().invert().multiply(q);
    const t = new Q(eixo.x * (rel.x * eixo.x + rel.y * eixo.y + rel.z * eixo.z), 0, 0, rel.w), pr = rel.x * eixo.x + rel.y * eixo.y + rel.z * eixo.z; t.set(eixo.x * pr, eixo.y * pr, eixo.z * pr, rel.w).normalize(); if (t.w < 0) t.set(-t.x, -t.y, -t.z, -t.w);
    this.poe('torce' + l, A.clone().multiply(new Q().slerp(t, .6))); this.poe('mao' + l, q); // o antebraço divide a torção com o punho
  }
  fecha(l, a, b = a) { const e = new V().crossVectors(this.palma[l].f, this.palma[l].n).normalize(); this.o['dedoA' + l].quaternion.setFromAxisAngle(e, a); this.o['dedoB' + l].quaternion.setFromAxisAngle(e, b * 1.2); this.o['polB' + l].quaternion.setFromAxisAngle(e, a * .4); }
  olha(alvo, q = 1) { // alvo no espaço do corpo; cabeça, pescoço e olhos dividem o giro
    const c = this.onde('cabeca'), P = this.rot('col3').clone().invert(), d = alvo.clone().sub(c).applyQuaternion(P), y = THREE.MathUtils.clamp(Math.atan2(d.x, d.z), -1.15, 1.15) * q, x = THREE.MathUtils.clamp(-Math.atan2(d.y - .06, Math.hypot(d.x, d.z)), -.6, .7) * q;
    this.gira('pescoco', x * .35, y * .35); this.gira('cabeca', x * .5, y * .5); delete this.w.cabeca; delete this.w.pescoco; for (const l of 'LR') this.gira('olho' + l, x * .15, y * .15);
  }
  cara(e) { for (const m of this.rosto) for (const k in m.morphTargetDictionary) m.morphTargetInfluences[m.morphTargetDictionary[k]] = e[k] ?? 0; }
  detalhe(alto) { if (alto === this.alto) return; this.alto = alto; for (const m of this.malhas) { m.geometry.setIndex(alto ? m.geometry.userData.fino : m.geometry.userData.leve); if (/cilios|dentes/.test(m.name)) m.visible = alto; } }
  solta() { this.grupo.removeFromParent(); for (const m of this.malhas) { m.geometry.dispose(); m.material.dispose(); } this.malhas[0].skeleton.dispose(); }
}

/** panos feitos à mão: cetim, renda, véu e tecido liso */
export async function pano(tipo, cor = '#ffffff') {
  if (tipo === 'veu') return new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false, roughness: .7, sheen: 1, sheenColor: new THREE.Color('#fff') });
  const m = new THREE.MeshPhysicalMaterial({ color: cor, side: THREE.DoubleSide, roughness: tipo === 'cetim' ? .42 : .8, sheen: .6, sheenRoughness: .4, sheenColor: new THREE.Color(.5, .5, .5) });
  if (tipo === 'renda' || tipo === 'noiva') { const r = await tex('renda.webp', false); m.onBeforeCompile = s => { s.uniforms.rd = { value: r }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D rd; varying vec2 vR;')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    vec2 q = vec2(vR.x * 5., vR.y * 5.); float md = max(smoothstep(.72, .8, 1. - vR.y), smoothstep(.72, .97, vR.y + .06 * sin(vR.x * 60.))); float h = texture2D(rd, q).r * md; vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); float hx = dFdx(h), hy = dFdy(h);
    vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float dt = dot(dx, r1); normal = normalize(abs(dt) * normal - .0022 * sign(dt) * (hx * r1 + hy * r2)); diffuseColor.rgb *= mix(1., .8 + .2 * h, md); roughnessFactor = mix(roughnessFactor, .85, h);`);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vR;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvR = uv;'); }; m.customProgramCacheKey = () => 'renda'; }
  return m;
}
