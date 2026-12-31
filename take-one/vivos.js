// Quem está perto da câmera é gente completa da fábrica: rosto, cabelo em fios, roupa e movimento próprios. Longe, o povo leve continua a caminhada no mesmo ponto.
import * as THREE from 'three';
import { pedestre } from './vestir.js';
import { costura, fazPessoa } from './pessoa.js';
import { toca } from './gestos.js';
const PERTO = 27, FINO = 11, V = new THREE.Vector3(), W = new THREE.Vector3();
export async function criarVivos({ quantos, hora, semente, cena, folhagem, andamento }) {
  const grupo = new THREE.Group(), l = []; cena.add(grupo); const perfis = ['corrida', 'praia', 'praia', 'crianca', 'passeio', 'praia', 'caminhada', 'turista', 'corrida', 'praia', 'passeio', 'crianca', 'praia', 'trabalho', 'praia', 'passeio'];
  for (let i = 0; i < quantos; i++) { const o = await costura(pedestre(semente + i * 17, hora, perfis[i % perfis.length])), c = await fazPessoa(o); c.detalhe(false); grupo.add(c.grupo); c.grupo.visible = false; for (const m of c.malhas) if (/cilios|sobr|cabelo|oculos/.test(m.name)) folhagem.push(m); l.push({ c, o, f: (i * .618) % 1, dono: null }); andamento?.((i + 1) / quantos); }
  const serve = (v, t) => t === 'crianca' ? v.o.perfil === 'crianca' : v.o.perfil !== 'crianca' && (t === 'corre' ? v.o.perfil === 'corrida' : v.o.perfil !== 'corrida' && (/^anda|idoso/.test(t) || ['praia', 'turista', 'passeio'].includes(v.o.perfil)));
  let t = 0, conta = 0;
  return {
    lista: l, perto: PERTO, soltar() { for (const v of l) { if (v.dono) v.dono.vivo = null; v.c.solta(); } grupo.removeFromParent(); },
    // candidatos: pessoas do povo leve a menos de PERTO metros, já ordenadas; devolve quem foi assumido
    passo(dt, cand, olho, vista, sombra) {
      t += dt; conta++; const tem = new Set(cand); for (const v of l) if (v.dono && !tem.has(v.dono)) { v.dono.vivo = null; v.dono = null; }
      for (const p of cand) if (!p.vivo) { const v = l.find(v => !v.dono && serve(v, p.tipo)); if (v) { v.dono = p; p.vivo = v; v.anda = 0; } }
      for (const v of l) {
        const p = v.dono, g = v.c.grupo; g.visible = false; if (!p) continue; const d = Math.hypot(p.wx - olho.x, p.wz - olho.z); if (d > 6 && !vista.ve(p.wx, p.y + 1, p.wz, 1.2)) continue;
        g.visible = true; v.c.detalhe(d < FINO); g.position.set(p.wx, p.y, p.wz); const quer = p.wa + (p.anda ? (p.dir > 0 ? 0 : Math.PI) : p.giro), dg = ((quer - (v.giro ?? quer) + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; v.giro = v.novo === p ? v.giro + dg * Math.min(1, dt * 5) : quer; v.novo = p; g.rotation.y = v.giro; for (const m of v.c.malhas) if (m.userData.som ??= m.castShadow || 'nao') m.castShadow = m.userData.som === true && sombra;
        v.anda += p.anda ? (p.v ?? 1.2) * dt : 0; if (d > 14 && conta % 2) continue;
        const x = { f: v.f, sexo: v.o.ficha.sexo, v: p.v, anda: v.anda, assento: .40 }; if (d < 4.5) { V.copy(olho); v.c.dentro.updateWorldMatrix(true, false); x.olha = v.c.dentro.worldToLocal(W.copy(V)); if (x.olha.z < .3) delete x.olha; } // quem passa perto olha para você
        toca(v.c, p.anda ? 'andar' : p.tipo === 'senta' ? 'sentado' : p.tipo === 'crianca' ? 'comemorar' : v.o.jeito, t + v.f * 20, x);
      }
    },
  };
}
