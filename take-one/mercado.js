// Regras do mundo: trabalhos que aparecem sozinhos, confiança do mercado, equipamentos, notas, pagamento e a rede Flagra. Só contas: sem tela e sem IA (testa-mercado.mjs).
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), R50 = v => Math.round(v / 50) * 50;
export const reais = v => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
export const mil = v => v < 1000 ? String(Math.round(v)) : v < 1e6 ? (v / 1000).toFixed(v < 1e4 ? 1 : 0).replace('.', ',') + ' mil' : (v / 1e6).toFixed(1).replace('.', ',') + ' mi';
function dado(s) { s = (s * 2654435761) >>> 0 || 1; const n = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; for (let i = 0; i < 4; i++) n(); return Object.assign(n, { um: l => l[Math.floor(n() * l.length)], entre: (a, b) => a + (b - a) * n() }); }

// ---------- equipamentos: cada um muda a gravação de verdade ----------
export const EQUIP = {
  tripe: { nome: 'Tripé + segundo celular', preco: 1250, texto: 'Fica parado gravando sozinho enquanto você filma outra coisa.' },
  estabilizador: { nome: 'Estabilizador de mão', preco: 690, texto: 'Tira o tremido de quando você anda filmando.' },
  microfone: { nome: 'Microfone de lapela', preco: 380, texto: 'A fala do cliente sai limpa. Vale mais nas cenas em que alguém fala.' },
  luz: { nome: 'Painel de luz LED', preco: 420, texto: 'Acende junto com a câmera e clareia quem está perto.' },
  lente: { nome: 'Lente grande-angular', preco: 350, texto: 'Mostra o cômodo inteiro sem precisar se afastar.' },
  drone: { nome: 'Drone de entrada', preco: 1990, texto: 'Voa por fora do prédio e sobre a praia. Pilote ou programe a rota.' },
  camera: { nome: 'Câmera profissional', preco: 6900, texto: 'Imagem melhor em todas as cenas feitas na mão.' },
  dronepro: { nome: 'Drone profissional', preco: 9800, texto: 'Mais rápido, mais firme e com imagem de cinema.' }
};
export const tem = (j, id) => !!j.equip?.[id] || id === 'drone' && !!j.equip?.dronepro;
export function comprarItem(j, id) { const e = EQUIP[id]; if (!e || j.equip[id] || e.preco > j.saldo) return; j.saldo -= e.preco; j.equip[id] = true; return true; }

