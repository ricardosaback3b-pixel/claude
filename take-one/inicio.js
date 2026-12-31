import * as SOM from './som.js';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { criarCena, horaDe } from './cena.js';
import { criarPoeira, criarRaios } from './ar.js';
import { criarRitmo, NIVEIS, palpite, placa } from './ritmo.js';

const $ = id => document.getElementById(id), guardado = k => { try { return localStorage.getItem('takeone_' + k); } catch { return null; } }, guardar = (k, v) => { try { localStorage.setItem('takeone_' + k, v); } catch {} };
const parado = matchMedia('(prefers-reduced-motion:reduce)').matches;


// menu: funciona mesmo se o 3D não abrir
document.querySelectorAll('[data-abre]').forEach(b => b.onclick = () => $(b.dataset.abre).showModal());
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => e.target === d && d.close()));
export const paisagem = v => ['menu', 'rodape', 'veu', 'conta'].forEach(i => { $(i).classList.toggle('some', v); $(i).inert = v; });
$('ver').onclick = e => { e.stopPropagation(); paisagem(true); };
let pronto = false; // na abertura, nada responde
const noMenu = () => pronto && $('elenco').hidden && $('jogo').hidden;
addEventListener('click', () => noMenu() && paisagem(false));
addEventListener('keydown', e => {
  if (!noMenu()) return;
  if ($('menu').inert) return paisagem(false);
  if (document.querySelector('dialog[open]') || !/^Arrow(Up|Down)$/.test(e.key)) return;
  const l = [...document.querySelectorAll('nav button:not([hidden])')], i = l.indexOf(document.activeElement);
  l[(i + (e.key === 'ArrowDown' ? 1 : i < 0 ? 0 : -1) + l.length) % l.length].focus(); e.preventDefault();
});
// tela cheia: o F11 do navegador não pode ser desfeito pela página, só avisado
const comF11 = matchMedia('(display-mode: fullscreen)'), raiz = document.documentElement; let sumir;
const avisar = t => { $('dica').textContent = t; $('dica').hidden = false; clearTimeout(sumir); sumir = setTimeout(() => $('dica').hidden = true, 9000); };
const rotulo = () => { $('cheia').textContent = document.fullscreenElement || comF11.matches ? 'Sair da tela cheia' : 'Tela cheia'; $('dica').hidden = true; };
document.addEventListener('fullscreenchange', rotulo); comF11.addEventListener('change', rotulo); rotulo();
$('cheia').hidden = !raiz.requestFullscreen && matchMedia('(pointer:coarse)').matches; // iPhone não tem tela cheia
$('cheia').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (comF11.matches) avisar('Para sair, aperte F11 de novo. No Mac, Control + Command + F.');
    else await raiz.requestFullscreen();
  } catch { avisar(matchMedia('(pointer:coarse)').matches ? 'O aplicativo bloqueia a tela cheia aqui. O jogo continua normal nesta tela.' : 'Aqui dentro a tela cheia é bloqueada. Aperte F11 para entrar e F11 de novo para sair.'); }
};

$('mouse').value = guardado('mouse') ?? 50; $('mouse').oninput = () => guardar('mouse', $('mouse').value);
// o navegador só deixa tocar som depois do primeiro toque
const comeca = () => { SOM.ligar(); if (!$('jogo') || $('jogo').hidden) SOM.ambiente('menu', { mar: .55, cidade: .25, vento: .15 }); }; for (const e of ['pointerdown', 'keydown']) addEventListener(e, comeca, { once: true });
$('som').value = Math.round(SOM.volumeAtual() * 100); $('som').oninput = () => { SOM.ligar(); SOM.mudarVolume($('som').value / 100); };
addEventListener('click', e => { if (e.target.closest?.('button,select,summary,a')) SOM.toca('clique', { vol: .5 }); }, true);

