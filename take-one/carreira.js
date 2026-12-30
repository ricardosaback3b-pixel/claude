// Novo jogo: login, escolha do personagem e começo da carreira
import { motor, paisagem } from './inicio.js';
import { exigir, usuario } from './conta.js';
import { adiantar, comecar, deitar, parar, visitar } from './jogo.js';

const $ = id => document.getElementById(id), tela = $('elenco'), pessoas = [...tela.querySelectorAll('.pessoa')], parado = matchMedia('(prefers-reduced-motion:reduce)').matches;
const espera = ms => new Promise(f => setTimeout(f, parado ? 0 : ms)), ler = k => { try { return localStorage.getItem('takeone_' + k); } catch { return null; } };
// shortcut: a carreira fica só neste aparelho; passar para o Firestore quando houver progresso para salvar
const carreira = id => { try { const c = JSON.parse(ler('carreira_' + id)); return c && ['ele', 'ela'].includes(c.personagem) && typeof c.nome === 'string' ? c : null; } catch { return null; } };
const mostrarContinuar = () => { $('continuar').hidden = !carreira(usuario()?.uid ?? ler('ultima')); };
addEventListener('conta', mostrarContinuar); mostrarContinuar();

let dono, anterior, ocupado = false;
function escolher(p) {
  if (p) tela.dataset.p = p; else delete tela.dataset.p;
  pessoas.forEach(b => b.setAttribute('aria-pressed', b.dataset.p === p)); $('dados').inert = !p;
}
function escrever(titulo, texto) { $('elenco-t').textContent = titulo; $('elenco-p').textContent = texto; }
async function jogar(c) { // sai da escolha e entra no quarto
  await comecar(c, () => { try { localStorage.setItem('takeone_carreira_' + dono.uid, JSON.stringify(c)); } catch {} }, sairDoJogo);
}
async function sairDoJogo() {
  if (ocupado) return; ocupado = true; motor.pausar(true); parar(); tela.hidden = true; tela.classList.remove('aberto', 'bate'); mostrarContinuar(); motor.pausar(false); paisagem(false); await espera(300); ocupado = false; $('continuar').focus({ preventScroll: true });
}
async function abrir() {
  tela.classList.remove('bate'); adiantar();
  escolher(null); $('nome').value = anterior?.nome ?? (dono.displayName || '').trim().split(' ')[0].slice(0, 24);
  escrever('Quem vai segurar a câmera?', anterior ? `Começar de novo apaga a carreira de ${anterior.nome}.` : 'Escolha quem você vai ser nesta carreira.');
  await Promise.all(pessoas.map(b => b.querySelector('img').decode().catch(() => {}))); // a imagem entra pronta, sem piscar
  motor.pausar(true); motor.foto?.($('borrado')); paisagem(true); tela.hidden = false; tela.offsetWidth; tela.classList.add('aberto'); $('elenco-t').focus({ preventScroll: true });
}
async function fechar() {
  if (ocupado) return; ocupado = true; tela.classList.remove('aberto'); mostrarContinuar(); paisagem(false); await espera(420); tela.hidden = true; motor.pausar(false); ocupado = false; $('novo').focus({ preventScroll: true });
}
const entrar = async continuar => {
  if (ocupado) return; ocupado = true;
  try { if (continuar && usuario()) deitar(); dono = await exigir(); if (!dono) return; anterior = carreira(dono.uid); if (continuar && anterior) { motor.pausar(true); paisagem(true); await jogar(anterior); } else await abrir(); } finally { ocupado = false; }
};
$('novo').onclick = () => entrar(false); $('continuar').onclick = () => entrar(true); $('voltar').onclick = fechar;
pessoas.forEach(b => b.onclick = () => escolher(b.dataset.p));
addEventListener('keydown', e => { if (e.key === 'Escape' && !tela.hidden) fechar(); });
$('ficha').onsubmit = async e => {
  e.preventDefault(); const nome = $('nome').value.trim(), personagem = tela.dataset.p; if (ocupado || !personagem) return;
  if (!nome) { $('nome').value = ''; return $('nome').reportValidity(); }
  const c = { nome, personagem, inicio: new Date().toISOString() };
  try { localStorage.setItem('takeone_carreira_' + dono.uid, JSON.stringify(c)); localStorage.setItem('takeone_ultima', dono.uid); } catch { return escrever('Não deu para salvar', 'Seu navegador está bloqueando os dados deste site. Libere e tente de novo.'); }
  ocupado = true; deitar(); document.activeElement?.blur(); tela.classList.add('bate'); await espera(480); await jogar(c); tela.hidden = true; tela.classList.remove('aberto', 'bate'); ocupado = false;
};

// endereço direto para passear por um lugar pronto, sem carreira: ?lugar=casamento
if (new URLSearchParams(location.search).get('lugar') === 'casamento') window.aberta.then(async () => {
  motor.pausar(true); paisagem(true); deitar();
  await visitar('Casamento na praia', 'Hoje, no fim da tarde. Chegue antes dos convidados e conheça o lugar.', async () => { const q = await (await import('./casamento.js')).montarCasamento(); motor.pausar(false); return q; }, () => location.assign('./'));
});
