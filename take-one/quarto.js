// O quarto do videomaker: cenário com a luz já calculada (Blender), andar, olhar e pontos de interesse.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { tripe, drone } from './equipamento.js';
import { barrador, criarAndar } from './andar.js';
import { motor } from './inicio.js';
import { criarEscritorio } from './escritorio.js';

const { PI, min, max, abs } = Math;
const OLHO = 1.6, LUZ = 8; // LUZ: teto gravado no mapa de luz
// móveis que barram o corpo: [x0, z0, x1, z1] em metros, e redondos: [x, z, raio]
const CAIXAS = [[-2.6, -1.12, -1.8, .52], [1.98, -1.2, 2.6, .8], [-2.05, 1.72, -.05, 2.2]], REDONDOS = [[-1.28, .62, .44], [1.0, -1.38, .5], [2.1, -1.72, .3]];
export const PONTOS = { // onde fica, tamanho do quadrado e de onde a câmera olha
  computador: { p: [-2.4, 1.135, -.3], t: .72, de: [-1.72, 1.135, -.3] },
  equipamento: { p: [.7, .72, .1], t: 1.25, de: [-.5, 1.5, .1] },
  porta: { p: [1.48, 1.15, 2.18], t: 1.5, de: [1.35, 1.6, 1.35] }
};

let pronto;
export const carregar = () => pronto ||= montar().catch(e => { pronto = null; throw e; });

