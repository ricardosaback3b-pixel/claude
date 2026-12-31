// O começo da história no quarto: tutorial, computador (proposta e loja) e saída para o trabalho
import * as H from './historia.js';
import * as SOM from './som.js';
import { motor } from './inicio.js';
import { carregar } from './quarto.js';
import * as M from './mercado.js';
import * as E from './estudio.js';
import * as EM from './empresa.js';
import { apagar } from './fitas.js';

const $ = id => document.getElementById(id), tela = $('jogo'), espera = ms => new Promise(f => setTimeout(f, ms)), toque = matchMedia('(pointer:coarse)').matches;
const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto != null) e.textContent = texto; return e; };
let q, j, c, salvar, voltar, alvo, noPc = false, aba = 'proposta', valor = 0, ocupado = false;

// ---------- cartela preta entre as cenas ----------
async function cartela(titulo, texto, botoes = []) {
  $('cartela-t').textContent = titulo; $('cartela-p').textContent = texto; $('cartela-b').replaceChildren(...botoes.map(([t, f]) => { const b = el('button', '', t); b.type = 'button'; b.onclick = f; return b; }));
  $('cartela').classList.add('vista'); await espera(520);
}
const abrirCena = () => $('cartela').classList.remove('vista');

// ---------- tutorial: diz o que fazer e marca onde ----------
const TUTORIAL = {
  olhar: [toque ? 'Arraste o dedo pela tela para olhar em volta.' : 'Clique na tela e mova o mouse para olhar em volta.', null],
  pc: [toque ? 'Toque no quadrado para usar o computador. O botão redondo faz andar.' : 'Olhe para o quadrado e clique para usar o computador. Para andar, use W A S D.', 'computador'],
  loja: ['Seu sinal caiu. Volte ao computador e escolha o equipamento.', 'computador'],
  entrega: ['Seu equipamento chegou. Clique no quadrado para pegar.', 'equipamento'],
  sair: ['Tudo pronto. Saia pela porta para ir ao trabalho.', 'porta'],
  ir: ['Trabalho fechado. Saia pela porta para ir gravar.', 'porta'],
  editar: ['Agora volte ao computador para editar o vídeo.', 'computador'],
  celular: [toque ? 'Chegou mensagem. Toque no celular, no alto da tela.' : 'Chegou mensagem. Aperte F para olhar o celular.', 'computador'],
  livre: ['', 'computador']
};
if (toque) TUTORIAL.entrega[0] = 'Seu equipamento chegou. Toque no quadrado para pegar.';
const deHoje = () => j.trabalhos.find(t => t.estado === 'fechado' && !t.quem && t.quando <= j.dia); // o trabalho marcado para hoje
function passo() {
  const n = !j.olhou ? 'olhar' : j.v === 2 ? deHoje() ? 'ir' : j.guia === 'editar' && j.trabalhos.some(t => t.estado === 'gravado') ? 'editar' : j.guia === 'celular' ? 'celular' : 'livre' : { entrega: 'entrega', sair: 'sair', loja: 'loja' }[j.etapa] ?? 'pc'; [, alvo] = TUTORIAL[n]; $('dica-jogo').textContent = TUTORIAL[n][0];
  $('dica-jogo').classList.remove('entra'); $('dica-jogo').offsetWidth; $('dica-jogo').classList.add('entra');
}
function marcar() { // a cada quadro: o quadrado acompanha o objeto, ou vira seta na borda
  if (!j.olhou && q.girado > .45 && !noPc) { j.olhou = true; salvar(); passo(); }
  SOM.quadro(.016, q.cam);
  const m = $('marca'); if (!alvo || noPc || ocupado) return m.hidden = true;
  m.hidden = false; const p = q.naTela(alvo), l = Math.max(64, Math.min(p.lado, innerHeight * .7, innerWidth * .8)), b = 46, x = Math.min(innerWidth - b, Math.max(b, p.x)), y = Math.min(innerHeight - b, Math.max(b, p.y)), fora = x !== p.x || y !== p.y;
  m.classList.toggle('fora', fora); m.style.width = m.style.height = (fora ? 56 : l) + 'px'; m.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; m.style.setProperty('--seta', Math.atan2(p.y - innerHeight / 2, p.x - innerWidth / 2) + 'rad');
}
$('marca').onclick = async () => {
  if (ocupado || !alvo) return; const n = alvo, { PONTOS } = await import('./quarto.js'), P = PONTOS[n]; if (ocupado) return; if (n === 'porta') setTimeout(() => { SOM.toca('trinco'); SOM.toca('porta', { vol: .8 }); }, 500);
  if ($('marca').classList.contains('fora')) { ocupado = true; q.soltar(false); await q.ir([q.eu.x, q.eu.y, q.eu.z], P.p, .7); q.soltar(true); ocupado = false; return; }
  ocupado = true; q.soltar(false); await q.ir(P.de, P.p);
  if (n === 'computador') { noPc = true; ocupado = false; if (j.v === 2) E.irPara(j.trabalhos.some(t => t.estado === 'gravado') ? 'edicao' : 'trabalhos'); aba = j.etapa === 'loja' ? 'loja' : 'proposta'; return abrirPc(); }
  if (n === 'equipamento') { SOM.toca('pegar'); H.pegar(j); q.equipar(null); salvar(); atualizar(); passo(); await q.ir([-.2, 1.6, .5], PONTOS.porta.p, 1); q.soltar(true); ocupado = false; return; }
  if (j.v === 2) return irGravar(deHoje()); H.sair(j); await mundo(); salvar(); await irGravar(deHoje());
};
async function mundo() { // o tutorial acaba na porta; daí em diante a carreira anda sozinha
  M.abrirMundo(j); if (!j.historico.length && !j.trabalhos.length) { j.trabalhos.push(M.primeiro(j)); j.guia = 'editar'; } }
