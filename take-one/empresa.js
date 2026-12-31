// A empresa: calendário, contas do mês e a equipe com salário. Só regras, sem tela e sem IA (testa-mercado.mjs).
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), R50 = v => Math.round(v / 50) * 50;
export function dado(s) { s = (s * 2654435761) >>> 0 || 1; const n = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; for (let i = 0; i < 4; i++) n(); return Object.assign(n, { um: l => l[Math.floor(n() * l.length)], entre: (a, b) => a + (b - a) * n() }); }

// ---------- calendário: o dia 1 da carreira é segunda, 4 de janeiro ----------
const SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const dataDe = dia => new Date(2027, 0, 3 + dia), fimDeSemana = dia => [0, 6].includes(dataDe(dia).getDay());
export const diaEscrito = dia => { const d = dataDe(dia); return `${SEM[d.getDay()]}, ${d.getDate()} de ${MES[d.getMonth()]}`; };
export const quandoFica = (dia, hoje) => dia === hoje ? 'hoje' : dia === hoje + 1 ? 'amanhã' : diaEscrito(dia);

// ---------- equipe: salários na faixa do mercado brasileiro de 2026 ----------
export const CARGOS = {
  videomaker: { nome: 'Videomaker', faixa: [2200, 4800], faz: 'Grava um trabalho inteiro no seu lugar, no dia marcado.' },
  fotografo: { nome: 'Fotógrafo', faixa: [2100, 4400], faz: 'Vai com você e entrega as fotos que o cliente pediu.' },
  editor: { nome: 'Editor de vídeo', faixa: [2250, 4800], faz: 'Melhora a edição automática e os vídeos da equipe.' },
  piloto: { nome: 'Piloto de drone', faixa: [2250, 3750], faz: 'Faz a imagem do alto nos seus trabalhos. Usa o seu drone.' }
};
const NOME = { f: ['Talita', 'Rebeca', 'Joana', 'Mirela', 'Luciana', 'Paloma', 'Cíntia', 'Raíssa'], m: ['Fabrício', 'Wesley', 'Nando', 'Cristiano', 'Everton', 'Douglas', 'Ramon', 'Jairo'] }, JEITO = ['Chega sempre antes da hora.', 'Fala pouco e trabalha muito.', 'Tem olho bom para luz.', 'Aprende rápido.', 'Veio de emissora de TV.', 'Fazia casamentos sozinho.', 'Cuida bem do equipamento.', 'Conhece todo mundo na orla.'];
export const mesas = j => ['mesa1', 'mesa2'].filter(m => j.equip[m]).length;
export function candidatos(j) { // quatro pessoas novas por semana
  const sem = Math.floor((j.dia - 1) / 7), ja = new Set((j.equipe ?? []).map(p => p.id)), s = dado(j.sorte + sem * 613), usados = new Set((j.equipe ?? []).map(p => p.nome)), outros = Object.keys(CARGOS).slice(1), gira = Math.floor(s() * 3); return [...Array(4)].map((_, i) => {
    const cargo = i ? outros[(gira + i) % 3] : 'videomaker', sexo = s() < .5 ? 'f' : 'm', nivel = +lim(s.entre(3, 6 + j.confianca / 28), 3, 9.5).toFixed(1), [a, b] = CARGOS[cargo].faixa; return { id: sem * 10 + i + 1, nome: (() => { const l = NOME[sexo].filter(n => !usados.has(n)), n = s.um(l); usados.add(n); return n; })(), sexo, cargo, nivel, salario: R50(a + (b - a) * (nivel - 3) / 6.5 * s.entre(.85, 1.1)), jeito: s.um(JEITO), semente: Math.floor(s() * 9999) }; }).filter(c => !ja.has(c.id));
}
export function contratar(j, c) { j.equipe ??= []; if (j.equipe.length >= mesas(j) || j.equipe.some(p => p.id === c.id)) return; j.equipe.push({ ...c, desde: j.dia, feitos: 0 }); return true; }
const proporcional = (j, p) => { const hoje = dataDe(j.dia), ini = new Date(hoje.getFullYear(), hoje.getMonth(), 1), d = Math.min(30, Math.round((hoje - ini) / 864e5), j.dia - p.desde); return Math.max(0, Math.round(p.salario * d / 30)); };
export function demitir(j, p) { if (j.trabalhos.some(t => t.quem === p.id)) return; const v = proporcional(j, p); j.saldo -= v; gasta(j, v); j.equipe = j.equipe.filter(x => x !== p); return true; }
export const livre = (j, cargo, dia) => (j.equipe ?? []).find(p => p.cargo === cargo && !j.trabalhos.some(t => t.quem === p.id && t.quando === dia));
export function mandar(j, t) { const p = livre(j, 'videomaker', t.quando); if (t.estado !== 'fechado' || !p) return; t.quem = p.id; return p; }
export function notaDaEquipe(j, t, p, s) { // o que sai quando a pessoa grava sozinha
  const ed = (j.equipe ?? []).find(e => e.cargo === 'editor'), alto = t.pede.some(c => /^alt|predio/.test(c)), dr = j.equip.drone || j.equip.dronepro; return +lim(3.7 + p.nivel * .5 + (j.equip.camera ? .35 : 0) + (j.equip.estabilizador ? .15 : 0) + (ed ? .2 + ed.nivel * .03 : 0) - (alto && !dr ? .6 : 0) + s.entre(-.5, .5), 1, 9.8).toFixed(1);
}

// ---------- contas do mês ----------
export const CONTAS = { aluguel: ['Aluguel do quarto', 950], casa: ['Luz, água e internet', 230], celular: ['Plano do celular', 60] };
export const ganha = (j, v) => { (j.mes ??= { entrou: 0, gastou: 0 }).entrou += v; }, gasta = (j, v) => { (j.mes ??= { entrou: 0, gastou: 0 }).gastou += v; };
export const previsao = j => { const f = dataDe(j.dia), u = new Date(f.getFullYear(), f.getMonth() + 1, 1), contas = Object.values(CONTAS).reduce((s, c) => s + c[1], 0), salarios = (j.equipe ?? []).reduce((s, p) => s + p.salario, 0); return { mes: MES[f.getMonth()], faltam: Math.round((u - f) / 864e5), contas, salarios, total: contas + salarios }; };
export function virouMes(j) { // roda no dia 1: paga tudo e guarda o resumo
  const d = dataDe(j.dia); if (d.getDate() !== 1) return; const nome = MES[(d.getMonth() + 11) % 12], contas = Object.values(CONTAS).reduce((s, c) => s + c[1], 0), salarios = (j.equipe ?? []).reduce((s, p) => { const dias = j.dia - p.desde; return s + Math.round(p.salario * Math.min(1, dias / 30)); }, 0), m = j.mes ?? { entrou: 0, gastou: 0 };
  j.saldo -= contas + salarios; const r = { nome, entrou: m.entrou, equipamento: m.gastou, contas, salarios, sobrou: m.entrou - m.gastou - contas - salarios, saldo: j.saldo }; (j.meses ??= []).unshift(r); j.meses.length = Math.min(j.meses.length, 24); j.mes = { entrou: 0, gastou: 0 };
  for (const p of j.equipe ?? []) p.nivel = +Math.min(10, p.nivel + .12).toFixed(2); if (j.saldo < 0 && j.equipe?.length) { const [p] = j.equipe.splice(0, 1); for (const t of j.trabalhos) if (t.quem === p.id) delete t.quem; r.saiu = p.nome; } return r;
}
