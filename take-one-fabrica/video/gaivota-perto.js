// Gaivota em 3D feita só com código. Frente = -z, medidas em metros, 1,45 m de envergadura.
// criarGaivota(): modelo de close, com penas de verdade. gaivotaLeve(): uma geometria só, para o bando.
import * as T from 'three';
const { sin, cos, PI, min, max, abs, pow, sqrt, round } = Math, mist = (a, b, k) => a + (b - a) * k, sua = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// spline suave (Hermite com tangentes por diferença): l = [[x, v1, v2...]], k = coluna
function spl(l, x, k = 1) {
  const n = l.length, t = i => { const a = l[max(0, i - 1)], b = l[min(n - 1, i + 1)]; return (b[k] - a[k]) / (b[0] - a[0]); };
  let i = 0; while (i < n - 2 && x > l[i + 1][0]) i++;
  const h = l[i + 1][0] - l[i][0], s = min(1, max(0, (x - l[i][0]) / h)), s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * l[i][k] + (s3 - 2 * s2 + s) * h * t(i) + (3 * s2 - 2 * s3) * l[i + 1][k] + (s3 - s2) * h * t(i + 1);
}
const BRANCO = [.73, .72, .69], CINZA = [.125, .145, .17], PRETO = [.018, .018, .022];
const cor3 = (a, b, k) => a.map((v, i) => mist(v, b[i], k));

// ---------- formas compartilhadas ----------
// corpo: z, linha de cima, linha de baixo, meia largura
const CORPO = [[-.268, .010, -.005, .006], [-.258, .0185, -.012, .0135], [-.243, .0310, -.0185, .0225], [-.222, .0385, -.0240, .0290], [-.198, .0400, -.0300, .0320], [-.168, .0365, -.0385, .0345], [-.13, .0375, -.050, .0430], [-.08, .040, -.0595, .0515], [-.02, .041, -.061, .0555], [.04, .039, -.057, .0530], [.10, .033, -.043, .0430], [.16, .026, -.024, .0310], [.21, .0205, -.007, .0230], [.25, .016, .004, .0170], [.28, .012, .009, .0100]];
const BICO = [[-.250, .0125, -.0085, .0095], [-.265, .0115, -.0075, .0078], [-.280, .0106, -.0070, .0062], [-.292, .0094, -.0086, .0052], [-.302, .0062, -.0074, .0040], [-.309, .0010, -.0064, .0023], [-.312, -.0045, -.0062, .0006]].reverse();
const S = .70, X0 = .025, Y0 = .021; // comprimento da asa e ombro
const FRENTE = [[-.05, -.050], [0, -.062], [.2, -.106], [.42, -.133], [.55, -.122], [.75, -.062], [.9, .012], [1, .075]];
const TRAS = [[-.05, .088], [0, .085], [.2, .063], [.42, .046], [.6, .044], [.8, .056], [.93, .076], [1, .080]];
const corDorso = (z, s) => sua(-.135, -.085, z) * (1 - sua(.13, .19, z)) * sua(.10, .45, s); // onde o corpo é cinza

// tubo com seção oval; f(z, seno, cosseno) -> cor
function tubo(l, NZ, NA, f) {
  const p = [], c = [], uv = [], ix = [], z0 = l[0][0], z1 = l[l.length - 1][0];
  for (let i = 0; i <= NZ; i++) { const z = mist(z0, z1, (1 - cos(PI * i / NZ)) * .15 + .7 * i / NZ), a = spl(l, z, 1), b = spl(l, z, 2), w = max(.0004, spl(l, z, 3));
    for (let j = 0; j <= NA; j++) { const t = j / NA * 2 * PI, s = sin(t); p.push(cos(t) * w, (a + b) / 2 + s * (a - b) / 2, z); c.push(...f(z, s, cos(t))); uv.push(j / NA, (z - z0) / (z1 - z0)); } }
  for (let i = 0; i < NZ; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i <= NZ; i++) { const a = i * (NA + 1), b = a + NA, v = [0, 1, 2].map(k => n.array[a * 3 + k] + n.array[b * 3 + k]), m = Math.hypot(...v) || 1; for (const q of [a, b]) n.setXYZ(q, v[0] / m, v[1] / m, v[2] / m); } // costura lisa
  return g;
}
// coluna da asa: posição e ângulo ao longo do comprimento, para uma fase da batida
const NC = 80;
function coluna(fase, forca) {
  const f = fase * 2 * PI, dentro = .20 + forca * .60 * sin(f), dobra = -.33 * (1 - forca * .35) + forca * (.55 * sin(f - 1.05) - .12), r = [];
  let x = X0, y = Y0;
  for (let i = 0; i <= NC; i++) { const u = i / NC, a = dentro * sua(-.06, .16, u) + dobra * sua(.24, .66, u) + (.05 + forca * .16 * max(0, -cos(f))) * sua(.7, 1, u); r.push(x, y, a); x += cos(a) * S / NC; y += sin(a) * S / NC; }
  return r;
}

