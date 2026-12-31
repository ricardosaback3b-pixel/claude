// As plantas da orla: coqueiro, amendoeira-da-praia e arbusto. Perto da câmera, folha a folha; longe, a mesma planta leve.
// Folhas e cascas são arte própria, assada por assar-plantas.py.
import * as THREE from 'three';
import { recorta } from './vista.js';
const PASTA = new URL('./assets/plantas/', import.meta.url).href, { PI, sin, cos, min, max, abs, floor } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), CIMA = V(0, 1, 0), OURO = 2.39996, suave = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// pedaços do atlas [u0, v0, u1, v1]; casca: u + 2 (metade esquerda coqueiro, direita árvore)
const PALMA = [.002, .006, .217, .996], ROSETA = [[.25, 0, .625, .5], [.625, 0, 1, .5], [.25, .5, .625, 1]], MOITA = [.625, .5, 1, 1], FITA = .2344;

function malha(semente) {
  const p = [], n = [], u = [], c = [], t = []; let s = semente * 7919 + 1;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, m = {
    rnd, entre: (a, b) => a + rnd() * (b - a),
    ponto(q, nn, a, b, k) { p.push(q.x, q.y, q.z); n.push(nn.x, nn.y, nn.z); u.push(a, b); c.push(...(k.length ? k : [k, k, k])); return p.length / 3 - 1; },
    tri: (...l) => t.push(...l),
    tubo(pts, raios, lados, uv, cor = 1) { // uv(k/lados, comprimento) -> [u, v]
      let l = 0, antes; pts.forEach((q, i) => {
        if (i) l += q.distanceTo(pts[i - 1]); const d = pts[min(i + 1, pts.length - 1)].clone().sub(pts[max(i - 1, 0)]).normalize(), a = V(0, 0, 1).cross(d).normalize(), b = d.clone().cross(a), linha = [];
        for (let k = 0; k <= lados; k++) { const g = k / lados * 2 * PI, r = a.clone().multiplyScalar(cos(g)).addScaledVector(b, sin(g)); linha.push(m.ponto(q.clone().addScaledVector(r, raios[i]), r, ...uv(k / lados, l), cor)); }
        if (antes) for (let k = 0; k < lados; k++) t.push(antes[k], antes[k + 1], linha[k], antes[k + 1], linha[k + 1], linha[k]); antes = linha; });
    },
    bola(q, r, d, cor) { const g = new THREE.IcosahedronGeometry(1, d).attributes.position; for (let i = 0; i < g.count; i++) { const e = V().fromBufferAttribute(g, i); t.push(m.ponto(q.clone().addScaledVector(e.clone().multiply(V(1, 1.18, 1)), r), e, FITA, .3, cor)); } },
    carta(o, x, y, w, h, [a, b, c2, d], normal, cor, dobra, linhas) { // cartão curvo: o é o pé, y para a ponta
      const z = x.clone().cross(y), l = []; for (let j = 0; j <= linhas; j++) for (const i of [0, 1]) { const v = j / linhas, q = o.clone().addScaledVector(x, (i - .5) * w).addScaledVector(y, v * h).addScaledVector(z, dobra * sin(v * PI)); l.push(m.ponto(q, normal(q), a + (c2 - a) * i, b + (d - b) * v, cor(q))); }
      for (let j = 0; j < linhas; j++) { const k = l[j * 2]; t.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    },
    fim() { const g = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute; g.setAttribute('position', new F(p, 3)); g.setAttribute('normal', new F(n, 3)); g.setAttribute('uv', new F(u, 2)); g.setAttribute('color', new F(c, 3)); g.setIndex(t); return g; }
  }; return m;
}

function coqueiro(v, perto) {
  const m = malha(v + 3), { entre, rnd } = m, H = [8.6, 9.6, 7.6][v], pende = [.35, 1.5, 1.0][v], eixo = h => V(pende * (1 - (1 - max(0, h) / H) ** 2), h, .25 * sin(max(0, h) / H * 3 + v)), alt = [], S = perto ? 22 : 7;
  for (let i = 0; i <= S; i++) alt.push(-1 + (H + 1.1) * i / S); if (perto) alt.splice(2, 0, .25, .7);  alt.sort((a, b) => a - b);
  m.tubo(alt.map(eixo), alt.map(h => .165 - .045 * max(0, h) / H + .15 * Math.exp(-max(0, h) / .45) + .012 * sin(h * 2.1 + v)), perto ? 14 : 6, (k, l) => [2 + k * .5, l / 2 + v * .3], [1, 1, 1]);
  const topo = eixo(H), N = [27, 25, 29][v];
  if (perto) m.tubo([-.55, -.2, .15, .5].map(h => topo.clone().add(V(0, h, 0))), [.13, .20, .17, .05], 9, (k, l) => [2 + k * .5, l * .4], [.75, .55, .38]);
  for (let i = 0; i < N + 5; i++) {
    const seca = i >= N, k = min(1, i / N), az = i * OURO + entre(-.25, .25), el = seca ? entre(-1.35, -1.0) : 1.38 - 1.72 * k ** 1.1 + entre(-.1, .1), L = (seca ? entre(2.2, 3) : entre(3.9, 4.7) * (.72 + .28 * suave(0, .25, k))) * [1, 1.04, .94][v], cai = seca ? .35 : entre(.95, 1.35) + .25 * k, gira = entre(-.35, .35), P = perto ? 11 : 6;
    const eixos = [], q = topo.clone().add(V(cos(az) * .1, entre(-.12, .12) - k * .25, sin(az) * .1)); let a = el;
    for (let j = 0; j <= P; j++) { const t = j / P; a = el - cai * t ** 1.35; if (a < -1.5) a = -1.5; const d = V(cos(az) * cos(a), sin(a), sin(az) * cos(a)), lado = V(-sin(az), 0, cos(az)).applyAxisAngle(d, gira * t); eixos.push({ q: q.clone(), d, lado, sobe: lado.clone().cross(d).multiplyScalar(-1) }); q.addScaledVector(d, L / P); }
    eixos.forEach(e => { if (e.sobe.y < 0 && !seca) e.sobe.negate(); });
    const em = t => { const f = min(P - .001, t * P), j = floor(f), A = eixos[j], B = eixos[j + 1], mix = n => A[n].clone().lerp(B[n], f - j); return { q: mix('q'), d: mix('d').normalize(), lado: mix('lado').normalize(), sobe: mix('sobe').normalize() }; };
    const tom = entre(.85, 1.12), base = seca ? [1.55 * tom, .95 * tom, 1.5 * tom] : [tom * (1.22 - .3 * k), tom * (1.16 - .22 * k), tom], cor = t => base.map(x => x * (.42 + .58 * suave(.05, .5, t))), centro = topo.clone().add(V(0, -1.2, 0)), nor = (q, nn) => q.clone().sub(centro).normalize().multiplyScalar(.8).add(nn).add(V(0, .25, 0)).normalize();
    if (perto) {
      m.tubo(eixos.map(e => e.q), eixos.map((e, j) => .034 * (1 - j / P) ** .8 + .004), 4, (k, l) => [FITA, .1 + l * .1], seca ? [1.6, 1.05, 1.5] : [1.75, 1.5, 1.6]);
      const n = seca ? 30 : 64; for (let j = 0; j < n; j++) for (const s of [-1, 1]) {
        if (seca && rnd() < .3) continue; const t = .15 + .84 * (j + entre(0, .7)) / n, e = em(t), f = (t - .15) / .85, l = .98 * sin(PI * min(1, .2 + f * .73)) ** .75 * entre(.86, 1.06) * (seca ? .75 : 1), g = 1.08 - .62 * f + entre(-.08, .08);
        const d = e.d.clone().multiplyScalar(cos(g)).addScaledVector(e.lado, s * sin(g)).addScaledVector(e.sobe, entre(.12, .38)).normalize(), larg = d.clone().cross(e.sobe).normalize().multiplyScalar(.027), nn = nor(e.q, e.sobe.clone().addScaledVector(d, -.35)), cc = cor(t).map(x => x * entre(.86, 1.14)), queda = V(0, -1, 0);
        const p1 = e.q.clone().addScaledVector(d, l * .5).addScaledVector(queda, l * .05), d2 = d.clone().addScaledVector(queda, entre(.3, .6) + .35 * k).normalize(), p2 = p1.clone().addScaledVector(d2, l * .32), d3 = d2.clone().addScaledVector(queda, .5).normalize(), p3 = p2.clone().addScaledVector(d3, l * .2), n2 = nn.clone().addScaledVector(d2, .3).normalize();
        const A = m.ponto(e.q.clone().addScaledVector(larg, -.5), nn, .2205, .05, cc), B = m.ponto(e.q.clone().addScaledVector(larg, .5), nn, .2475, .05, cc), C = m.ponto(p1.clone().addScaledVector(larg, -1), nn, .2205, .5, cc), D = m.ponto(p1.clone().add(larg), nn, .2475, .5, cc), E = m.ponto(p2.clone().addScaledVector(larg, -.7), n2, .223, .8, cc), F = m.ponto(p2.clone().addScaledVector(larg, .7), n2, .245, .8, cc);
        m.tri(A, B, C, B, D, C, C, D, E, D, F, E, E, F, m.ponto(p3, n2, FITA, .97, cc)); }
    } else {
      const l = [], W = seca ? .3 : .78; for (let j = 0; j <= P; j++) { const f = j / P, e = em(.12 + .87 * f), cc = cor(.12 + .87 * f), nn = nor(e.q, e.sobe); for (const s of [-1, 0, 1]) l.push(m.ponto(e.q.clone().addScaledVector(e.lado, s * W).addScaledVector(CIMA, -abs(s) * W * (.22 + .35 * k)), nn, PALMA[0] + (PALMA[2] - PALMA[0]) * (s * .5 + .5), PALMA[1] + (PALMA[3] - PALMA[1]) * f, cc)); }
      for (let j = 0; j < P; j++) for (const i of [0, 1]) { const b = l[j * 3 + i]; m.tri(b, b + 1, b + 3, b + 1, b + 4, b + 3); }
    }
  }
  const verdes = [[1.5, 1.25, 1.1], [2.6, 1.7, 1.2], [1.9, 1.2, 1.3]]; // cachos de coco
  for (let g = 0; g < (perto ? 3 : 2); g++) { const az = g * 2.3 + v, b = topo.clone().add(V(cos(az) * .34, -.5, sin(az) * .34)); if (perto) m.tubo([topo.clone().add(V(0, .05, 0)), topo.clone().add(V(cos(az) * .3, 0, sin(az) * .3)), b], [.03, .025, .012], 4, (k, l) => [FITA, .2 + l * .1], [2.2, 1.6, 1.3]);
    for (let i = 0; i < (perto ? 7 : 2); i++) { const h = i * OURO; m.bola(b.clone().add(V(cos(h) * .15, (perto ? .12 : 0) - .055 * i, sin(h) * .15)), perto ? entre(.10, .135) : .2, perto ? 1 : 0, verdes[g % 3].map(x => x * .85)); } }
  return m.fim();
}

function amendoeira(v, perto) {
  const m = malha(v + 21), { entre, rnd } = m, casca = (k, l) => [2.5 + k * .5, l / 1.6], T = [2.5, 2.9, 2.2][v], garfo = V(entre(-.25, .25), T, entre(-.25, .25)), meio = V(entre(-.12, .12), T * .5, entre(-.12, .12));
  m.tubo([V(0, -.4, 0), V(0, .08, 0), V(meio.x * .4, .45, meio.z * .4), meio, garfo].filter((x, i) => perto || i !== 2), [.34, .28, .20, .17, .15].filter((x, i) => perto || i !== 2), perto ? 12 : 5, casca);
  const chao = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => m.ponto(V(x * .6, .03, y * .6), CIMA, 2.75 + x * .2, y * .2, [.42, .33, .25])); m.tri(chao[0], chao[2], chao[1], chao[1], chao[2], chao[3]); // canteiro de terra
  const nos = [], N = [9, 8, 10][v], C = V(garfo.x, T + 1.6, garfo.z); // galhos em andares, como a amendoeira de verdade
  for (let i = 0; i < N + 3; i++) {
    const alto = i >= N, az = i * OURO + entre(-.3, .3), r = alto ? entre(.4, 1.1) : [2.7, 1.9, 2.3][i % 3] + entre(-.3, .3), y = alto ? entre(2.6, 3.4) : [.75, 1.9, 1.3][i % 3] + entre(-.2, .3), f = garfo.clone().add(V(cos(az) * r, y, sin(az) * r)), q = garfo.clone().lerp(f, .5).add(V(0, alto ? .1 : -.18, 0));
    m.tubo([garfo.clone().add(V(0, -.12, 0)), q, f], [.095, .07, .035], perto ? 7 : 3, casca, .9); nos.push({ c: f, r: alto ? entre(1.15, 1.45) : entre(1.15, 1.55) });
    if (perto) for (let j = 0; j < 3; j++) { const b = az + (j - 1) * .9 + entre(-.2, .2), g = f.clone().add(V(cos(b) * .8, entre(.1, .5), sin(b) * .8)); m.tubo([q.clone().lerp(f, .3 + j * .2), g], [.04, .012], 5, casca, .85); }
  }
  for (const { c, r } of nos) for (let i = 0, n = perto ? 62 : 13; i < n; i++) {
    const y = 1 - 1.65 * (i + .5) / n, h = i * OURO + entre(-.3, .3), e = Math.sqrt(max(0, 1 - y * y)), d = V(cos(h) * e, y, sin(h) * e), q = c.clone().add(d.clone().multiply(V(r, r * .62, r)).multiplyScalar(entre(.55, 1))), K = perto ? entre(.62, .85) : 1.35;
    const topoV = rnd() < (y > .1 ? .65 : .25), n0 = d.clone().add(V(0, .45, 0)).add(V(entre(-.5, .5), entre(-.3, .3), entre(-.5, .5))).normalize(); // de cima: roseta deitada; de lado: ramo para fora
    const X = topoV ? n0.clone().cross(V(entre(-1, 1), .2, entre(-1, 1))).normalize() : V(-sin(h + entre(-1.2, 1.2)), entre(-.35, .35), cos(h + entre(-1.2, 1.2))).normalize(), Yv = topoV ? n0.clone().cross(X).normalize() : d.clone().add(V(0, .55, 0)).addScaledVector(X, -d.dot(X)).normalize(); X.addScaledVector(Yv, -X.dot(Yv)).normalize();
    const luz = z => { const w = z.clone().sub(C).divide(V(3.7, 2.5, 3.7)).length(), s = z.clone().sub(c).divide(V(r, r * .62, r)).length(); return entre(.92, 1.08) * (.45 + .55 * suave(.4, 1, w)) * (.65 + .35 * suave(.35, 1, s)) * (.78 + .22 * suave(-.6, .5, (z.y - c.y) / r)); };
    m.carta(q.clone().addScaledVector(Yv, -K * .55), X, Yv, K * .92, K * 1.22, topoV ? ROSETA[i % 3 === 0 ? 2 : 0] : ROSETA[1 + i % 2], z => z.clone().sub(c).normalize().addScaledVector(z.clone().sub(C).normalize(), .8).add(V(0, .3, 0)).normalize(), luz, topoV ? -.1 : .06, perto ? 2 : 1);
  }
  return m.fim();
}

