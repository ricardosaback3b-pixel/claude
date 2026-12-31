// Luz de verdade para as casas geradas: raios saem de cada ponto da parede, passam pela janela, batem e voltam. Roda aqui mesmo, em 1 a 4 segundos.
const { PI, sqrt, abs, min, max, floor, cos, sin, hypot } = Math;
export class Cena { // caixas que fazem sombra: [x0, y0, z0, x1, y1, z1]
  constructor(caixas) { this.n = caixas.length; this.b = new Float32Array(this.n * 6); caixas.forEach((c, i) => this.b.set(c, i * 6)); this.p = 0; this.e = 0; }
  /** distância até bater (ou lim); guarda em this.e o eixo e o lado da face */
  bate(ox, oy, oz, dx, dy, dz, lim) {
    const b = this.b, ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9); let m = lim, e = -1;
    for (let k = 0, i = 0; k < this.n; k++, i += 6) {
      const ax = (b[i] - ox) * ix, bx = (b[i + 3] - ox) * ix, ay = (b[i + 1] - oy) * iy, by = (b[i + 4] - oy) * iy, az = (b[i + 2] - oz) * iz, bz = (b[i + 5] - oz) * iz;
      const nx = ax < bx ? ax : bx, ny = ay < by ? ay : by, nz = az < bz ? az : bz, fx = ax < bx ? bx : ax, fy = ay < by ? by : ay, fz = az < bz ? bz : az; const n = nx > ny ? nx > nz ? nx : nz : ny > nz ? ny : nz, f = fx < fy ? fx < fz ? fx : fz : fy < fz ? fy : fz;
      if (n < f && n > 1e-4 && n < m) { m = n; e = n === nx ? dx > 0 ? 1 : 0 : n === ny ? dy > 0 ? 3 : 2 : dz > 0 ? 5 : 4; } // 0:+x 1:-x 2:+y 3:-y 4:+z 5:-z
    } this.e = e; return m;
  }
}
const CEL = .45, chave = (x, y, z, e) => ((floor(x / CEL) + 128) * 256 + floor(z / CEL) + 128) * 96 + (floor(y / CEL) + 4) * 6 + e;
const eixo = n => abs(n[0]) > .7 ? n[0] > 0 ? 0 : 1 : abs(n[1]) > .7 ? n[1] > 0 ? 2 : 3 : n[2] > 0 ? 4 : 5;
/**
 * faces: [{ o, u, v, n, nu, nv, cor:[r,g,b] }] recebem .luz (irradiância/PI por ponto) · caixas: tudo que faz sombra
 * janelas: [{ o, u, v, n }] n aponta para dentro · ceu(dx,dy,dz) → [r,g,b] · sol: { d:[x,y,z], cor:[r,g,b] } · lampadas: [{ p, cor }]
 */