// ---------- cenas que cada tipo de trabalho pede ----------
export const TIPOS = {
  imovel: { lugar: 'apartamento', cenas: { sala: 'Sala', cozinha: 'Cozinha', quarto: 'Quarto', varanda: 'Varanda e mar', corretor: 'Corretor apresentando', predio: 'Prédio visto do alto' }, extra: ['predio'], fala: 'corretor' },
  casa: { lugar: 'casa', cenas: { sala: 'Sala', cozinha: 'Cozinha', quarto: 'Quarto', quintal: 'Piscina e quintal', fachada: 'Fachada', corretor: 'Corretor apresentando', altocasa: 'Casa vista do alto' }, extra: ['altocasa'], fala: 'corretor' },
  infantil: { lugar: 'festa', cenas: { decoracao: 'Mesa do bolo', brincadeira: 'Brincadeiras', parabens: 'Parabéns', vela: 'Sopro da vela', abraco: 'O abraço', festa: 'Convidados na festa', altoniver: 'Festa vista do alto' }, extra: ['altoniver'], fala: 'parabens' },
  adulto: { lugar: 'festa', cenas: { decoracao: 'Mesa do bolo', parabens: 'Parabéns', vela: 'Sopro da vela', abraco: 'O abraço', discurso: 'O discurso', pista: 'Pista de dança', altoniver: 'Festa vista do alto' }, extra: ['altoniver'], fala: 'discurso' },
  orla: { lugar: 'calcadao', cenas: { praia: 'Praia e mar', calcadao: 'Calçadão', gente: 'Pessoas de perto', quiosque: 'Quiosque', alto: 'Orla vista do alto' }, extra: ['alto'] },
  casamento: { lugar: 'casamento', cenas: { noiva: 'Entrada da noiva', aliancas: 'Troca das alianças', beijo: 'O beijo', valsa: 'Valsa', bolo: 'Corte do bolo', festa: 'Convidados na festa', altofesta: 'Cerimônia vista do alto' }, extra: ['altofesta'], fala: 'aliancas' }
};
const IMOVEL = [['Vídeo de apartamento à venda', 'imobiliária'], ['Vídeo de temporada para aluguel', 'aluguel de temporada'], ['Tour do apartamento reformado', 'escritório de arquitetura'], ['Vídeo do décimo segundo andar', 'plantão de vendas']];
const CASA = [['Vídeo de casa na praia à venda', 'imobiliária'], ['Casa de temporada com piscina', 'aluguel de temporada'], ['Tour da casa nova', 'escritório de arquitetura'], ['Casa pronta para morar', 'corretora autônoma']];
const PREDIO = ['Edifício Maré Alta', 'Residencial Vento Leste', 'Edifício Areia Branca', 'Residencial Costa Mansa'];
const INFANTIL = [['Festa de aniversário infantil', 'mãe do aniversariante'], ['Aniversário com tema e recreadora', 'casa de festas'], ['Primeira festa na casa da praia', 'tia do aniversariante']], ADULTO = [['Aniversário surpresa na casa da praia', 'família'], ['Festa de aniversário à noite', 'cerimonial'], ['Aniversário com pista de dança', 'amiga da família']];
const ORLA = [['Vídeo da orla para turistas', 'agência de turismo'], ['Propaganda do quiosque', 'quiosque da orla'], ['Vídeo de corrida no calçadão', 'assessoria de corrida'], ['Abertura de um canal de viagem', 'canal de viagem']];
const CASAL = [['Casamento na praia', 'família da noiva'], ['Casamento ao pôr do sol', 'família do noivo'], ['Casamento pé na areia', 'cerimonial']];
const NOMES = ['Renato', 'Camila', 'Seu Osvaldo', 'Bianca', 'Marcelo', 'Dona Lúcia', 'Thiago', 'Patrícia', 'Rafael', 'Juliana', 'Edson', 'Vanessa', 'Igor', 'Helena', 'Wagner', 'Sabrina'];
// o jeito do cliente muda a negociação e a cobrança
export const JEITOS = { tranquilo: { texto: 'Paga em dia e reclama pouco.', folga: .30, rigor: -.3 }, exigente: { texto: 'Paga bem, mas repara em tudo.', folga: .45, rigor: .6 }, 'pão-duro': { texto: 'Chora desconto em tudo.', folga: .10, rigor: .1 }, apressado: { texto: 'Quer para ontem e não discute preço.', folga: .35, rigor: 0 } };

