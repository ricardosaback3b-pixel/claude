// Motor da carreira, depois do tutorial. Só contas e textos: sem tela, sem IA, dá para testar sozinho (testa-mercado.mjs).
// Tudo muda um estado `e` que cabe em JSON. As funções devolvem algo verdadeiro quando deu certo, e `e.aviso` traz o texto.
import { KITS, reais } from './historia.js';

const JEITOS = { // cede: quanto do espaço até o limite ele solta por vez; vezes: quantas vezes aceita conversar; bonus: chance de pagar a mais
  direto: { cede: .6, vezes: 1, bonus: .15 }, indeciso: { cede: .4, vezes: 3, bonus: .2 }, exigente: { cede: .3, vezes: 2, bonus: .3 },
  generoso: { cede: .8, vezes: 3, bonus: .6 }, pechincha: { cede: .2, vezes: 2, bonus: .05 }
};
export const PESSOAS = { // quem topa trabalhar com você; `confianca` é a sua fama a partir da qual a pessoa se interessa; salário por semana
  bia: { nome: 'Bia', papel: 'gravar', confianca: 25, talento: 68, comissao: { pede: 40, aceita: 30 }, salario: { pede: 600, aceita: 480 } },
  duda: { nome: 'Duda', papel: 'gravar', confianca: 40, talento: 78, comissao: { pede: 45, aceita: 38 }, salario: { pede: 900, aceita: 750 } },
  dandara: { nome: 'Dandara', papel: 'gravar', confianca: 55, talento: 88, comissao: { pede: 50, aceita: 42 }, salario: { pede: 1400, aceita: 1150 } },
  luan: { nome: 'Luan', papel: 'marketing', confianca: 30, talento: 75, comissao: { pede: 10, aceita: 6 }, salario: { pede: 400, aceita: 300 } }
};
const AGENDA = 5, CAIXA = 12, UNICO = /casa(mento|l)|noiv|anivers|festa|formatura/, IDEAL = [[/imove|imobi|casament|praia|evento|turis|pousada|hotel|obra/, ['drone', 'tripe']], [/./, ['tripe']]];
const HORAS = { amanhecer: 6, manha: 9, dia: 11, 'meio-dia': 12, tarde: 16, anoitecer: 18.25, 'fim de tarde': 17, 'por do sol': 17.5, noite: 20 };

const limpo = t => String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const prende = (v, a = 0, b = 100) => Math.min(b, Math.max(a, Number(v) || 0));
const redondo = v => Math.round(v / 10) * 10;
const sorte = e => (e.semente = e.semente * 16807 % 2147483647) / 2147483647;
const acha = (l, id) => l.find(x => x.id === id);
const avisa = (e, t, r = true) => { e.aviso = t; return r; };
const nota10 = n => (n / 10).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const emHoras = h => { if (typeof h === 'number') return h; const m = /(\d{1,2})\s*[h:]\s*(\d{2})?/.exec(h ?? ''); return m ? +m[1] + (+m[2] || 0) / 60 : HORAS[limpo(h)] ?? null; };

// ---------- começo ----------
// `jogo` é o estado do tutorial (historia.js): traz saldo, equipamento e o vídeo do Renato, que é o primeiro da agenda
export function novaCarreira(clientes, { semente = Math.floor(Math.random() * 2147483646) + 1, jogo } = {}) {
  const e = { versao: 1, semente: Math.floor(Math.abs(semente)) % 2147483646 + 1, dia: 1, numero: 0, saldo: jogo?.saldo ?? 1750, confianca: 5, seguidores: 40, viral: 0, kits: KITS[jogo?.kit] ? [jogo.kit] : [], propostas: [], agenda: [], contratos: [], galeria: [], posts: [], equipe: [], clientes: {}, indicados: [], feitos: 0, soma: 0, ganho: 0, aviso: '' };
  if (jogo?.valor) {
    const c = acha(clientes, 'renato') ?? { id: 'renato', nome: 'Renato', papel: 'Corretor', ramo: 'imovel', jeito: 'direto', confianca: 0, lugar: 'Edifício Maré Alta', hora: '16h40', pedido: 'Vídeo de apartamento à venda', oferta: jogo.valor, limite: jogo.valor, prazo: 1, quer: ['sala', 'varanda', 'vista'], indica: [], volta: null };
    e.agenda.push({ ...ficha(e, c), valor: jogo.valor, sinal: jogo.sinal, vence: 1 });
  }
  chegam(e, clientes, 2); return e;
}
const conhece = (e, id) => e.clientes[id] ??= { feitos: 0, livre: 0, voltou: false };

