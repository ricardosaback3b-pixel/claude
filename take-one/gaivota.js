// Gaivota leve, só com código. Frente = -z, medidas em metros. Uma geometria só, com cor por vértice, para o bando.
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

