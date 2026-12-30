// Da função para a aparência: a ficha de cada pessoa (gente.js) vira o pedido que a fábrica (pessoa.js) entende.
import { sorteio } from './gente.js';
const lim = x => Math.min(1, Math.max(0, x)), mistura = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const VEST = ['#2f6f73', '#7a2f45', '#3d4f7d', '#b0713f', '#5d6b45', '#8a5a83', '#c08b8b', '#2b3a55', '#a88a55', '#356b4f'], CAMISA = ['#ffffff', '#8fb0c9', '#e0b45c', '#6f8f6a', '#c96f5f', '#44506a', '#d8cfc0', '#7f6a9a'], CABELO = ['#2a1b13', '#1d1512', '#3a2619', '#4d3322', '#6b4a30', '#241a18'];
const CORTE = { f: { 'liso longo': 'long01', 'liso curto': 'bob01', ondulado: 'toigo_curled_under_bob', cacheado: 'bob02', crespo: 'afro01', 'tranças': 'braid01', coque: 'elvs_reverse_french_braid_bun', 'rabo de cavalo': 'ponytail01' }, m: { curto: 'short02', 'degradê': 'short04', cacheado: 'short01', crespo: 'afro01', ondulado: 'short01', raspado: 'short04' }, menina: { 'liso curto': 'bob02', ondulado: 'elvs_double_mh_braid', cacheado: 'bob02', coque: 'elvs_double_mh_braid' } };