// ---------- propostas ----------
function ficha(e, c) {
  const k = conhece(e, c.id), v = k.volta && k.volta <= e.dia && !k.voltou ? c.volta : null, fama = 1 + Math.max(0, e.confianca - c.confianca) / 160 + Math.min(k.feitos, 3) * .04;
  const oferta = redondo((v?.oferta ?? c.oferta) * fama);
  return { id: ++e.numero, cliente: c.id, nome: c.nome, papel: c.papel, ramo: c.ramo, jeito: c.jeito, lugar: c.lugar, hora: c.hora, pedido: v?.pedido ?? c.pedido, quer: [...c.quer], prazo: Number(c.prazo ?? 3), oferta, limite: Math.max(oferta, redondo((v?.limite ?? c.limite) * fama)), volta: !!v, temVolta: !!c.volta, depois: Number(c.volta?.depois) || 7, indica: c.indica ?? [], indicado: e.indicados.includes(c.id), falas: c.falas ?? {}, conversas: 0, ate: e.dia + 5 };
}
function chegam(e, clientes, quantas) {
  const novas = [];
  while (quantas-- > 0 && e.propostas.length < CAIXA) {
    const ocupados = new Set([...e.propostas, ...e.agenda, ...e.contratos].map(p => p.cliente)), soltos = clientes.filter(c => !ocupados.has(c.id));
    let l = soltos.filter(c => conhece(e, c.id).livre <= e.dia && c.confianca <= e.confianca + (e.indicados.includes(c.id) ? 5 : 0));
    if (!l.length) { // sem ninguém novo: se a vida parou, volta o cliente mais simples; senão, hoje não chega nada
      if (e.propostas.length || e.agenda.length || !clientes.length) break;
      l = [...(soltos.length ? soltos : clientes)].sort((a, b) => a.confianca - b.confianca || conhece(e, a.id).livre - conhece(e, b.id).livre).slice(0, 1);
    }
    const peso = c => (e.indicados.includes(c.id) ? 3 : 1) * (conhece(e, c.id).feitos ? 1 : 2) * (1 + 3 * c.confianca / (e.confianca + 10)); // quem combina com a sua fama aparece mais
    let r = sorte(e) * l.reduce((s, c) => s + peso(c), 0); const p = ficha(e, l.find(c => (r -= peso(c)) <= 0) ?? l.at(-1)); e.propostas.push(p); novas.push(p);
  }
  return novas;
}
const conversas = p => (JEITOS[p.jeito] ?? JEITOS.direto).vezes - p.conversas;
// para a tela: nunca mostra o limite do cliente
export const propostas = e => e.propostas.map(({ limite, falas, indica, ...p }) => ({ ...p, negocia: conversas(p) > 0, aberta: Math.max(0, p.ate - e.dia) }));
export function aceitar(e, id) {
  const p = acha(e.propostas, id); if (!p) return false;
  if (!p.vezes && e.agenda.length >= AGENDA) return avisa(e, 'Sua agenda está cheia. Entregue um trabalho antes de fechar outro.', false);
  e.propostas.splice(e.propostas.indexOf(p), 1); p.valor = p.oferta;
  if (p.vezes) { e.contratos.push({ ...p, restam: p.vezes, proximo: e.dia + 1 }); return avisa(e, `Contrato fechado com ${p.nome}: ${p.vezes} vídeos de ${reais(p.valor)}, um a cada ${p.cada} dias.`); }
  p.sinal = Math.floor(p.valor / 2); p.vence = e.dia + p.prazo; e.saldo += p.sinal; e.ganho += p.sinal; e.agenda.push(p);
  return avisa(e, `Fechado por ${reais(p.valor)}. O sinal de ${reais(p.sinal)} já caiu na sua conta.`);
}
export function negociar(e, id, v) { // pedir demais nunca perde o cliente: ele sobe pouco e a proposta continua na mesa
  const p = acha(e.propostas, id), J = JEITOS[p?.jeito] ?? JEITOS.direto;
  if (!p || !Number.isInteger(v) || v <= p.oferta || conversas(p) <= 0) return false;
  if (!p.vezes && e.agenda.length >= AGENDA) return aceitar(e, id);
  p.conversas++;
  if (v <= p.limite) { p.oferta = v; aceitar(e, id); return avisa(e, `${p.nome} aceitou ${reais(v)}. ${e.aviso}`); }
  const antes = p.oferta; p.oferta = Math.min(p.limite, Math.max(antes, redondo(antes + (p.limite - antes) * J.cede)));
  return avisa(e, `${p.nome} não paga ${reais(v)}${p.oferta > antes ? `, mas subiu para ${reais(p.oferta)}` : `. Continua em ${reais(p.oferta)}`}.${conversas(p) > 0 ? '' : ' É o valor final.'}`);
}
export function recusar(e, id) { // sem castigo: o cliente só some por uns dias
  const p = acha(e.propostas, id); if (!p) return false;
  e.propostas.splice(e.propostas.indexOf(p), 1); conhece(e, p.cliente).livre = e.dia + 6; return avisa(e, `Você recusou o pedido de ${p.nome}.`);
}

