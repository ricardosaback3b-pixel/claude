// Todos os sons do jogo são feitos na hora pelo próprio navegador: não há arquivo para baixar nem crédito gasto.
const { PI, random, min, max, hypot, sin, abs, exp } = Math, entre = (a, b) => a + random() * (b - a);
let ac, geral, sala, seco, branco, marrom, volume = .7, camadas, onde = null, meta = {}, tempo = 0, prox = {}, andou = 0, ant = null, zunido = null, musicaDe = null;
const guardado = () => { try { const v = localStorage.takeone_som2; return v == null ? .7 : +v / 100; } catch { return .7; } };

function ruido(seg, tipo) { const b = ac.createBuffer(1, ac.sampleRate * seg | 0, ac.sampleRate), d = b.getChannelData(0); let u = 0; for (let i = 0; i < d.length; i++) { const w = random() * 2 - 1; d[i] = tipo ? (u = (u + .025 * w) / 1.022) * 4.2 : w; } const n = d.length, f = min(4000, n / 4 | 0); for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * k + d[n - f + i] * (1 - k); } return b; }
/** contexto: só para teste, um OfflineAudioContext */
export function ligar(contexto) {
  if (ac && !contexto) { ac.resume?.(); return ac; } ac = contexto ?? new AudioContext(); volume = guardado(); geral = ac.createGain(); geral.gain.value = volume; const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; geral.connect(c).connect(ac.destination);
  branco = ruido(3); marrom = ruido(7, 1); seco = ac.createGain(); seco.gain.value = 2.6; seco.connect(geral); // sala: o mesmo som voltando das paredes
  const ir = ac.createBuffer(2, ac.sampleRate * .7 | 0, ac.sampleRate); for (let q = 0; q < 2; q++) { const d = ir.getChannelData(q); for (let i = 0; i < d.length; i++) d[i] = (random() * 2 - 1) * exp(-i / ac.sampleRate * 9) * (i < 200 ? i / 200 : 1); } const eco = ac.createConvolver(); eco.buffer = ir; sala = ac.createGain(); sala.gain.value = 0; seco.connect(sala).connect(eco).connect(geral);
  camadas = {}; for (const [n, buf, tipo, freq, Q, onda, fundo] of [['mar', marrom, 'lowpass', 460, .3, .085, .55], ['espuma', branco, 'bandpass', 2600, .4, .12, .7], ['vento', marrom, 'bandpass', 320, .7, .17, .4], ['cidade', marrom, 'lowpass', 170, .5, .05, .2]]) camada(n, buf, tipo, freq, Q, onda, fundo);
  // vozes ao longe: faixas de voz humana que abrem e fecham no ritmo das sílabas
  const g = ac.createGain(); g.gain.value = 0; g.connect(geral); camadas.gente = { g }; for (const [f, r, p] of [[260, 3.1, .5], [430, 4.3, .55], [620, 2.7, .4], [900, 5.2, .3], [1350, 3.7, .2], [2100, 4.9, .09]]) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(), o = ac.createOscillator(), og = ac.createGain(), o2 = ac.createOscillator(), og2 = ac.createGain(); s.buffer = branco; s.loop = true; s.playbackRate.value = entre(.8, 1.2); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 7; v.gain.value = p * .5; o.frequency.value = r; og.gain.value = p * .4; o2.frequency.value = r * .23; og2.gain.value = p * .25; o.connect(og).connect(v.gain); o2.connect(og2).connect(v.gain); s.connect(b).connect(v).connect(g); s.start(0, random() * 2); o.start(); o2.start(); }
  if (!contexto) document.addEventListener('visibilitychange', () => document.hidden ? ac.suspend() : ac.resume());
  if (onde) ambiente(onde, meta); return ac;
}
function camada(n, buf, tipo, freq, Q, onda, fundo) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(), g = ac.createGain(), o = ac.createOscillator(), og = ac.createGain(); s.buffer = buf; s.loop = true; f.type = tipo; f.frequency.value = freq; f.Q.value = Q; v.gain.value = 1; g.gain.value = 0; o.frequency.value = onda; og.gain.value = fundo; o.connect(og).connect(v.gain); s.connect(f).connect(v).connect(g).connect(geral); s.start(0, random() * 2); o.start(0); camadas[n] = { g, f, freq }; }

export function mudarVolume(v) { volume = v; try { localStorage.takeone_som2 = Math.round(v * 100); } catch {} if (ac) { ac.resume?.(); geral.gain.setTargetAtTime(v, ac.currentTime, .05); } }
export const volumeAtual = () => ac ? volume : guardado();
export const saida = () => { ligar(); return geral; };

