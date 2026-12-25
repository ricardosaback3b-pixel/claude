import { montarPesos, sortear, codificar, decodificar, conferir } from './sorteio.js';
import { TEM_BANCO, guardar, apagar, buscar } from './banco.js';

const $ = (id) => document.getElementById(id);
const CHAVE = 'amigo-oculto';
const MAX = 60;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CAMPOS = ['grupo', 'data', 'valor', 'recado'];

function el(tag, props = {}, ...filhos) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...filhos);
  return n;
}
const rotulo = (n, texto) => (n.setAttribute('aria-label', texto), n);

// ---------- estado, guardado só neste aparelho ----------
const novo = () => ({ prox: 4, pessoas: [0, 1, 2, 3].map((id) => ({ id, nome: '' })), regras: [], grupo: '', data: '', valor: '', recado: '', links: null });
let est = novo();
try {
  est = JSON.parse(localStorage.getItem(CHAVE)) || est;
} catch { /* sem armazenamento: o site funciona, só não lembra */ }
const salvar = () => {
  try { localStorage.setItem(CHAVE, JSON.stringify(est)); } catch { /* idem */ }
};

// Sorteios já feitos, para começar outro sem perder os links dos anteriores.
const FEITOS = 'amigo-oculto-feitos';
let feitos = [];
try {
  feitos = JSON.parse(localStorage.getItem(FEITOS)) || [];
} catch { /* idem */ }
const salvarFeitos = () => {
  try { localStorage.setItem(FEITOS, JSON.stringify(feitos)); } catch { /* idem */ }
};

// "?novo" vem do convite: abre sempre uma folha em branco.
if (location.search === '?novo') {
  if (est.links) {
    feitos.unshift(est);
    salvarFeitos();
    est = novo();
    salvar();
  }
  history.replaceState(null, '', location.pathname); // recarregar não começa outro
}

function desenharFeitos() {
  $('feitos').hidden = !!est.links || !feitos.length;
  $('lista-feitos').replaceChildren(...feitos.map((f, i) => {
    const b = el('button', { type: 'button', className: 'leve', textContent: `${f.grupo.trim() || f.links.map((l) => l.nome).slice(0, 2).join(', ') + '…'} (${f.links.length} pessoas)` });
    b.onclick = () => {
      if (est.pessoas.some((p) => p.nome.trim()) && !confirm('A lista que você está montando agora será apagada. Abrir o sorteio já feito?')) return;
      [est] = feitos.splice(i, 1);
      salvarFeitos();
      mostrarOrganizar();
      scrollTo(0, 0);
    };
    return el('li', {}, b);
  }));
}

// ---------- formulário ----------
function desenharPessoas() {
  $('pessoas').replaceChildren(...est.pessoas.map((p, i) => {
    const nome = rotulo(el('input', { className: 'nome-p', value: p.nome, maxLength: 40, placeholder: 'Nome', autocomplete: 'off' }), `Nome da pessoa ${i + 1}`);
    nome.oninput = () => { p.nome = nome.value; salvar(); nomesDasRegras(); };
    nome.onkeydown = (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (i + 1 < est.pessoas.length) $('pessoas').querySelectorAll('.nome-p')[i + 1].focus();
      else adicionar();
    };
    const tirar = rotulo(el('button', { type: 'button', className: 'tirar', textContent: '×' }), `Remover pessoa ${i + 1}`);
    tirar.onclick = () => {
      est.pessoas.splice(i, 1);
      est.regras = est.regras.filter((r) => r.a !== p.id && r.b !== p.id);
      mudou();
      ($('pessoas').querySelectorAll('.nome-p')[Math.max(0, i - 1)] || $('mais')).focus();
    };
    return el('li', { className: 'pessoa' }, nome, tirar);
  }));
  $('mais').disabled = est.pessoas.length >= MAX;
}

function adicionar() {
  if (est.pessoas.length >= MAX) return;
  est.pessoas.push({ id: est.prox++, nome: '' });
  mudou();
  $('pessoas').lastElementChild.querySelector('input').focus();
}

const chamar = (p, i) => p.nome.trim() || `Pessoa ${i + 1}`;
const opcoes = () => est.pessoas.map((p, i) => el('option', { value: p.id, textContent: chamar(p, i) }));

const nomeDe = (id) => {
  const i = est.pessoas.findIndex((p) => p.id === id);
  return i < 0 ? '' : chamar(est.pessoas[i], i);
};

