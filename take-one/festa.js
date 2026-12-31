// A direção do evento: põe as pessoas no lugar, na hora certa, e toca a programação. Serve para qualquer festa; o cenário só diz onde fica cada coisa.
import * as T from 'three';
import { agora, elenco, fazendo, hora, PROGRAMAS, sorteio } from './gente.js';
import { aparencia } from './vestir.js';
import { fazPessoa, pano } from './pessoa.js';
import { toca } from './gestos.js';
import { abraco, casal, PRINCIPAIS, saiaCede, soprar } from './beijo.js';
const { hypot, atan2, PI, sin, min, max } = Math, LONGE = 7;

// caminho livre: anda pela grade desviando de cadeiras e mesas; passar rente custa caro, mas nunca trava
export function grade([x0, y0, x1, y1], redondos, passo = .2, corpo = .2) {
  const w = Math.ceil((x1 - x0) / passo), h = Math.ceil((y1 - y0) / passo), custo = new Float32Array(w * h).fill(1), at = (x, y) => max(0, min(w - 1, Math.round((x - x0) / passo))) + w * max(0, min(h - 1, Math.round((y - y0) / passo)));
  for (const [x, y, r] of redondos) for (let j = Math.floor((y - r - .5 - y0) / passo); j <= (y + r + .5 - y0) / passo; j++) for (let i = Math.floor((x - r - .5 - x0) / passo); i <= (x + r + .5 - x0) / passo; i++) { if (i < 0 || j < 0 || i >= w || j >= h) continue; const d = hypot(x0 + i * passo - x, y0 + j * passo - y) - r; custo[j * w + i] = max(custo[j * w + i], d < corpo * .7 ? 40 : d < corpo ? 6 : d < corpo + .15 ? 1.8 : 1); }
  const g = new Float32Array(w * h), veio = new Int32Array(w * h), V = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41], [1, -1, 1.41], [-1, 1, 1.41], [-1, -1, 1.41]];
  return (a, b) => {
    const A = at(...a), B = at(...b), bx = B % w, by = B / w | 0; if (A === B) return [b]; g.fill(Infinity); g[A] = 0; veio[A] = -1; const fila = [[0, A]]; // fila de prioridade simples (monte)
    const poe = e => { let i = fila.push(e) - 1; while (i) { const p = i - 1 >> 1; if (fila[p][0] <= e[0]) break; fila[i] = fila[p]; i = p; } fila[i] = e; }, tira = () => { const t = fila[0], e = fila.pop(); if (fila.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= fila.length) break; if (c + 1 < fila.length && fila[c + 1][0] < fila[c][0]) c++; if (fila[c][0] >= e[0]) break; fila[i] = fila[c]; i = c; } fila[i] = e; } return t; };
    while (fila.length) { const [, n] = tira(); if (n === B) break; const i = n % w, j = n / w | 0; for (const [dx, dy, d] of V) { const x = i + dx, y = j + dy; if (x < 0 || y < 0 || x >= w || y >= h) continue; const m = y * w + x, c = g[n] + d * custo[m]; if (c < g[m] - 1e-4) { g[m] = c; veio[m] = n; poe([c + hypot(x - bx, y - by), m]); } } }
    const r = []; for (let n = B; n !== A && n >= 0; n = veio[n]) r.push([x0 + (n % w) * passo, y0 + (n / w | 0) * passo]); r.reverse(); r[r.length - 1] = b;
    const s = [a], livre = (p, q) => { const d = hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(d / (passo * .6)); for (let k = 1; k < n; k++) if (custo[at(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n)] > 1.5) return false; return true; }; // estica o fio: tira as quinas da grade
    for (let k = 0; k < r.length;) { let f = r.length - 1; while (f > k && !livre(s.at(-1), r[f])) f--; s.push(r[f]); k = f + 1; } return s.slice(1);
  };
}

