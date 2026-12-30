// Cena da orla da tela inicial. Unidade: metro. Eixo x da costa: mar < 8, areia, avenida, prédios > 88.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { criarBando } from './bando.js';

const { sin, cos, PI, floor, min, max, abs } = Math;
let semente = 11;
const rnd = () => { semente = (semente * 1664525 + 1013904223) >>> 0; return semente / 4294967296; };
const entre = (a, b) => a + rnd() * (b - a);
const um = l => l[floor(rnd() * l.length)];
const cor = h => new THREE.Color(h);

const K = .00021; // curva da baía
const off = z => z < 0 ? -K * z * z : 0;
export function dobra(x, z) { // coordenada da costa -> mundo
  const d = z < 0 ? -2 * K * z : 0, l = Math.hypot(1, d);
  return { x: off(z) + x / l, z: z - x * d / l, a: Math.atan(d) };
}

// ---------- horas do dia ----------
// u: onde está o sol (ou a lua) na foto do céu · dir: direção da luz · noite: 0 apagado, 1 cidade acesa · gente: fração na praia
export const HORAS = {
  amanhecer: { u: .6392, ganho: .27, sat: 1.7, dir: [-.80, .20, -.52], luz: [1, .56, .40], forca: 4.6, frio: [.30, .27, .40], quente: [1.0, .56, .40], nevoa: .00046, noite: .22, brilho: [1, .68, .45], agua: .62, gente: .10, amb: .85 },
  dia: { u: .5952, ganho: .50, sat: 1.35, dir: [-.62, .95, -.12], luz: [1, .95, .86], forca: 4.5, frio: [.32, .47, .68], quente: [.46, .55, .68], nevoa: .00024, noite: 0, brilho: [1, .95, .85], agua: 1.1, gente: 1, amb: .85 },
  tarde: { u: .6064, ganho: .62, sat: 1.45, dir: [-.62, .27, -.74], luz: [1, .60, .32], forca: 7.4, frio: [.30, .40, .55], quente: [1.05, .70, .40], nevoa: .00034, noite: 0, brilho: [1, .70, .40], agua: 1, gente: .85, amb: .85 },
  anoitecer: { u: .6060, ganho: .115, sat: 1.5, dir: [-.55, .12, -.83], luz: [1, .45, .30], forca: 1.4, frio: [.095, .09, .16], quente: [.42, .20, .13], nevoa: .00036, noite: .8, brilho: [.5, .24, .14], agua: .24, gente: .06, amb: 1.3 },
  noite: { u: .6001, ganho: .062, sat: 1.1, dir: [-.42, .27, -.87], luz: [.55, .70, 1], forca: 1.0, frio: [.017, .028, .058], quente: [.045, .055, .085], nevoa: .00034, noite: 1, brilho: [.20, .23, .28], agua: .085, gente: .03, amb: 1.7 }
};
export function horaDe(data) { const h = data.getHours() + data.getMinutes() / 60; return h < 5 ? 'noite' : h < 6.75 ? 'amanhecer' : h < 16.25 ? 'dia' : h < 18.25 ? 'tarde' : h < 19.25 ? 'anoitecer' : 'noite'; }
const v3 = () => ({ value: new THREE.Vector3() }), H = { uSol: v3(), uFrio: v3(), uQuente: v3(), uBrilho: v3(), uDens: { value: 0 }, uNoite: { value: 0 }, uAgua: { value: 1 }, ceuA: { value: null }, ceuB: { value: null }, uMix: { value: 0 }, uCeuA: v3(), uCeuB: v3() };

const GLSL = /* glsl */`
uniform sampler2D ceuA, ceuB; uniform float uMix; uniform vec3 uCeuA, uCeuB;
vec3 foto(sampler2D m, vec3 q, vec3 d, float lod){ // q: giro, ganho, saturação
  vec2 p = vec2(fract(atan(d.z,d.x)*.15915494+.5+q.x), clamp(1.-acos(clamp(d.y,-1.,1.))/3.14159265*(4096./2064.),.012,.999));
  vec3 c = textureLod(m,p,lod).rgb; c = c/max(1.-c,.02);
  return max(mix(vec3(dot(c,vec3(.3,.59,.11))),c,q.z),0.)*q.y;
}
vec3 ceu(vec3 d, float lod){ vec3 a=foto(ceuA,uCeuA,d,lod); return uMix>0. ? mix(a,foto(ceuB,uCeuB,d,lod),uMix) : a; }`;
const NEVOA = /* glsl */`
uniform vec3 uSol, uFrio, uQuente; uniform float uDens, uNoite;
vec3 nevoa(vec3 c, float dist, vec3 dir){ return mix(c, mix(uFrio,uQuente,pow(max(dot(dir,uSol),0.),5.)), 1.-exp(-pow(dist*uDens,1.35))); }`;
// luz dos postes calculada em qualquer superfície, pela posição na costa (sem criar centenas de luzes)
const POSTES = /* glsl */`
vec3 postes(vec3 w, vec3 n){
  float d = w.z<0. ? ${(-2 * K).toFixed(6)}*w.z : 0., l=sqrt(1.+d*d), x=(w.x+${K.toFixed(6)}*min(w.z,0.)*min(w.z,0.))/l, z=w.z+x*d/l;
  vec3 N=vec3((n.x-n.z*d)/l, n.y, (n.x*d+n.z)/l), e=vec3(0.);
  for(int i=0;i<4;i++){
    float X = i==0?64.6:i==1?69.4:i==2?49.9:53.3, h = i<2?10.8:8.2, f = i<2?310.:324.;
    vec3 L=vec3(X-x, h-w.y, -(mod(z-f+16.,32.)-16.)); float r=length(L); L/=r;
    e += (i<2?vec3(1.,.70,.40):vec3(1.,.80,.56))*max(dot(N,L)*.85+.15,0.)*smoothstep(0.,.35,L.y)*L.y*(i<2?95.:34.)/(r*r+22.);
  }
  return e*exp(-max(w.y-10.,0.)*.5) + vec3(1.,.62,.36)*.05*exp(-w.y/14.)*smoothstep(-40.,60.,x);
}`;
// mesma névoa em todos os materiais: mais quente na direção do sol
THREE.ShaderChunk.fog_pars_vertex = 'varying vec3 vNev;';
THREE.ShaderChunk.fog_vertex = 'vNev = mvPosition.xyz;';
THREE.ShaderChunk.fog_pars_fragment = 'varying vec3 vNev;' + NEVOA + POSTES;
THREE.ShaderChunk.fog_fragment = `{ vec3 dn = vNev*mat3(viewMatrix);
  #ifdef STANDARD
  if (uNoite>.01) gl_FragColor.rgb += diffuseColor.rgb*uNoite*postes(cameraPosition+dn, normal*mat3(viewMatrix));
  #endif
  gl_FragColor.rgb = nevoa(gl_FragColor.rgb, length(dn), normalize(dn)); }`;

function tela(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; }
const srgb = t => (t.colorSpace = THREE.SRGBColorSpace, t);
const rep = t => (t.wrapS = t.wrapT = THREE.RepeatWrapping, t);