export function criarTrabalho(j, semente) {
  const s = dado(semente), c = j.confianca; let q = s(), tipo = q < .40 ? 'imovel' : q < .68 ? 'casa' : 'orla'; if (c >= 10 && s() < lim((c - 2) / 90, .12, .26)) tipo = s() < .6 ? 'infantil' : 'adulto'; if (c >= 30 && s() < lim((c - 20) / 130, .12, .4)) tipo = 'casamento'; // casamento só chega para quem já tem nome no mercado
  const [titulo, papel] = s.um({ imovel: IMOVEL, casa: CASA, infantil: INFANTIL, adulto: ADULTO, orla: ORLA, casamento: CASAL }[tipo]), jeito = s.um(Object.keys(JEITOS)), base = { imovel: 650, casa: 900, infantil: 1400, adulto: 1700, orla: 500, casamento: 2900 }[tipo], fama = 1 + c / 80 + Math.log10(1 + j.seguidores / 400) * .35;
  const oferta = R50(base * fama * s.entre(.85, 1.2) * (jeito === 'exigente' ? 1.2 : jeito === 'pão-duro' ? .82 : 1)), limite = R50(oferta * (1 + JEITOS[jeito].folga * s.entre(.6, 1.2)));
  const extra = TIPOS[tipo].extra[0], querAlto = s() < .5, lar = tipo === 'imovel' ? { tipo: 'apto', semente: 1 + Math.floor(s() * 99999) } : tipo === 'casa' ? { tipo: 'casa', semente: 1 + Math.floor(s() * 99999) } : null; // cada trabalho tem a própria casa, sempre a mesma se a pessoa voltar
  return { ...(lar && { imovel: lar, onde: tipo === 'casa' ? 'Casa na praia, com piscina' : `${s.um(PREDIO)}, 12º andar` }), id: semente, tipo, titulo, cliente: s.um(NOMES), papel, jeito, oferta, limite, tentou: 0, vence: j.dia + (jeito === 'apressado' ? 1 : 2 + Math.floor(s() * 2)), pede: Object.keys(TIPOS[tipo].cenas).filter(k => k !== extra || querAlto), estado: 'nova', aviso: '', porPost: false };
}
// passa um dia: vencem os velhos, chegam novos, os posts rendem
export function novoDia(j) {
  j.dia++; const s = dado(j.sorte + j.dia * 7919); j.trabalhos = j.trabalhos.filter(t => ['fechado', 'gravado'].includes(t.estado) || t.estado === 'nova' && t.vence >= j.dia);
  const antes = j.seguidores; for (const p of j.posts) crescer(j, p);
  const quer = Math.min(4, 1 + Math.round(j.confianca / 40 + s() * 1.4)) + (j.posts.some(p => p.viral && j.dia - p.dia <= 2) ? 2 : 0), abertos = j.trabalhos.filter(t => t.estado === 'nova').length;
  for (let i = abertos; i < quer; i++) j.trabalhos.push(criarTrabalho(j, j.sorte + j.dia * 101 + i * 13)); const novos = j.trabalhos.filter(t => t.estado === 'nova'); if (novos.length > abertos) { const t = novos[novos.length - 1]; avisar(j, t.cliente, `Oi! Vi seu trabalho. Queria um orçamento: ${t.titulo.toLowerCase()}. Pago ${reais(t.oferta)}.`, 'trabalhos'); } if (j.seguidores - antes > 0) avisar(j, 'Flagra', `${mil(j.seguidores - antes)} seguidores novos desde ontem.`, 'flagra'); return { seguidores: j.seguidores - antes };
}
export function fechar(j, t) { if (t.estado !== 'nova' || j.trabalhos.some(x => ['fechado', 'gravado'].includes(x.estado))) return; t.estado = 'fechado'; t.valor = t.oferta; t.sinal = Math.floor(t.valor / 2); j.saldo += t.sinal; t.aviso = `Fechado por ${reais(t.valor)}. O sinal de ${reais(t.sinal)} já caiu.`; return true; }
export function propor(j, t, v) { // cada cliente tem um limite escondido; a primeira tentativa alta demais não perde o trabalho
  if (t.estado !== 'nova' || t.tentou > 1 || !(v > t.oferta)) return; t.tentou++;
  if (v <= t.limite) { t.oferta = v; t.aviso = `${t.cliente} topou ${reais(v)}.`; return true; }
  if (t.tentou > 1 && v > t.limite * 1.25) { t.estado = 'perdido'; t.aviso = `${t.cliente} desistiu e chamou outra pessoa.`; j.trabalhos = j.trabalhos.filter(x => x !== t); return true; }
  const sobe = Math.max(t.oferta, R50(t.oferta + (t.limite - t.oferta) * .5)); t.aviso = sobe > t.oferta ? `${reais(v)} é demais, mas chega a ${reais(sobe)}.` : `Não passa de ${reais(t.oferta)}.`; t.oferta = sobe; return true;
}
export function recusarTrabalho(j, t) { if (t.estado !== 'nova') return; j.trabalhos = j.trabalhos.filter(x => x !== t); return true; }