// a logo da abertura voa até o lugar dela no menu e a cidade aparece atrás
// a escolha do personagem usa isto para parar o 3D e guardar uma foto desfocada da cidade
export const motor = { pausado: false, pausar(v) { this.pausado = v; this.laco?.(!v); }, tocar(f) { this.outro = !!f; this.r.setAnimationLoop(f); } };
let abriu; window.aberta = new Promise(f => abriu = f);
async function revelar() {
  $('barra').style.transform = 'none';
  if (!parado) {
    await new Promise(f => setTimeout(f, 250));
    const a = $('logo').getBoundingClientRect(), b = document.querySelector('#menu h1').getBoundingClientRect(), la = $('logo').querySelector('span').lastElementChild.getBoundingClientRect().right - a.left, lb = document.querySelector('#menu h1 span').lastElementChild.getBoundingClientRect().right - b.left;
    const some = (id, o) => $(id).animate({ opacity: [1, 0], ...o }, { duration: 420, easing: 'ease-in', fill: 'forwards' });
    some('claquete', { transform: ['none', 'translateY(-60px) rotate(-24deg)'] }); some('trilho'); some('aviso');
    $('fundo').animate({ opacity: [1, 0] }, { duration: 1300, delay: 150, easing: 'ease-in-out', fill: 'forwards' });
    await $('logo').animate({ transform: ['none', `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${lb / la})`] }, { duration: 1050, delay: 150, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'forwards' }).finished;
  }
  document.body.classList.replace('antes', 'chega'); $('menu').inert = $('conta').inert = false; pronto = true;
  setTimeout(() => $('carga').remove(), parado ? 0 : 450); $('carga').style.pointerEvents = 'none'; $('logo').style.visibility = 'hidden';
  await new Promise(f => setTimeout(f, parado ? 0 : 850)); abriu(); // o menu termina de entrar antes do resto pesar
}

