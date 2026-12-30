// node testa-mercado.mjs [caminho de outro clientes.js]
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as M from '../take-one/mercado.js';

const RAMOS = [['imovel', 0, 350], ['restaurante', 3, 400], ['loja', 6, 450], ['academia', 10, 550], ['pousada', 15, 750], ['aniversario', 20, 1000], ['evento', 28, 1500], ['casamento', 55, 3500]], JEITOS = ['direto', 'indeciso', 'exigente', 'generoso', 'pechincha'];
const FALSOS = RAMOS.flatMap(([ramo, conf, v], r) => [0, 1, 2].map(i => ({ id: ramo + i, nome: `${ramo} ${i}`, papel: 'Dono', ramo, jeito: JEITOS[(r + i) % 5], confianca: conf + i * 2, lugar: 'Centro', hora: '16h40', pedido: `Vídeo de ${ramo}`, oferta: v, limite: v * 1.3, prazo: 3, quer: ['a', 'b', 'c', 'd'], indica: r < 7 ? [RAMOS[r + 1][0] + i] : [], volta: i ? null : { depois: 7, pedido: 'Mais um', oferta: v * 1.2, limite: v * 1.5 }, falas: { aceitou: '', subiu: '', recusou: '', amou: 'Amei', ok: 'Ok', fraco: 'Fraco' } })));
const copia = x => JSON.parse(JSON.stringify(x)), perfeita = p => ({ cenas: p.quer, hora: p.hora, kits: ['tripe', 'drone'], estabilidade: 1, edicao: 'manual', corte: 1 });

