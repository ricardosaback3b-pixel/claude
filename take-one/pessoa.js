// A fábrica: pega um modelo base, deforma (idade, peso, traços), veste, pinta a pele e devolve uma pessoa com juntas que se mexem.
import * as THREE from 'three';
const PASTA = new URL('./assets/gente/', import.meta.url).href, V = THREE.Vector3, Q = THREE.Quaternion;
const guarda = new Map(), uma = (k, f) => (guarda.has(k) || guarda.set(k, f()), guarda.get(k));
const TIPO = { f4: Float32Array, u2: Uint16Array, i2: Int16Array, i1: Int8Array, u1: Uint8Array, u4: Uint32Array };
const ler = nome => uma('b' + nome, async () => {
  const r = await fetch(PASTA + nome + '.bin'); if (!r.ok) throw Error('peça ' + nome);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), a = {};
  for (const [k, t, o, c] of h.arrays) a[k] = new TIPO[t](b, 4 + n + o, c);
  return { ...h, a };
});
const cat = () => uma('cat', () => fetch(PASTA + 'roupas.json').then(r => r.json()));
const tex = (n, cor = true) => uma('t' + n, async () => { const t = await new THREE.TextureLoader().loadAsync(PASTA + n); const L = globalThis.TEX_PESSOA ?? 2048; if (t.image.width > L) { const c = document.createElement('canvas'); c.width = L; c.height = Math.round(t.image.height * L / t.image.width); c.getContext('2d').drawImage(t.image, 0, 0, c.width, c.height); t.image = c; } t.colorSpace = cor ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.flipY = false; t.anisotropy = 8; return t; });

