// Confere clientes.js: node confere-clientes.mjs
import assert from 'node:assert/strict';
import { CLIENTES as C } from '../take-one/clientes.js';
import { novoJogo } from '../take-one/historia.js';

const um = (v, lista, m) => assert(lista.includes(v), `${m}: ${v}`), texto = (v, m) => assert(typeof v === 'string' && v.trim() === v && v.length > 2, m);
const campos = (o, lista, m) => assert.deepEqual(Object.keys(o).sort(), lista.split(' ').sort(), m), inteiro = (v, min, m) => assert(Number.isInteger(v) && v >= min, m);
const preco = (o, m) => { for (const v of [o.oferta, o.limite]) { inteiro(v, 50, m); assert(v % 50 === 0, `${m}: preço fora de 50`); } assert(o.limite >= o.oferta, `${m}: limite menor que a oferta`); };
const por = new Map(C.map(c => [c.id, c]));

assert.equal(C.length, 16); assert.equal(por.size, 16, 'id repetido');
for (const c of C) {
  const m = c.id;
  campos(c, 'id nome papel ramo jeito confianca lugar hora pedido oferta limite prazo quer indica volta falas', m);
  for (const k of ['id', 'nome', 'papel', 'lugar', 'pedido']) texto(c[k], `${m}.${k}`);
  um(c.ramo, ['imovel', 'restaurante', 'festa', 'casamento', 'comercio'], m); um(c.jeito, ['direto', 'indeciso', 'exigente', 'generoso', 'pechincha'], m); um(c.hora, ['amanhecer', 'dia', 'tarde', 'anoitecer', 'noite'], m);
  inteiro(c.confianca, 0, m); assert(c.confianca <= 100, m); inteiro(c.prazo, 0, m); preco(c, m);
  assert(c.quer.length >= 2 && c.quer.length <= 3, `${m}: 2 a 3 cenas`); c.quer.forEach(t => texto(t, m));
  assert.equal(new Set(c.indica).size, c.indica.length, m); for (const id of c.indica) assert(por.has(id) && id !== m, `${m} indica ${id}`);
  if (c.volta !== null) { campos(c.volta, 'depois pedido oferta limite', m); inteiro(c.volta.depois, 1, m); texto(c.volta.pedido, m); preco(c.volta, `${m}.volta`); }
  campos(c.falas, 'aceitou subiu recusou amou ok fraco', m); for (const [k, t] of Object.entries(c.falas)) { texto(t, `${m}.${k}`); assert(t.length <= 110, `${m}.${k}: fala longa (${t.length})`); }
}
// Renato tem os números de historia.js (lá o limite é sorteado)
const r = C[0]; assert.equal(r.id, 'renato'); assert.equal(r.confianca, 0); assert.equal(r.oferta, novoJogo(0).oferta); assert.equal(r.limite, novoJogo(0).limite);
// casamento só mais para a frente
for (const c of C) if (c.ramo === 'casamento') assert(c.confianca >= 50, `${c.id}: casamento cedo demais`);
// alcançável por indicação: alguém que aparece antes, e que também é alcançável, indica este cliente
const chega = new Set(C.filter(c => !c.confianca).map(c => c.id));
for (const c of [...C].sort((a, b) => a.confianca - b.confianca)) if (C.some(x => chega.has(x.id) && x.confianca < c.confianca && x.indica.includes(c.id))) chega.add(c.id);
assert.deepEqual(C.filter(c => !chega.has(c.id)).map(c => c.id), [], 'ninguém indica');
// alcançável por confiança: só com trabalhos "ok" (+4 cada, valor sugerido) a carreira chega ao último cliente
let conf = 0, feitos = new Set(), voltas = 0, novo = true;
const GANHO = 4;
while (novo) {
  novo = false;
  for (const c of C) if (!feitos.has(c.id) && c.confianca <= conf) { feitos.add(c.id); conf += GANHO; novo = true; }
  if (!novo && feitos.size < C.length && voltas < C.filter(c => c.volta && feitos.has(c.id)).length) { voltas++; conf += GANHO; novo = true; }
}
assert.equal(feitos.size, C.length, `a carreira trava com confiança ${conf}`);
console.log(`ok: ${C.length} clientes, ${voltas} retornos bastam para chegar ao último`);