function unidades(C) {
  const jogo = { saldo: 800, kit: 'tripe', valor: 700, sinal: 350 }, e = M.novaCarreira(C, { semente: 7, jogo });
  assert.equal(e.agenda.length, 1); assert.equal(e.propostas.length, 2); assert.deepEqual(copia(e), e);
  assert.deepEqual(M.novaCarreira(C, { semente: 7, jogo }), e); // mesma semente, mesma carreira
  assert(M.propostas(e).every(p => !('limite' in p)));
  // negociar: pedir demais nunca perde o cliente, nunca passa do limite e acaba
  let x = copia(e), p = x.propostas[0], tentou = 0; p.jeito = 'indeciso'; p.oferta = 400; p.limite = 600;
  while (M.negociar(x, p.id, 5000)) { assert(x.propostas.includes(p) && p.oferta <= p.limite); tentou++; }
  assert.equal(tentou, 3); assert(p.oferta > 400); assert(!M.negociar(x, p.id, NaN)); assert(!M.negociar(x, p.id, 1));
  const saldo = x.saldo; assert(M.aceitar(x, p.id)); assert.equal(x.saldo, saldo + Math.floor(p.valor / 2)); assert(!M.aceitar(x, p.id));
  x = copia(e); p = x.propostas[0]; assert(M.negociar(x, p.id, p.limite > p.oferta ? p.limite : p.oferta + 10) || p.limite === p.oferta);
  x = copia(e); assert(M.recusar(x, x.propostas[0].id)); assert.equal(x.propostas.length, 1);
  // nota: cada coisa gravada conta, e a edição rápida pesa pouco
  p = { ...e.agenda[0], hora: '16h40' }; const g = perfeita(p), nota = m => M.avaliar(p, { ...g, ...m }).nota;
  assert.equal(nota({}), 100); assert(nota({ hora: '9h' }) < 90); assert(nota({ kits: [] }) < 100); assert(nota({ estabilidade: 0 }) < 85); assert(nota({ cenas: p.quer.slice(1) }) < 90); assert.equal(nota({ cenas: [] }), 0);
  assert(nota({ edicao: 'auto' }) >= 95 && nota({ edicao: 'auto' }) < 100); assert.equal(M.avaliar(p, {}).nota, 0); assert.equal(M.avaliar(p, g, []).nota, 94);
  assert.equal(M.emHoras('16h30'), 16.5); assert.equal(M.emHoras('8h'), 8); assert.equal(M.emHoras('Manhã'), 9);
  // entrega, galeria e Instagram
  x = copia(e); const s0 = x.saldo, r = M.entregar(x, x.agenda[0].id, g); assert.equal(r.nota, 97); assert.equal(x.saldo, s0 + 350 + r.bonus); assert(r.confianca > 0); assert(M.postar(x, r.galeria)); assert(!M.postar(x, r.galeria)); assert(x.seguidores > 40);
  assert(!M.entregar(x, 999, g));
  x = copia(e); assert(M.entregar(x, x.agenda[0].id, { cenas: [] }).confianca < 0); assert(x.confianca >= 0);
  // viral lota as mensagens
  x = copia(e); x.confianca = 60; x.viral = 1; const antes = x.propostas.length; M.passarDia(x, C); assert(x.propostas.length >= antes + 4);
  // contrato: aceitar, repetir e acabar
  x = copia(e); x.agenda = []; const q = x.propostas[0]; Object.assign(q, { vezes: 4, cada: 7 }); assert(M.aceitar(x, q.id)); let videos = 0;
  for (let d = 0; d < 40; d++) { M.passarDia(x, C); for (const t of x.agenda.filter(t => t.contrato)) { videos++; assert(M.entregar(x, t.id, perfeita(t))); } } assert.equal(videos, 4); assert.equal(x.contratos.length, 0);
  // equipe: grava sozinha, e sem dinheiro o salário vira comissão
  x = copia(e); assert(!M.contratar(x, 'bia', 'salario')); x.confianca = 50; assert(!M.contratar(x, 'bia', 'comissao', 5)); assert(!M.contratar(x, 'toString', 'salario')); assert(M.contratar(x, 'bia', 'salario', 500)); assert(M.contratar(x, 'luan', 'comissao'));
  assert(M.mandar(x, x.agenda[0].id, 'bia')); assert(!M.entregar(x, x.agenda[0].id, g)); M.passarDia(x, C); assert.equal(x.feitos, 1); assert(x.galeria[0].postado);
  x.saldo = 0; for (let d = 0; d < 7; d++) M.passarDia(x, C); assert.equal(x.equipe[0].acordo, 'comissao'); assert(x.saldo >= 0); assert(M.dispensar(x, 'bia'));
  // comprar só com dinheiro; recusar tudo por 200 dias nunca trava; clientes demais na agenda só avisa
  x = copia(e); x.saldo = 0; assert(!M.comprar(x, 'drone')); x.saldo = 1990; assert(M.comprar(x, 'drone')); assert.equal(x.saldo, 0); assert(!M.comprar(x, 'nada'));
  x.agenda = []; for (let d = 0; d < 200; d++) { for (const t of [...x.propostas]) M.recusar(x, t.id); M.passarDia(x, C); assert(x.propostas.length, 'sem proposta no dia ' + x.dia); }
}