async function iniciar() {
  const r = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .95; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  document.body.prepend(r.domElement);

  const nomes = ['areia', 'areia_n', 'asfalto', 'asfalto_n', 'piso', 'piso_n', 'mata', 'mata_n', 'mar_n', 'ruido'], T = {}; let prontos = 0;
  await Promise.all(nomes.map(async n => {
    const t = await new THREE.TextureLoader().loadAsync(`assets/${n}.jpg`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = r.capabilities.getMaxAnisotropy();
    if (!/_n$|ruido/.test(n)) t.colorSpace = THREE.SRGBColorSpace;
    await t.image.decode().catch(() => {}); r.initTexture(t); // decodifica fora da tela e manda uma por vez para a placa
    T[n] = t; $('barra').style.transform = `scaleX(${++prontos / nomes.length * .8})`;
  }));
  await window.abertura; $('aviso').textContent = 'Levantando os prédios'; await new Promise(f => setTimeout(f, 60));
  const carregarCeu = async n => { const t = await new THREE.TextureLoader().loadAsync(`assets/ceu_${n}.jpg`); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; await t.image.decode().catch(() => {}); r.initTexture(t); return t; };
  const cena = await criarCena(T, r, carregarCeu), cam = new THREE.PerspectiveCamera(42, 1, 1, 12000); cena.userData.cam = cam;
  // hora do dia: segue o relógio do aparelho, ou a que a pessoa escolher
  const sh = $('hora'); sh.value = guardado('hora') ?? 'relogio'; if (!sh.value) sh.value = 'relogio';
  const acertarHora = seg => cena.userData.mudar(sh.value === 'relogio' ? horaDe(new Date()) : sh.value, seg).catch(console.error);
  await acertarHora(0); sh.onchange = () => { guardar('hora', sh.value); acertarHora(parado ? 0 : 7); }; setInterval(() => acertarHora(parado ? 0 : 20), 15000);

  const comp = new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: devicePixelRatio > 1.9 ? 2 : 4 })); // tela densa já esconde o serrilhado
  comp.renderTarget1.samples = 0; // só a cena precisa de borda lisa; os efeitos não
  comp.renderTarget2.depthTexture = new THREE.DepthTexture(4, 4);
  const desenhar = () => { comp.readBuffer = comp.renderTarget2; comp.writeBuffer = comp.renderTarget1; comp.render(); };
  const ao = new GTAOPass(cena, cam, 4, 4); ao.updateGtaoMaterial({ radius: 2.6, distanceExponent: 1.4, thickness: 2.5, scale: 1.25, samples: 12, distanceFallOff: 1 }); ao.blendIntensity = .95; ao.setGBuffer(comp.renderTarget2.depthTexture); // usa a profundidade já desenhada: antes a cidade inteira era desenhada de novo só para isto
  { const g = ao.gtaoMaterial; g.fragmentShader = g.fragmentShader.replace('vec3 viewNormal = getViewNormal(vUv);', 'if (-viewPos.z > 240.) { discard; return; } vec3 viewNormal = getViewNormal(vUv);').replace('ao = pow(ao, scale);', 'ao = mix(pow(ao, scale), 1., smoothstep(110., 230., -viewPos.z));'); g.needsUpdate = true; } // longe não se vê e só custa
  const tamanho = ao.setSize.bind(ao); ao.setSize = (w, h) => { const k = Math.min(1, 1.5 / r.getPixelRatio(), Math.sqrt(2.1e6 / (w * h))); tamanho(Math.round(w * k), Math.round(h * k)); }; // sombra de contato é suave: não precisa de todos os pontos
  // folha recortada e vidro não entram no cálculo do sombreado de contato
  const antes = ao.render.bind(ao), F = cena.userData.folhagem; ao.render = (...a) => { const v = F.map(o => o.visible); F.forEach(o => o.visible = false); antes(...a); F.forEach((o, i) => o.visible = v[i]); };
  const brilho = new UnrealBloomPass(new THREE.Vector2(4, 4), .22, .7, 1.25);
  const filme = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse; uniform float t;
    void main(){ vec3 c=texture2D(tDiffuse,u).rgb; float l=dot(c,vec3(.3,.59,.11));
      c=mix(vec3(l),c,.96); c=mix(c,c*c*(3.-2.*c),.22); c+=mix(vec3(-.008,.002,.014),vec3(.016,.004,-.014),smoothstep(.1,.8,l));
      c*=1.-.32*pow(length((u-.5)*vec2(1.05,.95))*1.3,2.6);
      c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.022; gl_FragColor=vec4(c,1.); }` });
  comp.addPass(new RenderPass(cena, cam)); comp.addPass(ao); const raios = criarRaios(), ar = criarPoeira(), pSol = new THREE.Vector3(); cena.add(ar.o); comp.addPass(raios); comp.addPass(brilho); comp.addPass(new OutputPass()); comp.addPass(filme);

  const maquina = placa(r.getContext()), S0 = cena.userData.sol.shadow; let nivel = 3, N = NIVEIS[3], auto = true, nq = 0, pende = false; motor.placa = maquina;
  const aplicar = () => { N = NIVEIS[nivel]; motor.N = N; globalThis.TEX_PESSOA = nivel < 2 ? 1024 : 2048; const q = Math.min(N.msaa, devicePixelRatio > 1.9 && nivel < 4 ? 2 : 4); if (comp.renderTarget2.samples !== q) { comp.renderTarget2.samples = q; comp.renderTarget2.dispose(); } if (S0.mapSize.x !== N.sombra) { S0.mapSize.set(N.sombra, N.sombra); S0.map?.dispose(); S0.map = null; S0.needsUpdate = true; } cena.userData.detalhar(N.lod); medir(); if (motor.quarto) motor.quarto(); };
  const medir = () => {
    const w = innerWidth, h = innerHeight; r.setPixelRatio(Math.min(devicePixelRatio, Math.sqrt(N.px / (w * h)))); r.setSize(w, h, false);
    comp.setPixelRatio(r.getPixelRatio()); comp.setSize(w, h); ao.enabled = N.ao; brilho.enabled = N.brilho; raios.enabled = N.raios;
    cam.aspect = w / h; cam.fov = motor.guia ? (w < h ? 76 : 60) : w < h ? 62 : 42; cam.near = motor.guia ? .15 : 1; cam.updateProjectionMatrix();
  };
  const q = $('qualidade'); q.value = guardado('grafico') ?? 'auto'; if (!q.value) q.value = 'auto'; auto = q.value === 'auto'; const antesNivel = parseInt(guardado('ritmo')); nivel = auto ? Math.min(4, Math.max(0, antesNivel >= 0 ? antesNivel : palpite(maquina))) : +q.value;
  const ritmo = criarRitmo(nivel, n => { nivel = n; guardar('ritmo', n); aplicar(); }); q.onchange = () => { guardar('grafico', q.value); auto = q.value === 'auto'; if (!auto) nivel = +q.value; ritmo.por(nivel); aplicar(); };
  // vigia do ritmo: só conta com o 3D na tela
  const olhaRitmo = t => { requestAnimationFrame(olhaRitmo); if (document.hidden || motor.pausado && !motor.outro || !pronto || $('cartela').classList.contains('vista') || !$('elenco').hidden) return ritmo.solta(); const f = ritmo.fps; if (auto) ritmo.quadro(t); else { olhaRitmo.l ??= []; olhaRitmo.l.push(t); if (olhaRitmo.l.length > 60) { ritmo.fps = Math.round(60000 / (t - olhaRitmo.l[0])); olhaRitmo.l = []; } } if (f !== ritmo.fps || !olhaRitmo.x) { olhaRitmo.x = 1; $('maquina').textContent = `${maquina.nome || 'Placa não informada'} · ${ritmo.fps || '–'} quadros por segundo · ${NIVEIS[nivel].nome}`; } }; motor.medeRitmo = () => requestAnimationFrame(olhaRitmo);
  if (maquina.semPlaca) $('semplaca').hidden = false;
  addEventListener('resize', medir); aplicar();

  const mouse = { x: 0, y: 0, a: 0, b: 0 }; addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; });
  const alvo = new THREE.Vector3(), { sin } = Math;
  function voo(t) { // drone: avanço lento de ida e volta + respiro da mão + mouse
    const k = .5 - .5 * Math.cos(t * .045); mouse.a += (mouse.x - mouse.a) * .04; mouse.b += (mouse.y - mouse.b) * .04;
    cam.rotation.order = 'XYZ'; cam.position.set(4 + 14 * k + sin(t * .37) * .5, 41 + 9 * k + sin(t * .53) * .35, 178 - 78 * k);
    alvo.set(26 - 22 * k + mouse.a * 26 + sin(t * .29) * .8, 17 + 6 * k - mouse.b * 12 + sin(t * .41) * .5, -110 - 78 * k); cam.lookAt(alvo);
  }
  let t = 0, ultimo = 0, partida = 0;
  const quadro = agora => { // o drone arranca devagar
    partida ||= agora; const dt = Math.min((agora - ultimo) / 1000, .1) * Math.min(1, (agora - partida) / 1500); ultimo = agora; if (!parado) t += dt;
    motor.guia ? motor.guia(dt, cam) : voo(t); cena.userData.passo(parado ? 0 : dt, t); filme.uniforms.t.value = t % 10;
    { const S = cena.userData.sol, d = pSol.copy(S.position).sub(S.target.position).normalize(), H = { amanhecer: .5, dia: .10, tarde: .75, anoitecer: .35, noite: 0 }[cena.userData.hora] ?? 0; ar.u.sol.value.copy(d); ar.u.t.value = t; ar.u.tela.value = r.domElement.height; ar.o.visible = !!motor.guia && H > 0; ar.u.forca.value = H * 1.1; const a = motor.dentro; ar.u.apto.value.set(...(a ? [a.x, a.y, a.z, 1] : [0, 0, 0, 0])); // o sol no quadro
      d.multiplyScalar(5000).add(cam.position).project(cam); const fora = Math.max(Math.abs(d.x), Math.abs(d.y)); raios.uniforms.p.value.set(d.x * .5 + .5, d.y * .5 + .5); raios.uniforms.f.value = d.z < 1 ? H * (a ? .45 : 1) * Math.max(0, 1 - Math.max(0, fora - 1) / .9) : 0; }
    nq++; if (S0.needsUpdate) pende = true; S0.needsUpdate = pende && nq % N.cada === 0; if (S0.needsUpdate) pende = false; // a sombra não precisa ser refeita em todo quadro
    motor.antes?.(dt); desenhar(); motor.depois?.(dt);
  };
  $('barra').style.transform = 'scaleX(.92)'; await new Promise(f => setTimeout(f, 60));
  r.setRenderTarget(comp.renderTarget1); await r.compileAsync(cena, cam); r.setRenderTarget(null); // compila sem congelar a abertura
  // desenha tudo antes de abrir a cortina e espera a placa terminar; na passagem a cidade fica parada e só a logo se move
  const gl = r.getContext();
  for (let i = 0; i < 3; i++) {
    voo(0); cena.userData.passo(0, 0); desenhar(); const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), fim = performance.now() + 4000; gl.flush();
    do await new Promise(f => setTimeout(f, 16)); while (gl.clientWaitSync(f, 0, 0) === gl.TIMEOUT_EXPIRED && performance.now() < fim); gl.deleteSync(f);
  }
  if (location.hash === '#teste') r.info.autoReset = false, window.teste = { THREE, voo, cena, comp, cam, r, medir, nivel: v => { nivel = v; aplicar(); }, foto: t => { voo(t); cena.userData.passo(.01, t); desenhar(); } };
  motor.r = r; motor.filme = filme; motor.cena = cena; motor.cam = cam; motor.medir = medir; motor.brilho = brilho; motor.hora = h => { sh.value = h; return cena.userData.mudar(h, 0); };
  // antes de abrir a cortina, a placa recebe tudo de uma vez: sem isto, cada coisa nova que entrava na tela dava um tranco
  motor.aquecer = async (pessoas = []) => {
    const era = [], alvo = new THREE.WebGLRenderTarget(96, 64, { type: THREE.HalfFloatType, samples: comp.renderTarget2.samples }), vp = pessoas.map(c => c.grupo.visible); cena.traverse(o => { if (o.isMesh && o.frustumCulled) { era.push(o); o.frustumCulled = false; } }); r.setRenderTarget(comp.renderTarget1); await r.compileAsync(cena, cam); motor.guia?.(0, cam); cena.userData.passo(0, t);
    for (const alto of [false, true]) { for (const c of pessoas) { c.grupo.visible = true; c.detalhe(alto); } r.setRenderTarget(alvo); S0.needsUpdate = true; r.render(cena, cam); await new Promise(f => setTimeout(f, 0)); }
    pessoas.forEach((c, i) => { c.grupo.visible = vp[i]; }); for (const o of era) o.frustumCulled = true; r.setRenderTarget(null); alvo.dispose(); desenhar(); const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), fim = performance.now() + 6000; gl.flush(); do await new Promise(f => setTimeout(f, 20)); while (gl.clientWaitSync(f, 0, 0) === gl.TIMEOUT_EXPIRED && performance.now() < fim); gl.deleteSync(f);
  };
  motor.desenhar = t => { cena.userData.passo(.01, t); desenhar(); };
  motor.foto = c => {
    desenhar(); const g = c.getContext('2d'), k = g.filter === undefined ? 90 : 480; c.width = k; c.height = Math.round(k * innerHeight / innerWidth);
    if (g.filter !== undefined) g.filter = `blur(${k / 110}px)`; g.imageSmoothingQuality = 'high'; g.drawImage(r.domElement, 0, 0, c.width, c.height);
  };
  await revelar(); if (window.teste) return;
  motor.laco = v => r.setAnimationLoop(v ? quadro : null); motor.laco(!motor.pausado); motor.medeRitmo();
}
iniciar().catch(async e => { console.error(e); await window.abertura; revelar(); document.body.style.background = 'linear-gradient(#39536b,#e0a56b)'; });