function moita(perto) {
  const m = malha(41), { entre } = m, n = perto ? 46 : 11, C = V(0, -.25, 0);
  for (let i = 0; i < n; i++) { const h = i * OURO, a = 1.5 * Math.sqrt((i + .5) / n), o = V(cos(h) * sin(a), cos(a), sin(h) * sin(a)), fora = o.clone().add(V(entre(-.5, .5), entre(-.2, .4), entre(-.5, .5))).normalize(), d = V(cos(h) * .5, 1, sin(h) * .5).addScaledVector(fora, -V(cos(h) * .5, 1, sin(h) * .5).dot(fora) * .85).normalize(), X = d.clone().cross(fora).normalize(); X.addScaledVector(d, -X.dot(d)).normalize(); const K = (perto ? 1 : 1.45) * entre(.55, .75);
    m.carta(o.clone().multiply(V(.5, .5, .5)).multiplyScalar(1 + .18 * sin(h * 2 + 1)).multiplyScalar(entre(.55, 1)).add(V(0, -.42, 0)).addScaledVector(d, -K * .45), X, d, K * .75, K, MOITA, q => q.clone().sub(C).normalize().add(V(0, .4, 0)).normalize(), q => entre(.9, 1.1) * (.36 + .64 * suave(.25, .8, q.distanceTo(C))) * (.45 + .55 * suave(-.4, .1, q.y)), .06, perto ? 2 : 1); }
  return m.fim();
}