// ---------- entrega ----------
// gravacao: { cenas:[as de `quer` que foram feitas], hora:'16h40' ou 16.7, kits:['tripe'], estabilidade:0..1, edicao:'auto'|'manual', corte:0..1 (só na manual) }
export function avaliar(p, g, kits = Object.keys(KITS)) {
  const feitas = p.quer.filter(q => g.cenas?.includes(q)), quer = emHoras(p.hora), foi = emHoras(g.hora), ideal = IDEAL.find(([r]) => r.test(limpo(p.ramo)))[1];
  const longe = quer == null ? 0 : foi == null ? 4 : Math.min(Math.abs(quer - foi), 24 - Math.abs(quer - foi)), levou = ideal.filter(k => kits.includes(k) && g.kits?.includes(k)).length;
  const partes = { cenas: 52 * (p.quer.length ? feitas.length / p.quer.length : 1), hora: 14 * prende(1 - (longe - .75) / 3.25, 0, 1), equipamento: 6 + 6 * levou / ideal.length, estabilidade: 16 * prende(g.estabilidade, 0, 1) };
  const edicao = g.edicao === 'manual' ? 6 * prende(g.corte ?? .5, 0, 1) : 2; // a automática fica só um pouco abaixo de um corte manual caprichado
  return { nota: feitas.length || !p.quer.length ? Math.round(prende(partes.cenas + partes.hora + partes.equipamento + partes.estabilidade + edicao)) : 0, feitas, partes: { ...partes, edicao } };
}
export function entregar(e, id, gravacao) {
  const p = acha(e.agenda, id); if (!p || p.com) return false;
  return fechar(e, p, avaliar(p, gravacao ?? {}, e.kits), 1);
}
function fechar(e, p, { nota, feitas, partes }, meu) { // meu: 1 se foi você, menos se foi alguém da equipe
  const atraso = Math.min(15, Math.max(0, e.dia - p.vence) * 3); nota = Math.max(0, nota - atraso);
  e.agenda.splice(e.agenda.indexOf(p), 1); e.feitos++; e.soma += nota;
  const k = conhece(e, p.cliente), J = JEITOS[p.jeito] ?? JEITOS.direto, resto = p.valor - p.sinal, antes = e.confianca;
  const bonus = nota >= 88 && sorte(e) < J.bonus ? redondo(p.valor * (.1 + sorte(e) * .15)) : 0;
  e.saldo += resto + bonus; e.ganho += resto + bonus;
  // trabalho bem feito sobe até 3; perto do topo sobe mais devagar; trabalho ruim desce no máximo 1
  e.confianca = Math.round(prende(e.confianca + (nota >= 45 ? (.4 + 2.6 * (nota - 45) / 55) * meu * (1 - e.confianca / 130) : -1)) * 100) / 100;
  k.feitos++; if (p.volta) k.voltou = true;
  k.livre = e.dia + (nota < 45 ? 25 : UNICO.test(limpo(p.ramo)) ? 21 : 14); if (nota >= 45 && p.temVolta) k.volta ??= e.dia + p.depois;
  const indicou = nota >= 70 ? p.indica.filter(i => !e.indicados.includes(i)) : []; e.indicados.push(...indicou);
  const c = p.contrato && acha(e.contratos, p.contrato); let contrato = null;
  if (c && nota < 45) e.contratos.splice(e.contratos.indexOf(c), 1);
  else if (!p.contrato && nota >= 80 && !UNICO.test(limpo(p.ramo)) && e.propostas.length < CAIXA && sorte(e) < .3) { // gostou tanto que quer vídeo sempre
    contrato = { ...p, id: ++e.numero, pedido: `Contrato: ${p.pedido}`, vezes: 4, cada: 7, oferta: redondo(p.valor * .9), limite: redondo(p.valor * 1.05), conversas: 0, ate: e.dia + 5, volta: false };
    for (const x of ['valor', 'sinal', 'vence', 'com', 'pronto']) delete contrato[x]; e.propostas.push(contrato);
  }
  const foto = { id: p.id, dia: e.dia, nome: p.nome, ramo: p.ramo, lugar: p.lugar, pedido: p.pedido, nota, fotos: feitas, postado: false }; e.galeria.push(foto);
  for (const m of e.equipe) if (m.papel === 'marketing' && m.acordo === 'comissao') paga(e, m, p.valor);
  const fala = p.falas[nota >= 80 ? 'amou' : nota >= 45 ? 'ok' : 'fraco'] ?? '';
  avisa(e, `${p.nome} deu nota ${nota10(nota)} e pagou ${reais(resto)}${bonus ? `, mais ${reais(bonus)} de bônus` : ''}.${contrato ? ' Quer fechar um contrato com você.' : ''}`);
  return { nota, partes, atraso, recebeu: resto, bonus, confianca: Math.round((e.confianca - antes) * 100) / 100, fala, indicou, contrato: contrato?.id ?? null, galeria: foto.id };
}

