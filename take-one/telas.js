// Telas de carreira do computador: Propostas, Galeria, Perfil e Carreira. Só desenha; quem faz as contas é o motor (mercado.js).
// Imagens: cada cliente pode ter `foto` ('assets/x.webp', ou uma lista: o lugar e depois cada cena). Sem ela, entra um recorte da orla.
// Gravação: a cena 3D guarda em estado.gravacoes[idDoTrabalho] = { cenas, hora, kits, estabilidade, trechos? }.
import { reais } from './historia.js';

const el = (tag, classe, ...dentro) => { const e = document.createElement(tag); if (classe) e.className = classe; e.append(...dentro.filter(x => x != null && x !== false)); return e; }; // texto entra como texto, nunca como HTML
const botao = (texto, classe, f, chave = texto) => { const b = el('button', classe, texto); b.type = 'button'; b.onclick = f; b.dataset.f = chave; return b; };
const plural = (n, um, varios) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`;
const HORAS = { amanhecer: 'Ao amanhecer', dia: 'Durante o dia', tarde: 'Fim de tarde', anoitecer: 'Ao anoitecer', noite: 'À noite' };
const V = 'assets/vista.webp', C = 'capa.jpg'; // recorte: arquivo, x%, y%, altura%
const RECORTES = { imovel: [[C, 97, 38, 210], [V, 40, 62, 260], [V, 99, 60, 240], [V, 88, 95, 300]], casamento: [[V, 22, 96, 300], [V, 62, 96, 330], [V, 45, 50, 220], [C, 55, 98, 300]], festa: [[V, 9, 98, 340], [V, 42, 98, 360], [V, 57, 97, 400], [C, 62, 88, 330]], outro: [[C, 78, 96, 260], [V, 80, 97, 330], [V, 66, 66, 400], [C, 92, 70, 300]] };
const LUZ = { amanhecer: '#ffd2b0', tarde: '#ffcf96', anoitecer: '#a58ab8', noite: '#4a5a8c' };

// corte de 0 a 1: ter as cenas pedidas, na ordem do pedido, sem trecho tremido nem repetido, com 15 a 30 segundos
export function notaCorte(linha, quer) {
  if (!linha.length) return 0;
  const cenas = [...new Set(linha.map(t => t.cena))], n = cenas.map(c => quer.indexOf(c)), s = linha.reduce((a, t) => a + t.segundos, 0);
  const ordem = n.length < 2 ? 1 : n.slice(1).filter((x, i) => x > n[i]).length / (n.length - 1);
  return .4 * cenas.length / (quer.length || 1) + .3 * ordem + .2 * (cenas.length / linha.length) * (linha.filter(t => !t.tremido).length / linha.length) + (s >= 15 && s <= 30 ? .1 : 0);
}
const trechosDe = (p, g) => g.trechos ?? p.quer.flatMap((cena, i) => g.cenas.includes(cena) ? [{ cena, segundos: 5 + (p.id + i) % 4, foto: i + 1 }, { cena, segundos: 3, tremido: true, foto: i + 1 }] : []);

export function criarTelas({ abas, corpo, estado: e, motor: M, clientes, jogador, salvar = () => {}, aoGravar }) {
  e.gravacoes ??= {};
  let aba = 'propostas', preco = null, corte = null, novidades = [], tocando = 0;
  const escolha = {}, aviso = el('p', 'aviso'), painel = el('div', 'painel'), raiz = el('div', 'telas', aviso, painel); aviso.setAttribute('role', 'status');
  const cliente = p => clientes.find(c => c.id === p.cliente || c.nome === p.nome) ?? {};

  function imagem(p, i = 0, classe = '', dizer = '') {
    const c = cliente(p), src = [].concat(c.foto ?? [])[i], d = el('div', 'imagem ' + classe), l = RECORTES[p.ramo] ?? RECORTES.outro, [a, x, y, z] = l[(i + (i ? 0 : (c.id ?? '').length)) % l.length], luz = LUZ[c.hora];
    if (src) d.style.background = `url("${encodeURI(src)}") 50% 50%/cover`;
    else { d.style.background = `${luz ? `linear-gradient(${luz},${luz}),` : ''}url(${a}) ${x}% ${y}%/auto ${z}%`; d.style.backgroundBlendMode = 'multiply'; }
    if (dizer) { d.setAttribute('role', 'img'); d.setAttribute('aria-label', dizer); } return d;
  }
  const dados = pares => el('dl', 'dados', ...pares.flatMap(([a, b]) => [el('dt', '', a), el('dd', '', b)]));
  const mudar = (f, texto) => { const r = f(); aviso.textContent = texto?.(r) ?? e.aviso; if (r) salvar(); desenhar(); return r; };
  const ir = (a, id) => { aba = a; if (id != null) escolha[a] = id; corte = preco = null; aviso.textContent = ''; desenhar(); };
  const dia = () => { corte = preco = null; mudar(() => (novidades = M.passarDia(e, clientes), true), () => `${M.resumo(e).semana}, dia ${e.dia}. ${novidades.join(' ') || 'Nenhuma novidade hoje.'}`); };
  const vazio = (titulo, texto, ...acoes) => el('div', 'vazio', el('h2', '', titulo), el('p', '', texto), el('div', 'botoes', ...acoes));

  function listaE(grupos, detalhe) { // lista à esquerda, item aberto à direita
    const lista = el('div', 'lista rola'), todos = grupos.flatMap(g => g[1]); let atual = todos.find(p => p.id === escolha[aba]) ?? todos[0]; escolha[aba] = atual.id;
    for (const [titulo, itens, linha, valor] of grupos) if (itens.length) lista.append(el('h3', '', titulo), ...itens.map(p => {
      const b = botao('', 'item', () => { escolha[aba] = p.id; preco = null; aviso.textContent = ''; desenhar(); }, 'item' + p.id); b.setAttribute('aria-current', p === atual); b.append(imagem(p), el('span', '', el('b', '', p.nome), el('small', '', linha(p)), valor && el('b', '', valor(p)))); return b;
    }));
    return el('div', 'dupla', lista, detalhe(atual));
  }

  // ---------- propostas ----------
  function propostas() {
    const l = M.propostas(e); if (!l.length) return vazio('Nenhuma proposta agora', e.agenda.length ? 'Você tem trabalho para gravar e editar na Galeria.' : 'Novos pedidos chegam com o passar dos dias.', botao('Encerrar o dia', 'forte', dia), botao('Abrir a Galeria', '', () => ir('galeria')));
    return listaE([[plural(l.length, 'proposta', 'propostas'), l, p => p.papel, p => reais(p.oferta)]], p => {
      preco = Math.max(preco ?? p.oferta + 100, p.oferta + 50); const fecha = f => () => { const v = preco; preco = null; mudar(() => f(v)); };
      const n = el('strong', '', reais(preco)), pedir = botao('Negociar', '', fecha(v => M.negociar(e, p.id, v)), 'negociar'), nome = () => { n.textContent = reais(preco); menos.disabled = preco <= p.oferta + 50; mais.disabled = preco >= p.oferta * 3; };
      const passo = (t, d, diz) => { const b = botao(t, 'passo', () => { preco += d; nome(); if (b.disabled) (d < 0 ? mais : menos).focus(); }); b.setAttribute('aria-label', diz); return b; };
      const menos = passo('−', -50, 'Pedir 50 reais a menos'), mais = passo('+', 50, 'Pedir 50 reais a mais'); n.setAttribute('aria-live', 'polite'); nome();
      return el('div', 'detalhe', el('div', 'rola conteudo',
        el('div', 'topo', imagem(p, 0, 'lugar', p.lugar), el('div', '', el('h2', '', p.nome), el('p', 'fraco', p.papel, p.indicado && '. Chegou por indicação', p.volta && '. Está voltando'), el('p', 'pedido', p.pedido))),
        el('div', 'colunas', el('div', '', el('h3', '', 'Cenas que o cliente quer'), el('ul', '', ...p.quer.map(q => el('li', '', q)))),
          dados([['Lugar', p.lugar], ['Hora', HORAS[p.hora] ?? p.hora], ['Prazo', p.prazo ? plural(p.prazo, 'dia', 'dias') : 'Hoje, até a noite'], ['Oferta', reais(p.oferta)], ['Contrato', p.vezes ? `${p.vezes} vídeos, um a cada ${p.cada} dias` : 'Metade ao fechar']]))),
      el('div', 'pe', p.negocia ? el('div', 'preco', menos, n, mais) : el('p', 'final', 'Valor final'), botao(`Aceitar ${reais(p.oferta)}`, 'forte', fecha(() => M.aceitar(e, p.id)), 'aceitar'), p.negocia && pedir, botao('Recusar', '', fecha(() => M.recusar(e, p.id)))));
    });
  }

  // ---------- galeria e edição ----------
  const entregar = (p, extra) => { const g = e.gravacoes[p.id]; corte = null; mudar(() => { const r = M.entregar(e, p.id, { ...g, ...extra }); if (r) { delete e.gravacoes[p.id]; escolha.galeria = r.galeria; } return r; }, r => r ? null : 'Não deu para entregar este trabalho.'); };
  function galeria() {
    const meus = e.agenda.filter(p => !p.com), editar = meus.filter(p => e.gravacoes[p.id]), gravar = meus.filter(p => !e.gravacoes[p.id]), prontos = [...e.galeria].reverse();
    if (corte) { const p = editar.find(p => p.id === corte.id); if (p) return mesa(p); corte = null; }
    if (!meus.length && !prontos.length) return vazio('Sua galeria está vazia', 'Feche um trabalho e grave as cenas. Elas aparecem aqui para editar.', botao('Ver propostas', 'forte', () => ir('propostas')));
    const prazo = p => p.vence > e.dia ? `Entrega em ${plural(p.vence - e.dia, 'dia', 'dias')}` : p.vence === e.dia ? 'Entrega hoje' : 'Atrasado';
    return listaE([['Para editar', editar, prazo], ['Para gravar', gravar, prazo], ['Entregues', prontos, f => `Nota ${(f.nota / 10).toLocaleString('pt-BR')}${f.postado ? ', no perfil' : ''}`]], p => {
      const g = e.gravacoes[p.id], pronto = prontos.includes(p), cenas = pronto ? p.fotos : g?.cenas ?? [], quer = pronto ? cliente(p).quer ?? p.fotos : p.quer, fala = pronto && cliente(p).falas?.[p.nota >= 80 ? 'amou' : p.nota >= 45 ? 'ok' : 'fraco'];
      const fotos = el('div', 'fotos', ...cenas.map(c => el('figure', '', imagem(p, quer.indexOf(c) + 1), el('figcaption', '', c))));
      const pe = pronto ? [p.postado ? botao('Ver no perfil', '', () => ir('perfil')) : botao('Postar no perfil', 'forte', () => postar(p.id), 'postar')]
        : g ? [botao('Editar no automático', 'forte', () => entregar(p, { edicao: 'auto' })), botao('Editar na mão', '', () => { corte = { id: p.id, linha: [], atual: 0 }; aviso.textContent = ''; desenhar(); })]
          : aoGravar ? [botao('Ir gravar', 'forte', () => aoGravar(p))] : [];
      return el('div', 'detalhe', el('div', 'rola conteudo', el('h2', '', p.nome), el('p', 'fraco', p.lugar), el('p', 'pedido', p.pedido), fala && el('p', 'opiniao', `Opinião do cliente: ${fala}`),
        cenas.length ? fotos : el('div', '', el('h3', '', pronto ? 'Nenhuma cena pedida foi gravada' : 'Cenas para gravar'), !pronto && el('ul', '', ...p.quer.map(q => el('li', '', q))))), pe.length ? el('div', 'pe', ...pe) : null);
    });
  }
  function mesa(p) { // edição na mão: escolher trechos e pôr em ordem
    const todos = trechosDe(p, e.gravacoes[p.id]), linha = corte.linha.map(i => todos[i]), s = linha.reduce((a, t) => a + t.segundos, 0), t = linha[corte.atual], cenas = new Set(linha.map(t => t.cena));
    const nome = t => `${t.cena}, ${t.segundos} segundos${t.tremido ? ', tremido' : ''}`, muda = f => () => { f(); desenhar(); };
    const visor = el('div', 'visor'), mostra = t => visor.replaceChildren(t ? imagem(p, t.foto ?? p.quer.indexOf(t.cena) + 1, t.tremido ? 'treme' : 'anda') : el('p', '', 'Escolha um trecho para começar.'), t ? el('span', '', t.cena) : ''); mostra(t);
    const trilha = el('div', 'trilha', ...linha.map((t, k) => { const b = botao('', 'bloco', muda(() => corte.atual = k), 'bloco' + k); b.style.flexGrow = t.segundos; b.setAttribute('aria-label', `Trecho ${k + 1}: ${nome(t)}`); b.setAttribute('aria-current', k === corte.atual); b.append(imagem(p, t.foto ?? p.quer.indexOf(t.cena) + 1), el('span', '', `${k + 1}. ${t.segundos} s`)); return b; }));
    const troca = d => muda(() => { const l = corte.linha, a = corte.atual; [l[a], l[a + d]] = [l[a + d], l[a]]; corte.atual += d; });
    const antes = botao('Para trás', '', troca(-1)), depois = botao('Para frente', '', troca(1)), tira = botao('Tirar', '', muda(() => { corte.linha.splice(corte.atual, 1); corte.atual = Math.max(0, corte.atual - 1); }));
    antes.disabled = !t || !corte.atual; depois.disabled = !t || corte.atual === linha.length - 1; tira.disabled = !t;
    const ver = botao('Ver o vídeo', '', async () => { const vez = ++tocando, b = [...trilha.children]; for (const [k, t] of linha.entries()) { mostra(t); b.forEach((x, i) => x.setAttribute('aria-current', i === k)); await new Promise(f => setTimeout(f, 1500)); if (vez !== tocando) return; } desenhar(); }); ver.disabled = !t;
    const pronto = botao('Entregar vídeo', 'forte', () => entregar(p, { edicao: 'manual', cenas: [...cenas], corte: notaCorte(linha, p.quer) })); pronto.disabled = !t;
    return el('div', 'mesa', el('div', 'olha', visor, el('p', 'fraco', `${cenas.size} de ${p.quer.length} cenas pedidas. ${s} segundos; o ideal é de 15 a 30.`)),
      el('div', 'rola trechos', el('h3', '', 'Trechos gravados, na ordem do pedido'), ...todos.map((t, i) => { const usado = corte.linha.includes(i), b = botao('', 'item', muda(() => { corte.linha.push(i); corte.atual = corte.linha.length - 1; }), 'trecho' + i); b.disabled = usado; b.append(imagem(p, t.foto ?? p.quer.indexOf(t.cena) + 1), el('span', '', el('b', '', t.cena), el('small', '', `${t.segundos} segundos. ${usado ? 'Já está no vídeo' : t.tremido ? 'Imagem tremida' : 'Imagem firme'}`))); return b; })),
      el('div', 'linha', trilha, el('div', 'pe', antes, depois, tira, ver, botao('Voltar', '', muda(() => corte = null)), pronto)));
  }

  // ---------- perfil ----------
  const postar = id => { if (mudar(() => M.postar(e, id))) { const texto = aviso.textContent; ir('perfil'); aviso.textContent = texto; } };
  const curtidas = x => Math.round(x.vistas * (.05 + (e.galeria.find(f => f.id === x.id)?.nota ?? 50) / 1200)); // o motor só conta visualizações
  function perfil() {
    const posts = [...e.posts].reverse(), falta = e.galeria.filter(f => !f.postado), rosto = el('div', 'rosto'); rosto.dataset.p = jogador.personagem;
    const numeros = [[posts.length, 'posts'], [e.seguidores, 'seguidores'], [posts.reduce((s, x) => s + curtidas(x), 0), 'curtidas']];
    return el('div', 'rola perfil', el('header', '', rosto, el('div', '', el('h2', '', jogador.nome), el('p', 'fraco', 'Videomaker')), el('div', 'numeros', ...numeros.map(([n, t]) => el('p', '', el('b', '', n.toLocaleString('pt-BR')), t)))),
      e.viral > 0 && el('p', 'viral', el('b', '', 'Seu vídeo viralizou. '), `As propostas vão lotar por mais ${plural(e.viral, 'dia', 'dias')}.`),
      falta.length ? el('section', '', el('h3', '', 'Prontos para postar'), ...falta.map(f => el('div', 'espera', imagem(f, 1), el('span', '', el('b', '', f.nome), el('small', '', f.lugar)), botao('Postar', 'forte', () => postar(f.id), 'postar' + f.id)))) : null,
      posts.length ? el('section', 'grade', ...posts.map(x => { const f = e.galeria.find(f => f.id === x.id) ?? {}; return el('article', x.viral ? 'estourou' : '', imagem(f, 1, '', `Vídeo de ${f.nome}`), el('p', '', el('b', '', f.nome ?? ''), x.viral && el('em', '', 'Viralizou')), el('p', '', plural(x.vistas, 'visualização', 'visualizações')), el('p', '', `${plural(curtidas(x), 'curtida', 'curtidas')}, mais ${plural(x.seguidores, 'seguidor', 'seguidores')}`)); }))
        : el('p', 'fraco', 'Nenhum post ainda. Entregue um vídeo e poste para atrair clientes.'));
  }

  // ---------- carreira ----------
  function carreira() {
    const r = M.resumo(e), voltam = Object.entries(e.clientes).filter(([, k]) => k.feitos > 1 || k.volta).map(([id, k]) => [clientes.find(c => c.id === id)?.nome ?? id, k]), barra = el('div', 'barra', el('i', '')); barra.firstChild.style.width = r.confianca + '%'; barra.setAttribute('role', 'meter'); for (const [a, v] of [['label', 'Confiança no mercado'], ['valuenow', r.confianca], ['valuemin', 0], ['valuemax', 100], ['valuetext', r.fama]]) barra.setAttribute('aria-' + a, v);
    const feitos = [...e.galeria].reverse();
    return el('div', 'rola carreira', el('section', 'confia', el('h3', '', 'Confiança no mercado'), el('h2', '', r.fama), barra),
      el('section', 'saldo', el('h3', '', `Saldo. ${r.semana}, dia ${r.dia}`), el('strong', '', reais(r.saldo)), botao('Encerrar o dia', 'forte', dia)),
      el('section', '', el('h3', '', 'Trabalhos'), dados([['Entregues', String(r.feitos)], ['Em andamento', String(r.agenda)], ['Nota média', r.media == null ? 'Sem nota ainda' : (r.media / 10).toLocaleString('pt-BR')], ['Total recebido', reais(r.ganho)]])),
      el('section', '', el('h3', '', 'Clientes que voltam'), voltam.length ? dados(voltam.map(([n, k]) => [n, k.feitos > 1 ? plural(k.feitos, 'trabalho', 'trabalhos') : 'Quer gravar de novo'])) : el('p', 'fraco', 'Quem gosta do seu trabalho chama de novo.')),
      feitos.length ? el('section', 'largo', el('h3', '', 'Últimas entregas'), dados(feitos.slice(0, 6).map(f => [f.nome, `Nota ${(f.nota / 10).toLocaleString('pt-BR')}, dia ${f.dia}`]))) : null);
  }

  const TELAS = { propostas: ['Propostas', propostas], galeria: ['Galeria', galeria], perfil: ['Perfil', perfil], carreira: ['Carreira', carreira] };
  function desenhar() {
    tocando++; const foco = document.activeElement?.dataset?.f, rola = [...painel.querySelectorAll('.rola')].map(x => x.scrollTop), mesma = painel.dataset.aba === aba;
    abas.replaceChildren(...Object.entries(TELAS).map(([id, [t]]) => { const b = botao(t, 'aba', () => ir(id), 'aba' + id); b.setAttribute('aria-current', id === aba); return b; }));
    painel.dataset.aba = aba; painel.replaceChildren(TELAS[aba][1]()); if (!raiz.isConnected || corpo.children.length > 1) corpo.replaceChildren(raiz);
    if (mesma) painel.querySelectorAll('.rola').forEach((x, i) => { if (!x.classList.contains('conteudo')) x.scrollTop = rola[i] ?? 0; });
    if (foco) ([...raiz.querySelectorAll('button'), ...abas.children].find(b => b.dataset.f === foco && !b.disabled) ?? painel.querySelector('[aria-current=true]:not(:disabled)') ?? painel.querySelector('button:not(:disabled)'))?.focus({ preventScroll: true }); // o teclado nunca se perde
  }
  return { abrir: ir };
}
