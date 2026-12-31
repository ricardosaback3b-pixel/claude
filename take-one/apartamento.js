// O apartamento do Edifício Maré Alta, dentro da cidade de verdade: a luz das paredes já vem calculada, a vista é a própria praia.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { barrador, criarAndar } from './andar.js';
import { grade } from './festa.js';
import { motor } from './inicio.js';
import { costura, fazPessoa } from './pessoa.js';
import { toca } from './gestos.js';
import { pousa } from './beijo.js';
import { criarPortas } from './portas.js';
import { toca as som } from './som.js';
const { PI, hypot, atan2, min, max } = Math, LUZ = 8, F = 9.4, H = 4.44, BAL = -2.5;
// planta em metros: x para a direita de quem olha o mar, z para dentro. [x0, z0, x1, z1]
export const PLANTA = { area: [-H, BAL, H, F], meia: H,
  comodos: { sala: ['Sala', -H, 0, 1.1, 5.8], cozinha: ['Cozinha', -H, 5.8, 1.1, F], quarto: ['Quarto', 1.24, 0, H, 4.9], varanda: ['Varanda', -H, BAL, H, 0] },
  paredes: [[-H, -.08, -3.9, .08], [-3.9, -.05, -.9, .05], [.6, -.08, 1.7, .08], [1.7, -.05, 4.05, .05], [4.05, -.08, H, .08], [1.1, .08, 1.24, 3.5], [1.1, 4.36, 1.24, F], [1.24, 4.9, H, 5.04]],
  moveis: [['rack', -4.42, 1.3, -3.98, 3.3], ['sofá', -1.45, 1.15, -.45, 3.45], ['mesa', -2.77, 1.68, -2.13, 2.92], ['poltrona', -3.85, .5, -2.88, 1.45], ['', -1.1, .55, -.62, 1.12], ['planta', .32, .24, .94, .86], ['jantar', -3.0, 3.86, -1.4, 5.64], ['armários', -4.4, 8.62, -.62, F], ['ilha', -3.8, 6.42, -1.2, 7.58], ['estante', .66, 7.15, 1.1, 8.35], ['cama', 2.2, 1.5, H, 3.3], ['', 3.95, .92, H, 1.48], ['', 3.95, 3.32, H, 3.88], ['roupeiro', 2.35, 4.22, 4.25, 4.9], ['porta', 1.24, 4.29, 2.1, 4.37], ['', 1.38, .4, 2.12, 1.1], ['', -3.65, -1.75, -2.75, -.75], ['', -2.15, -1.75, -1.25, -.75], ['', -2.9, -2.2, -2, -1.3], ['', -4.3, -2.35, -3.7, -1.75], ['', .66, -.75, 1.25, -.15], ['', 2.95, -1.7, 3.85, -.7]] };
let guardado;
export const paraMundo = (x, y, z) => { const m = motor.cena.userData.mareAlta; return [m.x + z, m.y + y, m.z - x]; }, paraPlanta = (X, Z) => { const m = motor.cena.userData.mareAlta; return [m.z - Z, X - m.x]; };

// rodapé e batente: a ponta que entra na parede fica preta na conta da luz; usa a luz do trecho ao lado
function clareia(g, M) { const P = g.attributes.position, L = g.attributes.luz, v = new T.Vector3(), c = new Map(), chave = v => `${Math.round(v.x)},${Math.round(v.z)},${v.y > 1 ? 1 : 0}`, ks = [], d = new Float32Array(P.count * 4); for (let i = 0; i < P.count; i++) { const k = chave(v.fromBufferAttribute(P, i).applyMatrix4(M)); ks.push(k); if (!c.has(k)) c.set(k, []); c.get(k).push(L.getY(i)); } for (const [k, l] of c) c.set(k, l.sort((a, b) => a - b)[l.length * .7 | 0]); for (let i = 0; i < P.count; i++) { const y = L.getY(i), q = max(1, c.get(ks[i]) * .8 / max(y, .004)), z = q > 20 ? 0 : 1; for (let j = 0; j < 3; j++) d[i * 4 + j] = z ? min(1, L.getComponent(i, j) * q) : c.get(ks[i]) * .8; d[i * 4 + 3] = 1; } g.setAttribute('luz', new T.BufferAttribute(d, 4)); }

