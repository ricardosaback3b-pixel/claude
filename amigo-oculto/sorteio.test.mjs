import assert from 'node:assert/strict';
import { montarPesos, sortear, codificar, decodificar, telefone } from './sorteio.js';

const gente = (n) => Array.from({ length: n }, (_, id) => ({ id }));
const valido = (t, pesos) => new Set(t).size === pesos.length && t.every((j, i) => pesos[i][j] > 0);

// Ninguém tira a si mesmo, ninguém fica de fora, e "não pode" nunca acontece.
for (const n of [3, 4, 10, 60]) {
  const pesos = montarPesos(gente(n), n > 3 ? [{ a: 0, b: 1, tipo: 'nunca', dois: true }] : []);
  for (let k = 0; k < 300; k++) assert(valido(sortear(pesos), pesos));
}

// Sem regra a chance é igual para todos; "menos" cai para cerca de um quarto.
const contar = (regras) => {
  const pesos = montarPesos(gente(6), regras);
  const c = Array(6).fill(0);
  for (let k = 0; k < 40000; k++) c[sortear(pesos)[0]]++;
  return c.map((v) => v / 40000);
};
const normal = contar([]);
assert(normal.slice(1).every((p) => Math.abs(p - 0.2) < 0.015), String(normal));
const menos = contar([{ a: 0, b: 1, tipo: 'menos', dois: false }]);
assert(Math.abs(menos[1] / menos[2] - 0.25) < 0.04, String(menos));
console.log('chance normal', normal[1].toFixed(3), '| com menos chance', menos[1].toFixed(3));

// Impossível é detectado; regras pesadas ainda acham solução.
const so = [1, 2, 3].map((b) => ({ a: 0, b, tipo: 'nunca', dois: false }));
assert.equal(sortear(montarPesos(gente(4), so)), null);
const pesado = [];
for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) if (a !== b && b !== (a + 1) % 12) pesado.push({ a, b, tipo: 'nunca', dois: false });
assert(sortear(montarPesos(gente(12), pesado)).every((j, i) => j === (i + 1) % 12));

// Link: ida e volta com acento, e lixo rejeitado.
const d = ['João', 'Conceição 🎁', 'Família', '2026-12-31', '50', 'Olá'];
assert.equal(decodificar(codificar(d)).para, d[1]);
for (const ruim of ['', 'abc', '%%%', codificar({}), codificar(['a']), codificar(['a', 'b', '', '', '', 'x'.repeat(201)])]) assert.equal(decodificar(ruim), null);

assert.equal(telefone('(11) 98765-4321'), '5511987654321');
assert.equal(telefone('+351 912 345 678'), '351912345678');
assert.equal(telefone(''), '');
assert.equal(telefone('9876'), null);
console.log('ok');