/** palco: { tipo, semente, convidados, tema, vaga(p, ficha, faz) → {x,y,olha:[x,y],senta,trilha:[..],v}, mundo(x,y) → [X,Y,Z], rumo(dx,dy) → giro, area, redondos, inicio:[x,y], cena, aoMudar } */
export async function montarFesta(o) {
  const G = PROGRAMAS[o.tipo], lista = elenco(o.tipo, o.semente, o.convidados), rota = grade(o.area, o.redondos), s = sorteio(o.semente + 5), grupo = new T.Group(); o.cena.add(grupo); let pronto = 0;
  const panos = new Map(), tecido = (t, c) => (panos.has(t + c) || panos.set(t + c, pano(t, c)), panos.get(t + c));
  const gente = []; for (const p of lista) { // uma por vez, para a tela de espera não engasgar
    p.gala ??= o.tipo === 'casamento'; const a = aparencia(p, o.semente, o.tema); a.pecas = await Promise.all(a.pecas.map(async ([n, t, c]) => [n, await tecido(t, c)]));
    const c = await fazPessoa(a); c.detalhe(p.principal); grupo.add(c.grupo); c.grupo.visible = false; c.grupo.traverse(m => m.userData.gente = true);
    gente.push({ p, c, f: s.n(), x: o.inicio[0], y: o.inicio[1], giro: 0, dentro: false, faz: null, vaga: null, fio: [], andou: 0, v: 0, mistura: 1 }); o.andamento?.(++pronto / lista.length);
  }
  o.enfeita?.(gente, grupo); const doPar = n => gente.find(e => e.p.funcao === n), ele0 = doPar('noivo'), ela0 = doPar('noiva'); if (ela0) saiaCede(ela0.c); let beijo = null;
  const estado = { m: G.itens[0][0], item: null, t: 0, ritmo: 1, gente, lista };
  const muda = (e, k, imediato) => { // acha o lugar da pessoa nesta parte
    const f = fazendo(o.tipo, e.p, estado.m), n = f && f.faz + '|' + f.onde + '|' + estado.item[1]; if (n === e.faz) return; e.faz = n; const v = f && o.vaga(e.p, f, estado, e);
    if (!v) { if (!e.dentro) return; if (imediato || !o.saida) { e.dentro = false; return; } e.vaga = { x: o.saida[0] + (e.f - .5) * 3, y: o.saida[1], some: true }; e.fio = rota([e.x, e.y], [e.vaga.x, e.vaga.y]); e.fazer = 'andar'; return; }
    if (!e.dentro) { e.dentro = true; [e.x, e.y] = v.vem ?? o.inicio; e.x += v.vem ? 0 : (e.f - .5) * 1.4; e.y -= v.vem ? 0 : (k % 5) * .8; e.senta = 0; }
    e.fazer = f.faz; e.vaga = v; if (imediato) { if (!v.trilha) { e.x = v.x; e.y = v.y; } else [e.x, e.y] = v.trilha[0]; e.espera = v.espera ?? 0; e.fio = v.trilha ? v.trilha.slice(1) : []; e.giro = null; return; }
    if (v.trilha) { e.espera = v.espera ?? 0; const a = v.trilha[0], perto = hypot(e.x - a[0], e.y - a[1]) < .6; e.fio = [...(perto ? [] : rota([e.x, e.y], a)), ...v.trilha.slice(1)]; } else { e.espera = v.espera ?? 0; e.fio = hypot(e.x - v.x, e.y - v.y) < .12 ? [] : rota([e.x, e.y], [v.x, v.y]); }
  };
  const P = new T.Vector3(), alvo = new T.Vector3(), cabeca = new T.Vector3(), acha = n => gente.find(e => e.p.funcao === n);
  estado.ir = m => { estado.pulou = true; estado.m = m; estado.item = agora(o.tipo, m); gente.forEach((e, k) => muda(e, k, true)); o.aoMudar?.(estado.item, estado); };
  estado.proximo = () => { const i = G.itens.indexOf(estado.item); if (i < G.itens.length - 1) estado.ir(G.itens[i + 1][0]); };
  estado.passo = (dt, cam) => {
    const i = G.itens.indexOf(estado.item), fim = G.itens[i + 1]?.[0] ?? G.fim; estado.t += dt; if (!estado.parada) estado.m = min(G.fim - .01, estado.m + dt * (fim - estado.item[0]) / (o.dura[estado.item[1]] ?? 25)); // cada parte tem sua duração de verdade
    const novo = agora(o.tipo, estado.m), trocou = novo !== estado.item; estado.item = novo; if (trocou) o.aoMudar?.(novo, estado); const t = estado.t;
    gente.forEach((e, k) => {
      muda(e, k); const g = e.c.grupo; g.visible = false; if (!e.dentro) return; const v = e.vaga; let anda = 0;
      if (e.espera > 0) e.espera -= dt; else if (e.fio.length) {
        if (e.senta > .02) e.senta = max(0, e.senta - dt * 1.6); else { const crianca = e.p.idade < 13, vel = v.v ?? (e.fazer === 'correr' || crianca && e.fazer === 'brincar' ? 2.5 : v.trilha ? .62 : 1.15 + e.f * .25); let resta = vel * dt; anda = vel; while (resta > 0 && e.fio.length) { const [ax, ay] = e.fio[0], d = hypot(ax - e.x, ay - e.y); if (d <= resta) { e.x = ax; e.y = ay; e.fio.shift(); resta -= d; } else { const q = atan2(ax - e.x, ay - e.y); e.vira = q; e.x += (ax - e.x) / d * resta; e.y += (ay - e.y) / d * resta; resta = 0; } } }
      } else if (v.some) { e.dentro = false; return; } else if (v.ronda) { v.i = ((v.i ?? 0) + 1) % v.ronda.length; e.espera = v.pausa ?? 2 + e.f * 3; e.fio = rota([e.x, e.y], v.ronda[v.i]); }
      e.v += (anda - e.v) * min(1, dt * 7); e.andou += (anda ? anda : 0) * dt; const chegou = !e.fio.length, senta = chegou && v.senta; e.senta = min(1, max(0, (e.senta ?? 0) + (senta ? dt * 1.4 : 0))); if (e.giro === null && senta) e.senta = 1; if (!senta && chegou) e.senta = max(0, e.senta - dt * 1.6);
      const quer = !chegou && e.vira != null && !(e.espera > 0) ? e.vira : v.olha ? atan2(v.olha[0] - e.x, v.olha[1] - e.y) : e.vira ?? 0; if (e.giro === null) e.giro = quer; const dg = ((quer - e.giro + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; e.giro += dg * min(1, dt * 6);
      const [X, Y, Z] = o.mundo(e.x, e.y); g.position.set(X, Y, Z); g.rotation.y = o.rumo(sin(e.giro), Math.cos(e.giro));
      // economia: quem está fora da vista não é calculado, e quem está longe usa o corpo leve
      const dist = hypot(X - cam.position.x, Z - cam.position.z); P.set(X, Y + 1, Z).project(cam); if (dist > 4 && !o.vista?.cam2 && (P.z > 1 || Math.abs(P.x) > 1.25 || Math.abs(P.y) > 1.6)) return; g.visible = true; const cenaDele = PRINCIPAIS[estado.item[1]]?.includes(e.p.funcao); e.c.detalhe(dist < (cenaDele ? 30 : (e.p.principal ? LONGE * 2 : LONGE) * (globalThis.TEX_PESSOA === 1024 ? .5 : 1))); if (dist > 14 && !cenaDele && (k + estado.quadro) % 2) return; // quem é a cena do momento ganha tudo; o resto economiza
      const q = v.para && acha(v.para) || null, x = { f: e.f, sexo: e.p.sexo, v: e.v, anda: e.andou, assento: v.assento, k: v.k?.(estado), alcance: v.alcance, estilo: e.p.idade < 13 ? 1 : undefined, bpm: 118 };
      if (q && q !== e && q.dentro) { q.c.o.cabeca.getWorldPosition(cabeca); x.olha = alvo.copy(e.c.dentro.worldToLocal(cabeca)); } else if (v.olha && chegou && !v.solto) { const [a, b, c] = o.mundo(...v.olha); x.olha = e.c.dentro.worldToLocal(alvo.set(a, b + 1.35, c)); }
      const flor = e.p.funcao === 'noiva' && v.buque, faz = e.fazer; if (e.v > .15) toca(e.c, flor ? 'buquê' : faz === 'de braço dado' ? 'braço dado' : e.p.funcao === 'garçom' && faz === 'servir' ? 'bandeja' : v.gestoAndando ?? 'andar', t, { ...x, lado: 'R' }); else if (e.senta > 0) { toca(e.c, 'sentado', t, x); if (e.senta < 1) { const h = e.c.k * e.c.L.c2; g.position.y += (1 - e.senta) * h * .95; e.c.o.quadril.position.z += 0; } } else toca(e.c, flor ? 'buquê' : v.faz ?? faz, t, x);
    });
    if (estado.item[1] === 'beijo' && ele0 && ela0 && !ele0.fio.length && !ela0.fio.length) { // o beijo é dos dois juntos, resolvido corpo a corpo
      beijo ??= { t: 0, s: {} }; beijo.t += dt; estado.beijo = beijo; const [ax, ay, az] = o.mundo((ele0.x + ela0.x) / 2, (ele0.y + ela0.y) / 2); for (const e of [ele0, ela0]) { e.c.grupo.visible = true; e.c.detalhe(hypot(ax - cam.position.x, az - cam.position.z) < 25); }
      casal(ele0.c, ela0.c, alvo.set(ax, ay, az), o.rumo(ele0.x - ela0.x, ele0.y - ela0.y), min(beijo.t, 14.9), beijo.s);
    } else if (beijo) { beijo = null; if (ela0.c.saia) ela0.c.saia.value = 9; }
    const jaFoi = new Set(); for (const e of gente) { // abraços e vela: o encaixe é calculado para qualquer par, de qualquer altura
      if (!e.dentro || e.fio.length || jaFoi.has(e)) continue; const v = e.vaga;
      if (e.fazer === 'abraçar' && v?.para) { const q = acha(v.para); if (!q || q === e || !q.dentro || q.fio.length || jaFoi.has(q) || hypot(q.x - e.x, q.y - e.y) > 1.2 || !e.c.grupo.visible && !q.c.grupo.visible) continue; const [a, b] = e.p.altura >= q.p.altura ? [e, q] : [q, e]; e.junto = (e.junto ?? 0) + dt; jaFoi.add(e).add(q); a.c.grupo.visible = b.c.grupo.visible = true; const [X, Y, Z] = o.mundo((a.x + b.x) / 2, (a.y + b.y) / 2); abraco(a.c, b.c, alvo.set(X, Y, Z), o.rumo(a.x - b.x, a.y - b.y), e.junto, e.par ??= { dura: v.dura }); }
      else { e.junto = 0; if (e.fazer === 'soprar a vela' && v?.chama && e.c.grupo.visible) { e.sopro = (e.sopro ?? 0) + dt; const r = soprar(e.c, v.chama, e.sopro, e.vela ??= {}); if (r.apaga) v.apagou?.(); } else e.sopro = 0; }
    }
    estado.quadro = (estado.quadro ?? 0) + 1; o.cada?.(dt, estado); return estado;
  };
  estado.relogio = () => hora(estado.m); estado.ir(estado.m); return estado;
}
