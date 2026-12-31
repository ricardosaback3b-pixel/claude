// Quem está em cada evento e o que cada um faz a cada minuto. Só regras: o cenário diz onde fica cada `onde` e o corpo toca cada `faz`.
export function sorteio(s) { // mesma semente, mesma festa
  const n = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  return { n, entre: (a, b) => a + n() * (b - a), int: (a, b) => Math.floor(a + n() * (b - a + 1)), um: l => l[Math.floor(n() * l.length)] };
}
const NOMES = {
  f: 'Ana,Bia,Camila,Clara,Dandara,Eduarda,Fernanda,Gabi,Helena,Iara,Isabela,Júlia,Larissa,Letícia,Luana,Marina,Mirella,Naiara,Paula,Rafaela,Renata,Sofia,Tainá,Yasmin,Aline,Bruna,Carol,Débora,Elisa,Flávia,Heloísa,Ingrid,Jéssica,Kelly,Lívia,Manuela,Nina,Olívia,Priscila,Sabrina'.split(','),
  m: 'André,Bruno,Caio,Davi,Diego,Eduardo,Felipe,Gustavo,Heitor,Igor,João,Kauã,Leandro,Lucas,Marcelo,Mateus,Miguel,Otávio,Paulo,Rafael,Rodrigo,Samuel,Thiago,Vinícius,Arthur,Bernardo,Cauê,Danilo,Enzo,Fábio,Guilherme,Henrique,Ítalo,Jonas,Luan,Murilo,Nicolas,Pedro,Renan,Vitor'.split(','),
};
const CABELO = { f: ['liso longo', 'liso curto', 'ondulado', 'cacheado', 'crespo', 'tranças', 'coque', 'rabo de cavalo'], m: ['curto', 'degradê', 'cacheado', 'crespo', 'ondulado', 'raspado', 'topete'] };

// a programação: hora em que começa, e se é um momento que vale filmar
export const PROGRAMAS = {
  casamento: { nome: 'Casamento', fim: 1200, itens: [
    [960, 'montagem', 'Escolha onde deixar as câmeras'], [990, 'chegada', 'Os convidados chegam'], [1020, 'noivo', 'O noivo entra', 2], [1026, 'cortejo', 'Os pais e os padrinhos entram', 1],
    [1034, 'noiva', 'A noiva entra', 5], [1040, 'cerimonia', 'A cerimônia', 1], [1052, 'aliancas', 'As alianças', 4], [1056, 'beijo', 'O beijo', 5], [1058, 'saida', 'A saída com pétalas', 4],
    [1080, 'festa', 'A festa começa', 1], [1110, 'valsa', 'A primeira dança', 4], [1120, 'pista', 'A pista abre', 2], [1155, 'bolo', 'O corte do bolo', 3], [1165, 'pista2', 'A pista continua', 2], [1190, 'despedida', 'Os convidados vão embora']] },
  infantil: { nome: 'Aniversário infantil', fim: 1140, itens: [
    [900, 'montagem', 'Escolha onde deixar as câmeras'], [930, 'chegada', 'As crianças chegam', 1], [960, 'brincadeira', 'Brincadeiras com a recreadora', 2], [1020, 'chamada', 'Todos vão para a mesa do bolo'],
    [1026, 'parabens', 'Parabéns', 4], [1030, 'vela', 'O sopro da vela', 5], [1031, 'abraco', 'O abraço', 5], [1032, 'fatia', 'O primeiro pedaço', 3], [1040, 'comer', 'Bolo e docinhos', 1], [1065, 'surpresa', 'O balão surpresa estoura', 4], [1070, 'presentes', 'Os presentes', 2], [1100, 'despedida', 'As famílias vão embora']] },
  adulto: { nome: 'Aniversário', fim: 1380, itens: [
    [1110, 'montagem', 'Escolha onde deixar as câmeras'], [1140, 'chegada', 'Os convidados chegam', 1], [1200, 'conversa', 'Conversa e bebida', 1], [1260, 'chamada', 'Todos vão para a mesa do bolo'],
    [1266, 'parabens', 'Parabéns', 4], [1270, 'vela', 'O sopro da vela', 5], [1271, 'abraco', 'O abraço', 5], [1272, 'discurso', 'O discurso', 3], [1280, 'pista', 'A pista abre', 2], [1350, 'despedida', 'Os convidados vão embora']] },
};
export const hora = m => `${Math.floor(m / 60)}h${String(Math.floor(m % 60)).padStart(2, '0')}`;
export const agora = (tipo, m) => PROGRAMAS[tipo].itens.findLast(i => i[0] <= m) ?? PROGRAMAS[tipo].itens[0];

