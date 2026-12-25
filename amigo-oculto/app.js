import { montarPesos, sortear, codificar, decodificar, telefone, aleatorio, embaralhar } from './sorteio.js';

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
const novo = () => ({ prox: 3, pessoas: [0, 1, 2].map((id) => ({ id, nome: '', fone: '' })), regras: [], grupo: '', data: '', valor: '', recado: '', links: null });
let est = novo();
try {
  est = JSON.parse(localStorage.getItem(CHAVE)) || est;
} catch { /* sem armazenamento: o site funciona, só não lembra */ }
const salvar = () => {
  try { localStorage.setItem(CHAVE, JSON.stringify(est)); } catch { /* idem */ }
};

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
    const fone = rotulo(el('input', { className: 'fone', type: 'tel', value: p.fone, maxLength: 20, placeholder: 'DDD + WhatsApp', autocomplete: 'off' }), `WhatsApp da pessoa ${i + 1}, opcional`);
    fone.oninput = () => { p.fone = fone.value; salvar(); };
    const tirar = rotulo(el('button', { type: 'button', className: 'tirar', textContent: '×' }), `Remover pessoa ${i + 1}`);
    tirar.onclick = () => {
      est.pessoas.splice(i, 1);
      est.regras = est.regras.filter((r) => r.a !== p.id && r.b !== p.id);
      mudou();
      ($('pessoas').querySelectorAll('.nome-p')[Math.max(0, i - 1)] || $('mais')).focus();
    };
    return el('li', { className: 'pessoa' }, nome, fone, tirar);
  }));
  $('mais').disabled = est.pessoas.length >= MAX;
}

function adicionar() {
  if (est.pessoas.length >= MAX) return;
  est.pessoas.push({ id: est.prox++, nome: '', fone: '' });
  mudou();
  $('pessoas').lastElementChild.querySelector('input').focus();
}

const chamar = (p, i) => p.nome.trim() || `Pessoa ${i + 1}`;
const opcoes = () => est.pessoas.map((p, i) => el('option', { value: p.id, textContent: chamar(p, i) }));

function desenharRegras() {
  $('regras').replaceChildren(...est.regras.map((r, i) => {
    const escolha = (campo, texto, itens) => {
      const s = rotulo(el('select', {}, ...itens), texto);
      s.value = r[campo];
      s.onchange = () => { r[campo] = campo === 'tipo' ? s.value : Number(s.value); salvar(); };
      return s;
    };
    const dois = el('input', { type: 'checkbox', checked: r.dois });
    dois.onchange = () => { r.dois = dois.checked; salvar(); };
    const tirar = rotulo(el('button', { type: 'button', className: 'tirar', textContent: '×' }), `Remover combinação ${i + 1}`);
    tirar.onclick = () => { est.regras.splice(i, 1); mudou(); $('mais-regra').focus(); };
    return el('li', { className: 'regra' },
      escolha('a', `Combinação ${i + 1}: quem tira`, opcoes()),
      escolha('tipo', `Combinação ${i + 1}: chance`, [
        el('option', { value: 'menos', textContent: 'tem menos chance de tirar' }),
        el('option', { value: 'nunca', textContent: 'não pode tirar' }),
      ]),
      escolha('b', `Combinação ${i + 1}: quem é tirado`, opcoes()),
      el('label', { className: 'dois' }, dois, 'Vale também ao contrário'),
      tirar);
  }));
  $('mais-regra').disabled = est.pessoas.length < 2;
}

// Atualiza só os textos, para não perder o foco enquanto a pessoa digita.
function nomesDasRegras() {
  for (const s of $('regras').querySelectorAll('select')) for (const o of s.options) {
    const i = est.pessoas.findIndex((p) => String(p.id) === o.value);
    if (i >= 0) o.textContent = chamar(est.pessoas[i], i);
  }
}

function mudou() { salvar(); desenharPessoas(); desenharRegras(); $('erro').textContent = ''; }

function falhar(texto, campo) {
  $('erro').textContent = texto;
  if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); }
}

$('mais').onclick = adicionar;
$('mais-regra').onclick = () => {
  est.regras.push({ a: est.pessoas[0].id, b: est.pessoas[1].id, tipo: 'menos', dois: true });
  mudou();
  $('regras').lastElementChild.querySelector('select').focus();
};
for (const c of CAMPOS) $('form').elements[c].oninput = (e) => { est[c] = e.target.value; salvar(); };
$('limpar').onclick = () => {
  if (!confirm('Apagar todos os nomes e detalhes deste aparelho?')) return;
  est = novo();
  mostrarOrganizar();
};