const LUGARES = { infantil: ['Festa de aniversário', 'As crianças chegam às 15h30. O parabéns é às 17h06.'], adulto: ['Festa de aniversário', 'Os convidados chegam às 19h. O parabéns é às 21h06.'], casa: ['Casa de frente para o mar', 'Fim de tarde, com piscina e jardim.'], imovel: ['Edifício Maré Alta', 'Fim de tarde, décimo segundo andar.'], orla: ['Calçadão', 'Fim de tarde na orla.'], casamento: ['Casamento na praia', 'Os convidados chegam às 16h30. A noiva entra às 17h14.'] };
const DICA = { infantil: 'A festa tem hora. Fique perto da mesa no parabéns, na vela e no abraço.', adulto: 'A festa tem hora. Fique perto da mesa no parabéns, na vela e no abraço.', casa: 'Grave cada cômodo, a piscina e a fachada. Ação faz o corretor andar pela rota.', imovel: 'Grave cada cômodo da lista. Ação faz o corretor andar pela rota.', orla: 'Grave a praia, o calçadão, as pessoas e o quiosque.', casamento: 'O casamento tem hora. Fique pronto para a entrada, as alianças e o beijo.' };
let set = null;
async function irGravar(t) {
  if (!t) return; ocupado = true; q.pausa = false; q.sentar?.(null); alvo = null; noPc = true; E.fechar(); soltaMouse(); $('celular').hidden = true; $('pc').classList.remove('ligado'); $('pc').hidden = true; $('marca').hidden = true; $('dica-jogo').textContent = ''; q.soltar(false); const [titulo, texto] = LUGARES[t.tipo], conta = k => { $('cartela-p').textContent = `${texto} Preparando: ${Math.round(k * 100)}%`; }; await cartela(titulo, texto); motor.tocar(null); motor.pausar(true); const quarto = q; let lugar, fitas = [];
  try {
    const { gravar } = await import('./filmar.js');
    if (t.tipo === 'imovel' || t.tipo === 'casa') lugar = await (await import('./apartamento.js')).montarApartamento({ cliente: t.cliente, semente: t.id, andamento: conta, imovel: t.imovel });
    else if (t.tipo === 'orla') { await motor.hora('tarde'); lugar = await (await import('./calcadao.js')).montarCalcadao(conta); lugar.vivos = motor.cena.userData.povo.vivos; }
    else if (t.tipo === 'infantil' || t.tipo === 'adulto') { lugar = await (await import('./aniversario.js')).montarAniversario({ tipo: t.tipo, semente: t.id, andamento: conta, aoMudar: i => { $('programa-t').textContent = i[2]; somDaFesta(i[1]); } }); $('programa').hidden = false; }
    else { const C = await import('./casamento.js'); lugar = await C.montarCasamento(t.id); lugar.festa = await C.realizarCasamento(lugar, { semente: t.id, andamento: conta, aoMudar: i => { $('programa-t').textContent = i[2]; somDaFesta(i[1]); } }); $('programa').hidden = false; }
    q = window.__lugar = lugar; set = gravar({ lugar, t, j, cheio: DICA[t.tipo], ensina: !j.viuSet, aprendeu: () => { j.viuSet = true; salvar(); }, soltaMouse }); const rel = lugar.festa && setInterval(() => { $('programa-h').textContent = lugar.festa.relogio(); }, 250); motor.medir(); await motor.aquecer(lugar.festa ? lugar.festa.gente.map(e => e.c) : lugar.vivos ? lugar.vivos.lista.map(v => v.c) : lugar.ator ? [lugar.ator.c] : []).catch(e => console.warn('aquecer', e)); motor.pausar(false); await espera(500); tela.classList.add('no-set'); ocupado = false; noPc = false; abrirCena(); fitas = await set.pronto; clearInterval(rel);
  } catch (e) { console.error('gravação', e); await cartela('O lugar não abriu', 'Confira sua internet e tente de novo. O trabalho continua fechado.', [['Voltar', () => {}]]); await espera(2500); }
  set = null; ocupado = true; tela.classList.remove('no-set'); $('programa').hidden = true; if (tela.hidden) { limpaLugar(lugar); return; }
  const nf = fitas.fotos?.length ?? 0; await cartela('De volta ao quarto', fitas.length ? `${fitas.length} ${fitas.length === 1 ? 'fita' : 'fitas'}${nf ? ` e ${nf} ${nf === 1 ? 'foto' : 'fotos'}` : ''} no computador.` : 'Nenhuma fita gravada. O trabalho continua aberto.'); motor.pausar(true); limpaLugar(lugar);
  if (fitas.length) { t.estado = 'gravado'; j.fitas.push(...fitas.map(f => ({ ...f, trab: t.id }))); if (nf) { j.fotos = [...j.fotos.filter(f => f.trab !== t.id), ...fitas.fotos]; const velhas = j.fotos.splice(0, Math.max(0, j.fotos.length - 40)); if (velhas.length) apagar(velhas.map(f => f.id)); } limpar(); } salvar(); q = quarto; q.medir(); q.nascer('proposta'); q.quando(marcar); motor.tocar(q.quadro); atualizar(); passo(); mobilia(); await espera(700); abrirCena(); q.soltar(true); ocupado = noPc = false;
}
// a caixa de som da festa: música em cada momento e palmas depois do beijo
let palma = 0;
function somDaFesta(parte) {
  const m = { noiva: 'emocao', aliancas: 'emocao', noivo: 'emocao', cortejo: 'emocao', chegada: 'praia', festa: 'praia', valsa: 'emocao', pista: 'animada', pista2: 'animada', bolo: 'animada', conversa: 'praia', brincadeira: 'animada', comer: 'praia', presentes: 'praia', surpresa: 'animada' }[parte]; if (parte === 'parabens') { clearTimeout(palma); return SOM.musicaLugar(() => SOM.parabens()); } import('./fitas.js').then(F => SOM.musicaLugar(m ? () => F.musica(m) : null)); clearTimeout(palma);
  if (parte === 'beijo') palma = setTimeout(() => SOM.toca('palmas', { vol: .55 }), 5200); else if (parte === 'vela') palma = setTimeout(() => SOM.toca('palmas', { vol: .55 }), 3000); else if (['saida', 'bolo', 'abraco', 'discurso'].includes(parte)) palma = setTimeout(() => SOM.toca('palmas', { vol: .45 }), 1500);
}
const irMenu = () => { voltar(); SOM.musicaLugar(null); SOM.ambiente('menu', { mar: .55, cidade: .25, vento: .15 }); };
const somQuarto = () => SOM.ambiente('quarto', { mar: .3, cidade: .35, vento: .1, sala: .25, abafa: .8 });
function limpaLugar(l) { clearTimeout(palma); SOM.calar(); somQuarto(); // devolve a praia como estava
  const u = motor.cena.userData; motor.guia = motor.antes = motor.depois = null; l?.sair?.(); if (l?.festa) for (const e of l.festa.gente) e.c.solta(); if (l?.grupo && !l.sair) l.grupo.removeFromParent(); if (u.povo.vivos) { u.povo.vivos.soltar?.(); u.povo.vivos = null; } const F = u.folhagem; for (let i = F.length - 1; i >= 0; i--) { let o = F[i]; while (o.parent) o = o.parent; if (o !== motor.cena) F.splice(i, 1); } u.desfoca(); motor.medir(); }
