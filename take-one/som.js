// Sons do jogo: gravações reais de uso livre. Só o bip da câmera, as hélices do drone e o coro do parabéns são feitos na hora.
const { PI, random, min, max, hypot, sin, abs, exp } = Math, entre = (a, b) => a + random() * (b - a);
let ac, geral, sala, seco, branco, volume = .7, camadas, onde = null, meta = {}, tempo = 0, prox = {}, andou = 0, ant = null, zunido = null, musicaDe = null;
const guardado = () => { try { const v = localStorage.takeone_som2; return v == null ? .7 : +v / 100; } catch { return .7; } };

function ruido(seg) { const b = ac.createBuffer(1, ac.sampleRate * seg | 0, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; return b; }
/** contexto: só para teste, um OfflineAudioContext */
export function ligar(contexto) {
  if (ac && !contexto) { ac.resume?.(); return ac; } ac = contexto ?? new AudioContext(); volume = guardado(); geral = ac.createGain(); geral.gain.value = volume; const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; geral.connect(c).connect(ac.destination);
  branco = ruido(3); seco = ac.createGain(); seco.gain.value = 1.25; seco.connect(geral); // sala: o mesmo som voltando das paredes
  const ir = ac.createBuffer(2, ac.sampleRate * .7 | 0, ac.sampleRate); for (let q = 0; q < 2; q++) { const d = ir.getChannelData(q); for (let i = 0; i < d.length; i++) d[i] = (random() * 2 - 1) * exp(-i / ac.sampleRate * 9) * (i < 200 ? i / 200 : 1); } const eco = ac.createConvolver(); eco.buffer = ir; sala = ac.createGain(); sala.gain.value = 0; seco.connect(sala).connect(eco).connect(geral);
  camadas = {}; carregar();
  if (!contexto) document.addEventListener('visibilitychange', () => document.hidden ? ac.suspend() : ac.resume());
  if (onde) ambiente(onde, meta); return ac;
}
// ---------- gravações reais (assets/som, licenças em CREDITOS.txt) ----------
const VARIAS = { 'passo-madeira': 5, 'passo-pedra': 5, 'passo-areia': 5, 'passo-grama': 5, trinco: 2, travinha: 1, correr: 2, encosta: 2, porta: 2, pegar: 2, chave: 1, dinheiro: 1, aviso: 1, clique: 2, gaivota: 5, carro: 3, palmas: 1, foto: 3 }, LACOS = ['mar', 'cidade', 'vento', 'gente'], amostras = {}, ultima = {};
export let pronto = Promise.resolve();
const baixa = n => fetch(`assets/som/${n}.mp3`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).catch(e => { console.warn('som', n, e); return null; });
function carregar() { pronto = Promise.all([...Object.entries(VARIAS).flatMap(([n, q]) => [...Array(q)].map((_, i) => baixa(`${n}-${i + 1}`).then(b => { if (b) (amostras[n] ??= []).push(b); }))), ...LACOS.map(n => baixa(n).then(b => b && laco(n, b)))]).then(() => { if (onde) ambiente(onde, meta); }); }
function laco(n, b) { // emenda o fim no começo com três segundos de mistura, para não dar para notar a volta
  const m = 3 * b.sampleRate | 0, L = b.length - m, o = ac.createBuffer(b.numberOfChannels, L, b.sampleRate); for (let c = 0; c < b.numberOfChannels; c++) { const a = b.getChannelData(c), d = o.getChannelData(c); d.set(a.subarray(0, L)); for (let i = 0; i < m; i++) { const k = i / m * PI / 2; d[i] = a[i] * sin(k) + a[L + i] * Math.cos(k); } }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = o; s.loop = true; f.type = 'lowpass'; f.frequency.value = 18000; f.Q.value = .4; g.gain.value = 0; s.connect(f).connect(g).connect(geral); s.start(0, random() * L / b.sampleRate); camadas[n] = { g, f };
}
/** toca uma das gravações de n, sem repetir a anterior, com uma pequena variação de tom */
function grava(d, t, n, v = 1, tomv = .04, qual) { const l = amostras[n]; if (!l?.length) return; let i = qual ?? random() * l.length | 0; if (qual == null && l.length > 1 && i === ultima[n]) i = (i + 1) % l.length; ultima[n] = i; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = l[min(i, l.length - 1)]; s.playbackRate.value = 1 + entre(-tomv, tomv); g.gain.value = v; s.connect(g).connect(d); s.start(t); }

export function mudarVolume(v) { volume = v; try { localStorage.takeone_som2 = Math.round(v * 100); } catch {} if (ac) { ac.resume?.(); geral.gain.setTargetAtTime(v, ac.currentTime, .05); } }
export const volumeAtual = () => ac ? volume : guardado();
export const saida = () => { ligar(); return geral; };

// ---------- ambiente ----------
/** níveis de 0 a 1: mar, vento, cidade, gente, sala (eco), abafa (0 aberto, 1 vidro fechado) */
export function ambiente(nome, m = {}) { onde = nome; meta = m; if (!ac) return; const t = ac.currentTime, a = m.abafa ?? 0; for (const [n, k] of [['mar', 1.15], ['vento', .7], ['cidade', .95], ['gente', 1.3]]) { const c = camadas[n]; if (!c) continue; c.g.gain.setTargetAtTime((m[n] ?? 0) * k * (1 - a * .6), t, .5); c.f.frequency.setTargetAtTime(18000 * .035 ** a, t, .4); } sala.gain.setTargetAtTime(m.sala ?? 0, t, .3); }

// ---------- sons curtos ----------
const sai = (vol, pan = 0) => { const g = ac.createGain(), p = ac.createStereoPanner(); g.gain.value = vol; p.pan.value = max(-1, min(1, pan)); g.connect(p).connect(seco); return g; };
const env = (t, a, d, v) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); return g; };
const chia = (d, t, a, dur, v, tipo, f, Q = 1, f2) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), e = env(t, a, dur, v); s.buffer = branco; b.type = tipo; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + a + dur); b.Q.value = Q; s.connect(b).connect(e).connect(d); s.start(t, random() * 2, a + dur + .05); };
const tom = (d, t, a, dur, v, f, f2, tipo = 'sine') => { const o = ac.createOscillator(), e = env(t, a, dur, v); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + dur); o.connect(e).connect(d); o.start(t); o.stop(t + a + dur + .05); };
const S = {
  passo: (d, t, piso) => grava(d, t, 'passo-' + (amostras['passo-' + piso] ? piso : 'pedra'), entre(1.7, 2.1), .05),
  trinco: (d, t) => grava(d, t, 'trinco', .9), travinha: (d, t) => grava(d, t, 'travinha', .8), porta: (d, t) => grava(d, t, 'porta', .55), encosta: (d, t) => grava(d, t, 'encosta', .9), abre_correr: (d, t) => grava(d, t, 'correr', .8, .02, 0), fecha_correr: (d, t) => grava(d, t, 'correr', .8, .02, 1),
  foto(d, t) { grava(d, t, 'foto', .9); },
  gravar(d, t) { grava(d, t, 'chave', .5); tom(d, t, .004, .07, .22, 1046); tom(d, t + .1, .004, .1, .22, 1568); },
  parar(d, t) { grava(d, t, 'chave', .5); tom(d, t, .004, .07, .2, 1568); tom(d, t + .1, .004, .12, .2, 1046); },
  clique: (d, t) => grava(d, t, 'clique', .9, .02), dinheiro: (d, t) => grava(d, t, 'dinheiro', .7, 0), aviso: (d, t) => grava(d, t, 'aviso', 1, 0), pegar: (d, t) => grava(d, t, 'pegar', .8),
  helice(d, t) { chia(d, t, .5, .5, .25, 'bandpass', 700, 1, 1900); },
  gaivota: (d, t) => grava(d, t, 'gaivota', 1, .08), carro: (d, t) => grava(d, t, 'carro', .8, .06), palmas: (d, t) => grava(d, t, 'palmas', 1, 0)
};
export const NOMES = Object.keys(S);
let cam = null;
/** onde: [x, y, z] no mundo; sem lugar, toca no centro */
export function toca(nome, { vol = 1, em, piso } = {}) { if (!ac || volume <= 0 || !ac.startRendering && ac.state === 'suspended') return; let v = vol, pan = 0; if (em && cam) { const p = cam.matrixWorld.elements, dx = em[0] - p[12], dy = em[1] - p[13], dz = em[2] - p[14], d = hypot(dx, dy, dz); v /= 1 + (d / 2.6) ** 1.5; if (v < .012) return; pan = d > .3 ? (dx * p[0] + dy * p[1] + dz * p[2]) / d * .8 : 0; } const g = sai(v, pan); S[nome](g, ac.currentTime + .005, piso); setTimeout(() => g.disconnect(), 12000); }

