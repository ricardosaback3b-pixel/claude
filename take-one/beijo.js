// Momentos principais: beijo, abraço e soprar a vela. Os dois corpos são resolvidos juntos a cada quadro: as bocas se encontram de verdade, as mãos pousam na superfície do outro e a saia cede às pernas.
import * as T from 'three';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), { min, max, sin, PI } = Math, suave = x => (x = min(1, max(0, x)), x * x * (3 - 2 * x)), lado = { L: 1, R: -1 }, E = new T.Euler(), Y = V(0, 1, 0);
export const DURA_BEIJO = 15;
// quadros-chave: g distância entre as bocas · i inclinação · r cabeça tombada · y cabeça virada · p queixo · m mãos dadas(0) → no outro(1) · o olhos fechados · b bico · s sorriso
const QUADROS = [[0, { g: .50, i: 0, r: 0, y: 0, p: .02, m: 0, o: 0, b: 0, s: .75 }], [1.8, { g: .30, i: .05, r: 0, y: 0, p: .02, m: .55, o: 0, b: 0, s: .6 }], [3.4, { g: .11, i: .09, r: .16, y: .08, p: 0, m: 1, o: .35, b: .1, s: .3 }], [4.6, { g: .0, i: .115, r: .40, y: .20, p: -.02, m: 1, o: 1, b: .55, s: .1 }], [9.6, { g: .0, i: .115, r: .42, y: .20, p: -.02, m: 1, o: 1, b: .55, s: .12 }], [11, { g: .085, i: .10, r: .10, y: .04, p: .16, m: 1, o: .8, b: 0, s: .7 }], [12.6, { g: .10, i: .09, r: .04, y: .02, p: .15, m: 1, o: .1, b: 0, s: .95 }], [15, { g: .20, i: .06, r: 0, y: 0, p: .04, m: .8, o: 0, b: 0, s: 1 }]];
const em = t => { let k = 0; while (k < QUADROS.length - 2 && t > QUADROS[k + 1][0]) k++; const [a, A] = QUADROS[k], [b, B] = QUADROS[k + 1], u = suave((t - a) / (b - a)); return Object.fromEntries(Object.keys(A).map(n => [n, A[n] + (B[n] - A[n]) * u])); };