async function montar() {
  const { r, filme } = motor, tex = new T.TextureLoader(), an = r.capabilities.getMaxAnisotropy();
  const luz = async n => { const t = await tex.loadAsync(`assets/${n}.webp`); t.flipY = false; t.channel = 1; t.generateMipmaps = false; t.minFilter = T.LinearFilter; t.colorSpace = T.SRGBColorSpace; await t.image.decode?.(); return t; };
  const [glb, luzA, luzB, vista] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('assets/quarto-2.glb'), luz('luz-a'), luz('luz-b'), tex.loadAsync('assets/janela.webp')]);
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .05, 200); cam.rotation.order = 'YXZ';

  // o mapa de luz já traz sol e céu; do ambiente fica só o reflexo, mais fraco onde é escuro
  const maps = T.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance\s*\+=[^;]*;/g, '');
  const assar = (m, mapa) => {
    m.envMapIntensity = .9;
    if (mapa) { m.lightMap = mapa; m.lightMapIntensity = LUZ * PI * 1.3; }
    m.onBeforeCompile = s => {
      if (!mapa) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 luz; varying vec3 vLuz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLuz=luz.rgb*luz.rgb;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLuz;'); }
      s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', `${mapa ? '' : `irradiance += vLuz*${(LUZ * PI * 1.3).toFixed(4)};`}\n${maps}\nradiance *= clamp(dot(irradiance,vec3(.1)),.08,1.);`);
    };
    m.customProgramCacheKey = () => 'assado' + !!mapa;
  };
  const feitos = new Map(); let tela;
  glb.scene.traverse(o => {
    if (!o.isMesh) return;
    let g = o; while (g && !/^(A|B|V)_/.test(g.name)) g = g.parent; const grupo = g?.name[0], chave = grupo + o.material.uuid;
    if (/picture_frame.*(glass|artwork)/i.test(o.material.name)) return o.visible = false;
    if (!feitos.has(chave)) { const m = new T.MeshStandardMaterial().copy(o.material); m.vertexColors = false; const globo = /lamp.*glass/i.test(m.name); if (globo) { m.transparent = false; m.opacity = 1; m.color.set(0xf4f1ea); } [m.map, m.normalMap, m.roughnessMap].forEach(t => t && (t.anisotropy = an)); if (!globo) assar(m, { A: luzA, B: luzB }[grupo]); feitos.set(chave, m); }
    o.material = feitos.get(chave); o.matrixAutoUpdate = false;
    if (grupo === 'V') { o.geometry.setAttribute('luz', o.geometry.attributes.color); o.geometry.deleteAttribute('color'); }
  });
  cena.add(glb.scene); cena.background = new T.Color(0x6f6d68); // frestas mínimas entre peças somem

  // vista: cilindro grande com a nossa praia, horizonte na altura do olho
  vista.colorSpace = T.SRGBColorSpace; vista.anisotropy = an; const raio = 60, alto = raio * .62 * 2, giro = 160 * PI / 180;
  const fora = new T.Mesh(new T.CylinderGeometry(raio, raio, alto, 96, 1, true, PI - giro / 2, giro), new T.MeshBasicMaterial({ map: vista, side: T.BackSide, toneMapped: false })); vista.wrapS = T.RepeatWrapping; vista.repeat.x = -1; fora.material.color.setRGB(.98, .93, .88); fora.position.y = OLHO; cena.add(fora);
  // a vista se mexe: um vídeo do próprio jogo, em laço; a foto fica enquanto ele carrega ou se o navegador não tocar
  const filme2 = document.createElement('video'); Object.assign(filme2, { muted: true, loop: true, playsInline: true, preload: 'auto' }); for (const [f, t] of [['janela.webm', 'video/webm'], ['janela.mp4', 'video/mp4']]) { const s = document.createElement('source'); s.src = 'assets/' + f; s.type = t; filme2.append(s); }
  filme2.addEventListener('playing', () => { if (fora.material.map === vista) { const v = new T.VideoTexture(filme2); v.colorSpace = T.SRGBColorSpace; v.wrapS = T.RepeatWrapping; v.repeat.x = -1; v.minFilter = T.LinearFilter; v.generateMipmaps = false; fora.material.map = v; } }, { once: true });

  // tela do computador, desenhada na hora
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 576; const g = cv.getContext('2d'), tv = new T.CanvasTexture(cv); tv.colorSpace = T.SRGBColorSpace; tv.anisotropy = an;
  tela = new T.Mesh(new T.PlaneGeometry(.64, .365), new T.MeshBasicMaterial({ map: tv, toneMapped: false })); tela.position.set(-2.4045, 1.135, -.3); tela.rotation.y = PI / 2; cena.add(tela);
  const pintar = (titulo, texto) => { g.fillStyle = '#16202a'; g.fillRect(0, 0, 1024, 576); g.fillStyle = '#ff3b2f'; g.beginPath(); g.arc(84, 92, 15, 0, 7); g.fill(); g.fillStyle = '#fff6e8'; g.font = '800 34px Archivo,Arial'; g.fillText('TAKE ONE', 116, 104); g.font = '850 74px Archivo,Arial'; g.fillText(titulo, 68, 320); g.font = '500 38px Archivo,Arial'; g.fillText(texto, 70, 388); tv.needsUpdate = true; };

  // reflexos: o próprio quarto, visto do centro
  const cubo = new T.CubeCamera(.1, 200, new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType })); cubo.position.set(0, 1.4, 0); cena.add(cubo);
  const tm = r.toneMapping; r.toneMapping = T.NoToneMapping; cubo.update(r, cena); r.toneMapping = tm;
  const pm = new T.PMREMGenerator(r); cena.environment = pm.fromCubemap(cubo.renderTarget.texture).texture; cena.remove(cubo); cubo.renderTarget.dispose(); pm.dispose();

  // equipamento comprado aparece de verdade no tapete
  const sombra = document.createElement('canvas'); sombra.width = sombra.height = 128; const sg = sombra.getContext('2d'), gr = sg.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);
  const chao = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sombra), transparent: true, depthWrite: false })); chao.rotation.x = -PI / 2; let kit;
  const equipar = qual => {
    if (kit) { cena.remove(kit); kit = null; } if (!qual || qual === 'nenhum') return;
    kit = new T.Group(); const o = qual === 'tripe' ? tripe(tv) : drone(); o.rotation.y = qual === 'tripe' ? -1.35 : -1.1; const s = chao.clone(); s.scale.setScalar(qual === 'tripe' ? 1.7 : .75); s.position.y = .003; kit.add(o, s); kit.position.set(.7, .0135, .1);
    PONTOS.equipamento.p[1] = qual === 'tripe' ? .82 : .14; PONTOS.equipamento.t = qual === 'tripe' ? 1.75 : .62; PONTOS.equipamento.de = qual === 'tripe' ? [-.75, 1.5, .05] : [.0, 1.15, .1]; cena.add(kit);
  };

  const escritorio = criarEscritorio(cena, chao);
  // desenho: sem sombra nem oclusão em tempo real, porque já estão gravadas
  const comp = new EffectComposer(r, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: devicePixelRatio > 1.9 ? 2 : 4 })); comp.renderTarget1.samples = 0;
  comp.addPass(new RenderPass(cena, cam)); comp.addPass(new OutputPass()); comp.addPass(filme);
  const medir = () => { const w = innerWidth, h = innerHeight, q = Math.min(motor.N?.msaa ?? 4, devicePixelRatio > 1.9 ? 2 : 4); if (comp.renderTarget2.samples !== q) { comp.renderTarget2.samples = q; comp.renderTarget2.dispose(); } comp.setPixelRatio(r.getPixelRatio()); comp.setSize(w, h); cam.aspect = w / h; cam.fov = w < h ? 76 : 60; cam.updateProjectionMatrix(); };

  const barra0 = barrador([-2.6, -2.02, 2.6, 2.2], CAIXAS, REDONDOS); let barra1 = null; const pes = criarAndar({ barrar: e => { barra0(e); barra1?.(e); }, x: 1.35, z: 1.45, olha: [-1.5, 1.25, -1] });
  const v = new T.Vector3();
  let ultimo = 0, aoQuadro = () => {};
  const quadro = agora => {
    const dt = min((agora - ultimo) / 1000, .1); ultimo = agora; clearTimeout(quadro.fim); quadro.fim = setTimeout(() => filme2.pause(), 600); if (pes.pausa) return; /* com o computador aberto o quarto não aparece: não desenha */ if (filme2.paused) filme2.play().catch(() => {});
    pes.passo(dt, cam); escritorio.passo(dt, cam); aoQuadro();
    filme.uniforms.t.value = agora / 1000 % 10; comp.readBuffer = comp.renderTarget2; comp.writeBuffer = comp.renderTarget1; comp.render();
  };
  // quadrado do tutorial: posição e tamanho do ponto na tela, em pixels
  const naTela = n => {
    const { p, t } = PONTOS[n], d = v.set(...p).applyMatrix4(cam.matrixWorldInverse), frente = d.z < -.1, z = max(.3, abs(d.z)), k = innerHeight / 2 / Math.tan(cam.fov * PI / 360);
    return { x: innerWidth / 2 + (frente ? d.x / z * k : Math.sign(d.x || 1) * 1e5), y: innerHeight / 2 - (frente ? d.y / z * k : 0), lado: t / z * k, frente };
  };
  motor.quarto = medir; medir(); await r.compileAsync(cena, cam);
  return Object.assign(pes, {
    cena, cam, pausa: false, assentos: [{ x: 1.0, z: -1.38, y: 0, olha: [-.6, -6], olho: 1.12 }, { x: -1.28, z: .62, y: 0, olha: [-2.4, -.3], olho: 1.12 }], async mobiliar(n, equipe, fora) { await escritorio.mobiliar(n, equipe, fora); const c = escritorio.caixas(); barra1 = c.length ? barrador([-2.6, -2.02, 2.6, 2.2], c, []) : null; if (n > 0) this.assentos[0].x = 1.05; }, pintar, equipar, naTela, medir, quadro, quando(f) { aoQuadro = f; },
    nascer(etapa) { etapa === 'entrega' ? pes.por(-1.2, -.1, [.7, .8, .1]) : etapa === 'sair' ? pes.por(0, .6, PONTOS.porta.p) : pes.por(1.35, 1.45, [-1.5, 1.25, -1]); }
  });
}
