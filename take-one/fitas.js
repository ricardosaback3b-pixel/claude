// As fitas gravadas ficam só neste aparelho (IndexedDB). Aqui também ficam o tocador, que passa os cortes em sequência, e as músicas, feitas na hora.
import { saida } from './som.js';
const abrir = () => new Promise((ok, erro) => { const r = indexedDB.open('takeone', 1); r.onupgradeneeded = () => r.result.createObjectStore('fitas'); r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); });
let banco; const mem = new Map(), loja = async (modo, f) => { banco ??= abrir(); const db = await banco; return new Promise((ok, erro) => { const t = db.transaction('fitas', modo), r = f(t.objectStore('fitas')); t.oncomplete = () => ok(r?.result); t.onerror = () => erro(t.error); }); };
export const guardar = async (id, blob) => { mem.set(id, URL.createObjectURL(blob)); try { await loja('readwrite', s => s.put(blob, id)); } catch (e) { console.warn('fita só nesta sessão', e); } };
export async function endereco(id) { if (mem.has(id)) return mem.get(id); try { const b = await loja('readonly', s => s.get(id)); if (b) { const u = URL.createObjectURL(b); mem.set(id, u); return u; } } catch {} return null; }
export const apagar = async ids => { for (const i of ids) { const u = mem.get(i); if (u) URL.revokeObjectURL(u); mem.delete(i); } try { await loja('readwrite', s => { ids.forEach(i => s.delete(i)); }); } catch {} };
export const CORES = { natural: ['Natural', 'none'], quente: ['Fim de tarde', 'sepia(.2) saturate(1.25) contrast(1.05)'], vivo: ['Viva', 'saturate(1.35) contrast(1.1)'], frio: ['Fria', 'saturate(.85) hue-rotate(8deg) brightness(1.04)'], pb: ['Preto e branco', 'grayscale(1) contrast(1.15)'] };

// ---------- música: acordes e batida simples, tocados pelo próprio navegador ----------
export const MUSICAS = { praia: 'Violão de praia', animada: 'Batida animada', emocao: 'Piano calmo', nada: 'Sem música' };
const AC = { praia: { bpm: 92, a: [[57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71]] }, animada: { bpm: 118, a: [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]] }, emocao: { bpm: 68, a: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]] } };
let ac;
export function musica(qual) {
  const m = AC[qual]; if (!m) return { parar() {} }; const alto = saida(); ac = alto.context; const g = ac.createGain(); g.gain.value = .0001; g.gain.setTargetAtTime(.32, ac.currentTime, .25); g.connect(alto); const s = 60 / m.bpm / 2; let k = 0, t = ac.currentTime + .06, vivo = true;
  const nota = (n, t, d, v, tipo = 'triangle', corte = 2200) => { const o = ac.createOscillator(), e = ac.createGain(), f = ac.createBiquadFilter(); o.type = tipo; o.frequency.value = 440 * 2 ** ((n - 69) / 12); f.type = 'lowpass'; f.frequency.setValueAtTime(corte, t); f.frequency.exponentialRampToValueAtTime(400, t + d); e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(v, t + .008); e.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(f).connect(e).connect(g); o.start(t); o.stop(t + d + .02); };
  const bate = (t, f0, d, v, ruido) => { const e = ac.createGain(); e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(.0001, t + d); e.connect(g); if (ruido) { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; const o = ac.createBufferSource(), f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = f0; o.buffer = b; o.connect(f).connect(e); o.start(t); } else { const o = ac.createOscillator(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(42, t + d); o.connect(e); o.start(t); o.stop(t + d); } };
  const toca = () => { if (!vivo) return; while (t < ac.currentTime + .4) { const a = m.a[(k >> 3) % 4], p = k % 8; if (qual === 'praia') { if ([0, 3, 6].includes(p)) a.slice(1).forEach((n, i) => nota(n, t + i * .012, .55, .10)); if (p === 0 || p === 5) nota(a[0] - 12, t, .5, .22, 'sine'); if (p % 2) bate(t, 7000, .04, .03, 1); } else if (qual === 'animada') { if (p % 2 === 0) bate(t, 130, .18, .55); if (p % 4 === 2) bate(t, 1800, .12, .14, 1); bate(t, 8000, .03, .05, 1); if ([0, 3, 5].includes(p)) a.forEach(n => nota(n + 12, t, .22, .06, 'sawtooth', 1800)); if (p % 2 === 1) nota(a[0] - 24, t, .2, .2, 'triangle', 500); } else { nota(a[[0, 2, 3, 1, 2, 3, 1, 2][p] % a.length] + 12, t, 1.4, .13, 'sine'); if (p === 0) nota(a[0] - 12, t, 3, .16, 'sine'); } t += s; k++; } setTimeout(toca, 90); }; toca();
  return { parar() { vivo = false; g.gain.setTargetAtTime(.0001, ac.currentTime, .12); setTimeout(() => g.disconnect(), 700); } };
}

// ---------- tocador ----------
export function tocador(ed, { som = false, laco = true, capa = '' } = {}) {
  const c = document.createElement('div'); c.className = 'tocador'; if (capa) c.style.backgroundImage = `url(${capa})`; const vs = [0, 1].map(() => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.style.filter = CORES[ed.cor]?.[1] ?? 'none'; c.append(v); return v; }); if (ed.titulo) { const h = document.createElement('strong'); h.textContent = ed.titulo; c.append(h); }
  let i = 0, vivo = true, faixa, vigia;
  const prepara = async (v, k) => { const u = await endereco(k.fita); if (!u || !vivo) return false; if (v.src !== u) { v.src = u; await new Promise(f => { v.onloadedmetadata = f; v.onerror = f; }); if (v.duration === Infinity) { v.currentTime = 1e7; await new Promise(f => { v.ontimeupdate = f; setTimeout(f, 900); }); v.ontimeupdate = null; } } v.currentTime = k.de; await new Promise(f => { v.onseeked = f; setTimeout(f, 700); }); return true; };
  const roda = async () => {
    if (!ed.cortes.length) return; let pronto = await prepara(vs[0], ed.cortes[0]), n = 0; if (som) faixa = musica(ed.musica);
    while (vivo) { const k = ed.cortes[i], v = vs[n]; if (pronto) { vs[n ^ 1].classList.remove('viva'); v.classList.add('viva'); await v.play().catch(() => {}); } const px = i + 1 < ed.cortes.length ? i + 1 : laco ? 0 : -1, seguinte = px >= 0 && ed.cortes.length > 0 ? prepara(vs[n ^ 1], ed.cortes[px]) : null; c.dispatchEvent(new CustomEvent('corte', { detail: i })); const t0 = performance.now();
      await new Promise(f => { vigia = setInterval(() => { if (!vivo || !pronto && performance.now() - t0 > 900 || pronto && (v.currentTime >= k.ate || v.ended || performance.now() - t0 > (k.ate - k.de) * 1000 + 1200)) { clearInterval(vigia); f(); } }, 30); }); v.pause(); if (px < 0) break; pronto = await seguinte; i = px; n ^= 1; }
    faixa?.parar(); c.dispatchEvent(new Event('fim'));
  }; roda();
  return { el: c, parar() { vivo = false; clearInterval(vigia); faixa?.parar(); vs.forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); }); c.remove(); } };
}