export function* calcular({ faces, caixas, janelas, ceu, sol, lampadas = [], raios = 40, saltos = 2 }) {
  const C = new Cena(caixas), G = 2.399963, pts = [], total = faces.reduce((s, f) => s + (f.nu + 1) * (f.nv + 1), 0); let feito = 0;
  for (const f of faces) { // pontos afastados da quina, senão metade cai dentro da parede vizinha
    const n = (f.nu + 1) * (f.nv + 1), lu = hypot(...f.u), lv = hypot(...f.v), mu = min(.3 / f.nu, .035 / lu), mv = min(.3 / f.nv, .035 / lv); f.p = new Float32Array(n * 3); f.dir = new Float32Array(n * 3); f.ind = new Float32Array(n * 3); f.e = eixo(f.n);
    for (let j = 0, k = 0; j <= f.nv; j++) for (let i = 0; i <= f.nu; i++, k += 3) { const a = min(1 - mu, max(mu, i / f.nu)), b = min(1 - mv, max(mv, j / f.nv)); for (let q = 0; q < 3; q++) f.p[k + q] = f.o[q] + f.u[q] * a + f.v[q] * b + f.n[q] * .012; }
  }
  // 1. direto: céu pela janela, sol e lâmpadas
  const J = janelas.map(w => { const lu = hypot(...w.u), lv = hypot(...w.v), a = max(2, min(5, Math.round(lu / .55))), b = max(2, Math.round(lv / .7)); return { ...w, a, b, dA: lu * lv / (a * b) }; }), sm = hypot(...sol.d), sd = sol.d.map(v => v / sm);
  const direto = (x, y, z, n, s, o, k) => {
    let r = 0, g = 0, b = 0; for (const w of J) { const lado = (x - w.o[0]) * w.n[0] + (y - w.o[1]) * w.n[1] + (z - w.o[2]) * w.n[2]; if (lado < .01) continue;
      for (let i = 0; i < w.a; i++) for (let j = 0; j < w.b; j++) { const p = (i + ((s * .7548 + j * .37) % 1)) / w.a, q = (j + ((s * .5698 + i * .61) % 1)) / w.b, dx = w.o[0] + w.u[0] * p + w.v[0] * q - x, dy = w.o[1] + w.u[1] * p + w.v[1] * q - y, dz = w.o[2] + w.u[2] * p + w.v[2] * q - z, d2 = dx * dx + dy * dy + dz * dz, d = sqrt(d2), X = dx / d, Y = dy / d, Z = dz / d, c = X * n[0] + Y * n[1] + Z * n[2]; if (c <= 0) continue; const cw = -(X * w.n[0] + Y * w.n[1] + Z * w.n[2]); if (cw <= 0) continue; if (C.bate(x, y, z, X, Y, Z, 60) < 60) continue; const L = ceu(X, Y, Z), t = c * cw / max(d2, .06) * w.dA / PI; r += L[0] * t; g += L[1] * t; b += L[2] * t; } }
    for (const l of lampadas) { const dx = l.p[0] - x, dy = l.p[1] - y, dz = l.p[2] - z, d2 = dx * dx + dy * dy + dz * dz, d = sqrt(d2); if (d > 6) continue; const c = (dx * n[0] + dy * n[1] + dz * n[2]) / d, cl = dy / d; if (c <= 0 || cl <= .05 || C.bate(x, y, z, dx / d, dy / d, dz / d, d) < d - .03) continue; const t = c * cl / max(d2, .15) / PI; r += l.cor[0] * t; g += l.cor[1] * t; b += l.cor[2] * t; }
    o[k] = r; o[k + 1] = g; o[k + 2] = b;
  };
  const batesol = (x, y, z, n) => { const c = sd[0] * n[0] + sd[1] * n[1] + sd[2] * n[2]; return c > 0 && C.bate(x, y, z, sd[0], sd[1], sd[2], 60) >= 60 ? c / PI : 0; };
  let s = 1, conta = 0; for (const f of faces) for (let k = 0; k < f.p.length; k += 3) { direto(f.p[k], f.p[k + 1], f.p[k + 2], f.n, s++ % 9973, f.dir, k); if (!(++conta % 200)) yield (feito = conta / total) * .45; }
  // 2. o que cada superfície devolve, guardado em caixinhas de 45 cm
  let cache; const guarda = () => { const S = new Map(); for (const f of faces) for (let k = 0; k < f.p.length; k += 3) { const x = f.p[k], y = f.p[k + 1], z = f.p[k + 2], q = chave(x, y, z, f.e); let c = S.get(q); if (!c) S.set(q, c = [0, 0, 0, 0]); f.sol ??= new Float32Array(f.p.length / 3).fill(-1); const i = k / 3; if (f.sol[i] < 0) f.sol[i] = batesol(x, y, z, f.n); for (let j = 0; j < 3; j++) c[j] += f.cor[j] * (f.dir[k + j] + f.ind[k + j] + f.sol[i] * sol.cor[j]); c[3]++; } for (const c of S.values()) { c[0] /= c[3]; c[1] /= c[3]; c[2] /= c[3]; } return S; };
  const volta = (x, y, z, n, s, N, o, k) => { // raios espalhados pela meia esfera
    const tx = abs(n[1]) > .7 ? [1, 0, 0] : [0, 1, 0], ax = n[1] * tx[2] - n[2] * tx[1], ay = n[2] * tx[0] - n[0] * tx[2], az = n[0] * tx[1] - n[1] * tx[0], bx = n[1] * az - n[2] * ay, by = n[2] * ax - n[0] * az, bz = n[0] * ay - n[1] * ax; let r = 0, g = 0, b = 0; const g0 = (s * .6180339) % 1 * 2 * PI;
    for (let i = 0; i < N; i++) { const u = (i + .5) / N, R = sqrt(u), h = sqrt(1 - u), a = i * G + g0, cx = R * cos(a), cy = R * sin(a), X = cx * ax + cy * bx + h * n[0], Y = cx * ay + cy * by + h * n[1], Z = cx * az + cy * bz + h * n[2], d = C.bate(x, y, z, X, Y, Z, 60); if (d >= 60 || C.e < 0) continue; const e = C.e, hx = x + X * d + (e === 0 ? .02 : e === 1 ? -.02 : 0), hy = y + Y * d + (e === 2 ? .02 : e === 3 ? -.02 : 0), hz = z + Z * d + (e === 4 ? .02 : e === 5 ? -.02 : 0), c = cache.get(chave(hx, hy, hz, e)); if (c) { r += c[0]; g += c[1]; b += c[2]; } } o[k] = r / N; o[k + 1] = g / N; o[k + 2] = b / N;
  };
  for (let v = 0; v < saltos; v++) { cache = guarda(); s = 1; conta = 0; const N = v === saltos - 1 ? raios : raios >> 1; for (const f of faces) { const o = new Float32Array(f.p.length); for (let k = 0; k < o.length; k += 3) { volta(f.p[k], f.p[k + 1], f.p[k + 2], f.n, s++ % 9973, N, o, k); if (!(++conta % 300)) yield .45 + (v + conta / total) / saltos * .4; } f.novo = o; } for (const f of faces) { f.ind = alisa(f, f.novo, 2); delete f.novo; } }
  cache = guarda(); for (const f of faces) { f.luz = new Float32Array(f.p.length); for (let k = 0; k < f.luz.length; k++) f.luz[k] = f.dir[k] + f.ind[k]; }
  // 3. sondas: a luz no ar, para os móveis (seis direções por ponto)
  const DIR = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  return { *sondas(r, alt, passo = .6) { // r: [x0, z0, x1, z1]
    const nx = max(2, Math.round((r[2] - r[0]) / passo) + 1), nz = max(2, Math.round((r[3] - r[1]) / passo) + 1), ys = [.1, .5, 1, 1.7, alt - .12], d = new Float32Array(nx * nz * ys.length * 18), t = [0, 0, 0, 0, 0, 0]; let q = 0, s = 1;
    for (const y of ys) for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = r[0] + .06 + (r[2] - r[0] - .12) * i / (nx - 1), z = r[1] + .06 + (r[3] - r[1] - .12) * j / (nz - 1); for (const n of DIR) { direto(x, y, z, n, s, t, 0); volta(x, y, z, n, s++, max(12, raios >> 2), t, 3); d[q++] = t[0] + t[3]; d[q++] = t[1] + t[4]; d[q++] = t[2] + t[5]; } if (!(s % 90)) yield 0; }
    const at = (x, y, z, n, o) => { const fx = min(nx - 1.001, max(0, (x - r[0] - .06) / (r[2] - r[0] - .12) * (nx - 1))), fz = min(nz - 1.001, max(0, (z - r[1] - .06) / (r[3] - r[1] - .12) * (nz - 1))); let k = 0; while (k < ys.length - 2 && y > ys[k + 1]) k++; const fy = min(1, max(0, (y - ys[k]) / (ys[k + 1] - ys[k]))), i = fx | 0, j = fz | 0, a = fx - i, b = fz - j; o[0] = o[1] = o[2] = 0; const e = [n[0] > 0 ? 0 : 1, n[1] > 0 ? 2 : 3, n[2] > 0 ? 4 : 5];
      for (let c = 0; c < 8; c++) { const w = (c & 1 ? a : 1 - a) * (c & 2 ? b : 1 - b) * (c & 4 ? fy : 1 - fy); if (w < 1e-4) continue; const p = (((k + (c >> 2)) * nz + j + (c >> 1 & 1)) * nx + i + (c & 1)) * 18; for (let m = 0; m < 3; m++) { const z = n[m] * n[m] * w, h = p + e[m] * 3; o[0] += d[h] * z; o[1] += d[h + 1] * z; o[2] += d[h + 2] * z; } } return o; }; return at; } };
}
function alisa(f, o, vezes) { const w = f.nu + 1, h = f.nv + 1; for (let v = 0; v < vezes; v++) { const n = new Float32Array(o.length); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let p = 0, r = 0, g = 0, b = 0; for (let y = max(0, j - 1); y <= min(h - 1, j + 1); y++) for (let x = max(0, i - 1); x <= min(w - 1, i + 1); x++) { const q = (x === i ? 2 : 1) * (y === j ? 2 : 1), k = (y * w + x) * 3; p += q; r += o[k] * q; g += o[k + 1] * q; b += o[k + 2] * q; } const k = (j * w + i) * 3; n[k] = r / p; n[k + 1] = g / p; n[k + 2] = b / p; } o = n; } return o; }
/** roda um gerador em fatias para a tela não congelar */
export async function emFatias(g, andamento) { let t = performance.now(); for (;;) { const r = g.next(); if (r.done) return r.value; if (performance.now() - t > 24) { andamento?.(r.value); await new Promise(f => setTimeout(f)); t = performance.now(); } } }
