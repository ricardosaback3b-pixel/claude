// Novo jogo: login, escolha do personagem e começo da carreira
import { motor, paisagem } from './inicio.js';
import { exigir, usuario } from './conta.js';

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
function criada(c) {
  tela.classList.add('pronta'); escolher(c.personagem); pessoas.forEach(b => b.inert = true); $('voltar').textContent = 'Voltar ao menu';
  escrever(`${c.nome}, sua carreira começou`, 'Seu primeiro trabalho é gravar um apartamento de frente para o mar. Ele chega na próxima parte do jogo.');
}
async function abrir(c) {
  tela.classList.remove('pronta', 'bate'); pessoas.forEach(b => b.inert = false); $('voltar').textContent = 'Voltar';
  if (c) criada(c); else {
    escolher(null); $('nome').value = anterior?.nome ?? (dono.displayName || '').trim().split(' ')[0].slice(0, 24);
    escrever('Quem vai segurar a câmera?', anterior ? `Começar de novo apaga a carreira de ${anterior.nome}.` : 'Escolha quem você vai ser nesta carreira.');
  }
  await Promise.all(pessoas.map(b => b.querySelector('img').decode().catch(() => {}))); // a imagem entra pronta, sem piscar
  motor.pausar(true); motor.foto?.($('borrado')); paisagem(true); tela.hidden = false; tela.offsetWidth; tela.classList.add('aberto'); $('elenco-t').focus({ preventScroll: true });
}
async function fechar() {
  if (ocupado) return; ocupado = true; tela.classList.remove('aberto'); mostrarContinuar(); paisagem(false); await espera(420); tela.hidden = true; motor.pausar(false); ocupado = false; $('novo').focus({ preventScroll: true });
}
const entrar = async continuar => {
  if (ocupado) return; ocupado = true;
  try { dono = await exigir(); if (!dono) return; anterior = carreira(dono.uid); await abrir(continuar && anterior); } finally { ocupado = false; }
};
$('novo').onclick = () => entrar(false); $('continuar').onclick = () => entrar(true); $('voltar').onclick = fechar;
pessoas.forEach(b => b.onclick = () => escolher(b.dataset.p));
addEventListener('keydown', e => { if (e.key === 'Escape' && !tela.hidden) fechar(); });
$('ficha').onsubmit = async e => {
  e.preventDefault(); const nome = $('nome').value.trim(), personagem = tela.dataset.p; if (ocupado || !personagem) return;
  if (!nome) { $('nome').value = ''; return $('nome').reportValidity(); }
  const c = { nome, personagem, inicio: new Date().toISOString() };
  try { localStorage.setItem('takeone_carreira_' + dono.uid, JSON.stringify(c)); localStorage.setItem('takeone_ultima', dono.uid); } catch { return escrever('Não deu para salvar', 'Seu navegador está bloqueando os dados deste site. Libere e tente de novo.'); }
  ocupado = true; document.activeElement?.blur(); tela.classList.add('bate'); await espera(380); criada(c); $('elenco-t').focus({ preventScroll: true }); await espera(300); tela.classList.remove('bate'); ocupado = false;
};