function limpar() { // guarda só as fitas do trabalho aberto e as que aparecem nos últimos posts
  const usa = new Set(j.posts.slice(0, 10).flatMap(p => p.edicao.cortes.map(c => c.fita))), abertos = new Set(j.trabalhos.filter(t => t.estado === 'gravado' || t.estado === 'fechado').map(t => t.id)), fora = j.fitas.filter(f => !abertos.has(f.trab) && !usa.has(f.id)); if (fora.length) { j.fitas = j.fitas.filter(f => !fora.includes(f)); apagar(fora.map(f => f.id)); } }
async function dormir() { if (ocupado) return; const h = deHoje(); if (h && dormir.sim !== h.id) { dormir.sim = h.id; return `Você tem trabalho hoje: ${h.titulo.toLowerCase()}. Se encerrar o dia, perde o cliente e devolve o sinal. Clique de novo para encerrar assim mesmo.`; } ocupado = true; E.fechar(); const D = EM.diaEscrito(j.dia + 1); await cartela(D[0].toUpperCase() + D.slice(1), 'Um novo dia começa.'); const r = M.novoDia(j); salvar(); const n = j.trabalhos.filter(t => t.estado === 'nova').length; $('cartela-p').textContent = `${n} ${n === 1 ? 'proposta' : 'propostas'} no computador${deHoje() ? '. Hoje tem trabalho marcado' : ''}${r.saiu.length ? `. A equipe entregou ${r.saiu.length === 1 ? 'um trabalho' : `${r.saiu.length} trabalhos`}` : ''}${r.mes ? `. ${r.mes.nome[0].toUpperCase() + r.mes.nome.slice(1)} fechou e as contas foram pagas` : ''}${r.seguidores ? ` e ${M.mil(r.seguidores)} seguidores novos` : ''}.`; atualizar(); await espera(1500); E.irPara('trabalhos'); desenharPc(); abrirCena(); ocupado = false; }