// monta as pessoas de uma festa. `principal` ganha o corpo e o rosto de maior qualidade.
export function elenco(tipo, semente, convidados = 24) {
  const s = sorteio(semente), usados = new Set(), lista = [], abre = PROGRAMAS[tipo].itens.find(i => i[1] === 'chegada')[0];
  const pessoa = (funcao, sexo, idade, x = {}) => {
    const livres = NOMES[sexo].filter(n => !usados.has(n)), nome = s.um(livres.length ? livres : NOMES[sexo]); usados.add(nome);
    const alto = sexo === 'm' ? s.entre(1.66, 1.88) : s.entre(1.54, 1.76), p = { id: lista.length, funcao, nome, sexo, idade, pele: s.n() ** 1.45, cabelo: s.um(CABELO[sexo]), corpo: s.entre(-.6, .9),
      altura: +(idade < 18 ? alto * (.47 + .53 * (idade / 18) ** .8) : alto).toFixed(2), grisalho: idade > 45 ? Math.min(1, (idade - 45) / 25) * s.entre(.5, 1) : 0, chega: 0, principal: false, roupa: 'festa', ...x };
    lista.push(p); return p;
  };
  const filho = (a, b, funcao, sexo, idade, x) => pessoa(funcao, sexo, idade, { pele: Math.min(1, Math.max(0, (a.pele + b.pele) / 2 + s.entre(-.1, .1))), pais: [a.id, b.id], ...x }); // puxa a cor dos pais
  const pais = (idadeFilho, funcoes, x) => { const i = idadeFilho + s.int(22, 36); return [pessoa(funcoes[0], 'f', i, x), pessoa(funcoes[1], 'm', i + s.int(-2, 6), x)]; };
  const S = () => s.um(['f', 'm']);
  if (tipo === 'casamento') {
    for (const [f, sx, r] of [['noiva', 'f', 'vestido de noiva'], ['noivo', 'm', 'terno do noivo']]) { const i = s.int(24, 38), [a, b] = pais(i, ['mãe d' + (sx === 'f' ? 'a noiva' : 'o noivo'), 'pai d' + (sx === 'f' ? 'a noiva' : 'o noivo')], { principal: true, roupa: 'gala' }); filho(a, b, f, sx, i, { principal: true, roupa: r }); }
    pessoa('celebrante', S(), s.int(40, 68), { principal: true, roupa: s.um(['batina', 'terno escuro', 'túnica clara']) });
    for (let k = 0; k < 4; k++) pessoa(k % 2 ? 'padrinho' : 'madrinha', k % 2 ? 'm' : 'f', s.int(23, 42), { roupa: 'gala' });
    pessoa('daminha', 'f', s.int(4, 8), { roupa: 'vestido de daminha' });
  } else {
    const kid = tipo === 'infantil', i = kid ? s.int(3, 9) : s.int(20, 60), [a, b] = pais(i, ['mãe', 'pai'], { principal: true });
    filho(a, b, 'aniversariante', S(), i, { principal: true, roupa: kid ? 'fantasia da festa' : 'festa' });
    if (kid) { if (s.n() < .6) filho(a, b, 'irmão', S(), s.int(3, Math.min(13, a.idade - 20))); pessoa('avó', 'f', a.idade + s.int(22, 32), { chega: abre }); pessoa('recreadora', S(), s.int(19, 30), { roupa: 'uniforme colorido' }); }
    else pessoa('DJ', S(), s.int(22, 45), { roupa: 'casual escuro' });
  }
  pessoa('garçom', S(), s.int(20, 45), { roupa: 'uniforme' });
  while (convidados > 0) { // cada família chega junta, e uma ou outra se atrasa
    const chega = Math.round(abre + (s.n() < .1 ? s.entre(25, 45) : s.entre(0, 24))), familia = lista.length, x = { chega, familia }, criancas = tipo === 'infantil' ? s.int(1, 2) : s.n() < .2 ? 1 : 0;
    const a = pessoa('convidado', 'f', s.int(24, tipo === 'infantil' ? 44 : 70), x), b = s.n() < .65 ? pessoa('convidado', 'm', Math.max(22, a.idade + s.int(-3, 6)), x) : a;
    for (let k = 0; k < criancas; k++) filho(a, b, 'criança', S(), Math.max(3, Math.min(12, a.idade - s.int(21, 33))), x);
    convidados -= lista.length - familia;
  }
  return lista;
}