async function montar() {
  const { cena, r } = motor, m = cena.userData.mareAlta, tex = new T.TextureLoader(), an = r.capabilities.getMaxAnisotropy(), g = new T.Group(); g.position.set(m.x, m.y, m.z); g.rotation.y = PI / 2;
  const luz = async n => { const t = await tex.loadAsync(`assets/${n}.webp`); t.flipY = false; t.channel = 1; t.generateMipmaps = false; t.minFilter = T.LinearFilter; t.colorSpace = T.SRGBColorSpace; await t.image.decode?.(); return t; };
  const [glb, A, B] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('assets/mare-alta-2.glb'), luz('mare-luz-a2'), luz('mare-luz-b2')]);
  const maps = T.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance\s*\+=[^;]*;/g, ''), feitos = new Map(), LM = LUZ * PI * 1.15;
  const assar = (m, mapa) => { // a luz gravada já traz sol e céu; em tempo real fica só o reflexo, mais fraco onde é escuro
    m.envMapIntensity = .8; if (mapa) { m.lightMap = mapa; m.lightMapIntensity = LM; }
    m.onBeforeCompile = s => {
      if (!mapa) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 luz; varying vec3 vLuz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLuz=luz.rgb*luz.rgb;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLuz;'); }
      s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', `${mapa ? '' : `irradiance += vLuz*${LM.toFixed(4)};`}\n${maps}\nirradiance = max(irradiance, vec3(.20,.185,.165)); irradiance *= 2.1/(1.+dot(irradiance,vec3(.085))); // o olho se acostuma com o escuro de dentro sem estourar a varanda\nradiance *= clamp(dot(irradiance,vec3(.12)),.10,1.);`).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse=vec3(0.); reflectedLight.directSpecular=vec3(0.);');
    }; m.customProgramCacheKey = () => 'mare' + !!mapa;
  };
  const malhas = []; glb.scene.updateMatrixWorld(true);
  glb.scene.traverse(o => {
    if (!o.isMesh) return; let q = o; while (q && !/^[ABV]_grupo/.test(q.name)) q = q.parent; const k = q?.name[0], n = o.material.name; if (/picture_frame.*(glass|artwork)$/i.test(n)) return o.visible = false;
    if (!feitos.has(k + n)) { const m = new T.MeshStandardMaterial().copy(o.material); m.vertexColors = false; if (n === 'spot') { m.emissive.setRGB(1, .84, .62); m.emissiveIntensity = 5; } if (/globe|lamp.*glass/i.test(n)) { m.transparent = false; m.opacity = 1; m.color.set(0xf4f1ea); } for (const t of [m.map, m.normalMap, m.roughnessMap]) if (t) t.anisotropy = an; assar(m, { A, B }[k]); feitos.set(k + n, m); }
    o.material = feitos.get(k + n); if (k === 'V') { o.geometry.setAttribute('luz', o.geometry.attributes.color); o.geometry.deleteAttribute('color'); if (n === 'rodape') clareia(o.geometry, o.matrixWorld); if (/leaves|leaf|plant/i.test(n)) cena.userData.folhagem.push(o); } o.castShadow = k !== 'V'; o.receiveShadow = false; if (/^(porta|macaneta|aluminio)$/.test(n)) { o.userData.mat = n; malhas.push(o); }
  });
  // vidros: portas de correr (uma folha aberta) e guarda-corpo
  const vidro = new T.MeshStandardMaterial({ color: 0xbfd6d2, transparent: true, opacity: .13, roughness: .03, metalness: .1, envMapIntensity: 1.3, depthWrite: false, side: T.DoubleSide }), pano = (x0, x1, y0, y1, z) => { const v = new T.Mesh(new T.PlaneGeometry(x1 - x0, y1 - y0), vidro); v.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); g.add(v); cena.userData.folhagem.push(v); };
  pano(-3.9, -2.4, .05, 2.36, -.028); pano(-2.4, -.9, .05, 2.36, .028); pano(1.7, 2.875, .05, 2.36, -.028); pano(2.875, 4.05, .05, 2.36, .028); pano(-H, H, .06, 1.08, BAL);
  g.add(glb.scene); g.visible = false; const portas = criarPortas(g, malhas, vidro); g.getObjectByName('porta-varanda').traverse(o => { if (o.userData.vidro) cena.userData.folhagem.push(o); }); cena.add(g); return { g, portas };
}
// círculos ao longo das paredes e móveis, para o caminho do corretor desviar sozinho
const bolas = l => l.flatMap(([x0, z0, x1, z1]) => { const r = max(.05, min(x1 - x0, z1 - z0) / 2), n = max(1, Math.ceil((x1 - x0 - 2 * r) / .16)), k = max(1, Math.ceil((z1 - z0 - 2 * r) / .16)), o = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) o.push([x0 + r + (x1 - x0 - 2 * r) * i / n, z0 + r + (z1 - z0 - 2 * r) * j / k, r]); return o; });

