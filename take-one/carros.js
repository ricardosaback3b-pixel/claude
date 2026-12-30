// Os carros: uma malha por modelo, com vidro, farol, grade e frestas pintados por ponto; a cor da lataria muda por carro.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const PASTA = new URL('./assets/carros/', import.meta.url).href, { PI, sin, cos } = Math;
async function ler(n) { const r = await fetch(PASTA + n + '.bin'), b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), k = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, k))), a = {}; for (const [n, t, o, c] of h.arrays) a[n] = new ({ f4: Float32Array, u2: Uint16Array, u4: Uint32Array }[t])(b, 4 + k + o, c); return { ...h, a }; }
const geo = (a, k) => { const g = new THREE.BufferGeometry(), A = THREE.BufferAttribute; g.setAttribute('position', new A(a[k + 'pos'], 3)); g.setAttribute('normal', new A(a[k + 'nor'], 3)); g.setAttribute('uv', new A(a[k + 'uv'], 2)); g.setIndex(new A(a[k + 'tri'], 1)); return g; };

// roda: pneu com sulcos, aro, cinco raios duplos, disco e pinça
export function roda(R, fina = true) {
  const n = fina ? 56 : 20, L = .205, aro = R * .69, gira = (pts, s = n) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), s).rotateZ(-PI / 2), limpa = g => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; };
  const m = L / 2, sulco = fina ? [-.055, -.02, .02, .055].flatMap(x => [[R, x - .005], [R - .008, x - .004], [R - .008, x + .004], [R, x + .005]]) : [];
  const pneu = gira([[aro - .012, -m + .012], [aro + .012, -m], [R - .035, -m - .004], [R - .010, -m + .014], [R - .002, -m + .03], ...sulco, [R - .002, m - .03], [R - .010, m - .014], [R - .035, m + .004], [aro + .012, m], [aro - .012, m - .012]]);
  const metal = [gira([[aro - .03, -m + .02], [aro - .008, -m + .006], [aro + .004, -m + .008]]), gira([[aro + .004, m - .010], [aro + .002, m - .002], [aro - .012, m - .004], [aro - .022, m - .022], [aro - .03, m - .05], [aro - .032, -m + .02]]), gira([[.001, m - .018], [.028, m - .02], [.034, m - .028], [.058, m - .034], [.062, m - .06]], 24)];
  if (fina) for (let k = 0; k < 10; k++) { // cada raio: seção chanfrada que afina e se curva até o aro
    const a = Math.floor(k / 2) * PI * .4 + (k % 2 ? .17 : -.17), P = [], I = [], S = 9; for (let i = 0; i < S; i++) { const t = i / (S - 1), r = .045 + (aro - .062) * t, w = .021 - .006 * t, x = m - .034 + .018 * sin(t * PI * .8) + .008 * t, d = .03, b = a * 1 + (k % 2 ? -1 : 1) * .10 * (1 - t) * (1 - t); for (const [u, v] of [[-w, -d], [-w, -.006], [-w * .62, 0], [w * .62, 0], [w, -.006], [w, -d]]) P.push(x + v, r * cos(b) - u * sin(b), r * sin(b) + u * cos(b)); }
    for (let i = 0; i < S - 1; i++) for (let j = 0; j < 5; j++) { const q = i * 6 + j; I.push(q, q + 1, q + 7, q, q + 7, q + 6); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const u = g.toNonIndexed(); u.computeVertexNormals(); metal.push(u); }
  else for (let k = 0; k < 5; k++) metal.push(new THREE.BoxGeometry(.03, aro * .95, .06).translate(m - .04, aro * .5, 0).rotateX(k * PI * .4));
  if (fina) for (let k = 0; k < 5; k++) metal.push(new THREE.CylinderGeometry(.007, .007, .012, 8).rotateZ(PI / 2).translate(m - .028, 0, .042).rotateX(k * PI * .4 + .3));
  const disco = [gira([[.05, .012], [aro * .80, .012], [aro * .80, -.012], [.05, -.012]], n), gira([[.001, -m + .03], [aro - .032, -m + .03]], n)], J = l => mergeGeometries(l.map(limpa));
  return { pneu: limpa(pneu), metal: J(metal), disco: J(disco) };
}
export const MODELOS = ['hatch', 'seda', 'suv'];
export async function criarCarros({ textura, max }) { // devolve por modelo: { perto, longe, rodas, L, ... } já em lotes
  return Promise.all(MODELOS.map(async n => {
    const [h, cor, mat, nor, luz] = await Promise.all([ler(n), ...['cor', 'mat', 'nor', 'luz'].map(k => textura(PASTA + n + '-' + k + '.webp', k === 'cor' || k === 'luz'))]);
    const m = new THREE.MeshPhysicalMaterial({ map: cor, normalMap: nor, roughnessMap: mat, metalnessMap: mat, roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: .035, emissiveMap: luz, emissive: 0xffffff, emissiveIntensity: .4, envMapIntensity: 1.25, side: THREE.DoubleSide });
    const lata = furo => s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', furo ? 'float vd = texture2D(map, vMapUv).a; if (vd < .55) discard; diffuseColor.rgb *= texture2D(map, vMapUv).rgb;' : 'diffuseColor.rgb *= texture2D(map, vMapUv).rgb;').replace('#include <color_fragment>', 'float tinta = texture2D(roughnessMap, vRoughnessMapUv).r;\n#if defined(USE_COLOR) || defined(USE_INSTANCING_COLOR)\n diffuseColor.rgb += vColor.rgb * tinta;\n#endif')
      .replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>\nclearcoatNormal = normal;')
      // tinta metálica: brilho largo por baixo do verniz; plástico fosco não leva verniz
      .replace('#include <lights_physical_fragment>', 'metalnessFactor = mix(metalnessFactor, .2, tinta); roughnessFactor = mix(roughnessFactor, .36, tinta);\n#include <lights_physical_fragment>\nfloat fosco = smoothstep(.42, .55, roughnessFactor); material.clearcoat *= 1. - fosco;'); };
    m.onBeforeCompile = lata(true); m.customProgramCacheKey = () => 'carro'; const ml = m.clone(); ml.onBeforeCompile = lata(false); ml.customProgramCacheKey = () => 'carro-longe'; // o vidro é uma segunda camada: escuro, transparente e espelhado; na lataria o ponto de vidro é descartado
    const vidro = new THREE.MeshPhysicalMaterial({ map: cor, color: 0xffffff, roughness: .03, metalness: 0, transparent: true, depthWrite: false, envMapIntensity: 1.5, specularIntensity: 1, ior: 1.6, side: THREE.FrontSide });
    vidro.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'if (texture2D(map, vMapUv).a > .55) discard; diffuseColor.rgb = vec3(.012, .016, .017);').replace('#include <opaque_fragment>', 'float fr = pow(1. - abs(dot(normal, normalize(vViewPosition))), 4.); diffuseColor.a = clamp(.5 + .45 * fr + dot(outgoingLight, vec3(.3)) * .6, 0., 1.);\n#include <opaque_fragment>'); }; vidro.customProgramCacheKey = () => 'vidro-carro';
    const cabine = new THREE.BufferGeometry(); cabine.setAttribute('position', new THREE.BufferAttribute(h.a.ipos, 3)); cabine.setAttribute('normal', new THREE.BufferAttribute(h.a.inor, 3)); cabine.setAttribute('color', new THREE.BufferAttribute(h.a.icor, 3)); cabine.setIndex(new THREE.BufferAttribute(h.a.itri, 1));
    const I = (g, mt, q) => { const i = new THREE.InstancedMesh(g, mt, q); i.count = 0; i.frustumCulled = false; i.receiveShadow = true; return i; };
    const gp = geo(h.a, 'a'), r = roda(h.R), rl = roda(h.R, false), S = o => new THREE.MeshStandardMaterial(o), borracha = S({ color: 0x141415, roughness: .88, side: THREE.DoubleSide }), liga = S({ color: 0xb9bcc0, roughness: .28, metalness: .95, side: THREE.DoubleSide }), aco = S({ color: 0x3a3b3d, roughness: .45, metalness: .8, side: THREE.DoubleSide });
    return { nome: n, ...h, mats: [m, ml], perto: I(gp, m, max[0]), longe: I(geo(h.a, 'b'), ml, max[1]), dentro: I(cabine, S({ vertexColors: true, roughness: .75, side: THREE.DoubleSide }), max[0]), vidro: I(gp, vidro, max[0]), rodasP: [I(r.pneu, borracha, max[0] * 4), I(r.metal, liga, max[0] * 4), I(r.disco, aco, max[0] * 4)], rodasLonge: [I(rl.pneu, borracha, max[1] * 4), I(rl.metal, liga, max[1] * 4)] };
  }));
}