export async function criarPlantas(tempo) {
  const ler = async (n, cor) => { const t = await new THREE.TextureLoader().loadAsync(PASTA + n + '.webp'); if (cor) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const [folhas, nor, casca] = await Promise.all([ler('folhas', 1), ler('folhas_n'), ler('casca', 1)]); casca.wrapS = casca.wrapT = THREE.RepeatWrapping;
  // o tronco balança pouco, a ponta das folhas mais; a sombra usa a mesma conta
  const vento = s => { s.uniforms.tempo = tempo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float tempo;').replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec3 o=vec3(instanceMatrix[3]); float h=max(position.y,0.), k=h*h*.0016, r=length(position.xz)*.022; transformed.x+=k*sin(tempo*1.1+o.x*.3+o.z*.1)+r*sin(tempo*2.1+position.z*1.6+o.z); transformed.z+=k*cos(tempo*.9+o.z*.3); transformed.y+=r*sin(tempo*1.7+position.x*1.3+position.z*.9+o.x+o.z); }`); };
  const mat = new THREE.MeshStandardMaterial({ map: folhas, normalMap: nor, side: THREE.DoubleSide, alphaTest: .4, alphaToCoverage: true, vertexColors: true, roughness: .55, envMapIntensity: .8 });
  mat.onBeforeCompile = s => {
    vento(s); s.uniforms.casca = { value: casca };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D casca;')
      .replace('#include <map_fragment>', `float tronco = step(1.5, vMapUv.x); vec4 pele = texture2D(casca, vMapUv), fl = texture2D(map, vMapUv);
        vec2 gx = dFdx(vMapUv)*vec2(textureSize(map,0)), gy = dFdy(vMapUv)*vec2(textureSize(map,0)); fl.a *= 1.+max(0.,.5*log2(max(dot(gx,gx),dot(gy,gy))))*.22; // folha fina não some de longe
        if (vMapUv.x > .25) fl.a *= smoothstep(.06, .32, abs(dot(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))), normalize(vViewPosition)))); // ramo visto de quina some, em vez de virar risco
        diffuseColor *= tronco > .5 ? vec4(pele.rgb, 1.) : fl;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .92, tronco);')
      // normal arredondada da copa, sem virar no verso
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal), nonPerturbedNormal = normal;')
      .replace('#include <normal_fragment_maps>', `if (tronco > .5) { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), a = cross(sy,normal), b = cross(normal,sx); float d = dot(sx,a); normal = normalize(abs(d)*normal - sign(d)*(dFdx(pele.a)*a+dFdy(pele.a)*b)*.018); }
        else normal = normalize(getTangentFrame(-vViewPosition, normal, vNormalMapUv)*((texture2D(normalMap,vNormalMapUv).xyz*2.-1.)*vec3(.8,.8,1.)));`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularF90 = mix(.25, 1., tronco); material.specularColor *= mix(.6, 1., tronco);') // folha não vira espelho de lado
      // luz do sol atravessando a folha
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
        #if NUM_DIR_LIGHTS > 0
        reflectedLight.directDiffuse += (1.-tronco)*directLight.color*RECIPROCAL_PI*diffuseColor.rgb*vec3(1.2,1.25,.42)*(.34*max(.35-dot(geometryNormal,directLight.direction),0.)+.9*pow(max(dot(-geometryViewDir,directLight.direction),0.),5.));
        #endif`);
  };
  const escuro = new THREE.MeshDepthMaterial({ map: folhas, alphaTest: .5, side: THREE.DoubleSide }); escuro.onBeforeCompile = s => { vento(s); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'if (vMapUv.x < 1.5) diffuseColor *= texture2D(map, vMapUv);'); };
  // perto: quantas plantas completas e até que distância
  const G = { palma: { f: [0, 1, 2].map(v => q => coqueiro(v, q)), perto: 10, ate: 60 }, arvore: { f: [0, 1, 2].map(v => q => amendoeira(v, q)), perto: 10, ate: 50 }, arbusto: { f: [moita], perto: 60, ate: 32 } };
  for (const n in G) G[n].l = [];
  const I = (g, q) => { const i = new THREE.InstancedMesh(g, mat, q); i.frustumCulled = false; i.setColorAt(0, new THREE.Color()); return i; };
  let lod = 1; return {
    detalhar(k) { lod = k; },
    por: (n, m, c) => G[n].l.push({ m: m.clone(), c: c || new THREE.Color(1, 1, 1), x: m.elements[12], z: m.elements[14], v: G[n].l.length * 7 % 5 % G[n].f.length }),
    fechar(add) {
      for (const n in G) { const g = G[n]; g.i = g.f.map((f, v) => { const total = g.l.filter(p => p.v === v).length, a = add(I(f(true), g.perto), 2), b = add(I(f(false), total), 3);
        b.customDepthMaterial = escuro; return [a, b]; }); } // só a versão leve faz sombra, e por todas
    },
    passo(vista) { // as plantas não andam: só refaz a conta quando a câmera anda ou gira
      if (!vista.mudou) return; const olho = vista.pos;
      for (const n in G) { const g = G[n], R = { palma: [6, 7], arvore: [4.5, 6], arbusto: [.5, 1.4] }[n]; for (const p of g.l) { p.d = (p.x - olho.x) ** 2 + (p.z - olho.z) ** 2 + olho.y ** 2; p.r = R[1] * 1.4; p.y ??= p.m.elements[13] + R[0]; } g.l.sort((a, b) => a.d - b.d);
        let usa = 0; g.l.forEach((p, k) => { const quer = k < g.perto * lod && p.d < (g.ate * lod) ** 2; if (quer !== !!p.perto && (p.d < 400 || !vista.ve(p.x, p.y, p.z, R[1]) || !vista.andou)) p.perto = quer; if (p.perto && ++usa > g.perto) p.perto = false; });  g.i.forEach(([a, b], v) => { const l = g.l.filter(p => p.v === v); recorta(a, l.filter(p => p.perto), vista); recorta(b, l, vista, p => !p.perto); }); }
    }
  };
}
