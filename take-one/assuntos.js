// O que está no quadro agora, de 0 a 1, para cada cena que o trabalho pede. Só geometria: a câmera, o lugar e onde as pessoas estão.
import * as T from 'three';
import { paraMundo, paraPlanta } from './apartamento.js';
import { dobra } from './cena.js';
import { QUIOSQUES } from './rua.js';
const v = new T.Vector3(), d = new T.Vector3(), { max, min, hypot, abs } = Math, lim = (x, a = 0, b = 1) => min(b, max(a, x));
const ve = (x, y, z, cam, folga = 1) => { v.set(x, y, z).project(cam); return v.z > 1 || v.z < -1 ? 0 : lim((1.08 * folga - max(abs(v.x), abs(v.y))) / .28); };
const dist = (x, y, z, cam) => d.set(x, y, z).distanceTo(cam.position), faixa = (x, a, b, c, e) => lim((x - a) / (b - a)) * lim((e - x) / (e - c));
const cruza = ([x0, z0, x1, z1], ax, az, bx, bz) => { let a = 0, b = 1; const dx = bx - ax, dz = bz - az; for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dz, az - z0], [dz, z1 - az]]) { if (abs(p) < 1e-9) { if (q < 0) return false; } else { const r = q / p; if (p < 0) a = max(a, r); else b = min(b, r); if (a > b) return false; } } return true; };
const tapado = (L, ax, az, bx, bz) => L.planta.cegas.some(r => cruza(r, ax, az, bx, bz));
const pessoa = (p, alt, cam, de, ate) => { const D = dist(p.x, p.y + alt * .8, p.z, cam); return ve(p.x, p.y + alt * .9, p.z, cam) * faixa(D, de * .5, de, ate, ate * 1.7); };