// ---------- nota de uma tomada ----------
// amostras: [{ t, cena: {sala: 0..1}, giro: rad/s, anda: m/s, luz: 0..1 }] · fonte: 'mao' | 'tripe' | 'drone'
export const FONTE = (j, fonte) => fonte === 'drone' ? { q: j.equip.dronepro ? 1 : .82, treme: .12 } : fonte === 'tripe' ? { q: .8, treme: 0 } : { q: j.equip.camera ? 1 : .78, treme: j.equip.estabilizador ? .25 : 1 };
export function avaliar(j, fonte, am) { // acha, para cada cena, o melhor pedaço de 3 a 5 segundos
  const f = FONTE(j, fonte), melhor = {}, cenas = new Set(am.flatMap(a => Object.keys(a.cena)));
  for (const c of cenas) for (let i = 0; i < am.length; i++) {
    let k = i, q = 0, g = 0, n = 0; while (k < am.length && am[k].t - am[i].t <= 5) { q += am[k].cena[c] ?? 0; g += lim((am[k].giro - .35) / 1.1, 0, 1) * .8 + lim((am[k].anda - .3) / 2.4, 0, 1) * .55 * f.treme; n++; k++; const d = am[k - 1].t - am[i].t; if (d < 2 || (d < 4.6 && k < am.length)) continue;
      const quadro = q / n, firme = 1 - lim(g / n, 0, 1), nota = 10 * (quadro * .46 + firme * .30 * (quadro > .15) + f.q * .16 * (quadro > .15) + lim(d / 4, 0, 1) * .08 * (quadro > .15)); if (quadro > .15 && nota > (melhor[c]?.nota ?? 0)) melhor[c] = { nota: +nota.toFixed(2), de: am[i].t, ate: am[k - 1].t, quadro, firme }; }
  }
  return melhor;
}