// ---------- sentar: em qualquer cadeira ou sofá livre por perto ----------
let banco = null; const mobilia = () => { if (j?.v === 2) q?.mobiliar?.(EM.mesas(j), j.equipe ?? [], j.trabalhos.filter(t => t.quem && t.quando === j.dia).map(t => t.quem)).catch?.(e => console.error('mesas', e)); };
const senta = () => { if (!q || !banco && !q.sentado) return; if (q.sentado) q.sentar(null); else { q.sentar(banco); SOM.toca('pegar', { vol: .35 }); } $('sentar').hidden = true; };
setInterval(() => {
  const b = $('sentar'); if (tela.hidden || ocupado || noPc || !q?.assentos || set && set.modo !== 'andar' || !$('mapa').hidden) { b.hidden = true; return; } if (q.sentado) { b.hidden = false; b.textContent = toque ? 'Levantar' : 'Levantar (Q)'; return; }
  let m = 1.15; banco = null; for (const a of q.assentos) { const d = Math.hypot(a.x - q.eu.x, a.z - q.eu.z); if (d < m && !(q.festa?.gente ?? []).some(e => e.dentro && Math.hypot(e.c.grupo.position.x - a.x, e.c.grupo.position.z - a.z) < .5)) { m = d; banco = a; } } b.hidden = !banco; if (banco) b.textContent = toque ? 'Sentar' : 'Sentar (Q)';
}, 220); $('sentar').onclick = e => { e.stopPropagation(); senta(); $('sentar').blur(); };