export const ASSUNTOS = {
  imovel(L, cam, fonte, ex) { // vale para qualquer planta: os pontos de cada cômodo vêm dos móveis dele
    const r = {}, pl = L.planta, [x, z] = paraPlanta(cam.position.x, cam.position.z), dentro = fonte !== 'drone' && z > (pl.casa ? 0 : -2.6), fundo = pl.area[3], perto = q => hypot(max(q[0] - x, 0, x - q[2]), max(q[1] - z, 0, z - q[3]));
    if (dentro || fonte !== 'drone' && z > -6) for (const [n, l] of Object.entries(pl.pontos)) for (const c of l) { const D = perto(c.r); if (D > (n === 'quarto' ? 1.2 : 3) || z < -.2 && n !== 'sala') continue; let k = 0; for (const p of c.p) if (!tapado(L, x, z, p[0], p[2])) k += ve(...paraMundo(...p), cam); let base = 0; if (D < .15 && n !== 'x') { cam.getWorldDirection(d); const h = hypot(d.x, d.z) || 1; let a = .3; for (; a < 6; a += .3) { const px = x - d.z / h * a, pz = z + d.x / h * a; if (px < c.r[0] || px > c.r[2] || pz < c.r[1] || pz > c.r[3] || tapado(L, x, z, px, pz)) break; } base = lim((a - 1) / 2.6) * .56 * lim(1.25 - abs(d.y) * 1.6); } /* dentro do cômodo, olhando para o fundo dele: já é o cômodo */ const v = max(base, lim(k / (c.p.length * .42))) * (D < .15 ? 1 : n === 'quarto' ? .8 : .9); if (v > (r[n] ?? 0)) r[n] = v; }
    if (!pl.casa) { if (dentro && z < 2.6 && (z < 0 || !tapado(L, x, z, x, -1))) { const m = [paraMundo(-26, -9, -60), paraMundo(0, -9, -60), paraMundo(26, -9, -60)]; r.varanda = lim(m.reduce((s, p) => s + ve(...p, cam), 0) / 1.4) * (z < .2 ? 1 : .7); } }
    else { const f = pl.fora, [a, b, c, d] = f.pisc, alto = fonte === 'drone' && cam.position.y > 6.5; if (z < 2.5 && !(z > 0 && tapado(L, x, z, x, -1)) && !alto) r.quintal = lim([[a, 0, b], [c, 0, b], [a, 0, d], [c, 0, d], [(a + c) / 2, 0, (b + d) / 2]].reduce((s, p) => s + ve(...paraMundo(...p), cam), 0) / 2.6); if (z < -3.2 && !alto) r.fachada = lim([[-pl.meia, 1.3, 0], [0, 1.6, 0], [pl.meia, 1.3, 0], [0, pl.teto, -1]].reduce((s, p) => s + ve(...paraMundo(...p), cam), 0) / 2.6); if (alto) { const m = paraMundo(0, 1, -2); r.altocasa = lim((ve(...m, cam) + ve(...paraMundo(0, 2, fundo), cam) + ve(...paraMundo(0, 0, -11), cam)) / 2.2) * faixa(dist(...m, cam), 9, 15, 60, 100); } }
    const q = L.ator; if (q) { if (!dentro || !tapado(L, x, z, q.x, q.z)) r.corretor = pessoa(q.pos, q.c.grupo.scale.y * 1.75, cam, 1.1, dentro ? 5.5 : 12) * (q.fala ? 1 : q.v > .2 ? .8 : .62) * (ex.luz ? 1 : .95); }
    if (!pl.casa && fonte === 'drone' && cam.position.x < 85) { const D = dist(86, 34, 75, cam); r.predio = lim((ve(86, 48, 75, cam) + ve(86, 34, 75, cam) + ve(86, 20, 75, cam)) / 1.8) * faixa(D, 8, 18, 95, 170); } return r;
  },
  orla(L, cam, fonte, ex) {
    const r = {}, p = cam.position, alto = fonte === 'drone' && p.y > 14, mar = [[-6, .6], [4, .5]].map(([x]) => { const q = dobra(x, p.z - 26), s = dobra(x, p.z + 26), m = dobra(x, p.z); return max(ve(q.x, .8, q.z, cam), ve(s.x, .8, s.z, cam), ve(m.x, .8, m.z, cam)); });
    if (!alto) { r.praia = lim((mar[0] + mar[1]) / 1.6); let c = 0; for (const s of [-1, 1]) { let k = 0; for (const D of [9, 18, 32]) { const q = dobra(50, p.z + s * D); k += ve(q.x, 2.2, q.z, cam); } c = max(c, k / 2.2); } r.calcadao = lim(c) * (p.x > 42 && p.x < 58 ? 1 : .55); }
    for (const z of QUIOSQUES) { const q = dobra(48.2, z), D = dist(q.x, 3.4, q.z, cam); if (D < 40) r.quiosque = ve(q.x, 3.4, q.z, cam) * faixa(D, 2.5, 5, 16, 34); }
    let g = 0; for (const o of L.vivos?.lista ?? []) if (o.dono && o.c.grupo.visible) g = max(g, pessoa(o.c.grupo.position, o.o.ficha.altura, cam, 1.2, 6)); r.gente = g * (ex.luz ? 1 : .96);
    if (alto) { let s = 0; for (const [x, z] of [[4, p.z - 40], [50, p.z - 40], [4, p.z + 40], [50, p.z + 40], [26, p.z], [50, p.z - 90], [4, p.z - 90]]) { const q = dobra(x, z); s += ve(q.x, 2, q.z, cam); } r.alto = lim(s / 2.4) * faixa(p.y, 12, 20, 90, 120); } return r;
  },
  casamento(L, cam, fonte, ex) {
    const r = {}, e = L.festa, parte = e.item[1], g = n => e.gente.find(q => q.p.funcao === n), noiva = g('noiva'), noivo = g('noivo'), k = ex.luz ? 1 : .94, dois = (a, b) => (pessoa(noiva.c.grupo.position, 1.66, cam, a, b) + pessoa(noivo.c.grupo.position, 1.78, cam, a, b)) / 2 * k;
    if (parte === 'noiva' && noiva.dentro) r.noiva = pessoa(noiva.c.grupo.position, 1.66, cam, 1.5, 9) * k; if (parte === 'aliancas') r.aliancas = dois(1.2, 5); if (parte === 'beijo' && e.beijo && e.beijo.t > 2.6 && e.beijo.t < 13.5) r.beijo = dois(1.2, 5.5); if (parte === 'valsa') r.valsa = dois(1.8, 8); if (parte === 'bolo') r.bolo = dois(1.4, 7);
    if (['festa', 'pista', 'pista2', 'valsa', 'despedida', 'chegada'].includes(parte)) { let n = 0; for (const q of e.gente) if (q.dentro && !q.p.principal) n += pessoa(q.c.grupo.position, 1.65, cam, 1.4, 10); r.festa = lim(n / 3); }
    if (fonte === 'drone' && cam.position.y > 6.5) { const m = e.mundo(0, 2); r.altofesta = lim((ve(...m, cam) + ve(...e.mundo(0, -5), cam)) / 1.6) * faixa(dist(...m, cam), 7, 12, 55, 90) * (['festa', 'despedida', 'bolo', 'pista', 'pista2'].includes(parte) ? .75 : 1); } return r;
  }
};
ASSUNTOS.casa = ASSUNTOS.imovel;
const niver = (L, cam, fonte, ex) => { // aniversário: quem é a cena do momento e, no resto do tempo, a decoração e os convidados
  const r = {}, e = L.festa, parte = e.item[1], g = n => e.gente.find(q => q.p.funcao === n), k = ex.luz ? 1 : .95, a = g('aniversariante'), m = g('mãe'), alt = q => q.p.altura, um = (q, de, ate) => q.dentro ? pessoa(q.c.grupo.position, alt(q), cam, de, ate) : 0, b = e.bolo;
  r.decoracao = ve(b.x, b.y, b.z, cam, 1.1) * faixa(dist(b.x, b.y, b.z, cam), .7, 1.3, 5.5, 9) * (cam.position.x > b.x - .3 ? 1 : .4);
  if (parte === 'parabens') r.parabens = um(a, 1.2, 7) * k; if (parte === 'vela' || parte === 'parabens' && e.quaseVela) r.vela = um(a, .9, 5) * k; if (parte === 'abraco') r.abraco = (um(a, 1, 5.5) + um(m, 1, 5.5)) / 2 * k; if (parte === 'discurso') r.discurso = um(a, 1.2, 6) * k; if (parte === 'fatia') r.fatia = um(a, 1.1, 5.5) * k;
  if (['parabens', 'vela', 'abraco', 'discurso', 'fatia', 'brincadeira', 'pista'].includes(parte)) r.decoracao *= .72; // o momento vale mais que a mesa
  let n = 0; for (const q of e.gente) if (q.dentro && !q.p.principal) n += um(q, 1.3, 9); r.festa = lim(n / 2.6) * (['brincadeira', 'pista'].includes(parte) ? .8 : 1); if (parte === 'brincadeira') { let c = 0; for (const q of e.gente) if (q.dentro && q.p.idade < 14) c += um(q, 1.4, 9); r.brincadeira = lim(c / 1.8); } if (parte === 'pista') r.pista = lim(n / 2.4);
  if (fonte === 'drone' && cam.position.y > 6.5) { const q = e.mundo(0, 6), D = dist(...q, cam); r.altoniver = lim((ve(...q, cam) + ve(...e.mundo(0, 10), cam)) / 1.7) * faixa(D, 7, 11, 50, 85); } return r;
}; ASSUNTOS.infantil = ASSUNTOS.adulto = niver;