/** a cada quadro: passos de quem joga, bichos, carros e hélices. voa: null ou { v, forca } */
export function quadro(dt, camera, { piso = 'madeira', pisa = true, voa = null, longe = 0 } = {}) {
  cam = camera; if (!ac) return; const p = camera.matrixWorld.elements; tempo += dt;
  if (pisa) { if (ant) { const d = hypot(p[12] - ant[0], p[14] - ant[1]); if (d < .6) andou += d; if (andou > .74) { andou = 0; toca('passo', { vol: .34, piso }); } } ant = [p[12], p[14]]; } else ant = null;
  for (const [n, k, de, ate] of [['gaivota', (meta.mar ?? 0) * (1 - (meta.abafa ?? 0)), 7, 19], ['carro', (meta.cidade ?? 0) * (1 - (meta.abafa ?? 0) * .7), 4, 10]]) if (k > .15 && tempo > (prox[n] ??= tempo + entre(1, de))) { prox[n] = tempo + entre(de, ate) / max(.4, k); const g = sai(k * (n === 'carro' ? .5 : entre(.12, .4)), entre(-.8, .8)); S[n](g, ac.currentTime + .01); setTimeout(() => g.disconnect(), 12000); }
  helices(voa, longe);
}
function helices(voa) {
  if (voa && !zunido) { const g = ac.createGain(), f = ac.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 2100; f.connect(g).connect(geral); const os = [0, 1, 2, 3].map(i => { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = 176 + i * 2.7; v.gain.value = .13; o.connect(v).connect(f); o.start(); return o; }), s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = branco; s.loop = true; b.type = 'bandpass'; b.frequency.value = 1500; b.Q.value = .7; v.gain.value = .22; s.connect(b).connect(v).connect(f); s.start(); zunido = { g, os, s, b }; toca('helice', { vol: .4 }); }
  if (!zunido) return; const t = ac.currentTime; if (!voa) { const z = zunido; zunido = null; z.g.gain.setTargetAtTime(0, t, .25); setTimeout(() => { z.os.forEach(o => o.stop()); z.s.stop(); z.g.disconnect(); }, 1800); return; }
  const k = min(1, voa.v / 12), f = voa.sobe ?? 0; zunido.g.gain.setTargetAtTime(.17 + k * .09, t, .2); zunido.os.forEach((o, i) => o.frequency.setTargetAtTime((176 + i * 2.7) * (1 + k * .22 + f * .12 + sin(t * (1.1 + i * .3) + i) * .012), t, .12)); zunido.b.frequency.setTargetAtTime(1300 + k * 1100, t, .2);
}
/** o parabéns: melodia de domínio público (1893), cantada em coro com palmas no tempo */
export function parabens() {
  if (!ac) return { parar() {} }; const g = ac.createGain(), t0 = ac.currentTime + .4, b = .52, L = [[67, .75], [67, .25], [69, 1], [67, 1], [72, 1], [71, 2], [67, .75], [67, .25], [69, 1], [67, 1], [74, 1], [72, 2], [67, .75], [67, .25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2], [77, .75], [77, .25], [76, 1], [72, 1], [74, 1], [72, 3]]; g.gain.value = .75; g.connect(seco); let t = t0;
  for (const [n, d] of L) { for (const [oit, det, v] of [[0, -7, .07], [0, 8, .07], [-12, 3, .08], [-12, -11, .06], [12, 5, .025]]) { const o = ac.createOscillator(), e = ac.createGain(), vb = ac.createOscillator(), vg = ac.createGain(), s = t + random() * .035; o.type = 'sawtooth'; o.frequency.value = 440 * 2 ** ((n - 12 + oit - 69) / 12); o.detune.value = det; vb.frequency.value = entre(4.8, 5.8); vg.gain.value = 9; vb.connect(vg).connect(o.detune); e.gain.setValueAtTime(.0001, s); e.gain.linearRampToValueAtTime(v, s + .06); e.gain.setValueAtTime(v, s + d * b * .8); e.gain.linearRampToValueAtTime(.0001, s + d * b * 1.02); for (const [f, q, p] of [[620, 5, 1], [1080, 7, .55], [2500, 8, .22]]) { const k = ac.createBiquadFilter(), kg = ac.createGain(); k.type = 'bandpass'; k.frequency.value = f; k.Q.value = q; kg.gain.value = p * 1.8; o.connect(k).connect(kg).connect(e); } e.connect(g); o.start(s); o.stop(s + d * b + .1); vb.start(s); vb.stop(s + d * b + .1); } t += d * b; }
  for (let k = 0; t0 + k * b < t; k++) for (let i = 0; i < 9; i++) chia(g, t0 + k * b + entre(-.03, .03), .001, entre(.012, .03), entre(.06, .2), 'bandpass', entre(900, 2000), 1.4); return { parar() { g.gain.setTargetAtTime(0, ac.currentTime, .15); setTimeout(() => g.disconnect(), 900); } };
}
/** música do lugar, como a caixa de som da festa. f: função que devolve { parar } */
export function musicaLugar(f) { musicaDe?.parar(); musicaDe = f ? f() : null; }
export function calar() { ambiente(null, {}); helices(null); musicaLugar(null); ant = null; }
void abs;