// ---------- versão leve para o bando ----------
// Atributos: position, normal, color, asa (-1..1 ao longo da envergadura, 0 no corpo). Use material com vertexColors.
export function gaivotaLeve() {
  const P = [], C = [], A = [], tri = (...v) => v.forEach(([x, y, z, c, a]) => { P.push(x, y, z); C.push(...c); A.push(a); }), quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  const solta = (g) => { const n = g.toNonIndexed(), p = n.attributes.position, c = n.attributes.color; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); C.push(c.getX(i), c.getY(i), c.getZ(i)); A.push(0); } };
  solta(tubo(CORPO, 11, 8, (z, s) => cor3(BRANCO, CINZA, corDorso(z, s)))); solta(tubo(BICO, 2, 4, () => [.72, .40, .04]));
  const col = coluna(0, 0), us = [-.03, .14, .30, .44, .58, .70, .76, .90, 1], vs = [0, .5, .88, 1];
  for (const l of [-1, 1]) for (const cima of [1, 0]) {
    const pt = (u, v) => { const k = max(0, u) * NC, q = round(k) * 3, x = u < 0 ? X0 + u * S : col[q], z = mist(spl(FRENTE, u), spl(TRAS, u), v), y = col[q + 1] + (cima ? .012 * sin(PI * pow(v, .7)) * (1 - u * .6) : -.003), pta = sua(.71, .755, u);
      const c = cor3(cor3(cima ? CINZA : BRANCO, BRANCO, v > .95 ? 1 : 0), PRETO, pta * (cima ? 1 : .85)); return [l * x, y, z, c, l * x / (col[NC * 3])]; };
    for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) { const a = pt(us[i], vs[j]), b = pt(us[i], vs[j + 1]), c = pt(us[i + 1], vs[j + 1]), d = pt(us[i + 1], vs[j]); (l > 0) === !!cima ? quad(a, b, c, d) : quad(d, c, b, a); }
  }
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const p = k => [sin(k) * .135, .012, .20 + cos(k) * .135, BRANCO, 0], o = [0, .012 + s * .003, .20, BRANCO, 0], a = p(-.36 + i * .18), b = p(-.18 + i * .18); s > 0 ? tri(o, a, b) : tri(o, b, a); }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('asa', new T.Float32BufferAttribute(A, 1)); g.computeVertexNormals();
  return g;
}