// ---------- computador ----------
function abrirPc() { soltaMouse(); valor = j.oferta + 100; $('pc').hidden = false; $('pc').offsetWidth; $('pc').classList.add('ligado'); desenharPc(); setTimeout(() => { if (noPc && !$('pc').hidden) q.pausa = true; }, 350); }
async function fecharPc() {
  if (ocupado) return; ocupado = true; q.pausa = false; mobilia(); E.fechar(); $('pc').classList.remove('ligado'); await espera(200); $('pc').hidden = true; noPc = false; atualizar();
  passo(); await q.ir([-1.5, 1.6, -.15], j.etapa === 'entrega' ? [.7, .75, .1] : j.etapa === 'sair' ? [1.48, 1.3, 2.18] : [-2.4, 1.2, -.3], .9); q.soltar(true); ocupado = false;
}
const botao = (t, classe, f) => { const b = el('button', classe, t); b.type = 'button'; b.onclick = f; return b; };
const jogar = f => () => { if (!f()) return; salvar(); atualizar(); valor = j.oferta + 100; if (['loja'].includes(j.etapa)) aba = 'proposta'; desenharPc(); };
function desenharPc(negociando = false) {
  if (j.v === 2) return E.desenhar({ corpo: $('pc-corpo'), abas: $('pc-abas'), j, c, salvar, atualizar, limpar, dormir, irGravar: async t => { if (!ocupado) await irGravar(t); } });
  $('pc-corpo').className = '';
  const corpo = $('pc-corpo'), abas = [['proposta', 'Propostas'], ['loja', 'Loja']].map(([id, t]) => { const b = botao(t, 'aba', () => { aba = id; desenharPc(); }); b.setAttribute('aria-current', aba === id); if (id === 'loja' && j.etapa === 'loja' && aba !== 'loja') b.classList.add('guia'); return b; });
  $('pc-abas').replaceChildren(...abas); corpo.replaceChildren(); corpo.scrollTop = 0;
  const guia = t => { const p = el('p', 'orienta', t); return p; };
  if (aba === 'proposta') {
    const foto = el('div', 'foto'), lado = el('div', 'lado'), lista = el('dl'), acoes = el('div', 'acoes');
    lado.append(el('h2', '', 'Vídeo de apartamento à venda'), el('p', 'sub', 'Renato, corretor. Edifício Maré Alta, 12º andar, de frente para o mar.'));
    for (const [a, b] of [['Paga', H.reais(j.valor || j.oferta)], ['Adiantado', 'Metade ao fechar'], ['Prazo', 'Hoje, até a noite'], ['Melhor luz', 'Das 16h40 às 17h30']]) lista.append(el('dt', '', a), el('dd', a === 'Paga' ? 'grande' : '', b));
    lado.append(lista); if (j.aviso) { const a = el('p', 'aviso', j.aviso); a.setAttribute('role', 'status'); lado.append(a); }
    if (['proposta', 'voltou'].includes(j.etapa)) {
      if (negociando) {
        const n = el('strong', '', H.reais(valor)), muda = d => () => { valor = Math.min(j.oferta + 400, Math.max(j.oferta + 50, valor + d)); n.textContent = H.reais(valor); }, menos = botao('−', 'passo', muda(-50)), mais = botao('+', 'passo', muda(50)); menos.setAttribute('aria-label', 'Diminuir 50 reais'); mais.setAttribute('aria-label', 'Aumentar 50 reais'); n.setAttribute('aria-live', 'polite');
        const linha = el('div', 'preco'); linha.append(menos, n, mais); acoes.append(guia('Quanto você quer cobrar? Se pedir demais, ele sobe pouco.'), linha, botao('Enviar preço', 'forte', jogar(() => H.negociar(j, valor))), botao('Cancelar', 'fraco', () => desenharPc()));
      } else {
        if (!j.aviso) acoes.append(guia('Você decide: aceite, peça mais ou recuse.')); acoes.classList.add('tres'); if (!j.aviso) acoes.classList.add('guia');
        const n = botao('Negociar', 'fraco', () => desenharPc(true)); n.disabled = !H.podeNegociar(j); acoes.append(botao('Aceitar', 'forte', jogar(() => H.aceitar(j))), n, botao('Recusar', 'fraco', jogar(() => H.recusar(j))));
      }
    } else if (j.etapa === 'sumiu') acoes.append(botao('Esperar outra proposta', 'forte', async () => { if (ocupado) return; ocupado = true; await cartela('Duas horas depois', 'Nenhum outro cliente apareceu.'); H.esperar(j); salvar(); atualizar(); await espera(1300); desenharPc(); abrirCena(); ocupado = false; }));
    else if (j.etapa === 'loja') acoes.append(guia('Agora escolha o equipamento na loja.'), botao('Abrir a loja', 'forte guia', () => { aba = 'loja'; desenharPc(); }));
    lado.append(acoes); corpo.append(foto, lado);
  } else {
    const l = el('div', 'loja'), topo = el('p', 'orienta', j.etapa === 'loja' ? `Escolha um. Você tem ${H.reais(j.saldo)}.` : ['entrega', 'sair'].includes(j.etapa) ? j.aviso : 'Feche o trabalho antes: o sinal ajuda a pagar.');
    for (const [id, k] of Object.entries(H.KITS)) {
      const f = el('article', j.etapa === 'loja' ? 'guia' : ''), i = new Image(); i.src = k.foto; i.alt = ''; const b = botao(j.kit === id ? 'Comprado' : `Comprar por ${H.reais(k.preco)}`, 'forte', async () => { if (!H.comprar(j, id)) return; salvar(); q.equipar(j.kit); desenharPc(); atualizar(); await espera(1100); fecharPc(); }); b.disabled = j.etapa !== 'loja' || k.preco > j.saldo;
      f.append(i, el('h3', '', k.nome), el('p', '', k.texto), b); l.append(f);
    }
    corpo.append(topo, l); if (j.etapa === 'loja') corpo.append(botao('Ir só com o celular que eu já tenho', 'fraco so', () => { if (H.comprar(j, null)) { salvar(); fecharPc(); } }));
  }
}