// ---------- Instagram do jogo ----------
export function postar(e, id, talento = 100) {
  const f = acha(e.galeria, id); if (!f || f.postado) return false; f.postado = true;
  const forca = f.nota / 100 * (.6 + talento / 250), viral = f.nota >= 60 && sorte(e) < .02 + .08 * (f.nota - 60) / 40;
  const novos = Math.round((4 + e.seguidores * .015) * forca * (.6 + sorte(e) * .8) + (viral ? 400 + e.seguidores * .12 : 0)), post = { id, dia: e.dia, seguidores: novos, vistas: Math.round((e.seguidores * .5 + 60) * (.7 + sorte(e)) * (viral ? 60 : 1)), viral };
  e.seguidores += novos; e.posts.push(post); if (viral) e.viral = 3;
  avisa(e, viral ? `Seu vídeo viralizou: ${post.vistas.toLocaleString('pt-BR')} visualizações. Prepare-se para as mensagens.` : `Vídeo postado. Você ganhou ${novos} seguidores.`); return post;
}

// ---------- equipamento e equipe ----------
export function comprar(e, id) {
  if (!(KITS[id]?.preco <= e.saldo) || e.kits.includes(id)) return false;
  e.saldo -= KITS[id].preco; e.kits.push(id); return avisa(e, `${KITS[id].nome} comprado.`);
}
export const candidatos = e => Object.entries(PESSOAS).filter(([id, p]) => p.confianca <= e.confianca && !acha(e.equipe, id)).map(([id, { nome, papel, talento, comissao, salario }]) => ({ id, nome, papel, talento, comissao: comissao.pede, salario: salario.pede }));
export function contratar(e, id, acordo, valor) { // acordo: 'comissao' (% de cada trabalho) ou 'salario' (reais por semana); sem valor, paga o que a pessoa pede
  const p = Object.hasOwn(PESSOAS, id) && PESSOAS[id], a = p && ['comissao', 'salario'].includes(acordo) && p[acordo]; if (!a || p.confianca > e.confianca || acha(e.equipe, id)) return false;
  valor ??= a.pede; const diz = v => acordo === 'salario' ? `${reais(v)} por semana` : `${v}% de cada trabalho`;
  if (!(valor >= a.aceita)) return avisa(e, `${p.nome} não topa ${diz(valor)}. Aceita ${diz(Math.round((a.pede + a.aceita) / 2))}.`, false);
  if (acordo === 'comissao' && valor > 100) return false;
  e.equipe.push({ id, nome: p.nome, papel: p.papel, talento: p.talento, acordo, valor, paga: e.dia + 7 }); return avisa(e, `${p.nome} entrou para a equipe por ${diz(valor)}.`);
}
export function dispensar(e, id) {
  const m = acha(e.equipe, id); if (!m || e.agenda.some(p => p.com === id)) return false;
  e.equipe.splice(e.equipe.indexOf(m), 1); return avisa(e, `${m.nome} saiu da equipe.`);
}
export function mandar(e, trabalho, id) { // alguém da equipe grava no seu lugar e entrega no dia seguinte
  const p = acha(e.agenda, trabalho), m = acha(e.equipe, id); if (!p || p.com || m?.papel !== 'gravar' || e.agenda.some(x => x.com === id)) return false;
  p.com = id; p.pronto = e.dia + 1; return avisa(e, `${m.nome} vai gravar para ${p.nome}. Fica pronto amanhã.`);
}
const paga = (e, m, valor) => { const v = Math.min(e.saldo, Math.round(valor * m.valor / 100)); e.saldo -= v; return v; };