function explicar(r) {
  const [a, b] = [nomeDe(r.a), nomeDe(r.b)];
  if (!a || !b) return 'Escolha as duas pessoas.';
  if (r.a === r.b) return 'Escolha duas pessoas diferentes.';
  return r.tipo === 'nunca'
    ? `${a} nunca vai tirar ${b}, e ${b} nunca vai tirar ${a}.`
    : `${a} e ${b} ainda podem se tirar, mas é bem mais difícil.`;
}

function desenharRegras() {
  $('regras').replaceChildren(...est.regras.map((r, i) => {
    const frase = el('p', { className: 'frase', textContent: explicar(r) });
    frase.setAttribute('aria-live', 'polite');
    const guardar = () => { salvar(); frase.textContent = explicar(r); };
    const pessoa = (campo, texto) => {
      const s = rotulo(el('select', {}, el('option', { value: '', textContent: 'Escolha' }), ...opcoes()), `Dupla ${i + 1}: ${texto}`);
      s.value = r[campo] ?? '';
      s.onchange = () => { r[campo] = s.value === '' ? null : Number(s.value); guardar(); };
      return s;
    };
    const opcao = (tipo, texto) => {
      const o = el('input', { type: 'radio', name: `dupla${i}`, checked: r.tipo === tipo });
      o.onchange = () => { r.tipo = tipo; guardar(); };
      return el('label', {}, o, el('span', { textContent: texto }));
    };
    const tirar = rotulo(el('button', { type: 'button', className: 'texto', textContent: 'Remover dupla' }), `Remover dupla ${i + 1}`);
    tirar.onclick = () => { est.regras.splice(i, 1); mudou(); $('mais-regra').focus(); };
    return el('li', { className: 'dupla' },
      el('div', { className: 'par' }, pessoa('a', 'primeira pessoa'), 'e', pessoa('b', 'segunda pessoa')),
      rotulo(el('fieldset', { className: 'chance' }, opcao('menos', 'Menos chance'), opcao('nunca', 'Nunca')), `Dupla ${i + 1}: podem se tirar?`),
      frase, tirar);
  }));
  $('mais-regra').textContent = est.regras.length ? 'Adicionar outra dupla' : 'Escolher uma dupla';
  $('mais-regra').disabled = est.pessoas.length < 2;
}

// Atualiza só os textos, para não perder o foco enquanto a pessoa digita.
function nomesDasRegras() {
  for (const o of $('regras').querySelectorAll('option:not([value=""])')) o.textContent = nomeDe(Number(o.value));
  $('regras').querySelectorAll('.frase').forEach((p, i) => (p.textContent = explicar(est.regras[i])));
}

function mudou() { salvar(); desenharPessoas(); desenharRegras(); $('erro').textContent = ''; }

function falhar(texto, campo) {
  $('erro').textContent = texto;
  if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); }
}

$('mais').onclick = adicionar;
$('mais-regra').onclick = () => {
  est.regras.push({ a: null, b: null, tipo: 'menos' });
  mudou();
  $('regras').lastElementChild.querySelector('select').focus();
};
for (const c of CAMPOS) $('form').elements[c].oninput = (e) => { est[c] = e.target.value; salvar(); };
$('limpar').onclick = () => {
  if (!confirm('Limpar os nomes e detalhes desta folha?')) return;
  est = novo();
  mostrarOrganizar();
};

$('form').onsubmit = async (e) => {
  e.preventDefault();
  $('erro').textContent = '';
  $('form').querySelectorAll('[aria-invalid]').forEach((n) => n.removeAttribute('aria-invalid'));

  const nomes = [...$('pessoas').querySelectorAll('.nome-p')];
  const vistos = new Set();
  for (const [i, p] of est.pessoas.entries()) {
    const n = p.nome.trim().toLowerCase();
    if (!n) continue;
    if (vistos.has(n)) return falhar(`Há dois nomes iguais: ${p.nome.trim()}. Use um apelido ou sobrenome para diferenciar.`, nomes[i]);
    vistos.add(n);
  }
  const pessoas = est.pessoas.filter((p) => p.nome.trim());
  const vazio = nomes.find((n) => !n.value.trim()) || $('mais');
  if (pessoas.length < 4) return falhar('Coloque pelo menos 4 pessoas para sortear.', vazio);
  if (pessoas.length % 2) return falhar(`O sorteio precisa de um número par de pessoas. Agora são ${pessoas.length}: adicione ou tire uma.`, vazio);
  const ids = new Set(pessoas.map((p) => p.id));
  if (est.regras.some((r) => !ids.has(r.a) || !ids.has(r.b))) return falhar('Falta escolher alguém em uma dupla. Complete ou remova a dupla.');
  if (est.regras.some((r) => r.a === r.b)) return falhar('Uma dupla está com a mesma pessoa duas vezes. Troque uma delas.');

  const tirou = sortear(montarPesos(pessoas, est.regras));
  if (!tirou) return falhar('Com essas duplas o sorteio não fecha. Troque alguma de "Nunca" para "Menos chance".');

  const papeis = pessoas.map((p, i) => [p.nome.trim(), pessoas[tirou[i]].nome.trim(), ...CAMPOS.map((c) => est[c].trim())]);
  let codigos = papeis.map(codificar);
  if (TEM_BANCO) {
    // Trava a folha: o que está na tela precisa ser o que foi sorteado.
    $('form').inert = true;
    $('sortear').textContent = 'Guardando…';
    try {
      ({ codigos, segredo: est.segredo } = await guardar(papeis, est.data));
    } catch {
      return falhar('Não deu para guardar o sorteio. Confira a internet e toque em Sortear de novo.');
    } finally {
      $('form').inert = false;
      $('sortear').textContent = 'Sortear';
    }
  }
  est.links = papeis.map(([nome], i) => ({ nome, enviado: false, codigo: codigos[i] }));
  salvar();
  mostrarOrganizar();
  suspense();
};