function deforma(p, formas) {
  const pos = p.a.pos.slice(), o = p.a.orig, T = p.a.tri;
  for (const [k, e] of p.formas) { const w = formas[k]; if (!w) continue; const d = p.a['formas:' + k]; for (let i = 0; i < pos.length; i++) pos[i] += d[i] * e * w; }
  if (p.a.norC) return { pos, nor: p.a.norC }; // cabelo: a normal vem do penteado, macia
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
  g.setAttribute('position', new A(pos, 3)); g.setAttribute('normal', new A(nor, 3, nor instanceof Int8Array)); if (p.a.tanC) g.setAttribute('tanC', new A(p.a.tanC, 3, true)); if (p.a.masc) g.setAttribute('masc', new A(p.a.masc, 4, true)); g.setAttribute('uv', new A(p.a.uv, 2)); g.setAttribute('skinIndex', new A(p.a.osso, 4)); g.setAttribute('skinWeight', new A(p.a.peso, 4, true)); g.setIndex(new A(tri, 1));
  if (p.expr.length) { g.morphTargetsRelative = true; g.morphAttributes.position = p.expr.map(([k, e]) => { const s = p.a['expr:' + k], d = new Float32Array(s.length); for (let i = 0; i < d.length; i++) d[i] = s[i] * e; const at = new A(d, 3); at.name = k; return at; }); }
  return g;
}
// pele: mistura das três texturas num material só, para dar qualquer tom entre elas; poros, couro cabeludo, barba, rubor e batom
const RUIDO = `float r1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float rs(vec2 p){ vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(r1(i), r1(i + vec2(1, 0)), f.x), mix(r1(i + vec2(0, 1)), r1(i + vec2(1)), f.x), f.y); }`;
async function pele(sexo, faixa, m, k) {
  const [a, b, c] = await Promise.all(['europeia', 'africana', 'asiatica'].map(e => tex(`pele-${sexo}-${faixa}-${e}.webp`)));
  const mat = new THREE.MeshPhysicalMaterial({ map: a, roughness: .5, specularIntensity: .6, sheen: .2, sheenRoughness: .45, sheenColor: new THREE.Color(.4, .27, .2) });
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, { pB: { value: b }, pC: { value: c }, pM: { value: new THREE.Vector2(m.africana, m.asiatica) }, pelo: { value: new THREE.Color(k.corPelo) }, quanto: { value: new THREE.Vector4(k.couro, k.barba, k.rubor, k.batom) }, cBatom: { value: new THREE.Color(k.corBatom) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 masc; varying vec4 vM;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvM = masc;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D pB, pC; uniform vec2 pM; uniform vec3 pelo, cBatom; uniform vec4 quanto; varying vec4 vM; float poro, fPelo; ${RUIDO}`)
      .replace('#include <map_fragment>', `vec4 tA = texture2D(map, vMapUv), tB = texture2D(pB, vMapUv), tC = texture2D(pC, vMapUv); vec3 cp = tA.rgb * (1. - pM.x - pM.y) + tB.rgb * pM.x + tC.rgb * pM.y; cp *= vec3(1., .955, .90); float claro = dot(cp, vec3(.3, .6, .1)); cp = mix(cp, vec3(claro), .14); cp *= mix(1., .62, smoothstep(.10, .55, claro)); // pele clara de verdade reflete metade da luz, não estoura no sol
        float perto = 1. - smoothstep(1.5, 6., vViewPosition.z), mt = rs(vMapUv * 46.) * .6 + rs(vMapUv * 130.) * .4; cp *= 1. + (mt - .5) * .10; // manchinhas naturais
        cp = mix(cp, cp * vec3(1.16, .80, .76), vM.z * quanto.z); float lab = smoothstep(.10, .30, (tA.r - tA.g) / (tA.r + .02) - .30) * smoothstep(.05, .5, 1. - vM.y) * step(.7, vMapUv.x) * quanto.w; cp = mix(cp, cp * .35 + cBatom * .45, lab * .8);
        float fio = rs(vMapUv * vec2(900., 900.)) * .55 + rs(vMapUv * 1900.) * .45; fPelo = clamp(vM.x * quanto.x * mix(.92, smoothstep(.25, .75, fio + vM.x * .35), perto * .16) + vM.y * quanto.y * mix(.62, smoothstep(.35, .72, fio), perto * .8), 0., 1.);
        cp = mix(cp, pelo * .55 + cp * .06, fPelo * .93); diffuseColor.rgb *= cp;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nporo = rs(vMapUv * 620.) * .6 + rs(vMapUv * 1300.) * .4; roughnessFactor = clamp(roughnessFactor + (poro - .5) * .22 - vM.z * .05 + fPelo * .3, .3, .95);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ float hh = (poro * .00016 + fPelo * rs(vMapUv * 1500.) * .0005) * (1. - smoothstep(.8, 3.2, vViewPosition.z)); vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), a1 = cross(dy, normal), a2 = cross(normal, dx); float dt = dot(dx, a1); normal = normalize(abs(dt) * normal - sign(dt) * (dFdx(hh) * a1 + dFdy(hh) * a2)); }`)
      // a luz atravessa um pouco a pele: a borda da sombra fica quente
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\nreflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(.10, .075, .06) * (1. - fPelo); reflectedLight.indirectDiffuse *= 1.3 + .6 * (1. - smoothstep(.02, .22, claro)) * (1. - fPelo);
        #if NUM_DIR_LIGHTS > 0\n{ float nl = dot(normal, directionalLights[0].direction); reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * vec3(.06, .02, .010) * exp(-pow((nl - .02) / .24, 2.)) * (1. - fPelo); }\n#endif`); };
  mat.customProgramCacheKey = () => 'pele4'; return mat;
}
// cabelo: dois brilhos ao longo do fio, raiz escura e ponta clara
async function cabelo(cor) {
  const mat = new THREE.MeshPhysicalMaterial({ map: await tex('fios.webp', false), roughness: .62, specularIntensity: .12, side: THREE.DoubleSide, alphaTest: .32, alphaToCoverage: true }), c = new THREE.Color(cor);
  mat.onBeforeCompile = s => { s.uniforms.cor = { value: c };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 tanC; varying vec3 vT;').replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>\nvec4 tt = vec4(tanC, 0.);\n#ifdef USE_SKINNING\ntt = bindMatrixInverse * skinMatrix * bindMatrix * tt;\n#endif\nvT = normalMatrix * tt.xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 cor; varying vec3 vT; float mecha;')
      .replace('#include <map_fragment>', 'vec4 fi = texture2D(map, vMapUv); vec2 gx = dFdx(vMapUv) * 1024., gy = dFdy(vMapUv) * 1024.; fi.a *= 1. + max(0., .5 * log2(max(dot(gx, gx), dot(gy, gy)))) * .30; mecha = fi.r; float tv = vMapUv.y; diffuseColor.rgb = cor * (.35 + 1.15 * mecha) * mix(.42, 1.12, smoothstep(.0, .55, tv)); diffuseColor.a = fi.a;')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS > 0\n{ vec3 L = directionalLights[0].direction, Vw = normalize(vViewPosition), Hh = normalize(L + Vw), T = normalize(vT + normal * (mecha - .55) * .35), T2 = normalize(vT + normal * ((mecha - .55) * .35 + .16));
        float luz = clamp(dot(reflectedLight.directDiffuse, vec3(1.)) / (dot(diffuseColor.rgb * directionalLights[0].color, vec3(.3183)) + 1e-4) * 1.6, 0., 1.), a1 = dot(T, Hh), a2 = dot(T2, Hh), s1 = pow(max(0., 1. - a1 * a1), 90.), s2 = pow(max(0., 1. - a2 * a2), 22.);
        reflectedLight.directSpecular += directionalLights[0].color * luz * (vec3(.045) * s1 + cor * .42 * s2) * mecha; reflectedLight.directDiffuse += cor * directionalLights[0].color * .05 * pow(max(0., dot(-Vw, L)), 4.); }\n#endif`); };
  mat.customProgramCacheKey = () => 'cabelo2'; return mat;
}
async function tecido(id, cor, cabelo) {
  const c = (await cat())[id] ?? {}, tinto = c.tinta && cor, mat = new THREE.MeshPhysicalMaterial({ roughness: cabelo ? .5 : .82, side: c.dois || cabelo ? THREE.DoubleSide : THREE.FrontSide, ...(cabelo ? { specularIntensity: .5 } : { sheen: .35, sheenRoughness: .6, sheenColor: new THREE.Color(.3, .3, .3) }) });
  if (cor && !c.corte) mat.color.set(cor); if (cor && c.corte) { const k = new THREE.Color(cor); mat.onBeforeCompile = s => { s.uniforms.cT = { value: k }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 cT;').replace('#include <map_fragment>', `#include <map_fragment>\nif (vMapUv.y < ${c.corte}${id.startsWith('female_casual') ? ' || (vMapUv.x > .736 && vMapUv.y > .55 && vMapUv.y < .9)' : ''}) diffuseColor.rgb *= cT;`); }; mat.customProgramCacheKey = () => 'camisa' + id; } const m = tinto ? c.tinta : c.cor ?? c.tinta; if (m) mat.map = await tex(m);
  if (c.normal) mat.normalMap = await tex(c.normal, false); if (c.alfa) { mat.alphaTest = cabelo ? .3 : .5; mat.alphaToCoverage = !!cabelo; } return mat;
}

/** spec: { base, formas, tom:{africana,asiatica}, faixa, altura, cabelo, corCabelo, roupa, corRoupa, sapato, corSapato, olhos, dentes, pecas:[[nome, material]] } */
export async function fazPessoa(s) {
  const b = s.base, sx = b === 'mulher' || b === 'menina' ? 'f' : 'm', corpo = await ler(b + '-corpo'), F = s.formas ?? {}, soma = (x, o) => x + Object.entries(F).reduce((t, [k, w]) => t + (o[k] ?? 0) * w, 0);
  const itens = [['olhos', async () => new THREE.MeshPhysicalMaterial({ map: await tex(`eyes_${s.olhos ?? 'brown'}.webp`), color: '#c9c4c0', roughness: .3, clearcoat: .6, clearcoatRoughness: .08, transparent: false, alphaTest: .2 })]];
  const pelo = f => async () => new THREE.MeshStandardMaterial({ map: await tex(f), color: s.corCabelo ?? '#2a1c14', transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .8 });
  const sb = s.sobrancelha ?? { mulher: 1, menina: 10, homem: 4, menino: 4 }[b]; itens.push(['cilios', pelo('eyelashes_eyelashes01.webp')], ['sobr-' + sb, async () => { const m = await pelo(`sobr-${sb}.webp`)(); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a = pow(diffuseColor.a, .7); diffuseColor.rgb *= .6;'); }; m.customProgramCacheKey = () => 'sobr'; return m; }]);
  if (s.dentes ?? true) itens.push(['dentes', async () => new THREE.MeshStandardMaterial({ map: await tex('teeth_teeth_base.webp'), roughness: .3 })]);
  if (s.cabelo) itens.push(['cabelo-' + s.cabelo, () => cabelo(s.corCabelo ?? '#2a1c14')]);
  if (s.roupa) itens.push(['roupa-' + s.roupa, () => tecido(s.roupa, s.corRoupa)]); if (s.sapato) itens.push(['sapato-' + s.sapato, () => tecido(s.sapato, s.corSapato)]);
  for (const [n, m] of s.pecas ?? []) itens.push([n, async () => m]);
  const usa = itens.map(i => i[0]).join(' '), fem = sx === 'f'; if (!/roupa-|manto-/.test(usa)) { // trava: ninguém sai sem roupa
    if (!/calca|bermuda|short|saia|sunga/.test(usa)) itens.push(['bermuda', () => estampa('jeans', '#3d5273', '#fff', 'lisa', 0, 'bermuda', fem)]); if (!/camis|regata/.test(usa) && !(b === 'homem' && s.semCamisa)) itens.push(['camiseta', () => estampa('malha', '#e9e5dc', '#fff', 'lisa', 0, 'camiseta', fem)]); }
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
  // na axila a pele não some (o pano abre quando o braço mexe): ela afunda um pouco e não atravessa a camisa
  const gc = geometria(corpo, F, visivel(corpo.a.tri)), funda = new Set(pecas.flatMap(p => p.p.a.funda ? [...p.p.a.funda] : [])); if (funda.size) { const P = gc.attributes.position, N = gc.attributes.normal; for (let i = 0; i < vt.length; i++) if (funda.has(vt[i])) { const n = new V(N.getX(i), N.getY(i), N.getZ(i)).normalize().multiplyScalar(-.022); P.setXYZ(i, P.getX(i) + n.x, P.getY(i) + n.y, P.getZ(i) + n.z); } }
  const malhas = [[gc, await pele(sx, s.faixa ?? 'jovem', { africana: 0, asiatica: 0, ...s.tom }, { corPelo: s.corCabelo ?? '#2a1c14', couro: s.cabelo ? .95 : .55, barba: s.barba ?? 0, rubor: s.rubor ?? .5, batom: s.batom ? .8 : .12, corBatom: s.batom ?? '#a8453f' }), 'corpo', visivel(corpo.a.tri2)], ...pecas.map(p => [geometria(p.p, F, p.tri), p.mat, p.n, p.tri ?? p.p.a.tri2])].map(([geo, mat, n, leve]) => {
    geo.userData.fino = geo.index; geo.userData.leve = new THREE.BufferAttribute(leve, 1);
    const m = new THREE.SkinnedMesh(geo, mat); m.name = n; mat.envMapIntensity = 1.7; m.castShadow = !/cilios|sobr|olhos|dentes/.test(n); m.receiveShadow = true; m.frustumCulled = false; m.bind(esq, new THREE.Matrix4()); dentro.add(m); return m;
  });
  let chao = soma(corpo.pe, corpo.peForma); for (const m of malhas) if (/sapat|manto|chinelo/.test(m.name)) { const a = m.geometry.attributes.position.array; for (let i = 1; i < a.length; i += 3) chao = Math.min(chao, a[i]); }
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
  solta() { this.grupo.removeFromParent(); for (const m of this.malhas) { m.geometry.dispose(); if (/corpo|cabelo|olhos/.test(m.name)) m.material.dispose(); } this.malhas[0].skeleton.dispose(); }
}

/** tecido com trama, costura e estampa calculadas por ponto (uv em metros). estampa: lisa, listra, listrinha, xadrez, floral, folhagem, degrade, faixa */
const EST = ['lisa', 'listra', 'listrinha', 'xadrez', 'floral', 'folhagem', 'degrade', 'faixa'];
export async function estampa(tipo, cor, cor2 = '#ffffff', desenho = 'lisa', semente = 0, peca = '', f = true) {
  const arq = { h: 'male_casualsuit04', m: 'female_casualsuit01', ms: 'female_casualsuit02' }[f ? /short/.test(peca) ? 'ms' : 'm' : 'h'], dobra = /saia|manto/.test(peca) ? null : await Promise.all([tex(arq + '-cor.webp'), tex(arq + '-normal.webp', false)]).catch(() => null);
  const jeans = tipo === 'jeans', m = new THREE.MeshPhysicalMaterial({ color: '#fff', side: THREE.DoubleSide, roughness: jeans ? .88 : tipo === 'praia' ? .6 : .84, sheen: jeans ? .15 : .45, sheenRoughness: .5, sheenColor: new THREE.Color(cor).lerp(new THREE.Color('#fff'), .5), specularIntensity: .35, ...(dobra && { map: dobra[0], normalMap: dobra[1], normalScale: new THREE.Vector2(1.25, 1.25) }) });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { cA: { value: new THREE.Color(cor) }, cB: { value: new THREE.Color(cor2) }, dz: { value: new THREE.Vector3(EST.indexOf(desenho), semente, jeans ? 1 : 0) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vR; varying vec3 vO;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvR = uv; vO = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vR; varying vec3 vO; const float MUV = ${dobra ? '1.6' : '1.'}; uniform vec3 cA, cB, dz; float trama; ${RUIDO}
      float flor(vec2 p, float k){ vec2 i = floor(p), f = fract(p) - .5; float h = r1(i + dz.y); if (h < .28) return 0.; f += (vec2(r1(i + 3.1), r1(i + 7.7)) - .5) * .45; float a = atan(f.y, f.x) + h * 6.; float r = length(f) / (.20 + .16 * h); return (1. - smoothstep(.86, 1., r / (.72 + .28 * cos(a * k)))) * (1. - .55 * (1. - smoothstep(.16, .24, r))); }`)
      .replace('#include <map_fragment>', `vec3 pn = cA; vec2 q = vec2(atan(vO.x, vO.z) * .16, vO.y); if (abs(vO.x) > .185 && vO.y > 1.0) { float sx = sign(vO.x); vec2 e = normalize(vec2(.80, -.60)), k = vec2(vO.x * sx - .17, vO.y - 1.36); q = vec2(atan(vO.z, dot(k, vec2(.6, .8))) * .055 + sx, 1.36 - dot(k, e)); } else if (vO.y < .86 && dz.z < .5) q.x = atan((abs(vO.x) - .09), vO.z) * .10 * sign(vO.x) + sign(vO.x); float d = dz.x, aa = fwidth(q.y) * 1.2; 
        if (d == 1.) pn = mix(cA, cB, smoothstep(-aa, aa, sin(q.y * 6.2832 / .052) * .008)); else if (d == 2.) pn = mix(cA, cB, smoothstep(.62, .72, sin(q.y * 6.2832 / .021)) * .9);
        else if (d == 3.) { float a = smoothstep(-.1, .1, sin(q.x * 6.2832 / .07)), b = smoothstep(-.1, .1, sin(q.y * 6.2832 / .07)); pn = mix(cA, cB, (a + b) * .42); pn = mix(pn, cA * .5, smoothstep(.96, .99, sin(q.x * 6.2832 / .07 + 1.5)) * .6 + smoothstep(.96, .99, sin(q.y * 6.2832 / .07 + 1.5)) * .6); }
        else if (d == 4.) { pn = mix(cA, cB, flor(q * 17., 5.)); pn = mix(pn, cB * vec3(.9, .72, .35), flor(q * 26. + 4.3, 4.) * .8); } else if (d == 5.) { float f = flor(q * vec2(11., 8.) + rs(q * 9.) * .5, 1.); pn = mix(cA, cB, f); pn = mix(pn, mix(cA, cB, .45), flor(q * vec2(16., 11.) + 9., 2.) * .8); }
        else if (d == 6.) pn = mix(cA, cB, smoothstep(-.18, .22, q.y - 1.05 + (rs(q * 14.) - .5) * .10)); else if (d == 7.) pn = mix(cA, cB, step(1.20, q.y) * step(q.y, 1.26));
        float pt = 1. - smoothstep(.7, 2.6, vViewPosition.z); vec2 w = vR * MUV * (dz.z > .5 ? 1500. : 2100.); trama = dz.z > .5 ? sin((w.x + w.y) * .9) * .5 + .5 : (sin(w.x * 1.6) * sin(w.y * 1.6)) * .5 + .5;
        float man = rs(vR * 21.) * .5 + rs(vR * 60.) * .5; pn *= .90 + .16 * man; pn *= 1. + (trama - .5) * .16 * pt; if (dz.z > .5) { pn *= .72 + .5 * smoothstep(.2, .85, rs(vR * vec2(9., 5.)) * .6 + rs(vR * vec2(240., 30.)) * .4); pn = mix(pn, vec3(.62, .68, .74), .10 * smoothstep(.5, .9, rs(vR * vec2(420., 60.)))); } 
#ifdef USE_MAP
vec3 tm = texture2D(map, vMapUv).rgb; float lm = dot(tm, vec3(.3, .59, .11)); if (dz.z > .5) pn = mix(pn, cA * 2.1, .85) * mix(vec3(lm * 2.4), tm * 2.0, .35) * (.9 + .2 * trama); else pn *= clamp(lm / LMED, .55, 1.25);
#endif
diffuseColor.rgb = pn;`.replace('LMED', /calca|bermuda|short|sunga/.test(peca) ? '.24' : '.70'))
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ float z = vViewPosition.z, hh = trama * .00016 * (1. - smoothstep(.6, 2.2, z)); vec2 e = vR; hh += (rs(vec2(e.x * 16. + rs(e * 7.) * 2.2, e.y * 30.)) * .55 + rs(vec2(e.x * 46., e.y * 38. + rs(e * 15.) * 1.8)) * .3) * .0042; vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), a1 = cross(dy, normal), a2 = cross(normal, dx); float dt = dot(dx, a1); normal = normalize(abs(dt) * normal - sign(dt) * (dFdx(hh) * a1 + dFdy(hh) * a2)); }`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nif (!gl_FrontFacing) { reflectedLight.directDiffuse *= .35; reflectedLight.indirectDiffuse *= .45; }'); };
  m.customProgramCacheKey = () => 'estampa' + !!dobra + /calca|bermuda|short|sunga/.test(peca); return m;
}
/** veste os `panos` sorteados em vestir.js, reaproveitando material igual */
const feito = new Map();
export async function costura(o) {
  const f = /mulher|menina/.test(o.base); o.pecas = [...o.pecas ?? [], ...await Promise.all((o.panos ?? []).map(async ([n, p]) => {
    const k = [n.replace('camisetao', 'camiseta'), f, p.tipo, p.cor, p.cor2, p.des, p.des === 'lisa' ? 0 : p.sem].join(); if (!feito.has(k)) feito.set(k, acess(n, p, f)); return [n, await feito.get(k)]; }))]; return o;
}
async function acess(n, p, f) {
  if (n === 'sapatilha') return pano('cetim', p.cor);
  if (n === 'chinelo' || n === 'oculos') { const oc = n === 'oculos', m = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, roughness: oc ? .22 : .7, clearcoat: oc ? 1 : 0, envMapIntensity: oc ? 2 : 1 }), a = new THREE.Color(p.cor), b = new THREE.Color(oc ? '#07090b' : p.cor).multiplyScalar(oc ? 1 : .8); m.onBeforeCompile = s => { s.uniforms.a1 = { value: a }; s.uniforms.b1 = { value: b }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vR;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvR = uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vR; uniform vec3 a1, b1;').replace('#include <map_fragment>', `diffuseColor.rgb = vR.x > .5 ? ${oc ? 'a1 : b1' : 'b1 : a1'};`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${oc ? 'if (vR.x < .5) roughnessFactor = .05;' : ''}`); }; m.customProgramCacheKey = () => n; return m; }
  return estampa(p.tipo, p.cor, p.cor2, p.des, p.sem, n === 'bone' ? 'saia' : n, f);
}
/** panos feitos à mão: cetim, renda, véu e tecido liso */
export async function pano(tipo, cor = '#ffffff') {
  if (tipo === 'veu') return new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: .17, side: THREE.DoubleSide, depthWrite: false, roughness: .7, sheen: 1, sheenColor: new THREE.Color('#fff') });
  const m = new THREE.MeshPhysicalMaterial({ color: cor, side: THREE.DoubleSide, roughness: tipo === 'cetim' ? .42 : .8, sheen: .6, sheenRoughness: .4, sheenColor: new THREE.Color(.5, .5, .5) });
  if (tipo === 'renda' || tipo === 'noiva') { const r = await tex('renda.webp', false); m.onBeforeCompile = s => { s.uniforms.rd = { value: r }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D rd; varying vec2 vR;')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    vec2 q = vec2(vR.x * 5., vR.y * 5.); float md = max(smoothstep(.72, .8, 1. - vR.y), smoothstep(.72, .97, vR.y + .06 * sin(vR.x * 60.))); float h = texture2D(rd, q).r * md; vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); float hx = dFdx(h), hy = dFdy(h);
    vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float dt = dot(dx, r1); normal = normalize(abs(dt) * normal - .0022 * sign(dt) * (hx * r1 + hy * r2)); diffuseColor.rgb *= mix(1., .8 + .2 * h, md); roughnessFactor = mix(roughnessFactor, .85, h);`);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vR;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvR = uv;'); }; m.customProgramCacheKey = () => 'renda'; }
  return m;
}