// ---------- texturas ----------
function pintar(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
let semente = 7; const ac = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const NS = 17, NP = 10, NF = NS + NP + 1; // secundárias, primárias e uma coluna branca para a cauda
// atlas das penas longas: coluna = pena; metade de baixo da imagem = lado de cima da asa
const texPenas = () => pintar(2048, 1024, (g, W, H) => {
  const w = W / NF, h = H / 2;
  for (let m = 0; m < 2; m++) for (let i = 0; i < NF; i++) {
    const cima = m === 1, x = i * w, t = (i - NS) / (NP - 1), prim = i >= NS && i < NF - 1; g.save(); g.beginPath(); g.rect(x, m * h, w, h); g.clip(); g.translate(x, m * h); // y: 0 = raiz, h = ponta
    g.fillStyle = i === NF - 1 ? '#dcdad5' : cima ? '#646b73' : prim ? '#b9babb' : '#cfcecb'; g.fillRect(0, 0, w, h);
    if (!prim) { const b = g.createLinearGradient(0, h * .78, 0, h * .90); b.addColorStop(0, 'rgba(221,219,214,0)'); b.addColorStop(1, 'rgba(221,219,214,1)'); g.fillStyle = b; g.fillRect(0, 0, w, h); }
    else {
      const ini = 1 - (.06 + .62 * pow(t, .8)); if (i - NS > 2) { const b = g.createLinearGradient(0, h * (ini - .05), 0, h * (ini + .05)); b.addColorStop(0, 'rgba(28,28,32,0)'); b.addColorStop(1, cima ? '#1c1c20' : '#37383c'); g.fillStyle = b; g.fillRect(0, 0, w, h); }
      g.fillStyle = '#dcdad5'; const br = i - NS > 2 ? .965 : .90; g.beginPath(); g.ellipse(w / 2, h * 1.01, w * .6, h * (1.01 - br), 0, 0, 7); g.fill();
      if (i - NS >= 8) { g.beginPath(); g.ellipse(w / 2, h * (i - NS === 9 ? .84 : .86), w * .8, h * (i - NS === 9 ? .055 : .03), 0, 0, 7); g.fill(); } // espelhos
    }
    for (let k = 0; k < 260; k++) { const y = ac() * h, d = ac() < .5 ? -1 : 1; g.strokeStyle = ac() < .5 ? 'rgba(255,255,255,.045)' : 'rgba(20,28,38,.06)'; g.lineWidth = 1; g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 + d * w / 2, y + 22); g.stroke(); } // barbas
    const s = g.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(20,28,38,.16)'); s.addColorStop(.3, 'rgba(20,28,38,0)'); s.addColorStop(.85, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(255,255,255,.12)'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.strokeStyle = prim && cima ? 'rgba(12,12,14,.5)' : 'rgba(60,64,70,.28)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w * .56, 0); g.lineTo(w * .5, h * .97); g.stroke(); g.restore(); // haste
  }
});
// coberteiras: fileiras de penas pequenas; as pontas recortadas da última fileira formam a borda
const texCob = () => pintar(2048, 1024, (g, W, H) => {
  for (const cima of [1, 0]) for (let r = 0; r < 9; r++) {
    g.save(); g.translate(0, H / 2); if (cima) g.scale(1, -1); // y: 0 = bordo da frente, H/2 = trás
    const fim = H / 2 * pow(1 - r / 9.4, 1.25) - 3, n = round(mist(46, 120, r / 8)), w = W / n; if (!r) { g.fillStyle = cima ? '#646b73' : '#d9d7d2'; g.fillRect(0, 0, W, fim - 34); }
    for (let i = -1; i <= n; i++) { const x = (i + .5 + (r % 2) / 2) * w, d = (ac() - .5) * .05, comp = mist(120, 40, r / 8), gr = g.createLinearGradient(0, fim - comp, 0, fim), b = cima ? [100, 107, 115] : [217, 215, 210], q = k => b.map(v => round(v * k)).join();
      gr.addColorStop(0, `rgba(${q(1 + d)},0)`); gr.addColorStop(.35, `rgba(${q(1 + d)},1)`); gr.addColorStop(.85, `rgba(${q((cima ? 1.03 : 1) + d)},1)`); gr.addColorStop(1, `rgba(${q(cima ? 1.13 : .955)},1)`);
      g.fillStyle = gr; g.beginPath(); g.moveTo(x - w * .56, fim - comp); g.lineTo(x - w * .56, fim - w * .5); g.quadraticCurveTo(x - w * .45, fim, x, fim); g.quadraticCurveTo(x + w * .45, fim, x + w * .56, fim - w * .5); g.lineTo(x + w * .56, fim - comp); g.fill(); }
    if (r === 8) { const f = g.createLinearGradient(0, 0, 0, H * .05); f.addColorStop(0, 'rgba(220,218,213,1)'); f.addColorStop(1, 'rgba(220,218,213,0)'); g.fillStyle = f; g.fillRect(0, 0, W, H * .05); } // bordo branco
    g.restore();
  }
});
// plumagem do corpo: penugem miúda, quase invisível
const texCorpo = () => { const t = pintar(1024, 1024, (g, W, H) => { g.fillStyle = '#f7f7f7'; g.fillRect(0, 0, W, H); for (let r = 0; r < 56; r++) for (let i = 0; i < 44; i++) { const x = (i + (r % 2) / 2 + ac() * .3) * W / 44, y = r * H / 56; g.strokeStyle = `rgba(70,76,88,${.05 + ac() * .07})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 13, 15, 0, .25, PI - .25); g.stroke(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };

// ---------- malhas em repouso: posição = (ao longo da asa, altura, z) ----------
function malha() { return { p: [], uv: [], ix: [], fim(suave = 0) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2)); g.setIndex(this.ix); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { n.array[i * 3] *= 1 - suave; n.array[i * 3 + 2] *= 1 - suave; } g.normalizeNormals(); return g; } }; }
// pena longa da raiz (s0,z0) à ponta (s1,z1), com frente e verso
function pena(m, s0, z0, s1, z1, larg, col, h0, agudo, arco, cai = 0) {
  const L = 14, K = 4, dx = s1 - s0, dz = z1 - z0, d = Math.hypot(dx, dz), ex = dz / d, ez = -dx / d; // e = lado de fora
  for (const cima of [1, 0]) { const o = m.p.length / 3;
    for (let j = 0; j <= L; j++) { const t = 1 - pow(1 - j / L, 1.6), pt = max(0, (t - agudo) / (1 - agudo)), w = larg / 2 * (.55 + .45 * sua(0, .4, t)) * sqrt(max(.0004, 1 - pt * pt)), b = arco * sin(PI * t);
      for (let k = 0; k <= K; k++) { const c = k / K * 2 - 1, h = h0 + .0011 * c + .0016 * (1 - c * c) - cai * t * t - (cima ? 0 : .0005);
        m.p.push(mist(s0, s1, t) + ex * (c * w + b), h, mist(z0, z1, t) + ez * (c * w + b)); m.uv.push((col + .5 + c * .46) / NF, (cima ? 0 : .5) + (1 - t) * .497 + .0015); } }
    for (let j = 0; j < L; j++) for (let k = 0; k < K; k++) { const a = o + j * (K + 1) + k, b = a + K + 1; cima ? m.ix.push(a, b, a + 1, a + 1, b, b + 1) : m.ix.push(a, a + 1, b, a + 1, b + 1, b); } }
}
function asaRepouso() {
  const F = u => spl(FRENTE, u), R = u => spl(TRAS, u), pn = malha(), cb = malha();
  for (let i = 0; i < NS; i++) { const u = mist(-.01, .45, i / (NS - 1)), b = u - .015 - .05 * max(0, u); pena(pn, b * S, mist(F(b), R(b), .35), u * S, R(u), .040, i, -.0002 * i, .87, 0, .004); }
  for (let i = 0; i < NP; i++) { const t = i / (NP - 1), u = mist(.485, 1, pow(t, .92)), b = mist(.42, .66, t); pena(pn, b * S, F(b) + mist(.045, .014, t), u * S, i === NP - 1 ? .078 : R(u), mist(.034, .025, t), NS + i, -.0034 - .0006 * i, mist(.75, .55, t), .012 * t, .003); }
  // braço: perfil de aerofólio que dá a volta no bordo da frente (v de -1 a 1)
  const NU = 56, NV = 28;
  for (let i = 0; i <= NU; i++) { const u = mist(-.05, .86, i / NU), c = (R(u) - F(u)) * mist(.64, .10, sua(.30, .86, u)), e = .021 * (1 - .8 * sua(.1, .86, u)) ;
    for (let j = 0; j <= NV; j++) { const v = j / NV * 2 - 1, a = v * v, sg = v < 0 ? -1 : 1, h = .010 * (1 - u) * sin(PI * pow(a, .8)) + sg * ((sg > 0 ? 1.5 : .75) * e * sqrt(a) * (1 - a) + .0032 * sqrt(a)) - .003 * sua(.4, .6, u) - .011 * (1 - sua(-.02, .15, u)) * (1 - a); cb.p.push(u * S, h, F(u) + a * c); cb.uv.push(i / NU, .5 + sg * a * .5); } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; cb.ix.push(a, a + 1, b, a + 1, b + 1, b); }
  return [pn.fim(.45), cb.fim()];
}

// luz que atravessa as penas: a face contrária ao sol também acende um pouco
const translucida = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
reflectedLight.directDiffuse += .38 * max(0., -dot(normal, directionalLights[0].direction)) * directionalLights[0].color * BRDF_Lambert(diffuseColor.rgb);
#endif`); }; return m; };

export function criarGaivota() {
  const g = new T.Group(), mat = o => new T.MeshStandardMaterial({ roughness: .82, ...o }), add = (geo, m) => { const o = new T.Mesh(geo, m); g.add(o); return o; };
  const tc = texCorpo(); tc.repeat.set(1, 2);
  const corpo = add(tubo(CORPO, 90, 48, (z, s) => cor3(BRANCO, CINZA, corDorso(z, s))), mat({ vertexColors: true, map: tc }));
  // bico amarelo, com risco da boca e mancha vermelha embaixo
  const bico = add(tubo(BICO, 40, 40, (z, s, c) => { const boca = 1 - sua(.05, .16, abs(s + .22)), ver = (1 - sua(.004, .008, abs(z + .293))) * sua(.25, .55, -s); return cor3(cor3([.70, .42, .055], [.55, .03, .015], ver), [.10, .05, .02], boca * .75 * sua(-.307, -.299, z)); }), mat({ vertexColors: true, roughness: .42 }));
  // olhos: pupila, íris clara e anel avermelhado, encaixados na superfície da cabeça
  const olho = new T.SphereGeometry(.0056, 28, 40), oc = [], op = olho.attributes.position; for (let i = 0; i < op.count; i++) { const a = Math.acos(op.getY(i) / .0056); oc.push(...(a < .62 ? [.004, .004, .004] : a < 1.02 ? [.62, .50, .18] : [.36, .07, .02])); } olho.setAttribute('color', new T.Float32BufferAttribute(oc, 3));
  const mo = mat({ vertexColors: true, roughness: .1 }), partes = [corpo, bico];
  for (const l of [-1, 1]) { const z = -.232, y = .0125, a = spl(CORPO, z, 1), b = spl(CORPO, z, 2), w = spl(CORPO, z, 3) * sqrt(1 - pow((y - (a + b) / 2) / ((a - b) / 2), 2)), o = add(olho, mo); o.position.set(l * (w - .0026), y, z); o.rotation.set(-.35, 0, -l * (PI / 2 - .12)); partes.push(o); }
  // cauda em leque, com a raiz dentro do corpo
  const mp = translucida(mat({ map: texPenas() })), mc = translucida(mat({ map: texCob(), alphaTest: .5 })), lq = malha(); for (let i = 0; i < 12; i++) { const k = i - 5.5, a = k * .058; pena(lq, k * .0022, .185, sin(a) * .15, .185 + cos(a) * .148, .030, NF - 1, .012 - abs(k) * .0007, .82, 0); }
  partes.push(add(lq.fim(.4), mp)); const yb = partes.map(o => o.position.y);
  // asas: a malha em repouso é dobrada ao longo da coluna a cada quadro
  const rep = asaRepouso(), asas = [];
  for (const l of [-1, 1]) rep.forEach((r, k) => { const geo = r.clone(); if (l < 0) { const ix = geo.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; } geo.attributes.position.setUsage(T.DynamicDrawUsage); geo.attributes.normal.setUsage(T.DynamicDrawUsage); const m = add(geo, k ? mc : mp); m.frustumCulled = false; asas.push({ l, r, geo }); });
  g.bater = (fase, forca) => { // fase em voltas, força 0 = planando
    const f = fase * 2 * PI, col = coluna(fase, forca), torce = forca * .30 * cos(f), recua = forca * .38 * max(0, cos(f)), sobe = -forca * .016 * sin(f);
    for (const { l, r, geo } of asas) {
      const p = r.attributes.position.array, n = r.attributes.normal.array, P = geo.attributes.position, N = geo.attributes.normal;
      for (let i = 0; i < p.length; i += 3) {
        const s = p[i], u = s / S, k = min(NC - 1e-4, max(0, u * NC)), q = (k | 0) * 3, d = k % 1, a = mist(col[q + 2], col[q + 5], d), extra = u < 0 ? s : max(0, s - S), tw = torce * sua(.15, 1, u);
        const x = mist(col[q], col[q + 3], d) + cos(a) * extra, y = mist(col[q + 1], col[q + 4], d) + sin(a) * extra, h = p[i + 1] + (p[i + 2] + .06) * tw, sa = sin(a), ca = cos(a), ny = n[i + 1], nz = n[i + 2] - tw * ny;
        P.array[i] = l * (x - sa * h); P.array[i + 1] = y + ca * h + sobe; P.array[i + 2] = p[i + 2] + recua * max(0, s - S * .4);
        N.array[i] = l * (n[i] * ca - ny * sa); N.array[i + 1] = n[i] * sa + ny * ca; N.array[i + 2] = nz;
      }
      P.needsUpdate = N.needsUpdate = true;
    }
    partes.forEach((o, i) => { o.position.y = yb[i] + sobe; });
  };
  g.bater(0, 0); return g;
}