export function criarCena(T, r, carregarCeu) {
  const cena = new THREE.Scene(); cena.fog = new THREE.Fog(0xffffff, 1, 2);
  const tempo = { value: 0 }, animar = [];
  const add = (m, sombra = 3) => { m.castShadow = !!(sombra & 1); m.receiveShadow = !!(sombra & 2); cena.add(m); return m; };
  const std = o => new THREE.MeshStandardMaterial({ roughness: .85, ...o });

  // ---------- céu ----------
  const ceuMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: H,
    vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: GLSL + 'varying vec3 d; void main(){ vec3 n=normalize(d); vec3 c=ceu(vec3(n.x,max(n.y,.002),n.z),0.); c*=mix(1.,.35,smoothstep(0.,-.12,n.y)); gl_FragColor=vec4(c,1.); }'
  });
  const domo = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), ceuMat); domo.frustumCulled = false; domo.renderOrder = -1; cena.add(domo);

  const sol = new THREE.DirectionalLight(0xffffff, 1); sol.target.position.set(40, 0, -210);
  sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); Object.assign(sol.shadow.camera, { left: -330, right: 330, near: 200, far: 1700 });
  sol.shadow.bias = -.0004; sol.shadow.normalBias = .12; sol.shadow.autoUpdate = false; cena.add(sol, sol.target);

  // ---------- faixas que seguem a curva da costa ----------
  function faixa(perfil, z0, z1, passo, uv, mat, cores) { // perfil: [[x,y],...]
    const p = [], u = [], c = [], idx = [], n = perfil.length, linhas = Math.ceil((z0 - z1) / passo);
    for (let j = 0; j <= linhas; j++) {
      const z = z0 - (z0 - z1) * j / linhas;
      perfil.forEach(([x, y], i) => { const b = dobra(x, z); p.push(b.x, y, b.z); u.push(x / uv, z / uv); if (cores) c.push(...cores[i]); });
    }
    for (let j = 0; j < linhas; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    if (cores) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal.getY(0) < 0) { g.index.array.reverse(); g.computeVertexNormals(); }
    return add(new THREE.Mesh(g, mat), 2);
  }
  const Z0 = 330, Z1 = -1900;
  const molhada = [.34, .28, .22], seca = [1.14, 1.1, 1.0];
  faixa([[-30, -4], [6, -.15], [11, .2], [16, .5], [22, .757], [44, 1.7]], Z0, Z1, 12, 9, std({ map: T.areia, normalMap: T.areia_n, normalScale: new THREE.Vector2(1.3, 1.3), vertexColors: true, roughness: .95 }), [molhada, [.6, .54, .46], [.86, .8, .7], seca, seca, seca]);
  // calçadão de pedra portuguesa em ondas (desenho próprio, na proporção da faixa)
  const ondas = rep(srgb(tela(512, 512, (g, w, h) => {
    g.fillStyle = '#d9d3c6'; g.fillRect(0, 0, w, h); g.fillStyle = '#2d2c2b';
    for (let k = -1; k < 4; k++) { g.beginPath(); for (let i = 0; i <= w; i += 4) g.lineTo(i, k * 170 + 60 + 46 * sin(i / w * 2 * PI)); for (let i = w; i >= 0; i -= 4) g.lineTo(i, k * 170 + 135 + 30 * sin(i / w * 2 * PI + .5)); g.fill(); }
    for (let i = 0; i < 24000; i++) { g.fillStyle = `rgba(${um(['0,0,0', '255,255,255'])},.09)`; g.fillRect(rnd() * w, rnd() * h, 5, 5); }
  })));
  faixa([[44, .9], [44.01, 2.35], [44.6, 2.35], [44.61, 2.05], [52, 2.05]], Z0, Z1, 12, 8, std({ map: ondas, roughness: .7 }));
  faixa([[52, 2.0], [55.4, 2.0]], Z0, Z1, 12, 7, std({ map: T.asfalto, color: new THREE.Color(3.2, .75, .5), roughness: .9 }));
  const asf = std({ map: T.asfalto, normalMap: T.asfalto_n, color: new THREE.Color(1.9, 1.85, 1.8), roughness: .82 });
  faixa([[55.4, 2.15], [55.8, 2.15], [55.81, 1.9], [65.4, 1.95], [65.41, 2.1], [68.6, 2.1], [68.61, 1.95], [78, 1.9]], Z0, Z1, 12, 8, asf);
  faixa([[65.7, 2.16], [68.3, 2.16]], Z0, Z1, 12, 9, std({ map: T.mata, normalMap: T.mata_n, color: 0xd8e6a8 }));
  const piso = std({ map: T.piso, normalMap: T.piso_n, color: 0xd6d0c6 });
  faixa([[78, 1.9], [78.01, 2.1], [84.4, 2.1], [88, 2.15], [420, 6]], Z0, Z1, 12, 5, piso);

  // ---------- peças repetidas ----------
  const caixa = new THREE.BoxGeometry(1, 1, 1), lotes = {}, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), E = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const lote = (nome, geo, mat, sombra) => lotes[nome] = { geo, mat, sombra, m: [], c: [] };
  const por = (nome, m, c) => { lotes[nome].m.push(m.clone()); lotes[nome].c.push(c || cor(0xffffff)); };
  const solto = (nome, x, y, z, s = 1, giro = rnd() * 6.28, c) => { const b = dobra(x, z); por(nome, M.compose(V.set(b.x, y, b.z), Q.setFromAxisAngle(Y, b.a + giro), typeof s === 'number' ? E.set(s, s, s) : E.set(...s)), c); };
  const fechar = nome => { const l = lotes[nome], i = new THREE.InstancedMesh(l.geo, l.mat, l.m.length); l.m.forEach((m, k) => { i.setMatrixAt(k, m); i.setColorAt(k, l.c[k]); }); i.frustumCulled = false; return add(i, l.sombra); };

  // reboco com manchas e escorridos em coordenada de mundo, para não repetir
  const reboco = std({ roughness: .88 });
  reboco.onBeforeCompile = s => {
    s.uniforms.ruido = { value: T.ruido };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\n vW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform sampler2D ruido;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float h=vW.x+vW.z; float a=texture2D(ruido,vec2(h*.021,vW.y*.017)).r, b=texture2D(ruido,vec2(h*.13,vW.y*.008)).b, c=texture2D(ruido,vec2(h,vW.y)*.4).b;
        diffuseColor.rgb*=mix(vec3(.80,.77,.73),vec3(1.06),smoothstep(.25,.7,a*.45+b*.4+c*.15)); }`);
  };
  lote('muro', caixa, reboco, 3);
  lote('metal', caixa, std({ roughness: .45, metalness: .5 }), 2);
  const vidroMat = std({ roughness: .07, metalness: .25, envMapIntensity: 1.5 });
  vidroMat.onBeforeCompile = s => { // cada janela sorteia se acende, quando e com que cor
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vJ;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec3 o=floor(instanceMatrix[3].xyz*4.); vJ=vec3(fract(sin(dot(o,vec3(12.99,78.23,37.72)))*4375.85), fract(sin(dot(o,vec3(39.35,11.14,83.16)))*2454.53), position.y+.5); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vJ;').replace('#include <emissivemap_fragment>', `
      totalEmissiveRadiance += step(vJ.x,uNoite*.52)*mix(vec3(1.,.58,.27),vec3(.92,.86,.78),step(.74,vJ.y))*(.18+.85*fract(vJ.y*7.3))*(.45+.8*vJ.z);`);
  };
  lote('vidro', caixa, vidroMat, 2);
  const luzMat = std({ color: 0x332211, emissive: 0xffa04d, emissiveIntensity: .7, roughness: .3 });
  lote('luz', caixa, luzMat, 0);
  lote('guarda', caixa, new THREE.MeshStandardMaterial({ color: 0x9fc4c0, transparent: true, opacity: .3, roughness: .05, metalness: .3, envMapIntensity: 1.6, depthWrite: false }), 0);

  const CLAROS = [0xf0ece2, 0xe3d8c2, 0xf4f1ea, 0xd3c4a8, 0xc4c6c4, 0xe0c9a6, 0xb5a690, 0xcdb7a4, 0xa9aeb0], DETALHE = [0xa87a60, 0x86654e, 0x6d777d, 0x97816a, 0xb9a88c, 0x565f61, 0xc7b299];
  const ANDAR = 3.1;
  function predio(z, larg, andares, estilo) {
    const b = dobra(88, z - larg / 2), base = new THREE.Matrix4().compose(new THREE.Vector3(b.x, 2.1, b.z), new THREE.Quaternion().setFromAxisAngle(Y, b.a), new THREE.Vector3(1, 1, 1));
    const parede = cor(um(CLAROS)), det = cor(um(DETALHE)), branco = cor(0xf3f0ea), esquadria = cor(um([0x26282a, 0x26282a, 0xdedede, 0x5a4632]));
    // x: fundo (0 = fachada, negativo = para o mar), z: largura centrada em 0
    const bx = (n, x, y, zz, sx, sy, sz, c) => por(n, M.compose(V.set(x, y, zz), Q.identity(), E.set(sx, sy, sz)).premultiply(base), c);
    const vaos = Math.round(larg / 4.6), vao = (larg - .6) / vaos, prof = entre(17, 23), sac = entre(1.5, 2.3), alto = 6.4 + andares * ANDAR;
    const vidro = (x, y, zz, sx, sy, sz) => { const r = rnd(); if (r < .045) bx('luz', x, y, zz, sx, sy, sz, cor(0xffffff).multiplyScalar(entre(.4, 1.2))); else bx('vidro', x, y, zz, sx, sy, sz, r < .42 ? cor(um([0xb8ad9c, 0xd0c9bd, 0x9d9486])).multiplyScalar(entre(.35, .75)) : cor(um([0x0c1216, 0x121a1f, 0x1c2529, 0x0a0d10]))); };
    // térreo: pilotis, portaria de vidro, marquise e jardim
    bx('muro', prof / 2 + 3, 3.2, 0, prof - 6, 6.4, larg - 2, det); vidro(-.05, 1.9, 0, .1, 3.4, larg * .45);
    for (let i = 0; i <= vaos; i++) bx('muro', .3, 3, -larg / 2 + .5 + i * (larg - 1) / vaos, .7, 6, .5, branco);
    bx('muro', -.6, 6.1, 0, 4.6, .5, larg, branco); bx('muro', -3.6, .5, larg * .3, .3, 1, larg * .36, parede); bx('muro', -3.6, .5, -larg * .3, .3, 1, larg * .36, parede);
    bx('muro', prof / 2 + .1, 6.4 + andares * ANDAR / 2, 0, prof - .2, andares * ANDAR, larg - .3, parede);
    for (let f = 0; f < andares; f++) {
      const y = 6.4 + f * ANDAR;
      bx('muro', (prof - sac) / 2, y, 0, prof + sac, .26, larg, branco);
      for (let i = 0; i < vaos; i++) {
        const zz = -larg / 2 + .3 + (i + .5) * vao, temSacada = estilo !== 1 || i % 2 === 0;
        vidro(-.06, y + 1.38, zz, .08, 2.45, vao - .55);
        bx('metal', -.12, y + 1.38, zz, .07, 2.45, .07, esquadria); bx('metal', -.12, y + 1.38, zz - vao / 4, .05, 2.45, .05, esquadria); bx('metal', -.12, y + 2.58, zz, .1, .08, vao - .5, esquadria);
        if (!temSacada) { bx('muro', -sac / 2 - .1, y + .55, zz, sac - .25, 1.1, vao, det); bx('muro', -sac / 2 - .1, y + 2.9, zz, sac - .25, .55, vao, parede); vidro(-sac + .1, y + 1.85, zz, .06, 1.55, vao - .2); continue; }
        if (estilo === 2) bx('muro', -sac + .08, y + .58, zz, .14, .95, vao + .02, i % 3 ? parede : det);
        else { bx('guarda', -sac + .06, y + .66, zz, .03, .98, vao - .06); bx('metal', -sac + .06, y + 1.18, zz, .07, .05, vao, cor(0xbfc3c4)); }
        if (rnd() < .22) bx('muro', -.45, y + .5, zz + vao * .33, .5, .7, .85, cor(0xe6e6e2));                // ar-condicionado
        if (rnd() < .3) bx('metal', -sac * .5, y + .5, zz + entre(-.9, .9), .7, .75, .7, cor(um([0x7a5232, 0xd8d2c4, 0x2d2d2d]))); // móvel
        if (rnd() < .33) folha.push([base, -sac * .72, y + .85, zz + entre(-1.6, 1.6), entre(.5, .95)]);
        if (rnd() < .12) bx('muro', -.25, y + 1.38, zz + vao * .2, .06, 2.4, vao * .4, cor(0xeee6d6));            // cortina
      }
      for (let i = 0; i <= vaos; i++) { const div = i % 2 === 0 || i === vaos; bx('muro', div ? -sac / 2 + .1 : 0, y + 1.55, -larg / 2 + .3 + i * vao, div ? sac - .1 : .3, ANDAR - .26, .24, estilo === 0 && div ? det : parede); }
      for (const [px, pw] of [[4.2, 1.5], [8.6, .8], [12.6, 1.8]]) { // lateral que a câmera vê
        vidro(px, y + 1.75, larg / 2 - .13, pw, 1.3, .06); bx('muro', px, y + 1.05, larg / 2 - .08, pw + .3, .1, .22, branco); bx('muro', px, y + 2.45, larg / 2 - .08, pw + .3, .1, .22, branco); bx('metal', px, y + 1.75, larg / 2 - .09, .05, 1.3, .05, esquadria);
        if (rnd() < .22) bx('muro', px + 1.5, y + .8, larg / 2 + .15, .85, .6, .45, cor(0xdcdcd6));
      }
    }
    if (estilo !== 1) for (const s of [-1, 1]) bx('muro', -sac / 2, 6.4 + andares * ANDAR / 2, s * (larg / 2 - .12), sac + .3, andares * ANDAR, .3, estilo === 0 ? branco : det);
    bx('muro', 1.5, 6.4 + andares * ANDAR / 2, larg / 2 - .05, 1.6, andares * ANDAR, .22, det);
    // cobertura
    bx('muro', (prof - sac) / 2, alto, 0, prof + sac, .4, larg + .2, branco); bx('guarda', -sac + .1, alto + .75, 0, .03, 1.1, larg - .3); bx('metal', -sac + .1, alto + 1.3, 0, .06, .05, larg - .3, cor(0xbfc3c4));
    bx('muro', prof * .6, alto + 1.7, 0, prof * .62, 3.2, larg * .78, parede); vidro(prof * .29 - .06, alto + 1.7, 0, .1, 2.5, larg * .66); bx('muro', prof * .5, alto + 3.4, 0, prof * .86, .28, larg * .84, branco);
    bx('muro', prof * .7, alto + 5.2, larg * .1, 5.5, 3.6, 6.5, det); bx('metal', prof * .7, alto + 9, larg * .1, .12, 4.5, .12, cor(0x888888));
    for (let i = 0; i < 7; i++) folha.push([base, entre(-.6, 2.5), alto + .9, entre(-larg / 2 + 1, larg / 2 - 1), entre(.7, 1.3)]);
  }
  const folha = [];
  let z = 118, n = 0;
  while (z > -640) { const w = entre(20, 31); predio(z, w, floor(entre(9, 20)), [0, 2, 0, 1][n % 4]); z -= w + (++n % 5 ? entre(3.5, 7) : 17); }
  const fimDetalhe = z;

  // ---------- quarteirões de trás e cidade ao longe: fachada pintada com vãos e sombra ----------
  const fachadas = [0, 1, 2, 3].map(k => {
    const J = 8, S = 1024, u = S / J, janelas = [];
    for (let i = 0; i < J * J; i++) janelas.push([rnd(), rnd(), rnd()]);
    const pinta = rug => tela(S, S, g => {
      g.fillStyle = rug ? '#e4e4e4' : '#e8e2d8'; g.fillRect(0, 0, S, S);
      for (let i = 0; i < J * J; i++) {
        const [a, b, c] = janelas[i], x = i % J * u, y = floor(i / J) * u, sac = k < 2 || (k === 2 && i % 2), jx = x + (sac ? 8 : 30), jw = u - (sac ? 16 : 60), jy = y + (sac ? 22 : 34), jh = sac ? 88 : 58;
        if (rug) { g.fillStyle = '#262626'; g.fillRect(jx, jy, jw, jh); continue; }
        g.fillStyle = `hsl(205,14%,${9 + a * 13}%)`; g.fillRect(jx, jy, jw, jh);
        if (b < .5) { g.fillStyle = `hsla(38,18%,${50 + c * 25}%,.8)`; g.fillRect(jx + (c < .5 ? 0 : jw * .5), jy, jw * (.25 + c * .4), jh); }
        if (a > .94) { g.fillStyle = '#f0b26b'; g.fillRect(jx, jy, jw, jh); }
        g.fillStyle = '#3a3c3d'; g.fillRect(jx + jw / 2 - 1.5, jy, 3, jh); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(jx, jy, jw, 15);
        if (sac) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y + 14, u, 12); g.fillStyle = k ? '#d9d2c5' : 'rgba(170,195,195,.55)'; g.fillRect(x, y + 74, u, 38); g.fillStyle = '#f4f0e8'; g.fillRect(x, y + 110, u, 18); g.fillRect(x, y, u, 12); }
        else { g.fillStyle = '#f4f0e8'; g.fillRect(jx - 4, jy + jh, jw + 8, 6); if (c > .72) { g.fillStyle = '#c9c9c4'; g.fillRect(jx + 4, jy + jh + 6, 26, 16); } }
      }
    });
    const acesas = tela(S, S, g => { g.fillStyle = '#000'; g.fillRect(0, 0, S, S); janelas.forEach(([a, b, c], i) => { if ((a * 7 + b * 3) % 1 > .42) return; const x = i % J * u, y = floor(i / J) * u, sac = k < 2 || (k === 2 && i % 2); g.fillStyle = b > .72 ? `hsl(45,28%,${45 + c * 35}%)` : `hsl(${27 + c * 8},85%,${30 + c * 32}%)`; g.fillRect(x + (sac ? 8 : 30), y + (sac ? 24 : 36), (u - (sac ? 16 : 60)) * (c > .5 ? 1 : .5), sac ? 50 : 56); }); });
    return new THREE.MeshStandardMaterial({ map: rep(srgb(pinta(0))), roughnessMap: rep(pinta(1)), roughness: 1, vertexColors: true, emissiveMap: rep(srgb(acesas)), emissive: 0xffffff, emissiveIntensity: 0 });
  });
  const blocos = [[], [], [], []];
  function bloco(x, zz, w, d, h) { // um bloco com uv em metros
    const b = dobra(x, zz), g = new THREE.BoxGeometry(d, h, w), uv = g.attributes.uv, nn = g.attributes.normal, c = cor(um(CLAROS)).multiplyScalar(entre(.78, 1)), cs = [], salto = abs(floor(x * 7 + zz * 3)) % 8; // janelas acesas diferentes em cada prédio
    for (let i = 0; i < uv.count; i++) {
      const topo = abs(nn.getY(i)) > .5, l = abs(nn.getX(i)) > .5 ? w : d;
      if (topo) uv.setXY(i, .004, .002); else uv.setXY(i, (Math.round(uv.getX(i) * l / 3.6) + salto) / 8, (Math.round(uv.getY(i) * h / ANDAR) + salto * 3) / 8);
      cs.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); g.applyMatrix4(M.compose(V.set(b.x, h / 2 + 2, b.z), Q.setFromAxisAngle(Y, b.a), E.set(1, 1, 1))); um(blocos).push(g);
    if (rnd() < .8 && h > 14) { const s = entre(4, 7), p = new THREE.Matrix4().compose(new THREE.Vector3(b.x, h + 3.6, b.z), new THREE.Quaternion().setFromAxisAngle(Y, b.a), new THREE.Vector3(s, 3.6, s)); por('muro', p, c); }
  }
  for (z = fimDetalhe; z > -1850;) { const w = entre(20, 32); bloco(99, z - w / 2, w, 20, floor(entre(10, 20)) * ANDAR); z -= w + entre(4, 9); }
  for (const x of [128, 158, 192, 226, 262, 300, 340]) for (z = 200; z > -1850;) { const w = entre(14, 28); if (rnd() < .9) bloco(x + entre(-4, 4), z - w / 2, w, entre(14, 21), floor(entre(5, x < 200 ? 24 : 19)) * ANDAR); z -= w + entre(4, 13); }
  blocos.forEach((l, k) => add(new THREE.Mesh(mergeGeometries(l), fachadas[k])));

  // ---------- morros ----------
  const ru = (x, y) => { const i = floor(x), j = floor(y), f = x - i, g = y - j, h = (a, b) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); }, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  const fbm = (x, y) => { let a = .5, s = 0; for (let i = 0; i < 6; i++) { s += a * ru(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return s; };
  const crista = (x, y) => { let a = .5, s = 0; for (let i = 0; i < 5; i++) { s += a * (1 - abs(2 * ru(x, y) - 1)); x = x * 2.1 + 5; y = y * 2.1 + 31; a *= .5; } return s; };
  const suave = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const PICOS = [[-1010, -2130, 210, 250], [-1330, -2330, 150, 330], [-720, -2380, 260, 420], [-1640, -2210, 95, 180], [-260, -2560, 330, 520]];
  function altura(x, zz) {
    const d = zz < 0 ? -2 * K * zz : 0, dc = (x - off(zz)) / Math.hypot(1, d); let h = -14;
    const fim = 1 - suave(1750, 1950, -zz); if (dc > 340) h = max(h, 4 + suave(340, 900, dc) * (90 + 330 * crista(x * .0016, zz * .0016)) * (.55 + .45 * fim));
    for (const [px, pz, a, r] of PICOS) { const q = Math.hypot(x - px, zz - pz) / r; h = max(h, -14 + (a + 14) * Math.pow(max(0, 1 - q * q * .55), 1.6) * (.75 + .5 * crista(x * .004, zz * .004))); }
    return h + (h > 0 ? (fbm(x * .02, zz * .02) - .5) * 14 : 0);
  }
  { const g = new THREE.PlaneGeometry(4600, 3500, 330, 250); g.rotateX(-PI / 2); g.translate(300, 0, -1650); const p = g.attributes.position, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { p.setY(i, altura(p.getX(i), p.getZ(i))); u.setXY(i, p.getX(i) / 95, p.getZ(i) / 95); } g.computeVertexNormals();
    const c = [], nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { const r = suave(.74, .58, nn.getY(i)) * suave(.35, .6, ru(p.getX(i) * .012, p.getZ(i) * .012)); c.push(1 + 1.5 * r, 1 + .75 * r, 1 + 1.7 * r); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    add(new THREE.Mesh(g, std({ map: T.mata, color: 0x9aa090, normalMap: T.mata_n, normalScale: new THREE.Vector2(1.6, 1.6), vertexColors: true, roughness: .95 })), 0).userData.semAO = true; }

  // ---------- vegetação ----------
  const vento = (mat, forca) => { mat.onBeforeCompile = s => { s.uniforms.tempo = tempo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float tempo;').replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec3 o=vec3(instanceMatrix[3]); float k=max(position.y,0.)*${forca}; transformed.x+=k*sin(tempo*1.1+o.x*.3+position.y*.5+position.z)*.5; transformed.z+=k*cos(tempo*.9+o.z*.3+position.x)*.5; }`); }; return mat; };
  const folhaPalma = srgb(tela(128, 512, (g, w, h) => { g.lineCap = 'round'; for (let i = 0; i < 66; i++) { const y = h - 10 - i * 7.4, l = (w / 2 - 3) * sin(PI * min(1, .16 + i / 66 * .9)) ** .7; for (const s of [-1, 1]) { g.strokeStyle = `hsl(${74 + rnd() * 20},${34 + rnd() * 16}%,${22 + rnd() * 17}%)`; g.lineWidth = 4.6; g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + s * l * .6, y - 10, w / 2 + s * l, y - 24); g.stroke(); } } g.strokeStyle = '#8c8a4c'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 14); g.stroke(); }));
  function palmeira() {
    const fr = [], N = 9, alto = 9;
    for (let k = 0; k < 24; k++) {
      const g = new THREE.PlaneGeometry(1.15, 1, 2, N), p = g.attributes.position, nn = g.attributes.normal, a = k * 2.399 + rnd() * .3, sobe = 1.15 - k / 24 * 1.55, L = entre(3.4, 4.3);
      for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5, lado = p.getX(i), ang = sobe - t * t * 1.5, r = L * t * cos(ang * .75), y = L * (t * sin(sobe) - .62 * t * t * (1.1 - sobe * .25)); p.setXYZ(i, r * cos(a) - lado * sin(a), alto + y - abs(lado) * .42, r * sin(a) + lado * cos(a)); }
      g.computeVertexNormals(); for (let i = 0; i < p.count; i++) { V.set(p.getX(i) * .16, 1, p.getZ(i) * .16).normalize(); nn.setXYZ(i, V.x, V.y, V.z); } fr.push(g);
    }
    const tr = new THREE.CylinderGeometry(.13, .24, alto, 8, 8); tr.translate(0, alto / 2, 0);
    return [mergeGeometries(fr), tr];
  }
  const [copaP, troncoP] = palmeira();
  const folhagem = o => vento(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, alphaTest: .42, roughness: .62, ...o }), .018);
  lote('palma', copaP, folhagem({ map: folhaPalma }), 3); lote('troncoP', troncoP, std({ color: 0x8d7a63 }), 3);
  const ramo = srgb(tela(256, 256, (g, w) => { g.fillStyle = 'rgba(52,74,26,.01)'; g.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 112, x = w / 2 + r * cos(a), y = w / 2 + r * sin(a); g.save(); g.translate(x, y); g.rotate(a + entre(-1, 1)); g.fillStyle = `hsl(${82 + rnd() * 30},${44 + rnd() * 20}%,${14 + rnd() * 17}%)`; g.beginPath(); g.ellipse(0, 0, 13, 5.5, 0, 0, 6.3); g.fill(); g.restore(); } }));
  function copa(n, r, achata) { const l = []; for (let i = 0; i < n; i++) { const g = new THREE.PlaneGeometry(r * .95, r * .95), nn = g.attributes.normal; V.set(entre(-1, 1), entre(-.6, 1), entre(-1, 1)).normalize().multiplyScalar(r * entre(.55, 1)); g.rotateX(entre(-1.5, 1.5)); g.rotateY(rnd() * 6.3); g.translate(V.x, V.y * achata, V.z); const d = V.clone().normalize(); d.y += .35; d.normalize(); for (let k = 0; k < 4; k++) nn.setXYZ(k, d.x, d.y, d.z); l.push(g); } return mergeGeometries(l); }
  const matRamo = folhagem({ map: ramo });
  const arv = copa(190, 2.7, .72); arv.translate(0, 5.2, 0); lote('arvore', arv, matRamo, 3);
  const tr = new THREE.CylinderGeometry(.14, .24, 4.6, 7); tr.translate(0, 2.3, 0); lote('troncoA', tr, std({ color: 0x5d4c3c }), 3);
  lote('arbusto', copa(26, .75, .8), matRamo, 3);
  for (z = 300; z > -1500; z -= entre(10, 15)) { const s = entre(.85, 1.3), g = rnd() * 6.3; solto('palma', 67, 2, z, s, g); solto('troncoP', 67, 2, z, s, g); }
  for (z = 290; z > -1200; z -= entre(16, 40)) for (let i = 0; i < um([1, 2, 3]); i++) { const s = entre(.75, 1.15), g = rnd() * 6.3, x = entre(38, 46), q = z + entre(-5, 5); solto('palma', x, 1.7, q, s, g); solto('troncoP', x, 1.2, q, s, g); }
  for (z = 300; z > -1500; z -= entre(8, 14)) { const s = entre(.85, 1.35), g = rnd() * 6.3; solto('arvore', 81, 2, z, s, g, cor(0xffffff).multiplyScalar(entre(.8, 1.25))); solto('troncoA', 81, 2, z, s, g); }
  for (let i = 0; i < 900; i++) { const x = entre(110, 340), q = entre(-1500, 180), s = entre(.9, 1.7); solto('arvore', x, 2.5, q, s); }
  for (z = 200; z > -900; z -= 1.7) solto('arbusto', entre(85.4, 87.2), 2.7, z, entre(.7, 1.4));
  for (z = 300; z > -900; z -= 2.6) solto('arbusto', entre(66.2, 67.8), 2.4, z, entre(.45, .8));
  for (const [base, x, y, zz, s] of folha) por('arbusto', M.compose(V.set(x, y, zz), Q.setFromAxisAngle(Y, rnd() * 6), E.set(s, s, s)).premultiply(base));

  // ---------- mobiliário urbano, praia ----------
  const faixaBranca = cor(0xe8e4da);
  for (z = 320; z > -1300; z -= 9) for (const x of [59.2, 62.4, 71.8, 75]) solto('muro', x, 1.965, z, [.16, .02, 3.6], 0, faixaBranca);
  for (const q of [70, -52, -190, -345, -520]) for (let x = 56.6; x < 78; x += 1.15) if (x < 65 || x > 69) solto('muro', x, 1.97, q, [.55, .02, 4.2], 0, faixaBranca);
  const poste = mergeGeometries([new THREE.CylinderGeometry(.07, .13, 9, 7).translate(0, 4.5, 0), new THREE.CylinderGeometry(.05, .05, 4.4, 5).rotateZ(PI / 2).translate(0, 8.9, 0), new THREE.BoxGeometry(.9, .12, .3).translate(2.4, 8.86, 0), new THREE.BoxGeometry(.9, .12, .3).translate(-2.4, 8.86, 0)]);
  lote('poste', poste, std({ color: 0x59605f, metalness: .4, roughness: .5 }), 1);
  const lampMat = std({ color: 0x999999, emissive: 0xffc27a, emissiveIntensity: 0 });
  lote('lampada', mergeGeometries([-2.4, 2.4].map(x => new THREE.BoxGeometry(.85, .06, .28).translate(x, 8.77, 0))), lampMat, 0);
  for (z = 310; z > -1300; z -= 32) { solto('lampada', 67, 2, z, 1, 0); solto('lampada', 51.6, 2, z + 14, .7, 0); solto('poste', 67, 2, z, 1, 0); solto('poste', 51.6, 2, z + 14, .7, 0); }
  const quio = [40, -150, -310, -480, -700]; // quiosques
  for (const q of quio) { solto('muro', 48.4, 3.4, q, [4, 2.7, 7], 0, cor(0xe9e0cf)); solto('muro', 48.2, 4.95, q, [7, .25, 10], 0, cor(0xf5f2ec)); solto('luz', 46.35, 3.7, q, [.06, 1.1, 5], 0); }

  const gomos = new THREE.ConeGeometry(1.35, .55, 12, 1, true); gomos.translate(0, 2.35, 0); lote('sol_', gomos, std({ side: THREE.DoubleSide, roughness: .8 }), 3);
  const haste = new THREE.CylinderGeometry(.03, .03, 2.5, 5); haste.translate(0, 1.2, 0); lote('haste', haste, std({ color: 0xdddddd }), 1);
  const cadeira = mergeGeometries([new THREE.BoxGeometry(.55, .06, 1.2).translate(0, .32, 0), new THREE.BoxGeometry(.55, .75, .06).rotateX(-.6).translate(0, .62, -.72)]); lote('cadeira', cadeira, std({}), 3);
  const pessoa = mergeGeometries([new THREE.CapsuleGeometry(.17, .5, 3, 7).translate(0, 1.15, 0), new THREE.CapsuleGeometry(.075, .62, 2, 5).translate(.1, .42, .05), new THREE.CapsuleGeometry(.075, .62, 2, 5).translate(-.1, .42, -.08), new THREE.SphereGeometry(.13, 8, 6).translate(0, 1.66, 0), new THREE.CapsuleGeometry(.05, .5, 2, 5).rotateZ(.25).translate(.27, 1.1, 0), new THREE.CapsuleGeometry(.05, .5, 2, 5).rotateZ(-.25).translate(-.27, 1.1, 0)]);
  lote('pessoa', pessoa, std({ roughness: .7 }), 3);
  const PANOS = [0xd8402f, 0xf2b233, 0x2f7fb8, 0xf4f0e6, 0xf4f0e6, 0x2f9b77, 0xe9733a, 0x274b7a], PELE = [0x8a5a3c, 0xb07a55, 0xd0a07a, 0x5e3b27, 0xc48f68];
  const areiaY = x => x < 16 ? .5 : .5 + (x - 16) / 28 * 1.2;
  const guarda = (x, q, c) => { solto('sol_', x, areiaY(x) - .1, q, 1, 0, c); solto('haste', x, areiaY(x) - .1, q); };
  for (let i = 0; i < 330; i++) { const q = 200 - Math.pow(rnd(), .8) * 1150, x = entre(18, 37); guarda(x, q, cor(um(PANOS))); for (let k = 0; k < 2; k++) solto('cadeira', x + entre(-1.6, 1.6), areiaY(x), q + entre(-1.6, 1.6), 1, PI / 2 + entre(-.4, .4), cor(um(PANOS))); if (rnd() < .7) solto('pessoa', x + entre(-2.4, 2.4), areiaY(x), q + entre(-2.4, 2.4), entre(.92, 1.05), undefined, cor(um(PELE))); }
  for (let i = 0; i < 260; i++) { const x = um([entre(7, 14), entre(10, 38), entre(46, 51)]); solto('pessoa', x, x > 44 ? 2.05 : x < 11 ? .1 : areiaY(x), 200 - rnd() * 1000, entre(.92, 1.06), undefined, cor(um(x > 44 ? PANOS : PELE))); }
  const inst = {}; Object.keys(lotes).forEach(n => inst[n] = fechar(n));

  // ---------- carros ----------
  const perfil = (pts, w, chanfro) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth: w - chanfro * 2, bevelEnabled: true, bevelSize: chanfro, bevelThickness: chanfro, bevelSegments: 2, steps: 1 }); g.translate(0, 0, -w / 2 + chanfro); g.rotateY(PI / 2); return g; };
  const lataria = mergeGeometries([perfil([[-2.05, .35], [2.1, .35], [2.12, .72], [1.95, .92], [1.0, 1.0], [-1.7, 1.02], [-2.08, .92]], 1.78, .07), perfil([[-1.35, 1.44], [.05, 1.44], [.15, 1.49], [-1.25, 1.5]], 1.36, .04)]);
  const cabine = perfil([[-1.75, 1.0], [1.05, 1.0], [.12, 1.47], [-1.28, 1.47]], 1.52, .07), roda = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) roda.push(new THREE.CylinderGeometry(.33, .33, .22, 12).rotateZ(PI / 2).translate(a * .8, .33, b * 1.32));
  const farol = mergeGeometries([-1, 1].map(a => new THREE.BoxGeometry(.38, .14, .05).translate(a * .62, .78, -2.13))), lanterna = mergeGeometries([-1, 1].map(a => new THREE.BoxGeometry(.36, .13, .05).translate(a * .62, .82, 2.1)));
  const NC = 170, frota = [];
  const partes = [[lataria, std({ roughness: .28, metalness: .35, envMapIntensity: 1.2 })], [cabine, std({ color: 0x0b0e10, roughness: .06, metalness: .3 })], [mergeGeometries(roda), std({ color: 0x151515, roughness: .8 })], [farol, new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.7, 2.1) })], [lanterna, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, .1, .06) })]].map(([g, m], k) => { const i = new THREE.InstancedMesh(g, m, NC); i.frustumCulled = false; return add(i, k < 3 ? 2 : 0); });
  const sombraCarro = add(new THREE.InstancedMesh(new THREE.PlaneGeometry(2.7, 5).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tela(64, 64, g => { const r = g.createRadialGradient(32, 32, 8, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }) }), NC), 0); sombraCarro.frustumCulled = false;
  const feixe = add(new THREE.InstancedMesh(new THREE.PlaneGeometry(5, 17).rotateX(-PI / 2).translate(0, .06, -10.6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, map: srgb(tela(64, 128, (g, w, h) => { for (const x of [22, 42]) { const r = g.createRadialGradient(x, h, 2, x, h * .72, 62); r.addColorStop(0, 'rgba(255,226,180,.62)'); r.addColorStop(1, 'rgba(255,226,180,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); } })) }), NC), 0); feixe.frustumCulled = false;
  const FX = [57.6, 60.8, 63.9, 70.2, 73.4, 76.5];
  for (let i = 0; i < NC; i++) { const f = i % 6; frota.push({ x: FX[f], dir: f < 3 ? -1 : 1, v: 8 + (f % 3) * 1.6, z: 300 - (floor(i / 6) + entre(.1, .75)) * 1600 / Math.ceil(NC / 6) }); partes[0].setColorAt(i, cor(um([0xe9e9e6, 0xe9e9e6, 0x1b1c1e, 0x8f9396, 0x8f9396, 0x3a4046, 0x9c1f1a, 0x23406b, 0xc9c2b2]))); }
  const C = new THREE.Matrix4(), cq = new THREE.Quaternion(), cv = new THREE.Vector3(), ce = new THREE.Vector3(1, 1, 1);
  animar.push(dt => { frota.forEach((c, i) => { c.z += c.dir * c.v * dt; if (c.z < -1300) c.z += 1600; if (c.z > 300) c.z -= 1600; const b = dobra(c.x, c.z); cq.setFromAxisAngle(Y, b.a + (c.dir > 0 ? PI : 0)); C.compose(cv.set(b.x, 1.95, b.z), cq, ce); partes.forEach(p => p.setMatrixAt(i, C)); feixe.setMatrixAt(i, C); C.setPosition(b.x, 1.985, b.z); sombraCarro.setMatrixAt(i, C); }); [...partes, sombraCarro, feixe].forEach(p => p.instanceMatrix.needsUpdate = true); });

  // ---------- veleiros ----------
  const vela = new THREE.BufferGeometry(); vela.setAttribute('position', new THREE.Float32BufferAttribute([0, 1.4, 0, 0, 11, 0, 3.6, 1.6, .5, -.3, 1.4, 0, -.2, 9.5, 0, -3, 1.3, .35], 3)); vela.computeVertexNormals();
  const casco = new THREE.SphereGeometry(1, 12, 8); casco.scale(4.4, .9, 1.25);
  for (const [x, q, g, s] of [[-330, -330, .5, 1], [-560, -760, .9, 1.2], [-240, -900, .3, .9], [-880, -520, 1.2, 1.3], [-700, -1350, .8, 1.2]]) { const o = new THREE.Group(); o.add(new THREE.Mesh(vela, std({ color: 0xffffff, side: THREE.DoubleSide, emissive: 0x554433 })), new THREE.Mesh(casco, std({ color: 0xf4f4f0, roughness: .4 }))); o.position.set(x, .2, q); o.rotation.y = g; o.scale.setScalar(s); cena.add(o); animar.push((dt, t) => { o.position.x += dt * .6; o.rotation.z = .07 + sin(t * .7 + q) * .03; }); }

  // ---------- mar ----------
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000, 1, 1).rotateX(-PI / 2), new THREE.ShaderMaterial({
    transparent: true, uniforms: { ...H, tempo, ondas: { value: T.mar_n }, ruido: { value: T.ruido } },
    vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: GLSL + NEVOA + /* glsl */`
    varying vec3 w; uniform vec3 uBrilho; uniform float tempo, uAgua; uniform sampler2D ondas, ruido;
    vec2 n(vec2 p, float e, vec2 v){ return texture2D(ondas, p/e+v*tempo).xy*2.-1.; }
    float g1; float lingua(float t){ return 1.5+3.2*sin(t*.38+w.z*.017+g1*9.)+2.2*sin(w.z*.061-t*.21+g1*14.)+1.1*sin(w.z*.17+t*.3); } // até onde a água sobe na areia
    void main(){
      if (w.y < -.001) discard; // parte do espraio debaixo do mar
      vec3 V=w-cameraPosition; float dist=length(V); V/=dist;
      float dz = w.z<0. ? ${(-2 * K).toFixed(6)}*w.z : 0.;
      float s = 8. - (w.x + ${K.toFixed(6)}*min(w.z,0.)*min(w.z,0.))/sqrt(1.+dz*dz); // metros mar adentro
      if (s < -12.) discard;
      vec2 p=w.xz; float t=tempo;
      float perto=exp(-dist/500.);
      vec2 N = n(p,210.,vec2(.006,.004))*.55 + n(p.yx,67.,vec2(-.011,.013))*.6 + n(p,23.,vec2(.03,.021))*.55*mix(.35,1.,perto) + n(p.yx,7.3,vec2(-.07,.05))*.42*perto;
      g1=texture2D(ruido,p/420.).r; float g2=texture2D(ruido,p/131.+t*.002).r;
      // arrebentação: linhas que andam para a praia
      float fase = s/25. + t*.105 + (g1-.5)*3.2 + (g2-.5)*.7, id=floor(fase), f=fract(fase);
      float zona = smoothstep(82.,30.,s)*smoothstep(-2.,7.,s);
      float quebra = smoothstep(.40,.62, texture2D(ruido, vec2(w.z/260.+id*.37, id*.21+t*.004)).r + .13*smoothstep(50.,14.,s));
      float crista = smoothstep(0.,.05,f)*(1.-smoothstep(.06,.62,f))*zona;
      N.x += (smoothstep(.93,1.,f)-smoothstep(0.,.1,f)*(1.-smoothstep(.1,.25,f)))*zona*.5;
      N *= mix(.34,.10,smoothstep(80.,1300.,dist))*mix(1.,.3,smoothstep(2.,-3.,s));
      vec3 nn=normalize(vec3(-N.x,1.,-N.y));
      float F = .02+.98*pow(1.-max(dot(nn,-V),0.),5.); F=min(F,.72);
      vec3 R=reflect(V,nn); R.y=abs(R.y)+.015;
      vec3 refl=ceu(normalize(R), 6.5);
      float raso=exp(-max(s,0.)/34.), meio=exp(-max(s,0.)/190.);
      vec3 agua=mix(vec3(.006,.045,.075),vec3(.012,.115,.14),meio); agua=mix(agua,vec3(.14,.27,.24),raso);
      agua*= .85+.5*g2; agua+=vec3(.03,.10,.08)*max(N.x*1.5+.2,0.)*meio;
      vec3 c=mix(agua*uAgua,refl,F);
      vec3 H=normalize(uSol-V); float nh=max(dot(nn,H),0.);
      vec3 sol=uBrilho*(pow(nh,mix(150.,420.,perto))*mix(.8,3.,perto)+pow(nh,24.)*.16)*(.25+F); c+=sol;
      if (uNoite>.01) { // luzes da cidade refletidas: segue o reflexo até a linha dos prédios
        float l=sqrt(1.+dz*dz), x=8.-s, rx=(R.x-R.z*dz)/l; if (rx>.01) { float q=(80.-x)/rx/length(R), y=R.y*q, z0=w.z+x*dz/l+(R.x*dz+R.z)/l*q;
          c += vec3(1.,.60,.30)*uNoite*(F*1.6+.05)*exp(-y/34.)*smoothstep(.01,.12,rx)*(.12+1.5*pow(textureLod(ruido,vec2(z0/420.,.4),2.).r,2.)); } }
      // espuma
      float renda=texture2D(ruido,p/19.+N*.05).g*.75+texture2D(ruido,p/8.3-t*.01).g*.5, fino=texture2D(ruido,p/6.).b;
      float massa=crista*quebra, esp=massa*smoothstep(.62-.62*massa,.95,renda*.6+fino*.75+massa*.3);
      float rugo=0., agu=20., e=fwidth(s); if (s<18.) rugo=(textureLod(ruido,p/40.,3.).b-.5)*5., agu=s+lingua(t)+rugo; // língua d'água na areia
      esp=max(esp,smoothstep(-e,.12+e,agu)*smoothstep(.8+e,.1,agu)*(.35+.6*smoothstep(.3,.7,renda))); // fio de espuma na borda
      esp=max(esp,smoothstep(-.2,.5,agu)*smoothstep(9.,.6,agu)*smoothstep(.34,.85,renda*.6+fino*.6+.35*smoothstep(2.,0.,agu)));
      esp=max(esp, zona*.35*smoothstep(.55,1.05,renda*.8+g2*.4));
      c=mix(c,vec3(.98,.90,.82)*min(uAgua,1.),clamp(esp,0.,.95));
      float a=max(smoothstep(-e,1.2+e,agu)*(.22+smoothstep(0.,14.,s)*.45+smoothstep(10.,55.,s)*.33),esp*smoothstep(-e,.12+e,agu));
      if (s < 6.) { // areia molhada: escurece e espelha o céu, secando aos poucos depois que a água desce
        float m=agu; for(int i=1;i<4;i++){ float q=float(i)*2.2; m=max(m,s+lingua(t-q)+rugo-q*.3); }
        float raia=smoothstep(6.,0.,s), espelho=smoothstep(-1.6,.4,m)*raia, u=max(espelho,.7*smoothstep(-8.5,-2.,s+rugo)*raia)*.62, k=u*(1.-a);
        c=(c*a+(refl*F+sol*.4)*espelho*1.6*k)/max(a+k,.001); a+=k;
      }
      gl_FragColor=vec4(nevoa(c,dist,V),a);
    }` }));
  mar.renderOrder = 1; mar.frustumCulled = false; cena.add(mar);
  // o plano do mar corta a areia em linha reta; o espraio repete a malha da areia e deixa a água subir por ela
  faixa([[6, -.15], [11, .2], [16, .5], [22, .757]], Z0, Z1, 12, 9, Object.assign(mar.material.clone(), { uniforms: mar.material.uniforms, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })).renderOrder = 1;

  const bando = criarBando(tempo, dobra); add(bando.malha, 0); animar.push(bando.passo);

  // os materiais prontos recebem as variáveis da hora
  cena.traverse(o => { const m = o.material; if (!m || m.isShaderMaterial || m.userData.hora) return; m.userData.hora = true; const antes = m.onBeforeCompile, chave = antes.toString(); m.onBeforeCompile = (s, r) => { Object.assign(s.uniforms, H); antes.call(m, s, r); }; m.customProgramCacheKey = () => chave; });

  // ---------- passagem das horas ----------
  const cenaCeu = new THREE.Scene(), pmrem = new THREE.PMREMGenerator(r); cenaCeu.add(domo.clone()); let ambienteAtual;
  let foco; // num evento, a sombra se concentra em volta dele e fica nítida
  function aplicar(p) {
    H.uSol.value.fromArray(p.dir).normalize(); H.uFrio.value.fromArray(p.frio); H.uQuente.value.fromArray(p.quente); H.uBrilho.value.fromArray(p.brilho); H.uDens.value = p.nevoa; H.uNoite.value = p.noite; H.uAgua.value = p.agua;
    sol.color.fromArray(p.luz); sol.intensity = p.forca; sol.position.copy(H.uSol.value).multiplyScalar(900).add(sol.target.position);
    const c = sol.shadow.camera; c.top = foco ? foco.r : 110 + 240 * H.uSol.value.y; c.right = foco ? foco.r : 330; c.left = -c.right; c.bottom = -c.top; c.updateProjectionMatrix(); sol.shadow.needsUpdate = true;
    cena.environmentIntensity = p.amb; luzMat.emissiveIntensity = .7 + p.noite * .4; lampMat.emissiveIntensity = p.noite * 9; fachadas.forEach(m => m.emissiveIntensity = p.noite * .75); feixe.material.opacity = p.noite * .55;
    for (const n of ['sol_', 'haste', 'cadeira', 'pessoa']) inst[n].count = Math.ceil(lotes[n].m.length * p.gente);
    bando.quantas(p.gente);
  }
  function ambiente() { const novo = pmrem.fromScene(cenaCeu, 0, .1, 100); cena.environment = novo.texture; ambienteAtual?.dispose(); ambienteAtual = novo; }
  const giro = p => ((p.u - Math.atan2(p.dir[2], p.dir[0]) / (2 * PI) - .5) % 1 + 1) % 1; // alinha o sol da foto com a luz
  let hora, querida, de, k = 1, carregando = false, passoAmb = 0;
  async function mudar(nome, seg = 7) {
    querida = nome; if (carregando || k < 1 || nome === hora) return; carregando = true;
    try {
      const p = HORAS[nome], t = await carregarCeu(nome); H.ceuB.value = t; H.uCeuB.value.set(giro(p), p.ganho, p.sat);
      if (!hora) H.ceuA.value = t;
      de = hora && HORAS[hora]; hora = nome; k = 0; passoAmb = 0; if (!de || !seg) { k = 1; terminar(); } else mudar.seg = seg;
    } finally { carregando = false; }
  }
  function terminar() { const velho = H.ceuA.value; H.ceuA.value = H.ceuB.value; H.uCeuA.value.copy(H.uCeuB.value); H.uMix.value = 0; if (velho !== H.ceuA.value) velho.dispose(); aplicar(HORAS[hora]); ambiente(); if (querida !== hora) setTimeout(() => mudar(querida)); }
  function transicao(dt) {
    if (k >= 1) return; k = min(1, k + dt / mudar.seg); const e = suave(0, 1, k), a = HORAS[hora], p = {};
    for (const c in a) p[c] = Array.isArray(a[c]) ? a[c].map((v, i) => de[c][i] + (v - de[c][i]) * e) : de[c] + (a[c] - de[c]) * e;
    H.uMix.value = e; aplicar(p); if (k - passoAmb > .12) { passoAmb = k; ambiente(); } if (k === 1) terminar();
  }
  cena.userData = {
    chao: x => areiaY(x) - .02,
    reservar(x, z, r, livre) { // abre espaço na praia e aproxima a sombra
      foco = { r }; sol.target.position.set(x, 1, z); sol.shadow.normalBias = .025; sol.shadow.bias = -.0002; const m = new THREE.Matrix4(), p = new THREE.Vector3();
      for (const n of ['sol_', 'haste', 'cadeira', 'pessoa']) { for (let i = 0; i < lotes[n].m.length; i++) { inst[n].getMatrixAt(i, m); p.setFromMatrixPosition(m); if (Math.hypot(p.x - x, p.z - z) < livre) inst[n].setMatrixAt(i, m.makeScale(0, 0, 0)); } inst[n].instanceMatrix.needsUpdate = true; }
      aplicar(HORAS[hora]);
    },
    folhagem: cena.children.filter(o => o.userData.semAO || o.material?.alphaTest > 0 || o.material?.transparent), sol, mudar,
    passo(dt, t) { tempo.value = t; animar.forEach(f => f(dt, t)); transicao(dt); }
  };
  return cena;
}