// ---------- passar o dia ----------
export function passarDia(e, clientes) { // devolve as novidades, em texto
  const n = []; e.dia++;
  for (const p of e.agenda.filter(p => p.com && p.pronto <= e.dia)) {
    const m = acha(e.equipe, p.com), r = fechar(e, p, { nota: Math.round(prende(m.talento - 8 + sorte(e) * 16)), feitas: p.quer, partes: null }, .6), v = m.acordo === 'comissao' ? paga(e, m, p.valor) : 0;
    n.push(`${m.nome} entregou o trabalho de ${p.nome} com nota ${nota10(r.nota)}.${v ? ` Comissão: ${reais(v)}.` : ''}`);
  }
  for (const m of e.equipe) if (m.acordo === 'salario' && m.paga <= e.dia) {
    if (e.saldo >= m.valor) { e.saldo -= m.valor; m.paga = e.dia + 7; n.push(`Você pagou ${reais(m.valor)} para ${m.nome}.`); }
    else { m.acordo = 'comissao'; m.valor = PESSOAS[m.id].comissao.pede; n.push(`Faltou dinheiro para o salário. ${m.nome} passa a ganhar ${m.valor}% de cada trabalho.`); } // o saldo nunca fica negativo
  }
  const luan = e.equipe.find(m => m.papel === 'marketing'), melhor = luan && e.galeria.filter(f => !f.postado).sort((a, b) => b.nota - a.nota)[0];
  if (melhor) { postar(e, melhor.id, luan.talento); n.push(`${luan.nome} postou o vídeo de ${melhor.nome}. ${e.aviso}`); }
  for (const c of e.contratos) if (c.proximo <= e.dia) { // entra na agenda mesmo cheia: já estava combinado
    const { restam, proximo, vezes, cada, ...p } = c, id = ++e.numero; e.agenda.push({ ...p, id, contrato: c.id, sinal: 0, vence: e.dia + 5 }); c.restam--; c.proximo += cada; n.push(`Vídeo do contrato com ${c.nome} entrou na agenda.`);
  }
  e.contratos = e.contratos.filter(c => c.restam > 0);
  e.propostas = e.propostas.filter(p => p.ate >= e.dia || (conhece(e, p.cliente).livre = e.dia + 4, false));
  const ritmo = .45 + e.confianca / 90 + Math.min(.8, Math.log10(1 + e.seguidores / 100) * .35), quantas = Math.floor(ritmo + sorte(e)) + (e.viral > 0 ? 4 : 0); if (e.viral > 0) e.viral--;
  const novas = chegam(e, clientes, Math.max(quantas, e.propostas.length + e.agenda.length ? 0 : 1)); // de mãos vazias, sempre chega uma
  if (novas.length) n.push(novas.length > 1 ? `${novas.length} propostas novas.` : `Proposta nova de ${novas[0].nome}.`);
  return n;
}

export function resumo(e) {
  const c = e.confianca, fama = c < 12 ? 'Quase ninguém conhece você' : c < 25 ? 'Alguns clientes já indicam você' : c < 45 ? 'Seu nome circula na cidade' : c < 70 ? 'Você é um dos mais procurados' : 'Todo mundo quer gravar com você';
  return { dia: e.dia, semana: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'][(e.dia - 1) % 7], saldo: e.saldo, confianca: Math.round(c), fama, seguidores: e.seguidores, feitos: e.feitos, media: e.feitos ? Math.round(e.soma / e.feitos) : null, ganho: e.ganho, propostas: e.propostas.length, agenda: e.agenda.length, contratos: e.contratos.length, equipe: e.equipe.length };
}