// ---------- edição ----------
const ORDEM = ['altofesta', 'altoniver', 'alto', 'predio', 'altocasa', 'fachada', 'corretor', 'praia', 'noiva', 'sala', 'calcadao', 'cozinha', 'aliancas', 'decoracao', 'brincadeira', 'parabens', 'vela', 'abraco', 'discurso', 'pista', 'gente', 'quarto', 'beijo', 'quiosque', 'valsa', 'bolo', 'festa', 'varanda', 'quintal'];
export function editarSozinho(fitas) { // pega o melhor pedaço de cada cena e põe numa ordem que conta a história
  const m = {}; for (const f of fitas) for (const [c, x] of Object.entries(f.cenas)) if (!m[c] || x.nota > m[c].nota) m[c] = { fita: f.id, cena: c, nota: x.nota, de: x.de, ate: Math.min(x.ate, x.de + 3.6) };
  return { cortes: Object.values(m).sort((a, b) => ORDEM.indexOf(a.cena) - ORDEM.indexOf(b.cena)), musica: 'praia', cor: 'natural', titulo: '', modo: 'auto' };
}
export function notaCorte(fitas, c) { // no manual, o pedaço que a pessoa escolheu vale pelo quanto cobre do melhor pedaço
  const f = fitas.find(f => f.id === c.fita); const r = {}; if (!f) return r; for (const [k, x] of Object.entries(f.cenas)) { const junto = Math.max(0, Math.min(c.ate, x.ate) - Math.max(c.de, x.de)), q = junto / Math.max(.5, c.ate - c.de), n = x.nota * (.45 + .55 * q); if (junto > .4) r[k] = n; } return r;
}
export function avaliarVideo(j, t, fitas, e) {
  const T = TIPOS[t.tipo], visto = {}, dur = e.cortes.reduce((s, c) => s + c.ate - c.de, 0); let longos = 0;
  for (const c of e.cortes) { if (c.ate - c.de > 7) longos++; for (const [k, n] of Object.entries(notaCorte(fitas, c))) visto[k] = Math.max(visto[k] ?? 0, n); }
  const faltou = t.pede.filter(c => !visto[c]), soma = t.pede.reduce((s, c) => s + (visto[c] ?? 0) * (c === T.fala && j.equip.microfone ? 1.06 : 1), 0) / t.pede.length, extras = Object.keys(visto).filter(c => !t.pede.includes(c)).length;
  const ritmo = e.cortes.length < 2 ? .8 : longos ? .93 : dur > 60 ? .95 : 1, cuidado = e.modo === 'auto' ? .97 : 1 + (e.titulo ? .015 : 0) + (e.cor !== 'natural' ? .01 : 0);
  let nota = lim((soma * ritmo * cuidado + extras * .25) * 1.0 - JEITOS[t.jeito].rigor * .5, 0, 10);
  const fraca = t.pede.filter(c => visto[c]).sort((a, b) => visto[a] - visto[b])[0]; return { nota: +nota.toFixed(1), faltou, visto, fraca, dur };
}
export function entregar(j, t, v) { // paga o que combinou; quem capricha ganha mais e quem falha recebe menos
  if (t.estado !== 'gravado') return; const resto = t.valor - t.sinal, bonus = v.nota >= 8.5 ? R50(t.valor * (v.nota - 7.5) * .12) : 0, corte = v.nota < 5 ? Math.round(resto * lim((5 - v.nota) / 5, .1, .8)) : 0, recebe = resto - corte + bonus, taxa = j.robo ? Math.round((t.valor - corte + bonus) * .08) : 0;
  j.saldo += recebe - taxa; const c0 = j.confianca; j.confianca = lim(j.confianca + (v.nota - 5.2) * (t.tipo === 'casamento' ? 3 : ['infantil', 'adulto'].includes(t.tipo) ? 2.4 : 2) * (v.nota > 5.2 ? 1 - j.confianca / 125 : 1), 0, 100); t.estado = 'entregue'; t.nota = v.nota; j.trabalhos = j.trabalhos.filter(x => x !== t);
  const nomes = TIPOS[t.tipo].cenas, fala = v.nota >= 8.5 ? `${t.cliente} adorou e vai indicar você.` : v.nota >= 7 ? `${t.cliente} gostou do vídeo.` : v.nota >= 5 ? `${t.cliente} aceitou, mas esperava mais.` : `${t.cliente} não gostou e descontou do valor.`;
  const motivo = v.faltou.length ? `Faltou: ${v.faltou.map(c => nomes[c].toLowerCase()).join(', ')}.` : v.fraca && v.visto[v.fraca] < 7.5 ? `A cena mais fraca foi ${nomes[v.fraca].toLowerCase()}.` : 'Todas as cenas ficaram boas.';
  const r = { id: t.id, titulo: t.titulo, cliente: t.cliente, tipo: t.tipo, nota: v.nota, recebe, bonus, corte, taxa, dia: j.dia, fala, motivo, confianca: Math.round(j.confianca - c0) }; j.historico.unshift(r); j.historico.length = Math.min(j.historico.length, 40); avisar(j, t.cliente, v.nota >= 8.5 ? 'Ficou lindo demais. Já mostrei para todo mundo e passei seu contato.' : v.nota >= 7 ? 'Gostei do vídeo, obrigado. Pagamento feito.' : v.nota >= 5 ? `Recebi. ${motivo}` : `Não era o que eu esperava. ${motivo} Descontei do valor.`); return r;
}