export const ACOES = { apresentar: 'Apresentar para a câmera', mostrar: 'Mostrar o cômodo', vista: 'Olhar a vista', passar: 'Só passar andando' };
export const ROTA = [[-1.2, 5.95, 'apresentar'], [.1, 3.9, 'mostrar'], [-.2, .75, 'passar'], [-.1, -1.5, 'vista'], [1.9, 3.75, 'mostrar'], [-.2, 6.6, 'apresentar']];

export async function montarApartamento({ cliente = 'Renato', semente = 5, andamento } = {}) {
  const { cena } = motor, u = cena.userData; await motor.hora('tarde'); guardado ??= await montar(); const { g, portas } = guardado; g.visible = true; for (const d of portas) { d.fechar(true); d.passo(0); } andamento?.(.5); u.foco(u.mareAlta.x + 3, u.mareAlta.z, 13, u.mareAlta.y + 1);
  // o corretor
  const mulher = /a$/.test(cliente.replace(/^Dona |^Seu /, '')), idade = /Dona|Seu/.test(cliente) ? 58 : 34 + semente % 14;
  const o = await costura({ base: mulher ? 'mulher' : 'homem', formas: { nariz: .1, queixo: mulher ? -.2 : .3, redondo: .05, forte: mulher ? 0 : .15, velho: max(0, (idade - 30) / 60) }, tom: { africana: [.12, .3, .5, .7][semente % 4], asiatica: 0 }, faixa: idade < 40 ? 'jovem' : idade < 60 ? 'meia' : 'velha', altura: mulher ? 1.66 : 1.77, cabelo: mulher ? ['ondulado', 'longo', 'bob', 'cacheado'][semente % 4] : ['lado', 'curto', 'degrade', 'curto'][semente % 4], corCabelo: idade > 55 ? '#77716b' : ['#1c1410', '#2b1c13', '#17110d'][semente % 3], barba: mulher ? 0 : .35, rubor: .4, batom: mulher ? '#a2514c' : undefined, dentes: true, panos: mulher ? [['sapatilha', { cor: '#17161a' }]] : [], roupa: mulher ? 'toigo_female_suit' : 'male_elegantsuit01', sapato: mulher ? null : 'shoes02', corSapato: '#2a2320', pecas: [] });
  const c = await fazPessoa(o), G = c.grupo; c.detalhe(true); g.parent.add(G); for (const m of c.malhas) { m.material.envMapIntensity *= 1.15; m.userData.apto = true; if (/cilios|sobr|cabelo/.test(m.name)) u.folhagem.push(m); } andamento?.(1);
  const caminho = grade([-H, BAL, H, F], bolas([...PLANTA.paredes, ...PLANTA.moveis.map(m => m.slice(1))]), .12, .24), limites = barrador([-H, BAL + .05, H, F], [...PLANTA.paredes, ...PLANTA.moveis.map(m => m.slice(1))], [], .2);
  const ator = { x: ROTA[0][0], z: ROTA[0][1], giro: PI, rota: ROTA.map(p => [...p]), i: -1, fio: [], espera: 0, faz: 'parado', andou: 0, v: 0, t: 0, c, fim: false, pos: new T.Vector3(), rosto: new T.Vector3(), caminho };
  const olho = new T.Vector3(), w = new T.Vector3(), alca = new T.Vector3(), CIMA = new T.Vector3(0, 1, 0); let mk = 0, passada = 0;
  ator.portas = portas; ator.comecar = () => { ator.fim = false; ator.abre = null; const [ex, ez] = paraPlanta(andar.eu.x, andar.eu.z); for (const d of portas) if (hypot(d.meio[0] - ator.x, d.meio[1] - ator.z) > .9 && hypot(d.meio[0] - ex, d.meio[1] - ez) > .9) d.fechar(); const p = ator.rota[0]; if (!p) return; ator.i = 0; ator.fio = caminho([ator.x, ator.z], [p[0], p[1]]); ator.espera = 0; }; ator.parar = () => { ator.abre?.d.puxa(0); ator.abre = null; ator.i = -1; ator.fio = []; ator.espera = 0; }; ator.por = () => { ator.parar(); const p = ator.rota[0]; if (p) [ator.x, ator.z] = p; };
  ator.passo = (dt, cam) => {
    ator.t += dt; let anda = 0, quer = ator.giro; const [cx, cz] = paraPlanta(cam.position.x, cam.position.z), paraCam = atan2(cx - ator.x, cz - ator.z);
    for (const d of portas) if (d.passo(dt)) u.sol.shadow.needsUpdate = true;
    if (!ator.abre && ator.fio.length) { // vai cruzar uma porta fechada? então para na frente dela e abre
      let a = [ator.x, ator.z], soma = 0; for (const b of ator.fio) { const d = portas.find(d => d.fechada() && !d.quer && d.corta(a, b)); if (d && soma < 1.4 && hypot(d.meio[0] - ator.x, d.meio[1] - ator.z) < 1.25) { ator.abre = { d, s: d.lado(ator.x, ator.z), o: d.onde(ator.x, ator.z), t: 0 }; break; } soma += hypot(b[0] - a[0], b[1] - a[1]); if (soma > 1.4) break; a = b; }
    }
    const A = ator.abre; let segura = false;
    if (A) { const [px, pz] = A.o.p, d = hypot(px - ator.x, pz - ator.z), D = A.d; D.punho(A.s, alca);
      if (!A.perto && d > .025) { const r = min(d, .95 * dt); ator.x += (px - ator.x) / d * r; ator.z += (pz - ator.z) / d * r; anda = .95; quer = d > .3 ? atan2(px - ator.x, pz - ator.z) : atan2(alca.x - ator.x, alca.z - ator.z); }
      else { A.perto = true; A.t += dt; quer = D.tipo === 'corre' ? (A.s > 0 ? PI : 0) : A.o.empurra ? PI / 2 : -1.25; const t = A.t, abre = .78; segura = t < abre + (D.tipo === 'corre' ? .95 : A.o.empurra ? .62 : .8); if (t > .5) { if (!A.clicou) { A.clicou = true; D.clica(); } D.puxa(min(1, (t - .5) / .14) * max(0, 1 - max(0, t - 1.1) / .2)); } if (t > abre) D.abrir(); if (A.o.empurra && t > abre + .15 && !A.livre) { const r = min(.35 * dt, max(0, .82 - ator.x)); ator.x += r; anda = r > 0 ? .35 : 0; }
        if (t > abre + (D.tipo === 'corre' ? 1.2 : A.o.empurra ? .8 : 1.25)) { const f = ator.fio.at(-1); D.puxa(0); ator.abre = null; if (f) ator.fio = caminho([ator.x, ator.z], f); } }
      if (segura) { ator.mao = { l: A.o.mao, p: alca.clone(), n: D.normal(A.s, new T.Vector3()).clone(), corre: D.tipo === 'corre' }; }
    } else if (ator.fio.length) { let resta = 1.05 * dt; anda = 1.05; while (resta > 0 && ator.fio.length) { const [ax, az] = ator.fio[0], d = hypot(ax - ator.x, az - ator.z); if (d < resta) { ator.x = ax; ator.z = az; ator.fio.shift(); resta -= d; } else { quer = atan2(ax - ator.x, az - ator.z); ator.x += (ax - ator.x) / d * resta; ator.z += (az - ator.z) / d * resta; resta = 0; } } if (!ator.fio.length && ator.i >= 0) ator.espera = { apresentar: 6.5, mostrar: 5, vista: 5, passar: 0 }[ator.rota[ator.i][2]] ?? 0; }
    else if (ator.i >= 0) { ator.espera -= dt; const f = ator.rota[ator.i][2]; quer = f === 'vista' ? PI : paraCam; if (ator.espera <= 0) { ator.i++; const p = ator.rota[ator.i]; if (p) ator.fio = caminho([ator.x, ator.z], [p[0], p[1]]); else { ator.i = -1; ator.fim = true; } } } else quer = paraCam;
    ator.v += (anda - ator.v) * min(1, dt * 8); ator.andou += anda * dt; const dg = ((quer - ator.giro + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; ator.giro += dg * min(1, dt * 5);
    const [X, Y, Z] = paraMundo(ator.x, ator.z < 0 ? -.02 : 0, ator.z); G.position.set(X, Y, Z); G.rotation.y = ator.giro + PI / 2; G.updateMatrixWorld(); ator.pos.set(X, Y, Z); ator.rosto.set(X, Y + o.altura * .93, Z);
    const f = ator.i >= 0 && !ator.fio.length ? ator.rota[ator.i][2] : null; ator.faz = ator.v > .2 ? 'andar' : f === 'apresentar' ? 'falar' : f === 'mostrar' ? 'receber' : 'parado'; ator.fala = f === 'apresentar' || f === 'mostrar';
    const x = { f: .4, sexo: o.base === 'mulher' ? 'f' : 'm', v: ator.v, anda: ator.andou, cara: ator.fala ? { sorriso: .5, boca: max(0, Math.sin(ator.t * 11) * .3 + Math.sin(ator.t * 7.3) * .25) } : undefined }; if (ator.v < .3 && f !== 'vista') { x.olha = c.dentro.worldToLocal(w.copy(cam.position)); if (x.olha.z < .25) delete x.olha; } if (ator.abre && !ator.fala) { x.olha = c.dentro.worldToLocal(w.set(...paraMundo(alca.x, alca.y + .12, alca.z))); if (x.olha.z < .2) delete x.olha; }
    toca(c, ator.faz, ator.t, x); mk = max(0, min(1, mk + (segura ? dt / .42 : -dt / .38)));
    if (mk > 0 && ator.mao) { const M = ator.mao, l = M.l, s = l === 'L' ? 1 : -1, k = mk * mk * (3 - 2 * mk), b = c.L.b1 + c.L.b2, para = v => v.applyAxisAngle(CIMA, PI / 2), f = para(new T.Vector3(M.n.x, M.corre ? .05 : -.12, M.n.z)), n = para(M.corre ? new T.Vector3(-1, 0, 0) : new T.Vector3(0, -1, 0)); c.braco; const ini = { p: c.onde('braco' + l).add(new T.Vector3(s * .055 * b, -.95 * b, .08 * b)), f: new T.Vector3(-s * .06, -1, .2), n: new T.Vector3(-s, -.05, -.18) }; pousa(c, l, w.set(...paraMundo(M.p.x, M.p.y, M.p.z)).clone(), f, n, new T.Vector3(s * .7, -1, -.15), k, ini, .85); }
    if ((passada += anda * dt) > .68) { passada = 0; som('passo', { vol: .5, em: [X, Y, Z], piso: ator.z < 0 ? 'pedra' : 'madeira' }); }
  };
  const [sx, , sz] = paraMundo(.25, 0, 8.7), alvo = paraMundo(-1.6, 1.2, 1), m = u.mareAlta;
  const tranca = Object.fromEntries(portas.map(d => [d.nome, barrador([-H, BAL + .05, H, F], [d.caixa], [], .2)]));
  const barra = eu => { const [x, z] = paraPlanta(eu.x, eu.z), q = { x, z }; limites(q); for (const d of portas) if (d.fechada()) { const a = q.x, b = q.z; tranca[d.nome](q); if ((a !== q.x || b !== q.z) && !d.quer && hypot(a - d.meio[0], b - d.meio[1]) < .7) { d.clica(); d.abrir(); } } const [X, , Z] = paraMundo(q.x, 0, q.z); eu.x = X; eu.z = Z; };
  const andar = criarAndar({ barrar: barra, chao: () => m.y, x: sx, z: sz, olha: alvo, passada: 1.9 });
  motor.dentro = m; return Object.assign(andar, { ator, portas, dentroDeCasa: () => { const [, z] = paraPlanta(motor.cam.position.x, motor.cam.position.z); return z > 0; }, tipo: 'imovel', grupo: g, planta: PLANTA, passoLugar: (dt, cam) => { ator.passo(dt, cam); if (++andar.quadros % 2 === 0) u.sol.shadow.needsUpdate = true; }, quadros: 0, sair() { G.removeFromParent(); g.visible = false; c.solta(); motor.dentro = null; } });
}