// o que cada função faz em cada parte da programação: [gesto, lugar, para onde olha]. `resto` vale para quem não está na linha.
const ROTEIRO = {
  casamento: {
    montagem: { resto: null, garçom: ['arrumar', 'mesas'], celebrante: ['esperar', 'altar'] },
    chegada: { resto: ['sentado', 'cadeiras'], noiva: null, 'pai da noiva': null, madrinha: null, padrinho: null, daminha: null, noivo: ['receber', 'entrada'], celebrante: ['esperar', 'altar'], garçom: ['arrumar', 'mesas'] },
    noivo: { igual: 'chegada', resto: ['sentado', 'cadeiras', 'noivo'], noivo: ['andar', 'passarela', 'altar'] },
    cortejo: { igual: 'noivo', noivo: ['esperar', 'altar', 'passarela'], 'mãe do noivo': ['andar', 'passarela', 'altar'], 'pai do noivo': ['andar', 'passarela', 'altar'], 'mãe da noiva': ['andar', 'passarela', 'altar'], madrinha: ['andar', 'passarela', 'altar'], padrinho: ['andar', 'passarela', 'altar'] },
    noiva: { resto: ['de pé', 'cadeiras', 'noiva'], noivo: ['emocionado', 'altar', 'noiva'], noiva: ['andar', 'passarela', 'noivo'], 'pai da noiva': ['de braço dado', 'passarela', 'noivo'], daminha: ['jogar pétalas', 'passarela', 'altar'], celebrante: ['esperar', 'altar', 'noiva'], madrinha: ['de pé', 'lado do altar', 'noiva'], padrinho: ['de pé', 'lado do altar', 'noiva'], garçom: ['arrumar', 'mesas'] },
    cerimonia: { resto: ['sentado', 'cadeiras', 'altar'], noivo: ['mãos dadas', 'altar', 'noiva'], noiva: ['mãos dadas', 'altar', 'noivo'], celebrante: ['falar', 'altar', 'noiva'], madrinha: ['de pé', 'lado do altar', 'noiva'], padrinho: ['de pé', 'lado do altar', 'noiva'], garçom: ['arrumar', 'mesas'] },
    aliancas: { igual: 'cerimonia', noivo: ['colocar aliança', 'altar', 'noiva'], noiva: ['colocar aliança', 'altar', 'noivo'] },
    beijo: { igual: 'cerimonia', resto: ['aplaudir de pé', 'cadeiras', 'altar'], noivo: ['beijar', 'altar', 'noiva'], noiva: ['beijar', 'altar', 'noivo'], celebrante: ['aplaudir', 'altar', 'noiva'], madrinha: ['aplaudir', 'lado do altar', 'noiva'], padrinho: ['aplaudir', 'lado do altar', 'noiva'] },
    saida: { igual: 'beijo', resto: ['jogar pétalas', 'beira da passarela', 'noiva'], noivo: ['andar', 'passarela', 'saída'], noiva: ['andar', 'passarela', 'saída'] },
    festa: { resto: ['conversar', 'mesas'], garçom: ['servir', 'mesas'], celebrante: null, noiva: ['cumprimentar', 'mesas'], noivo: ['cumprimentar', 'mesas'], criança: ['correr', 'pista'], daminha: ['correr', 'pista'] },
    valsa: { igual: 'festa', resto: ['olhar', 'beira da pista', 'noiva'], noiva: ['valsa', 'pista', 'noivo'], noivo: ['valsa', 'pista', 'noiva'] },
    pista: { resto: ['dançar', 'pista'], garçom: ['servir', 'mesas'], celebrante: null },
    bolo: { resto: ['olhar', 'mesa do bolo', 'noiva'], garçom: ['servir', 'mesas'], celebrante: null, noiva: ['cortar o bolo', 'mesa do bolo', 'bolo'], noivo: ['cortar o bolo', 'mesa do bolo', 'bolo'] },
    pista2: { igual: 'pista' }, despedida: { resto: ['ir embora', 'saída'], garçom: ['arrumar', 'mesas'], celebrante: null, noiva: ['despedir', 'saída'], noivo: ['despedir', 'saída'] },
  },
  infantil: {
    montagem: { resto: null, mãe: ['arrumar', 'mesa do bolo'], pai: ['encher balão', 'mesas'], aniversariante: ['correr', 'salão'], irmão: ['correr', 'salão'], recreadora: ['arrumar', 'brinquedos'], garçom: ['arrumar', 'mesas'] },
    chegada: { resto: ['conversar', 'mesas'], mãe: ['receber', 'entrada'], pai: ['receber', 'entrada'], aniversariante: ['receber', 'entrada'], criança: ['correr', 'salão'], irmão: ['correr', 'salão'], recreadora: ['chamar', 'brinquedos'], garçom: ['servir', 'mesas'] },
    brincadeira: { resto: ['conversar', 'mesas'], mãe: ['conversar', 'mesas'], pai: ['filmar com o celular', 'brinquedos', 'aniversariante'], aniversariante: ['brincar', 'brinquedos'], criança: ['brincar', 'brinquedos'], irmão: ['brincar', 'brinquedos'], recreadora: ['animar', 'brinquedos', 'aniversariante'], garçom: ['servir', 'mesas'] },
    chamada: { resto: ['de pé', 'volta da mesa do bolo', 'aniversariante'], mãe: ['acender a vela', 'mesa do bolo', 'bolo'], pai: ['de pé', 'mesa do bolo', 'aniversariante'], aniversariante: ['de pé', 'atrás do bolo', 'bolo'], garçom: ['esperar', 'mesas'] },
    parabens: { igual: 'chamada', resto: ['bater palma', 'volta da mesa do bolo', 'aniversariante'], mãe: ['bater palma', 'mesa do bolo', 'aniversariante'], pai: ['bater palma', 'mesa do bolo', 'aniversariante'], aniversariante: ['bater palma', 'atrás do bolo', 'bolo'] },
    vela: { igual: 'parabens', aniversariante: ['soprar a vela', 'atrás do bolo', 'bolo'], resto: ['comemorar', 'volta da mesa do bolo', 'aniversariante'] },
    abraco: { igual: 'vela', aniversariante: ['de pé', 'abraço', 'mãe'], mãe: ['abraçar', 'abraço', 'aniversariante'], resto: ['aplaudir', 'volta da mesa do bolo', 'aniversariante'], pai: ['aplaudir', 'mesa do bolo', 'aniversariante'] },
    fatia: { igual: 'parabens', aniversariante: ['entregar bolo', 'atrás do bolo', 'mãe'], mãe: ['receber bolo', 'mesa do bolo', 'aniversariante'] },
    comer: { resto: ['comer', 'mesas'], garçom: ['servir', 'mesas'] },
    surpresa: { resto: ['olhar', 'mesas', 'aniversariante'], aniversariante: ['estourar balão', 'salão'], criança: ['pegar bala', 'salão'], irmão: ['pegar bala', 'salão'], recreadora: ['animar', 'salão', 'aniversariante'], pai: ['filmar com o celular', 'salão', 'aniversariante'], garçom: ['servir', 'mesas'] },
    presentes: { resto: ['conversar', 'mesas'], aniversariante: ['abrir presente', 'sofá'], mãe: ['ajudar', 'sofá', 'aniversariante'], pai: ['filmar com o celular', 'sofá', 'aniversariante'], criança: ['olhar', 'sofá', 'aniversariante'], irmão: ['olhar', 'sofá', 'aniversariante'], garçom: ['servir', 'mesas'] },
    despedida: { resto: ['ir embora', 'saída'], mãe: ['despedir', 'saída'], pai: ['despedir', 'saída'], aniversariante: ['despedir', 'saída'], irmão: ['correr', 'salão'], garçom: ['arrumar', 'mesas'], recreadora: ['arrumar', 'brinquedos'] },
  },
  adulto: {
    montagem: { resto: null, aniversariante: ['arrumar', 'mesas'], DJ: ['arrumar', 'som'], garçom: ['arrumar', 'mesas'] },
    chegada: { resto: ['conversar', 'mesas'], aniversariante: ['receber', 'entrada'], DJ: ['tocar', 'som'], garçom: ['servir', 'mesas'] },
    conversa: { resto: ['brindar', 'mesas'], aniversariante: ['cumprimentar', 'mesas'], criança: ['correr', 'salão'], DJ: ['tocar', 'som'], garçom: ['servir', 'mesas'] },
    chamada: { resto: ['de pé', 'volta da mesa do bolo', 'aniversariante'], aniversariante: ['de pé', 'atrás do bolo', 'bolo'], mãe: ['acender a vela', 'mesa do bolo', 'bolo'], DJ: ['esperar', 'som'], garçom: ['esperar', 'mesas'] },
    parabens: { igual: 'chamada', resto: ['bater palma', 'volta da mesa do bolo', 'aniversariante'], mãe: ['bater palma', 'mesa do bolo', 'aniversariante'], pai: ['bater palma', 'mesa do bolo', 'aniversariante'] },
    vela: { igual: 'parabens', aniversariante: ['soprar a vela', 'atrás do bolo', 'bolo'], resto: ['comemorar', 'volta da mesa do bolo', 'aniversariante'] },
    abraco: { igual: 'vela', aniversariante: ['de pé', 'abraço', 'mãe'], mãe: ['abraçar', 'abraço', 'aniversariante'], resto: ['aplaudir', 'volta da mesa do bolo', 'aniversariante'], pai: ['aplaudir', 'mesa do bolo', 'aniversariante'] },
    discurso: { igual: 'chamada', aniversariante: ['falar', 'atrás do bolo'], mãe: ['emocionado', 'mesa do bolo', 'aniversariante'] },
    pista: { resto: ['dançar', 'pista'], DJ: ['tocar', 'som'], garçom: ['servir', 'mesas'] },
    despedida: { resto: ['ir embora', 'saída'], aniversariante: ['despedir', 'saída'], mãe: ['despedir', 'saída'], pai: ['despedir', 'saída'], DJ: ['arrumar', 'som'], garçom: ['arrumar', 'mesas'] },
  },
};
const linha = (tipo, parte, f) => { // a própria função vence o `resto`, mesmo vinda da parte copiada
  const cadeia = []; for (let r = ROTEIRO[tipo][parte]; r; r = ROTEIRO[tipo][r.igual]) cadeia.push(r);
  return (cadeia.find(r => f in r) ?? cadeia.find(r => 'resto' in r))[cadeia.some(r => f in r) ? f : 'resto'];
};

// o que a pessoa faz agora: null se não está no lugar
export function fazendo(tipo, p, m) {
  const t = linha(tipo, agora(tipo, m)[1], p.funcao);
  if (!t || m < p.chega || m >= PROGRAMAS[tipo].fim) return null;
  if (p.chega && m < p.chega + 3) return { faz: 'chegar', onde: 'entrada' };
  return { faz: t[0], onde: t[1], olha: t[2] };
}
export { ROTEIRO };
