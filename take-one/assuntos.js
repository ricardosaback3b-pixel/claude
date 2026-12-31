// O que está no quadro agora, de 0 a 1, para cada cena que o trabalho pede. Só geometria: a câmera, o lugar e onde as pessoas estão.
import * as T from 'three';
import { paraMundo, paraPlanta, PLANTA } from './apartamento.js';
import { dobra } from './cena.js';
import { QUIOSQUES } from './rua.js';
const v = new T.Vector3(), d = new T.Vector3(), { max, min, hypot, abs } = Math, lim = (x, a = 0, b = 1) => min(b, max(a, x));
const ve = (x, y, z, cam, folga = 1) => { v.set(x, y, z).project(cam); return v.z > 1 || v.z < -1 ? 0 : lim((1.08 * folga - max(abs(v.x), abs(v.y))) / .28); };
const dist = (x, y, z, cam) => d.set(x, y, z).distanceTo(cam.position), faixa = (x, a, b, c, e) => lim((x - a) / (b - a)) * lim((e - x) / (e - c));
const cruza = ([x0, z0, x1, z1], ax, az, bx, bz) => { let a = 0, b = 1; const dx = bx - ax, dz = bz - az; for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dz, az - z0], [dz, z1 - az]]) { if (abs(p) < 1e-9) { if (q < 0) return false; } else { const r = q / p; if (p < 0) a = max(a, r); else b = min(b, r); if (a > b) return false; } } return true; };
const vidros = [1, 3], tapado = (ax, az, bx, bz) => PLANTA.paredes.some((r, i) => !vidros.includes(i) && cruza(r, ax, az, bx, bz));
const COM = { sala: [[-.95, .6, 2.3], [-4.2, .95, 2.3], [-1.7, 1.3, 0], [-2.2, .8, 4.75], [-2.4, .3, 2.3]], cozinha: [[-2.5, .9, 7.2], [-4, 1.1, 9], [-2.2, 1.85, 9.1], [-1, .9, 9.1]], quarto: [[3.3, .6, 2.4], [2.9, 1.3, 0], [4.2, 1.2, 2.4], [2.4, .5, 1.8]] };
const pessoa = (p, alt, cam, de, ate) => { const D = dist(p.x, p.y + alt * .8, p.z, cam); return ve(p.x, p.y + alt * .9, p.z, cam) * faixa(D, de * .5, de, ate, ate * 1.7); };

export const ASSUNTOS = {
  imovel(L, cam, fonte, ex) {
    const r = {}, [x, z] = paraPlanta(cam.position.x, cam.position.z), dentro = fonte !== 'drone' && z > -2.6;
    const pts = (n, exige) => { let s = 0; for (const p of COM[n]) if (!tapado(x, z, p[0], p[2])) s += ve(...paraMundo(...p), cam); return lim(s / exige); };
    if (dentro) { if (x < 1.1 && z > 0) { if (z < 7) r.sala = pts('sala', 2.4); if (z > 2.6) r.cozinha = pts('cozinha', 2.5) * faixa(z, 2.4, 3.6, 8.4, 9.6); } if (x > .6 && z > -.2 && z < 5) r.quarto = pts('quarto', 2) * (x > 1.2 ? 1 : .7);
      if (z < 2.4 && x < 1.1 || z < 0) { const m = [paraMundo(-26, -9, -60), paraMundo(0, -9, -60), paraMundo(26, -9, -60)]; r.varanda = lim(m.reduce((s, p) => s + ve(...p, cam), 0) / 1.4) * (z < .2 ? 1 : .7); } }
    const a = L.ator; if (a) { const [ax, az] = [a.x, a.z]; if (!dentro || !tapado(x, z, ax, az)) r.corretor = pessoa(a.pos, a.c.grupo.scale.y * 1.75, cam, 1.1, dentro ? 5.5 : 14) * (a.fala ? 1 : a.v > .2 ? .8 : .62) * (ex.luz ? 1 : .95); }
    if (fonte === 'drone' && cam.position.x < 85) { const D = dist(86, 34, 75, cam); r.predio = lim((ve(86, 48, 75, cam) + ve(86, 34, 75, cam) + ve(86, 20, 75, cam)) / 1.8) * faixa(D, 8, 18, 95, 170); } return r;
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