$('form').onsubmit = (e) => {
  e.preventDefault();
  $('erro').textContent = '';
  $('form').querySelectorAll('[aria-invalid]').forEach((n) => n.removeAttribute('aria-invalid'));

  const nomes = [...$('pessoas').querySelectorAll('.nome-p')];
  const fones = [...$('pessoas').querySelectorAll('.fone')];
  const vistos = new Set();
  for (const [i, p] of est.pessoas.entries()) {
    const n = p.nome.trim().toLowerCase();
    if (!n && !p.fone.trim()) continue;
    if (!n) return falhar(`Falta o nome da pessoa ${i + 1}.`, nomes[i]);
    if (vistos.has(n)) return falhar(`Há dois nomes iguais: ${p.nome.trim()}. Use um apelido ou sobrenome para diferenciar.`, nomes[i]);
    vistos.add(n);
    if (telefone(p.fone) === null) return falhar(`O WhatsApp de ${p.nome.trim()} parece incompleto. Use DDD e número.`, fones[i]);
  }
  const pessoas = est.pessoas.filter((p) => p.nome.trim());
  if (pessoas.length < 3) return falhar('Coloque pelo menos 3 pessoas para sortear.', nomes.find((n) => !n.value.trim()) || $('mais'));
  const ids = new Set(pessoas.map((p) => p.id));
  if (est.regras.some((r) => !ids.has(r.a) || !ids.has(r.b))) return falhar('Há uma combinação com uma pessoa sem nome. Preencha o nome ou remova a combinação.');
  if (est.regras.some((r) => r.a === r.b)) return falhar('Há uma combinação com a mesma pessoa dos dois lados.');

  const tirou = sortear(montarPesos(pessoas, est.regras));
  if (!tirou) return falhar('Com essas combinações o sorteio não fecha. Troque algum "não pode tirar" por "tem menos chance".');

  est.links = pessoas.map((p, i) => ({
    nome: p.nome.trim(),
    fone: telefone(p.fone),
    enviado: false,
    codigo: codificar([p.nome.trim(), pessoas[tirou[i]].nome.trim(), ...CAMPOS.map((c) => est[c].trim())]),
  }));
  salvar();
  mostrarOrganizar();
  misturar(pessoas.map((p) => p.nome.trim()));
};