// ---------- barra de cima ----------
let mostrado;
function atualizar() {
  $('placar-nome').textContent = c.nome; $('placar-hora').textContent = j.v === 2 ? `${EM.diaEscrito(j.dia)} · ${M.mil(j.seguidores)} seguidores` : `Segunda, ${j.hora}`;
  const de = mostrado ?? j.saldo, para = j.saldo, t0 = performance.now(); mostrado = para; const s = $('placar-saldo'); s.classList.toggle('sobe', para > de); // o dinheiro corre até o valor novo
  const corre = t => { const k = Math.min(1, (t - t0) / 700); s.textContent = H.reais(Math.round(de + (para - de) * k)); if (k < 1 && mostrado === para) requestAnimationFrame(corre); }; requestAnimationFrame(corre);
  const novas = (j.avisos ?? []).filter(a => !a.lido).length; if (novas > (atualizar.novas ?? novas)) SOM.toca('aviso', { vol: .8 }); atualizar.novas = novas; if (j.saldo > (atualizar.saldo ?? j.saldo)) SOM.toca('dinheiro', { vol: .8 }); atualizar.saldo = j.saldo; $('ver-celular').hidden = j.v !== 2; $('ver-celular').dataset.n = novas || ''; if (!q.pintar) return; if (j.v === 2) { const g = j.trabalhos.find(t => t.estado !== 'nova'), n = j.trabalhos.length; return q.pintar(g ? g.estado === 'gravado' ? 'Vídeo para editar' : 'Trabalho fechado' : n ? `${n} ${n === 1 ? 'proposta' : 'propostas'}` : 'Sem propostas', g ? g.titulo : n ? j.trabalhos[0].titulo : 'Encerre o dia'); }
  q.pintar(j.etapa === 'loja' ? 'Trabalho fechado' : ['entrega', 'sair', 'fim'].includes(j.etapa) ? 'Hoje, 16h40' : '1 proposta nova', j.etapa === 'loja' ? 'Falta escolher o equipamento' : ['entrega', 'sair', 'fim'].includes(j.etapa) ? 'Edifício Maré Alta' : 'Apartamento de frente para o mar');
}