// ---------- rede social Flagra ----------
export function postar(j, { edicao, nota, legenda, tipo, robo = false, capa = '' }) {
  const s = dado(j.sorte + j.posts.length * 331 + j.dia * 17), forca = (nota / 10) ** 2.2 * s.entre(.6, 1.5) * (tipo === 'casamento' ? 1.35 : 1) * (robo ? 1.25 : 1), viral = nota >= 7.8 && s() < .10 + (nota - 7.8) * .10 + (robo ? .05 : 0);
  const p = { id: j.dia * 1000 + j.posts.length, dia: j.dia, edicao, nota, legenda, tipo, robo, capa, viral, alcance: Math.round((520 + j.seguidores ** .87 * 1.3) * forca * (viral ? s.entre(9, 22) : 1) + 40), vistas: 0, curtidas: 0, comentarios: [], idade: 0 };
  j.posts.unshift(p); if (j.posts.length > 30) j.posts.length = 30; crescer(j, p); if (viral) avisar(j, 'Flagra', `Seu vídeo está viralizando: ${mil(p.alcance)} pessoas devem ver.`, 'flagra'); return p;
}
const FALAS = { bom: ['Que imagem linda!', 'Quem gravou isso?', 'Quanto você cobra?', 'Ficou de cinema.', 'Salvei para mostrar em casa.', 'Que lugar é esse?', 'Essa luz ficou perfeita.', 'Manda orçamento?'], medio: ['Legal.', 'Gostei do lugar.', 'Podia ser mais curto.', 'Boa!', 'Faltou mostrar mais.'], ruim: ['Tremeu um pouco.', 'Não deu para ver direito.', 'Muito rápido.'] }, GENTE = ['lu.menezes', 'joao_vitor', 'casadapraia', 'tati.arq', 'pedrocorre', 'dona.neide', 'studio.mar', 'rafa_imoveis', 'bia.viaja', 'nando.fotos'];
export function crescer(j, p) { // sobe rápido no começo e depois assenta
  if (p.idade > 5) return; const s = dado(p.id + p.idade * 97), parte = [.46, .27, .14, .07, .04, .02][p.idade++], v = Math.round(p.alcance * parte), novos = Math.round(v * (p.nota / 10) * .03 * (p.viral ? 1.4 : 1)); p.vistas += v; p.curtidas += Math.round(v * (.03 + p.nota * .008) * s.entre(.8, 1.2)); j.seguidores += novos;
  const n = Math.min(3, 1 + Math.floor(Math.log10(v + 1))), usadas = new Set(p.comentarios.map(c => c.texto)); for (let i = 0; i < n && p.comentarios.length < 8; i++) { const texto = s.um(FALAS[p.nota >= 7.5 ? 'bom' : p.nota >= 5 ? 'medio' : 'ruim']); if (!usadas.has(texto)) { usadas.add(texto); p.comentarios.push({ de: s.um(GENTE), texto }); } } return novos;
}
export const legendaPronta = (t, s = 0) => { const L = { infantil: ['Soprou e o quintal inteiro gritou.', 'O abraço depois da vela vale a festa.', 'Tema, bolo e muita correria.'], adulto: ['Mais um ano, com quem importa.', 'A luz do varal e o mar atrás.', 'O discurso fez todo mundo chorar.'], casa: ['Pé na areia de verdade.', 'Da sala para a piscina em três passos.', 'A casa que todo mundo quer no verão.'], imovel: ['Acordar com essa vista muda o dia.', 'O mar entra pela sala.', 'Fim de tarde no décimo segundo andar.'], orla: ['A orla num dia comum.', 'Cinco minutos de caminhada e isto.', 'O calçadão antes de encher.'], casamento: ['O sim, com o mar de testemunha.', 'Ela entrou e a praia parou.', 'Fim de tarde, dois anéis e muita areia.'] }[t]; return L[s % L.length]; };

// ---------- carreira ----------
export function abrirMundo(j) { // depois do tutorial, a carreira continua sozinha
  Object.assign(j, { v: 2, dia: j.dia ?? 1, confianca: j.confianca ?? 6, seguidores: j.seguidores ?? 38, equip: j.equip ?? {}, trabalhos: j.trabalhos ?? [], posts: j.posts ?? [], historico: j.historico ?? [], fitas: j.fitas ?? [], robo: j.robo ?? false, sorte: j.sorte ?? Math.floor(Math.random() * 1e6) }); if (j.kit && j.kit !== 'nenhum') j.equip[j.kit] = true; return j;
}
export const avisar = (j, de, texto, ir) => { (j.avisos ??= []).unshift({ de, texto, ir, dia: j.dia, lido: false }); j.avisos.length = Math.min(j.avisos.length, 25); };
export const primeiro = j => ({ id: 1, tipo: 'imovel', titulo: 'Vídeo de apartamento à venda', cliente: 'Renato', papel: 'corretor', jeito: 'tranquilo', oferta: j.valor, limite: j.valor, valor: j.valor, sinal: j.sinal, tentou: 2, vence: 1, pede: ['sala', 'cozinha', 'quarto', 'varanda', 'corretor'], estado: 'fechado', aviso: '' });