// ---------- links ----------
const base = location.href.split(/[?#]/)[0];

function desenharLinks() {
  $('links').replaceChildren(...est.links.map((l) => {
    const url = `${base}#${l.codigo}`;
    const grupo = est.grupo.trim();
    const msg = `Oi, ${l.nome}! O sorteio do amigo oculto${grupo ? ` (${grupo})` : ''} saiu. Abra seu link secreto para ver quem você tirou:\n\n${url}\n\nNão encaminhe para ninguém!`;
    const zap = rotulo(el('a', { className: 'zap', target: '_blank', rel: 'noopener noreferrer', textContent: l.enviado ? 'Enviar de novo' : 'Enviar no WhatsApp', href: `https://wa.me/${l.fone}?text=${encodeURIComponent(msg)}` }), `Enviar no WhatsApp o link de ${l.nome}`);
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

function misturar(nomes) {
  const fim = () => {
    $('roleta').hidden = true;
    $('entregas').hidden = false;
    $('titulo-resultado').textContent = 'Sorteio feito!';
    $('titulo-resultado').focus({ preventScroll: true });
  };
  $('resultado').scrollIntoView({ block: 'start' });
  if (calmo) return fim();
  $('entregas').hidden = true;
  $('roleta').hidden = false;
  $('titulo-resultado').textContent = 'Sorteando…';
  girar(embaralhar(nomes));
  setTimeout(fim, DURACAO);
}

// A roleta é só o show: o resultado já saiu antes e nunca aparece aqui.
const DURACAO = 3600;
function girar(nomes) {
  const tela = $('roleta');
  const lado = tela.clientWidth;
  const dpr = devicePixelRatio || 1;
  tela.width = tela.height = lado * dpr;
  const c = tela.getContext('2d');
  c.scale(dpr, dpr);
  c.translate(lado / 2, lado / 2);
  c.textAlign = 'right';
  c.textBaseline = 'middle';
  const R = lado / 2 - 4;
  const bola = lado / 26;
  const fatia = (2 * Math.PI) / nomes.length;
  const letra = Math.max(9, Math.min(19, R * fatia * 0.55));
  c.font = `${letra}px Bagel, sans-serif`;
  const textos = nomes.map((n) => {
    let t = n;
    while (t && c.measureText(t).width > R * 0.62) t = t.slice(0, -1);
    return t;
  });
  const cores = ['#7a1220', '#1f6b4a', '#b0402f'];
  const cor = (i) => cores[i === nomes.length - 1 && nomes.length % 3 === 1 ? 1 : i % 3];
  const batida = Array(nomes.length).fill(-1e9);
  const rumo = aleatorio() * 2 * Math.PI;
  let [x, y] = [0, 0];
  let [vx, vy] = [Math.cos(rumo), Math.sin(rumo)];
  const rastro = [];
  const inicio = performance.now();
  let antes = inicio;

  const quadro = (agora) => {
    const t = Math.min(1, (agora - inicio) / DURACAO);
    const giro = 14 * (1 - (1 - t) ** 3);
    const passo = (Math.min(40, agora - antes) / 1000) * lado * (2.6 - 1.9 * t);
    antes = agora;
    x += vx * passo;
    y += vy * passo;
    const dist = Math.hypot(x, y);
    const borda = R - bola;
    if (dist > borda) {
      const [nx, ny] = [x / dist, y / dist];
      [x, y] = [nx * borda, ny * borda];
      // Volta para dentro com um desvio sorteado, para o caminho nunca se repetir.
      const volta = Math.atan2(-ny, -nx) + (aleatorio() - 0.5) * 1.7;
      [vx, vy] = [Math.cos(volta), Math.sin(volta)];
      const ang = (Math.atan2(ny, nx) - giro) % (2 * Math.PI);
      batida[Math.floor(((ang + 2 * Math.PI) % (2 * Math.PI)) / fatia) % nomes.length] = agora;
    }
    rastro.push([x, y]);
    if (rastro.length > 14) rastro.shift();

    c.clearRect(-lado, -lado, 2 * lado, 2 * lado);
    textos.forEach((nome, i) => {
      const acesa = agora - batida[i] < 260;
      c.save();
      c.rotate(giro + i * fatia);
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, acesa ? R + 3 : R, 0, fatia);
      c.fillStyle = acesa ? '#ffb52e' : cor(i);
      c.fill();
      c.rotate(fatia / 2);
      c.fillStyle = acesa ? '#3a0d14' : '#fff4df';
      c.fillText(nome, R - 12, 0);
      c.restore();
    });
    rastro.forEach(([a, b], i) => {
      c.beginPath();
      c.arc(a, b, (bola * (i + 1)) / rastro.length, 0, 2 * Math.PI);
      c.fillStyle = i === rastro.length - 1 ? '#fffcf5' : `rgb(255 181 46 / ${i / 24})`;
      c.fill();
    });
    if (t < 1 && !tela.hidden) requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
}

$('refazer').onclick = () => {
  if (!confirm('Um novo sorteio cria links novos. Os que você já enviou continuam mostrando o resultado antigo, então será preciso enviar todos de novo. Continuar?')) return;
  est.links = null;
  salvar();
  mostrarOrganizar();
};

function mostrarOrganizar() {
  $('organizar').hidden = false;
  $('abrir').hidden = true;
  $('form').hidden = !!est.links;
  $('resultado').hidden = !est.links;
  mudou();
  for (const c of CAMPOS) $('form').elements[c].value = est[c];
  if (est.links) desenharLinks();
}

// ---------- quem recebeu o link ----------
function mostrarPresente(d) {
  $('organizar').hidden = true;
  $('abrir').hidden = false;
  $('revelado').hidden = true;
  $('presente').hidden = !d;
  $('presente').disabled = false;
  $('presente').classList.remove('aberto');
  $('chamada').hidden = false;
  scrollTo(0, 0);
  if (!d) {
    $('saudacao').textContent = 'O link pode ter sido cortado na hora de copiar. Peça para quem organizou enviar de novo.';
    $('chamada').textContent = 'Este link não abriu';
    return;
  }
  $('saudacao').textContent = `Oi, ${d.de}!${d.grupo ? ` Este é o amigo oculto: ${d.grupo}.` : ''}`;
  $('chamada').textContent = 'Toque no presente';
  $('presente').onclick = () => {
    $('presente').classList.add('aberto');
    $('presente').disabled = true;
    setTimeout(() => {
      $('chamada').hidden = true;
      $('nome').textContent = d.para;
      const quando = /^\d{4}-\d{2}-\d{2}$/.test(d.data) ? new Date(`${d.data}T12:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
      const itens = [['Data', quando], ['Valor máximo', d.valor && `R$ ${d.valor.replace(/^R\$\s*/i, '')}`], ['Recado', d.recado]].filter(([, v]) => v);
      $('detalhes').replaceChildren(...itens.map(([t, v]) => el('div', {}, el('dt', { textContent: t }), el('dd', { textContent: v }))));
      $('revelado').hidden = false;
      $('nome').focus({ preventScroll: true });
      if (!calmo) confete();
    }, calmo ? 0 : 450);
  };
}

function confete() {
  const cores = ['#ffe3b0', '#2f8a61', '#fff4df', '#e2574c'];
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

function rota() {
  const codigo = location.hash.slice(1);
  if (codigo) mostrarPresente(decodificar(codigo));
  else mostrarOrganizar();
}
addEventListener('hashchange', rota);
rota();