// ---------- celular do personagem: mensagens dos clientes e avisos ----------
function abrirCelular() {
  if (!j || j.v !== 2 || ocupado || noPc || set) return; soltaMouse(); q.soltar(false); if (j.guia === 'celular') { j.guia = 'proximo'; passo(); } const c = $('celular'), l = el('ul'), h = el('header'); h.append(el('strong', '', 'Mensagens'), botao('Fechar', '', fecharCelular)); (j.avisos ?? []).forEach(a => { const li = el('li', a.lido ? '' : 'novo'); li.append(el('b', '', a.de), el('span', '', EM.quandoFica(a.dia, j.dia)), el('p', '', a.texto)); if (a.ir) li.append(botao({ trabalhos: 'Ver propostas', flagra: 'Abrir o Flagra', equipe: 'Ver as contas' }[a.ir], '', () => { fecharCelular(); E.irPara(a.ir); noPc = true; abrirPc(); })); a.lido = true; l.append(li); }); if (!l.children.length) l.append(el('li', '', 'Nenhuma mensagem ainda.')); c.replaceChildren(h, l); c.hidden = false; salvar(); atualizar(); c.querySelector('button').focus({ preventScroll: true });
}
function fecharCelular() { $('celular').hidden = true; if (!noPc) q.soltar(true); }
$('ver-celular').onclick = abrirCelular;

// ---------- celular deitado ----------
let cheia = false; // só sai da tela cheia se foi o jogo que entrou
export async function deitar() { // precisa vir de um toque; no iPhone o navegador não deixa, e aparece o aviso para virar
  if (!toque) return;
  try { if (!document.fullscreenElement) { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); cheia = true; } await screen.orientation.lock('landscape'); } catch {}
}
function levantar() { try { screen.orientation.unlock(); } catch {} if (cheia && document.fullscreenElement) document.exitFullscreen().catch(() => {}); cheia = false; }
$('vire-b').hidden = !document.documentElement.requestFullscreen || !screen.orientation?.lock; $('vire-b').onclick = deitar; $('vire-m').onclick = () => irMenu();

// ---------- entrada ----------
export const adiantar = () => ['quarto-2.glb', 'luz-a.webp', 'luz-b.webp', 'janela.webp'].forEach(f => fetch('assets/' + f).catch(() => {})); // só baixa; montar pesa e fica para a cartela preta
export async function comecar(carreira, gravar, sair) {
  c = carreira; j = c.jogo ??= H.novoJogo(); salvar = gravar; voltar = sair; salvar(); noPc = ocupado = false; mostrado = undefined; alvo = null; atualizar.saldo = atualizar.novas = undefined; somQuarto(); $('pc').hidden = true; $('pc').classList.remove('ligado'); $('marca').hidden = true;
  tela.dataset.p = c.personagem; tela.hidden = false; $('joia').hidden = !toque;
  if (j.etapa === 'fim' && j.v !== 2) { await mundo(); salvar(); } if (j.v === 2) M.abrirMundo(j);
  const novo = !j.olhou; await cartela(novo ? 'Segunda-feira, 8h12' : j.v === 2 ? EM.diaEscrito(j.dia).replace(/^./, x => x.toUpperCase()) : `Segunda-feira, ${j.hora}`, novo ? `Você tem um celular bom, ${H.reais(j.saldo)} guardados e nenhum cliente. Ainda.` : 'Voltando para o seu quarto.');
  const t0 = performance.now();
  try { q = await carregar(); } catch (e) { console.error('quarto', e); return cartela('O quarto não abriu', motor.r ? 'Confira sua internet e tente de novo.' : 'Este navegador não consegue mostrar 3D. Tente pelo Chrome atualizado.', [['Voltar ao menu', voltar]]); }
  q.medir(); q.equipar(j.etapa === 'entrega' ? j.kit : null); q.nascer(j.etapa); q.quando(marcar); q.pausa = false; mobilia(); atualizar(); passo(); motor.tocar(q.quadro);
  await espera(Math.max(400, (novo ? 3200 : 900) - (performance.now() - t0))); if (tela.hidden) return; abrirCena(); q.soltar(true); $('dica-jogo').focus({ preventScroll: true });
}
export async function visitar(titulo, texto, criar, sair) { // passeio livre por um lugar, sem tutorial
  voltar = sair; tela.classList.add('visita'); tela.hidden = false; $('joia').hidden = !toque; $('marca').hidden = true; alvo = null; noPc = ocupado = false;
  await cartela(titulo, texto); const t0 = performance.now(); q = await criar();
  $('dica-jogo').textContent = toque ? 'Ande com o botão redondo e arraste a tela para olhar.' : 'Ande com W A S D e arraste para olhar.'; setTimeout(() => $('dica-jogo').textContent = '', 9000);
  await espera(Math.max(300, 1800 - (performance.now() - t0))); abrirCena(); q.soltar(true);
}
export function parar() { levantar(); soltaMouse(); $('celular').hidden = true; E.fechar(); if (set) { set.fim(); limpaLugar(q); } $('mapa').hidden = true; tela.classList.remove('no-set'); $('programa').hidden = true; tela.classList.remove('visita'); q?.soltar(false); abrirCena(); tela.hidden = true; }