const JOGADORES = { // cenas feitas, erro de hora, firmeza, corte manual, quanto negocia, trabalhos por dia
  bom: { cenas: .97, erro: .8, firme: .9, corte: .9, negocia: .8 }, médio: { cenas: .8, erro: 2, firme: .6, corte: null, negocia: .5 }, ruim: { cenas: .5, erro: 4, firme: .3, corte: null, negocia: .2 }
};
function carreira(C, J, semente) {
  const e = M.novaCarreira(C, { semente, jogo: { saldo: 850, kit: 'tripe', valor: 700, sinal: 350 } }), h = { casou: null, antes: null, parado: 0, viral: 0, marcos: {} };
  let s = semente * 7919 % 2147483646 + 1; const acaso = () => (s = s * 48271 % 2147483647) / 2147483647, ver = () => { if (!h.casou && e.propostas.some(p => /casament/.test(p.ramo))) { h.casou = e.dia; h.antes = e.feitos; } };
  for (; e.dia <= 120;) {
    ver();
    for (const p of [...e.propostas].sort((a, b) => b.oferta - a.oferta)) { if (e.agenda.length >= 3) break; if (acaso() < J.negocia) M.negociar(e, p.id, Math.round(p.oferta * 1.2 / 10) * 10); if (e.propostas.includes(p)) M.aceitar(e, p.id); }
    const t = e.agenda.find(p => !p.com);
    if (t) {
      const r = M.entregar(e, t.id, { cenas: t.quer.filter(() => acaso() < J.cenas), hora: (M.emHoras(t.hora) ?? 15) + (acaso() * 2 - 1) * J.erro, kits: e.kits, estabilidade: J.firme + acaso() * .2 - .1, edicao: J.corte ? 'manual' : 'auto', corte: J.corte });
      if (M.postar(e, r.galeria).viral) h.viral++; if (!e.kits.includes('drone') && e.saldo > 3000) M.comprar(e, 'drone');
    } else h.parado++;
    if (h.casou === null) ver(); M.passarDia(e, C); assert(e.saldo >= 0 && Number.isFinite(e.saldo)); assert(e.propostas.length || e.agenda.length, 'travou');
    if ([10, 30, 60, 120].includes(e.dia)) h.marcos[e.dia] = { conf: e.confianca, ganho: e.ganho };
  }
  assert.deepEqual(copia(e), e); return { ...h, e };
}
function simular(C, titulo) {
  const med = l => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)], linhas = {}, bruto = {};
  for (const [nome, J] of Object.entries(JOGADORES)) {
    const l = Array.from({ length: 200 }, (_, i) => carreira(C, J, i + 1)), c = l.filter(x => x.casou), d = c.map(x => x.casou).sort((a, b) => a - b), q = f => d[Math.floor(d.length * f)] ?? '-', m = (dia, k) => Math.round(med(l.map(x => x.marcos[dia][k])));
    bruto[nome] = { min: Math.min(...c.map(x => x.antes)), dia: med(d), l };
    linhas[nome] = { nota: med(l.map(x => M.resumo(x.e).media)), feitos: med(l.map(x => x.e.feitos)), 'conf 10/30/60/120': [10, 30, 60, 120].map(k => m(k, 'conf')).join(' / '), 'ganho 30/60/120': [30, 60, 120].map(k => m(k, 'ganho')).join(' / '), 'casamento dia (10%/meio/90%)': `${q(.1)} / ${q(.5)} / ${q(.9)}`, 'viu casamento': `${c.length / 2}%`, 'mín. trabalhos antes': c.length ? bruto[nome].min : '-', seguidores: med(l.map(x => x.e.seguidores)), virais: med(l.map(x => x.viral)), parado: med(l.map(x => x.parado)) };
  }
  console.log('\n' + titulo); for (const [n, x] of Object.entries(linhas)) console.log(n.padEnd(6), Object.entries(x).map(([k, v]) => `${k}: ${v}`).join(' | '));
  for (const n in bruto) assert(!(bruto[n].min < 10), `casamento cedo demais (${n}: ${bruto[n].min})`);
  assert(bruto.médio.dia >= 25 && bruto.médio.dia <= 45, `casamento do médio no dia ${bruto.médio.dia}`);
  assert(bruto.bom.dia < bruto.médio.dia); assert(med(bruto.ruim.l.map(x => x.e.confianca)) > 8);
}
const outro = resolve(process.argv[2] ?? new URL('./clientes.js', import.meta.url).pathname), listas = [['clientes de mentira', FALSOS]];
if (existsSync(outro)) listas.push([outro, (await import(pathToFileURL(outro))).CLIENTES]); else if (process.argv[2]) throw new Error('não achei ' + outro);
for (const [t, C] of listas) { unidades(C); simular(C, t); }
console.log('\nmercado ok');