/** tema: cor da festa. Devolve o spec da fábrica; `pecas` traz [nome, tipo do pano, cor]. */
export function aparencia(p, semente = 1, tema = '#d86f8f') {
  const s = sorteio(semente * 977 + p.id * 7919 + 13), kid = p.idade < 14, f = p.sexo === 'f', base = kid ? (f ? 'menina' : 'menino') : f ? 'mulher' : 'homem', t = p.pele, pecas = [];
  const tracos = lim(t + s.entre(-.2, .2)), F = { africano: tracos * 1.05 - .35, europeu: .55 - tracos * .95, asiatico: s.n() < .1 ? .7 : s.entre(-.3, .1) };
  for (const k of ['nariz', 'queixo', 'redondo', 'olhos', 'boca']) F[k] = s.entre(-.45, .55); if (f) F.queixo -= .25; if (kid) { F.queixo = -.2; F.nariz *= .4; }
  if (p.corpo > 0) F.gordo = p.corpo * (kid ? .45 : p.funcao === 'noiva' ? .25 : .75); else F.magro = -p.corpo * .7; if (!kid && !f) F.forte = s.entre(0, .45);
  if (kid) p.idade < 8 ? F.pequeno = lim((8 - p.idade) / 4.5) : F.crescido = lim((p.idade - 8) / 5) * .9; else F.velho = lim((p.idade - 30) / 52);
  let corte = (kid && f ? CORTE.menina[p.cabelo] : 0) || CORTE[f ? 'f' : 'm'][p.cabelo], cor = s.um(CABELO); if (t > .6) cor = s.um(CABELO.slice(0, 2)); if (f && p.idade > 60 && corte === 'long01') corte = 'toigo_curled_under_bob'; cor = mistura(cor, '#c9c5bf', p.grisalho * .95);
  const o = { base, formas: F, tom: { africana: lim(.08 + t * .86), asiatica: 0 }, faixa: p.idade < 40 ? 'jovem' : p.idade < 60 ? 'meia' : 'velha', altura: p.altura, cabelo: corte, corCabelo: cor, dentes: p.principal, sapato: kid ? 'shoes05' : f ? 'shoes04' : 'shoes02', corSapato: kid ? '#ffffff' : '#4a3a32', olhos: t < .25 && s.n() < .3 ? s.um(['green', 'blue']) : 'brown', pecas };
  const longo = c => { pecas.push(['manto-longo', 'cetim', c], ['sapatilha', 'cetim', c]); o.sapato = null; };
  const social = () => o.roupa = s.um(['male_elegantsuit01', 'toigo_suit_with_jacket_and_bowtie', 'toigo_male_double-breasted_suit']);
  switch (p.funcao) {
    case 'noiva': pecas.push(['manto-noiva', 'noiva', '#fbf6ee'], ['veu', 'veu', '#ffffff'], ['sapatilha', 'cetim', '#f4eee4']); o.sapato = null; o.cabelo = 'rehmanpolanski_hair_bun_brown'; break;
    case 'noivo': o.roupa = 'male_elegantsuit01'; o.corSapato = '#2a2320'; o.cabelo = o.cabelo === 'afro01' ? 'afro01' : 'short04'; break;
    case 'celebrante': p.roupa === 'terno escuro' ? f ? o.roupa = 'toigo_female_suit' : social() : pecas.push(['manto-batina', 'liso', p.roupa === 'batina' ? '#f3efe5' : '#e3d9c4']); o.corSapato = '#3a2f2a'; break;
    case 'madrinha': longo('#9db09a'); o.cabelo = f && ['bob01', 'bob02'].includes(o.cabelo) ? o.cabelo : 'elvs_reverse_french_braid_bun'; break;
    case 'padrinho': o.roupa = 'toigo_suit_with_jacket_and_bowtie'; break;
    case 'mãe da noiva': longo('#7c5a78'); break; case 'mãe do noivo': longo('#40587c'); break; case 'pai da noiva': case 'pai do noivo': o.roupa = 'male_elegantsuit01'; break;
    case 'daminha': pecas.push(['manto-princesa', 'cetim', '#f6efe4'], ['sapatilha', 'cetim', '#f6efe4']); o.sapato = null; break;
    case 'aniversariante': if (kid) { if (f) { pecas.push(['manto-princesa', 'cetim', tema], ['sapatilha', 'cetim', tema]); o.sapato = null; } else { o.roupa = 'male_casualsuit06'; o.corRoupa = tema; pecas.push(['capa', 'cetim', '#b8322f']); } } else if (f) { o.roupa = 'toigo_halter_dress_midi'; o.corRoupa = tema; } else { o.roupa = 'male_casualsuit01'; } break;
    case 'garçom': o.roupa = f ? 'toigo_female_suit' : 'toigo_suit_with_jacket_and_bowtie'; if (f) o.cabelo = 'elvs_reverse_french_braid_bun'; break;
    case 'recreadora': o.roupa = f ? 'female_casualsuit01' : 'male_casualsuit04'; o.corRoupa = '#f0b429'; o.sapato = 'shoes05'; break;
    case 'DJ': o.roupa = f ? 'female_casualsuit01' : 'male_casualsuit02'; o.corRoupa = '#2b2b30'; break;
    default: { const gala = p.gala; // convidados e família
      if (kid) { if (f && s.n() < .65) { o.roupa = 'toigo_dress_with_tiered_skirt'; o.corRoupa = s.um(['#e79ab5', '#9cc3dd', '#f0d58a', '#c3a6da', '#a9d3b0']); } else { o.roupa = f ? s.um(['female_casualsuit01', 'female_casualsuit02']) : gala ? 'male_casualsuit01' : s.um(['male_casualsuit01', 'male_casualsuit06', 'male_casualsuit02']); o.corRoupa = o.roupa === 'male_casualsuit01' ? null : s.um(CAMISA); } }
      else if (f) { const q = s.n(); if (gala && q < .35) longo(s.um(VEST)); else if (q < .55) { o.roupa = 'toigo_halter_dress_midi'; o.corRoupa = s.um(VEST); } else if (q < .75) { o.roupa = p.idade > 50 ? 'female_elegantsuit01' : 'toigo_strapless_ruffle_top_dress'; } else { o.roupa = gala ? 'toigo_dress_with_tiered_skirt' : 'female_casualsuit01'; o.corRoupa = s.um(gala ? VEST : CAMISA); } }
      else if (gala && s.n() < .75) social(); else { o.roupa = gala || s.n() < .4 ? 'male_casualsuit01' : s.um(['male_casualsuit02', 'male_casualsuit04', 'male_casualsuit06']); if (o.roupa !== 'male_casualsuit01') o.corRoupa = s.um(CAMISA); } }
  }
  return o;
}