// ---------- controles ----------
const dedos = new Map(), area = $('area');
// ---------- mouse solto: um clique prende o ponteiro e olhar não depende mais de segurar o botão ----------
const preso = () => document.pointerLockElement === area, prende = () => { if (!toque && !tela.hidden && !noPc && $('mapa').hidden && !preso()) try { const p = area.requestPointerLock(); p?.catch?.(() => {}); } catch {} };
export const soltaMouse = () => { if (document.pointerLockElement) document.exitPointerLock(); };
const sensivel = () => (+localStorage.takeone_mouse || 50) / 50 * .0021;
document.addEventListener('mousemove', e => { if (preso() && q && Math.abs(e.movementX) < 300 && Math.abs(e.movementY) < 300) q.olhar(e.movementX * sensivel(), e.movementY * sensivel()); });
document.addEventListener('pointerlockchange', () => { tela.classList.toggle('mouse', preso()); if (!preso()) saiu = performance.now(); }); let saiu = 0;
area.onpointerdown = e => { if (preso()) { if (e.button === 0) { if (set) set.clique(); else if (!$('marca').hidden) $('marca').click(); } return; } if (e.pointerType === 'mouse') prende(); area.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); };
area.onpointermove = e => { const a = dedos.get(e.pointerId); if (!a || !q) return; const k = (toque ? 1.9 : 1.5) / innerHeight * (innerWidth < innerHeight ? 1.5 : 1.3); q.olhar((e.clientX - a[0]) * k, (e.clientY - a[1]) * k); a[0] = e.clientX; a[1] = e.clientY; };
area.onpointerup = area.onpointercancel = e => dedos.delete(e.pointerId);
const joia = $('joia'), pino = joia.firstElementChild; // botão redondo de andar, no celular
const move = e => { const r = joia.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const m = Math.max(1, Math.hypot(x, y)); x /= m; y /= m; if (q) { q.quer.x = x; q.quer.z = y; } pino.style.transform = `translate(${x * R * .55}px,${y * R * .55}px)`; };
const solta = () => { if (q) q.quer.x = q.quer.z = 0; pino.style.transform = ''; };
joia.onpointerdown = e => { joia.setPointerCapture(e.pointerId); move(e); }; joia.onpointermove = e => joia.hasPointerCapture(e.pointerId) && move(e); joia.onpointerup = joia.onpointercancel = solta;
addEventListener('keydown', e => {
  if (tela.hidden) return; const k = e.key.toLowerCase(); if (e.key === 'Escape') { e.stopPropagation(); if (!$('celular').hidden) return fecharCelular(); if (noPc) return fecharPc(); if (set || performance.now() - saiu < 600) return; return irMenu(); } if (k === 'f' && !set && !noPc && j?.v === 2 && !e.target.matches?.('input,select')) return $('celular').hidden ? abrirCelular() : fecharCelular();
  if (noPc || !q) return; if (e.target.matches?.('input,select')) return; if (/^(w|a|s|d|arrow.+)$/.test(k)) { q.tecla[k] = true; e.preventDefault(); } if (k === 'e' && !$('marca').hidden) $('marca').click(); if (k === 'q' && !e.repeat && !$('sentar').hidden) senta();
});
addEventListener('keyup', e => { if (q) q.tecla[e.key.toLowerCase()] = false; }); addEventListener('blur', () => { if (q) for (const k in q.tecla) q.tecla[k] = false; });
addEventListener('resize', () => !tela.hidden && !set && q?.medir?.());
$('pc-sair').onclick = fecharPc; $('jogo-menu').onclick = () => irMenu();