// ---------- links ----------
const base = location.href.split(/[?#]/)[0];

function desenharLinks() {
  $('links').replaceChildren(...est.links.map((l) => {
    const url = `${base}#${l.codigo}`;
    const grupo = est.grupo.trim();
    const msg = `Oi, ${l.nome}! O sorteio do amigo oculto${grupo ? ` (${grupo})` : ''} saiu. Abra seu link secreto para ver quem você tirou:\n\n${url}\n\nNão encaminhe para ninguém!`;
    const zap = rotulo(el('a', { className: 'zap', target: '_blank', rel: 'noopener noreferrer', textContent: l.enviado ? 'Enviar de novo' : 'Enviar no WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(msg)}` }), `Enviar no WhatsApp o link de ${l.nome}`);
    const marcar = () => { l.enviado = true; salvar(); li.classList.add('enviado'); selo.textContent = 'Enviado'; zap.textContent = 'Enviar de novo'; placar(); };
    zap.onclick = () => setTimeout(marcar);
    const copiar = rotulo(el('button', { type: 'button', className: 'leve', textContent: 'Copiar link' }), `Copiar o link de ${l.nome}`);
    copiar.onclick = async () => {
      try { await navigator.clipboard.writeText(url); } catch { prompt('Copie o link:', url); return; }
      copiar.textContent = 'Copiado';
      setTimeout(() => (copiar.textContent = 'Copiar link'), 1800);
    };
    const meu = rotulo(el('button', { type: 'button', className: 'leve', textContent: 'Sou eu, abrir' }), `Sou ${l.nome}, abrir meu link`);
    meu.onclick = () => { if (confirm(`Abrir o link de ${l.nome}? Só continue se for você.`)) { marcar(); location.hash = l.codigo; } };
    const selo = el('span', { className: 'selo', textContent: l.enviado ? 'Enviado' : '' });
    const li = el('li', { className: `entrega${l.enviado ? ' enviado' : ''}` }, el('strong', { textContent: l.nome }), selo, el('div', { className: 'acoes' }, zap, copiar, meu));
    return li;
  }));
  placar();
}
const placar = () => {
  const n = est.links.filter((l) => l.enviado).length;
  $('placar').textContent = n === est.links.length ? 'Todos os links foram enviados.' : `${n} de ${est.links.length} enviados`;
};

// Nenhum nome aparece aqui, para ninguém achar que viu o resultado.
function suspense() {
  const fim = () => {
    $('sorteando').hidden = true;
    $('entregas').hidden = false;
    $('titulo-resultado').textContent = 'Sorteio feito!';
    $('titulo-resultado').focus({ preventScroll: true });
  };
  $('resultado').scrollIntoView({ block: 'start' });
  if (calmo) return fim();
  $('entregas').hidden = true;
  $('sorteando').replaceChildren(...est.links.slice(0, 12).map(() => el('i')));
  $('sorteando').hidden = false;
  $('titulo-resultado').textContent = 'Sorteando…';
  setTimeout(fim, 2000);
}

// Desfaz o sorteio aberto. Se ele está no banco, os links já enviados param de abrir.
async function desfazer(pergunta) {
  const noBanco = !!est.segredo;
  const aviso = noBanco ? 'Os links que você já enviou param de funcionar na hora.' : 'Este sorteio é da versão antiga do site: os links já enviados vão continuar abrindo.';
  if (!confirm(`${pergunta} ${aviso}`)) return false;
  $('erro-links').textContent = '';
  if (noBanco) {
    $('resultado').inert = true;
    try {
      await apagar(est.links.map((l) => l.codigo), est.segredo);
    } catch {
      $('erro-links').textContent = 'Não deu para apagar. Confira a internet e tente de novo. Os links ainda funcionam.';
      return false;
    } finally {
      $('resultado').inert = false;
    }
  }
  est.links = null;
  delete est.segredo;
  return true;
}
$('refazer').onclick = async () => {
  if (await desfazer('Mudar a lista e sortear de novo?')) mostrarOrganizar();
};
$('apagar').onclick = async () => {
  if (!await desfazer('Apagar este sorteio?')) return;
  est = novo();
  mostrarOrganizar();
  scrollTo(0, 0);
};

function mostrarOrganizar() {
  $('organizar').hidden = false;
  $('abrir').hidden = true;
  $('form').hidden = !!est.links;
  $('resultado').hidden = !est.links;
  mudou();
  for (const c of CAMPOS) $('form').elements[c].value = est[c];
  desenharFeitos();
  if (est.links) desenharLinks();
}

// ---------- quem recebeu o link ----------
function mostrarPresente(d, titulo = 'Este link não abriu', texto = 'O link pode ter sido cortado na hora de copiar. Peça para quem organizou enviar de novo.') {
  $('organizar').hidden = true;
  $('abrir').hidden = false;
  $('revelado').hidden = true;
  $('bilhete').hidden = !d;
  $('presente').disabled = false;
  $('bilhete').classList.remove('aberto');
  $('chamada').hidden = false;
  scrollTo(0, 0);
  if (!d) {
    $('saudacao').textContent = texto;
    $('chamada').textContent = titulo;
    return;
  }
  $('saudacao').textContent = `Oi, ${d.de}!${d.grupo ? ` Este é o amigo oculto: ${d.grupo}.` : ''}`;
  $('chamada').textContent = 'Toque no papelzinho';
  $('para').textContent = d.de;
  $('presente').onclick = () => {
    $('bilhete').classList.add('aberto');
    $('presente').disabled = true;
    $('chamada').hidden = true;
    $('nome').textContent = d.para;
    const quando = /^\d{4}-\d{2}-\d{2}$/.test(d.data) ? new Date(`${d.data}T12:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
    const itens = [['Data', quando], ['Valor máximo', d.valor && `R$ ${d.valor.replace(/^R\$\s*/i, '')}`], ['Recado', d.recado]].filter(([, v]) => v);
    $('detalhes').replaceChildren(...itens.map(([t, v]) => el('div', {}, el('dt', { textContent: t }), el('dd', { textContent: v }))));
    $('revelado').hidden = false;
    $('revelado').focus({ preventScroll: true });
    if (!calmo) setTimeout(confete, 700);
  };
}

function confete() {
  const cores = ['#ffffff', '#4be08a', '#12804a', '#bff3d3'];
  for (let i = 0; i < 60; i++) {
    const c = el('i', { className: 'confete' });
    c.style.background = cores[i % 4];
    document.body.append(c);
    const x = (Math.random() - 0.5) * innerWidth;
    const y = -Math.random() * innerHeight * 0.4;
    c.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translate(${x}px,${y}px) rotate(${Math.random() * 500}deg)`, opacity: 1, offset: 0.35, easing: 'ease-in' },
      { transform: `translate(${x * 1.15}px,${innerHeight * 0.65}px) rotate(${Math.random() * 1400}deg)`, opacity: 0 },
    ], { duration: 1800 + Math.random() * 1200, easing: 'ease-out' }).onfinish = () => c.remove();
  }
}

async function abrirDoBanco(codigo) {
  mostrarPresente(null, 'Buscando seu papelzinho…', '');
  let json;
  try {
    json = await buscar(codigo);
  } catch {
    json = null;
  }
  if (location.hash.slice(1) !== codigo) return; // já foi para outra tela
  if (json === null) mostrarPresente(null, 'Não deu para buscar', 'Confira a internet e abra o link de novo.');
  else if (!json) mostrarPresente(null, 'Este papelzinho não existe mais', 'Quem organizou apagou o sorteio, ou o prazo dele acabou.');
  else mostrarPresente(conferir(json));
}

function rota() {
  const codigo = location.hash.slice(1);
  if (codigo.includes('.')) abrirDoBanco(codigo);
  else if (codigo) mostrarPresente(decodificar(codigo));
  else mostrarOrganizar();
}
$('abertura').onclick = () => document.documentElement.classList.add('visto');
new IntersectionObserver(([v], o) => {
  if (!v.isIntersecting) return;
  v.target.classList.add('toca');
  o.disconnect();
}).observe(document.querySelector('footer .ricochete'));

addEventListener('hashchange', rota);
rota();