// mede o corpo uma vez: onde fica a boca, a largura da cintura e a frente do peito
export function medir(c) {
  if (c.medidas) return c.medidas; const m = c.malhas.find(m => m.name === 'corpo'), P = m.geometry.attributes.position, h = c.r.cabeca, meio = [], q = V(); let cint = 0, peito = 0, costas = 0; const yc = c.r.col1.y + (c.r.col2.y - c.r.col1.y) * .6, yp = c.r.col3.y + .02;
  for (let i = 0; i < P.count; i++) { q.fromBufferAttribute(P, i); if (Math.abs(q.x) < .012 && q.y > h.y - .06 && q.y < h.y + .13 && q.z > h.z) meio.push(q.clone()); if (Math.abs(q.y - yc) < .02 && Math.abs(q.x) < .24) cint = max(cint, Math.abs(q.x)); if (Math.abs(q.y - yp) < .025 && Math.abs(q.x) < .12) { peito = max(peito, q.z); costas = min(costas, q.z); } }
  const nariz = meio.reduce((a, b) => b.z > a.z ? b : a), boca = meio.filter(v => v.y < nariz.y - .024 && v.y > nariz.y - .052).reduce((a, b) => b.z > a.z ? b : a, meio[0]); const face = V(.066, nariz.y - .012, h.z + .035);
  return c.medidas = { boca: boca.clone().sub(h), nariz: nariz.clone().sub(h), face: face.sub(h), cint, peito, costas, yc, yp };
}
// a saia encosta nas pernas de quem está na frente em vez de atravessar
export function saiaCede(c) {
  const u = c.saia = { value: 9 }; for (const m of c.malhas) if (/manto|vestido|roupa/.test(m.name)) { const a = m.material.onBeforeCompile?.bind(m.material), k = m.material.customProgramCacheKey?.bind(m.material); m.material = m.material.clone(); m.material.onBeforeCompile = (s, r) => { a?.(s, r); s.uniforms.saiaZ = u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float saiaZ;').replace('#include <skinning_vertex>', '#include <skinning_vertex>\n{ float z0 = saiaZ * .45, f = max(saiaZ - z0, .001); if (transformed.y < 1.02 && transformed.z > z0) transformed.z = mix(z0 + f * (1. - exp(-(transformed.z - z0) / f)), transformed.z, smoothstep(.92, 1.02, transformed.y)); }'); }; m.material.customProgramCacheKey = () => 'saia' + (k?.() ?? ''); }
}
const bocaEm = (c, alvo) => alvo.copy(c.medidas.boca).applyQuaternion(c.rot('cabeca')).add(c.onde('cabeca')).multiplyScalar(c.k).add(c.dentro.position).applyAxisAngle(Y, c.grupo.rotation.y).add(c.grupo.position);
const paraMundo = (c, v) => v.multiplyScalar(c.k).add(c.dentro.position).applyAxisAngle(Y, c.grupo.rotation.y).add(c.grupo.position), paraCorpo = (c, v) => v.sub(c.grupo.position).applyAxisAngle(Y, -c.grupo.rotation.y).sub(c.dentro.position).divideScalar(c.k);
const giraV = (c, v) => v.applyAxisAngle(Y, c.grupo.rotation.y), giraI = (c, v) => v.applyAxisAngle(Y, -c.grupo.rotation.y);

function corpo(c, q, t, homem, sobe, extra) { // pés plantados, inclina do quadril e sobe na ponta do pé se precisar
  c.zera(); const H = c.L.c1 + c.L.c2, r = sin(t * 1.35 + homem) * .008, bal = sin(t * .5) * .012; c.o.quadril.position.y += (sobe > 0 ? sobe / c.k : sobe / c.k) - .010 * H; c.o.quadril.position.z -= q.i * .10; c.o.quadril.position.x += bal * (homem ? -1 : 1);
  c.gira('quadril', q.i * .55); c.gira('col1', q.i * .35 + extra * .3, 0, bal); c.gira('col2', q.i * .35 + r + extra * .4); c.gira('col3', r + extra * .5); c.gira('ombroL', 0, .05, -.10); c.gira('ombroR', 0, -.05, .10);
  const curva = q.i * 1.25 + extra * 1.2, sg = homem ? 1 : -1, e = E; void sg; c.gira('pescoco', -curva * .55 + q.p * .5 + (homem ? .05 : -.05), q.y * .4, q.r * .38); c.gira('cabeca', -curva * .35 + q.p * .6 + (homem ? .08 : -.10), q.y * .6, q.r * .62); void e; c.w = {}; c.p = {};
  const ponta = max(0, sobe) / c.k; for (const l of 'LR') { const p = c.r['pe' + l].clone(); p.x = lado[l] * Math.abs(c.r['coxa' + l].x) * (homem ? 1.25 : .62); p.y += ponta * 1.0; p.z += homem ? (l === 'L' ? .05 : -.07) : (l === 'L' ? -.03 : .02); c.perna(l, p, ponta > .004 ? min(.7, ponta * 7) : 0, .1); }
}
/** mão espalmada num ponto do outro: ponto, dedos e palma em coordenadas do mundo */
export function pousa(c, l, ponto, dedos, palma, polo, k, solta, dobra = .2) {
  const f = giraI(c, dedos.clone()).normalize(), n = giraI(c, palma.clone()).normalize(), p = paraCorpo(c, ponto.clone()).addScaledVector(f, -.082 / c.k).addScaledVector(n, -.024 / c.k); if (solta) { p.lerp(solta.p, 1 - k); f.lerp(solta.f, 1 - k).normalize(); n.lerp(solta.n, 1 - k).normalize(); } c.braco(l, p, f, n, polo); c.fecha(l, dobra + (.7 - dobra) * (1 - k), dobra * 1.1 + (.7 - dobra) * (1 - k));
}
/** meio: ponto do chão entre os dois · rumo: giro de quem olha dela para ele · t: segundos desde o começo · fixo: gente parada depois do beijo */
export function casal(ele, ela, meio, rumo, t, estado) {
  medir(ele); medir(ela); const q = em(t), d = V(sin(rumo), 0, Math.cos(rumo)), x = V(d.z, 0, -d.x), a = V(), b = V(), vivo = suave((t - 4.4) / .8) * (1 - suave((t - 9.4) / .8));
  const qe = { ...q, r: q.r + vivo * sin(t * .9) * .035, y: q.y + vivo * sin(t * .7 + 1) * .03 }, qa = { ...q, r: q.r + vivo * sin(t * .9 + .5) * .03, p: q.p + vivo * sin(t * .8) * .02 };
  ele.grupo.rotation.y = rumo + PI; ela.grupo.rotation.y = rumo; const s = estado; s.sobe ??= 0; s.curva ??= 0; s.de ??= .3; s.da ??= .3; s.le ??= 0; s.la ??= 0;
  const perto = suave((t - 1.8) / 2.4) * (1 - suave((t - 13) / 2)); // só alinha as alturas quando vão se beijar
  for (let i = 0; i < 6; i++) {
    corpo(ele, qe, t, 1, -max(0, s.curva - .10) * .22, s.curva); corpo(ela, qa, t, 0, s.sobe, 0); ele.grupo.position.copy(meio).addScaledVector(d, s.de).addScaledVector(x, s.le); ela.grupo.position.copy(meio).addScaledVector(d, -s.da).addScaledVector(x, s.la);
    bocaEm(ele, a); bocaEm(ela, b); const dif = a.sub(b), falta = q.g - .003 - dif.dot(d), lat = dif.dot(x) * perto; s.de += falta / 2; s.da += falta / 2; s.le -= lat / 2; s.la += lat / 2;
    const dy = dif.y * perto; s.sobe = min(.062, max(0, s.sobe + dy * .5)) * (perto > 0 ? 1 : 0); s.curva = min(.55, max(0, s.curva + (dy - 0) * .9 * (s.sobe > .04 || dy < 0 ? 1 : .5))) * (perto > 0 ? 1 : 0); if (Math.abs(falta) < .0004 && Math.abs(dy) < .0006 && Math.abs(lat) < .0005) break;
  }
  s.erro = bocaEm(ele, a).sub(bocaEm(ela, b)).length();
  s.dh = (ele.onde('quadril').y * ele.k - ela.onde('quadril').y * ela.k) / ela.k + .036; // as mãos se juntam na mesma altura
  // mãos: dadas no começo; depois ele segura o rosto e a cintura, ela o pescoço e o peito
  const m = suave(q.m), E2 = ela.medidas, H2 = ele.medidas, R = (c, l, altura, frente, afasta) => ({ p: V(lado[l] * afasta, c.r.quadril.y + altura, frente), f: V(-lado[l] * .2, .1, 1).normalize(), n: V(0, c === ela ? -1 : 1, .1) }), pega = (s.de + s.da) / 2 - .088;
  const cab = c => c.onde('cabeca'), gh = c => c.rot('cabeca'), noCorpo = (c, n, v) => paraMundo(c, v.clone().sub(c.r[n]).applyQuaternion(c.rot(n)).add(c.onde(n))), dirCorpo = (c, n, v) => giraV(c, v.clone().applyQuaternion(c.rot(n)));
  const cint = noCorpo(ela, 'col1', V(-(E2.cint + .012), E2.yc, -.035)), cn = dirCorpo(ela, 'col1', V(.93, 0, .25)), cf = dirCorpo(ela, 'col1', V(.25, .12, -1)); // mão esquerda dele na cintura dela (lado direito dela)
  pousa(ele, 'L', cint, cf, cn, V(.8, -.8, -.5), m, R(ele, 'L', .165, pega / ele.k, .10));
  const fc = paraMundo(ela, E2.face.clone().setX(.068).add(V(.0, -.034, -.034)).applyQuaternion(gh(ela)).add(cab(ela))), fn = giraV(ela, V(-1, .05, -.05).applyQuaternion(gh(ela))), ff = giraV(ela, V(.05, .42, -.9).applyQuaternion(gh(ela))); // mão direita dele no rosto dela
  pousa(ele, 'R', fc, ff, fn, V(-.75, -1, -.1), m, R(ele, 'R', .165, pega / ele.k, .10));
  const pc = noCorpo(ele, 'pescoco', V(.060, ele.r.pescoco.y + .05, ele.r.pescoco.z + .004)), pn = dirCorpo(ele, 'pescoco', V(-1, 0, .1)), pf = dirCorpo(ele, 'pescoco', V(-.12, .30, -.95)); // mão direita dela no pescoço dele (lado esquerdo dele)
  pousa(ela, 'R', pc, pf, pn, V(-1, -.55, -.1), m, R(ela, 'R', .165 + s.dh, pega / ela.k, .10), .62);
  const tc = noCorpo(ele, 'col3', V(-.085, H2.yp - .02, H2.peito + .022)), tn = dirCorpo(ele, 'col3', V(.05, -.05, -1)), tf = dirCorpo(ele, 'col3', V(.25, 1, .05)); // mão esquerda dela no peito dele
  pousa(ela, 'L', tc, tf, tn, V(.7, -1, -.3), m, R(ela, 'L', .165 + s.dh, pega / ela.k, .10));
  const pisca = c => { const p = (t + c.k * 7) % 3.4; return p < .15 ? sin(p / .15 * PI) : 0; }; ele.cara({ piscar: max(q.o, pisca(ele) * (1 - q.o)), bico: q.b, sorriso: q.s * .8, emocao: .45 }); ela.cara({ piscar: max(q.o, pisca(ela) * (1 - q.o)), bico: q.b, sorriso: q.s, emocao: .35 });
  for (const [c, o] of [[ele, ela], [ela, ele]]) for (const l of 'LR') { const v = paraCorpo(c, paraMundo(o, cab(o).clone().add(V(0, .06, .08)))).sub(cab(c)); c.gira('olho' + l, max(-.2, min(.2, -Math.atan2(v.y - .07, v.z) * .4)) * (1 - q.o), 0); }
  if (ela.saia) ela.saia.value = max(.10, (s.de + s.da) / ela.k - .135);
  return s;
}

// ---------- abraço: serve para qualquer par (casal, mãe e filho, avô e neto, amigos) ----------
// b tem de ser o mais baixo ou igual; se b for bem menor (criança), a se agacha até os ombros combinarem
export function abraco(a, b, meio, rumo, t, s) {
  medir(a); medir(b); const k = suave(t / 1.6) * (1 - suave((t - (s.dura ?? 6)) / 1.4)), d = V(sin(rumo), 0, Math.cos(rumo)), x = V(d.z, 0, -d.x), altA = a.dentro.position.y + a.r.bracoL.y * a.k, altB = b.dentro.position.y + b.r.bracoL.y * b.k, falta = max(0, altA - altB - .10), agacha = min(falta * .74, a.L.c1 * a.k * .95) * k, curva = min(.85, max(0, falta - agacha) * 1.35) * k, bal = sin(t * 1.1) * .018 * k;
  a.grupo.rotation.y = rumo + PI; b.grupo.rotation.y = rumo; const perto = (a.medidas.peito * a.k + b.medidas.peito * b.k) * .92 + .035, D = .62 + (perto + curva * .30 - .62) * k; a.grupo.position.copy(meio).addScaledVector(d, D / 2); b.grupo.position.copy(meio).addScaledVector(d, -D / 2);
  for (const [c, eu] of [[a, 1], [b, 0]]) { c.zera(); const H = c.L.c1 + c.L.c2, cu = eu ? curva : .05 * k, ag = eu ? agacha / c.k : 0; c.o.quadril.position.y -= .012 * H + ag; c.o.quadril.position.z -= ag * .55 + cu * .12; c.o.quadril.position.x += bal * (eu ? -1 : 1); c.gira('quadril', cu * .5 + ag * .35); c.gira('col1', cu * .3); c.gira('col2', cu * .3 + sin(t * 1.5 + eu) * .008); c.gira('col3', cu * .2); c.gira('ombroL', 0, .08 * k, -.1); c.gira('ombroR', 0, -.08 * k, .1);
    // as cabeças passam uma de cada lado: cada um vira para o próprio lado e descansa no ombro
    const lat = .34 * k, r = V(); void r; c.gira('pescoco', -cu * .5 + .05 * k, .16 * k, lat * .45); c.gira('cabeca', -cu * .35 + .06 * k, .22 * k, lat * .5); c.w = {}; c.p = {}; for (const l of 'LR') { const p = c.r['pe' + l].clone(); p.x = lado[l] * Math.abs(c.r['coxa' + l].x) * 1.05; p.z += (l === 'L' ? .05 : -.07) + (l === 'R' ? -ag * .5 : 0); c.perna(l, p, l === 'R' ? min(.8, ag * 2.2) : 0, .1); } }
  // desloca de lado para um queixo ficar no ombro do outro, sem testa com testa
  const lado2 = .062 * k * (a.k + b.k) / 2; a.grupo.position.addScaledVector(x, lado2); b.grupo.position.addScaledVector(x, -lado2);
  const costas = (c, l, y, dentro) => paraMundo(c, V(lado[l] * dentro, y, c.medidas.costas - .012).sub(c.r.col3).applyQuaternion(c.rot('col3')).add(c.onde('col3'))), solta = (c, l) => ({ p: V(lado[l] * .24, c.r.quadril.y + .22, .24 / c.k), f: V(0, .2, 1).normalize(), n: V(-lado[l], 0, 0) });
  for (const [c, o, alto] of [[a, b, falta > .2 ? .02 : -.06], [b, a, falta > .2 ? .10 : .06]]) for (const l of 'LR') { const outro = l === 'L' ? 'R' : 'L', cima = l === 'R' ? .05 : -.10, y = o.r.col3.y + alto + cima; const p = costas(o, outro, y, .035), n = giraV(o, V(0, 0, 1).applyQuaternion(o.rot('col3'))), f = giraV(o, V(lado[outro] * -.95, .25, .05).applyQuaternion(o.rot('col3'))); pousa(c, l, p, f, n, V(lado[l], l === 'R' ? .15 : -.7, .1), k, solta(c, l), .14); }
  const e = suave(k * 1.3); a.cara({ sorriso: .75, piscar: e * .85, emocao: .4 }); b.cara({ sorriso: .85, piscar: e * .9, emocao: .4 }); if (b.saia) b.saia.value = max(.10, D / b.k - .135); return k;
}

// ---------- soprar a vela: o corpo se inclina até a boca ficar a um palmo da chama ----------
export function soprar(c, chama, t, s) {
  medir(c); const g = suave((t - .6) / 1.3) * (1 - suave((t - 4.2) / 1.2)), sopra = suave((t - 2.1) / .35) * (1 - suave((t - 3.3) / .3)); s.curva ??= .2; const alvo = paraCorpo(c, chama.clone()), a = V();
  for (let i = 0; i < 5; i++) { const cu = s.curva * g; c.zera(); c.o.quadril.position.z -= cu * .16; c.o.quadril.position.y -= .012; c.gira('quadril', cu * .55); c.gira('col1', cu * .35); c.gira('col2', cu * .35); c.gira('col3', cu * .15 - sopra * .03); c.gira('pescoco', -cu * .3); c.gira('cabeca', -cu * .15 + sopra * .05); c.w = {}; c.p = {}; a.copy(c.medidas.boca).applyQuaternion(c.rot('cabeca')).add(c.onde('cabeca')); const falta = a.distanceTo(alvo) - .20 / c.k; s.curva = min(1.25, max(0, s.curva + falta * .9 * (g > .5 ? 1 : 0))); if (Math.abs(falta) < .004) break; }
  for (const l of 'LR') { const p = c.r['pe' + l].clone(); p.z += l === 'L' ? .04 : -.05; c.perna(l, p, 0, .1); const o = c.onde('braco' + l), b = c.L.b1 + c.L.b2; c.braco(l, o.add(V(lado[l] * .02, -.62 * b, .62 * b)), V(-lado[l] * .2, -.1, 1), V(0, -1, 0), V(lado[l], -.2, -.5)); c.fecha(l, .25); }
  c.cara({ bico: sopra, sorriso: (1 - sopra) * (.6 + .4 * suave((t - 4) / .6)), boca: suave((t - 1.3) / .5) * (1 - suave((t - 2) / .2)) * .5 }); return { apaga: t > 2.9, sopra };
}
/** Prioridade automática: em cada momento, quem é a cena. O jogo dá a eles o corpo completo, a sombra nítida e o cálculo em todo quadro; o resto economiza. */
export const PRINCIPAIS = { beijo: ['noivo', 'noiva'], aliancas: ['noivo', 'noiva', 'celebrante'], noiva: ['noiva', 'pai da noiva', 'noivo'], valsa: ['noivo', 'noiva'], bolo: ['noivo', 'noiva', 'aniversariante', 'mãe', 'pai'], parabens: ['aniversariante', 'mãe', 'pai', 'avó', 'avô'], vela: ['aniversariante', 'mãe', 'pai'], abraco: ['aniversariante', 'mãe'], fatia: ['aniversariante', 'mãe'], discurso: ['aniversariante'], brincadeira: ['aniversariante', 'recreadora'] };