// ---------- ambiente ----------
/** níveis de 0 a 1: mar, vento, cidade, gente, sala (eco), abafa (0 aberto, 1 vidro fechado) */
export function ambiente(nome, m = {}) { onde = nome; meta = m; if (!ac) return; const t = ac.currentTime, a = m.abafa ?? 0; for (const [n, k] of [['mar', .36], ['espuma', .05], ['vento', .3], ['cidade', .8], ['gente', .5]]) { const c = camadas[n], v = (n === 'espuma' ? (m.mar ?? 0) ** 2 * (1 - a) : m[n] ?? 0) * k * (1 - a * .72); c.g.gain.setTargetAtTime(v, t, .5); c.f?.frequency.setTargetAtTime(c.freq * (1 - a * .6), t, .4); } sala.gain.setTargetAtTime(m.sala ?? 0, t, .3); }

// ---------- sons curtos ----------
const sai = (vol, pan = 0) => { const g = ac.createGain(), p = ac.createStereoPanner(); g.gain.value = vol; p.pan.value = max(-1, min(1, pan)); g.connect(p).connect(seco); return g; };
const env = (t, a, d, v) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); return g; };
const chia = (d, t, a, dur, v, tipo, f, Q = 1, f2) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), e = env(t, a, dur, v); s.buffer = branco; b.type = tipo; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + a + dur); b.Q.value = Q; s.connect(b).connect(e).connect(d); s.start(t, random() * 2, a + dur + .05); };
const tom = (d, t, a, dur, v, f, f2, tipo = 'sine') => { const o = ac.createOscillator(), e = env(t, a, dur, v); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + dur); o.connect(e).connect(d); o.start(t); o.stop(t + a + dur + .05); };
const S = {
  passo(d, t, piso) {
    if (piso === 'areia') { chia(d, t, .03, .16, .5, 'bandpass', entre(700, 1100), .6); chia(d, t + .07, .02, .1, .22, 'highpass', 2600); return; }
    const m = piso === 'madeira', k = entre(.8, 1.1); tom(d, t, .003, .07, .5 * k, m ? 105 : 82, 52); chia(d, t, .002, .035, .30 * k, 'bandpass', (m ? 1000 : 1900) * entre(.85, 1.2), 1.2); chia(d, t + entre(.07, .1), .004, .045, .13 * k, 'bandpass', m ? 1500 : 2600, .9);
  },
  trinco(d, t) { chia(d, t, .001, .012, .8, 'bandpass', 3100, 5); tom(d, t, .001, .05, .12, 1850, 1500, 'triangle'); chia(d, t + .07, .001, .02, .7, 'bandpass', 2200, 4); tom(d, t + .07, .001, .04, .3, 260, 150); },
  porta(d, t) { chia(d, t, .3, .7, .16, 'lowpass', 420, .6, 180); const o = ac.createOscillator(), f = ac.createBiquadFilter(), e = env(t + .12, .2, .55, .045), v = ac.createOscillator(), vg = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(96, t); o.frequency.linearRampToValueAtTime(148, t + .9); v.frequency.value = 23; vg.gain.value = 20; v.connect(vg).connect(o.frequency); f.type = 'bandpass'; f.frequency.value = 1150; f.Q.value = 6; o.connect(f).connect(e).connect(d); for (const q of [o, v]) { q.start(t); q.stop(t + 1); } },
  encosta(d, t) { tom(d, t, .002, .11, .55, 125, 60); chia(d, t, .001, .04, .28, 'lowpass', 1400); chia(d, t + .03, .001, .015, .3, 'bandpass', 2700, 4); },
  correr(d, t) { chia(d, t, .25, 1.0, .3, 'bandpass', 380, .8, 620); chia(d, t, .25, 1.0, .06, 'bandpass', 2900, 2); tom(d, t, .2, 1.0, .12, 68, 84); for (let i = 0; i < 9; i++) chia(d, t + .15 + i * .12 + random() * .03, .002, .02, .09, 'bandpass', 1300, 3); tom(d, t + 1.3, .002, .1, .4, 140, 70); chia(d, t + 1.3, .001, .03, .3, 'bandpass', 1700, 1.5); },
  gravar(d, t) { tom(d, t, .004, .07, .22, 1046); tom(d, t + .1, .004, .1, .22, 1568); },
  parar(d, t) { tom(d, t, .004, .07, .2, 1568); tom(d, t + .1, .004, .12, .2, 1046); },
  clique(d, t) { chia(d, t, .001, .012, .25, 'bandpass', 2600, 2); tom(d, t, .001, .025, .12, 420, 260); },
  dinheiro(d, t) { for (const [i, f] of [1319, 1661, 1976, 2637].entries()) { tom(d, t + i * .075, .003, .4, .14, f, null, 'triangle'); tom(d, t + i * .075, .002, .12, .05, f * 2.76); } },
  aviso(d, t) { tom(d, t, .005, .16, .2, 880); tom(d, t + .13, .005, .3, .2, 1175); },
  pegar(d, t) { chia(d, t, .02, .14, .3, 'bandpass', 900, .7); tom(d, t + .1, .002, .08, .3, 150, 90); },
  helice(d, t) { chia(d, t, .5, .5, .25, 'bandpass', 700, 1, 1900); },
  gaivota(d, t) { const n = 2 + random() * 3 | 0; for (let i = 0; i < n; i++) { const q = t + i * entre(.3, .42), f = entre(1150, 1400), o = ac.createOscillator(), b = ac.createBiquadFilter(), e = env(q, .04, .2, .12); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .8, q); o.frequency.linearRampToValueAtTime(f * 1.35, q + .07); o.frequency.exponentialRampToValueAtTime(f * .72, q + .25); b.type = 'bandpass'; b.frequency.value = 2300; b.Q.value = 1.6; o.connect(b).connect(e).connect(d); o.start(q); o.stop(q + .32); } },
  carro(d, t) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), e = env(t, 1.5, 2, .55); s.buffer = marrom; s.playbackRate.value = 1.5; f.type = 'lowpass'; f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(900, t + 1.5); f.frequency.linearRampToValueAtTime(220, t + 3.4); s.connect(f).connect(e).connect(d); s.start(t, random() * 2, 3.7); },
  palmas(d, t, dur = 5) { for (let i = 0; i < dur * 42; i++) { const q = random() * dur, k = min(1, q * 2.5) * min(1, (dur - q) / 1.6); if (random() < k) chia(d, t + q, .001, entre(.012, .03), entre(.35, .95), 'bandpass', entre(900, 2100), 1.4); } for (let i = 0; i < 4; i++) { const q = t + entre(.2, 1.6), f = entre(300, 620); const o = ac.createOscillator(), b = ac.createBiquadFilter(), e = env(q, .12, .5, .07); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, q); o.frequency.linearRampToValueAtTime(f * 1.5, q + .3); o.frequency.linearRampToValueAtTime(f * 1.2, q + .6); b.type = 'bandpass'; b.frequency.value = 1100; b.Q.value = 2; o.connect(b).connect(e).connect(d); o.start(q); o.stop(q + .7); } }
};
export const NOMES = Object.keys(S);
let cam = null;
/** onde: [x, y, z] no mundo; sem lugar, toca no centro */
export function toca(nome, { vol = 1, em, piso } = {}) { if (!ac || volume <= 0 || !ac.startRendering && ac.state === 'suspended') return; let v = vol, pan = 0; if (em && cam) { const p = cam.matrixWorld.elements, dx = em[0] - p[12], dy = em[1] - p[13], dz = em[2] - p[14], d = hypot(dx, dy, dz); v /= 1 + (d / 2.6) ** 1.5; if (v < .012) return; pan = d > .3 ? (dx * p[0] + dy * p[1] + dz * p[2]) / d * .8 : 0; } const g = sai(v, pan); S[nome](g, ac.currentTime + .005, piso); setTimeout(() => g.disconnect(), 9000); }

/** a cada quadro: passos de quem joga, bichos, carros e hélices. voa: null ou { v, forca } */
export function quadro(dt, camera, { piso = 'madeira', pisa = true, voa = null, longe = 0 } = {}) {
  cam = camera; if (!ac) return; const p = camera.matrixWorld.elements; tempo += dt;
  if (pisa) { if (ant) { const d = hypot(p[12] - ant[0], p[14] - ant[1]); if (d < .6) andou += d; if (andou > .74) { andou = 0; toca('passo', { vol: .34, piso }); } } ant = [p[12], p[14]]; } else ant = null;
  for (const [n, k, de, ate] of [['gaivota', (meta.mar ?? 0) * (1 - (meta.abafa ?? 0)), 7, 19], ['carro', (meta.cidade ?? 0) * (1 - (meta.abafa ?? 0) * .7), 4, 10]]) if (k > .15 && tempo > (prox[n] ??= tempo + entre(1, de))) { prox[n] = tempo + entre(de, ate) / max(.4, k); const g = sai(k * (n === 'carro' ? .5 : entre(.12, .4)), entre(-.8, .8)); S[n](g, ac.currentTime + .01); setTimeout(() => g.disconnect(), 6000); }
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
void PI; void abs;
