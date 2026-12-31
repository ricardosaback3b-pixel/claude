// Vídeo 1: apresentação. Cada cena recebe o segundo local s e a duração d.
import * as T from 'three';
import { criarGaivota } from './gaivota.js';
import { HORAS } from './cena.js';
for (const h in HORAS) HORAS[h].gente = .85; // a praia não muda entre as cenas
const { cam, cena, comp } = window.teste, U = cena.userData, V = (x, y, z) => new T.Vector3(x, y, z), mist = (a, b, k) => a + (b - a) * k, sua = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); }, { sin, cos } = Math;
document.querySelectorAll('body>*:not(canvas)').forEach(e => e.style.display = 'none');
const aves = Array.from({ length: 5 }, () => { const g = criarGaivota(); g.visible = false; cena.add(g); return g; });
const ave = (i, p, giro, rola, sobe, fase, forca) => { const g = aves[i]; g.visible = true; g.position.copy(p); g.rotation.set(sobe, giro, rola, 'YXZ'); g.bater(fase, forca); };
const lente = (f, perto = .55) => { cam.fov = f; cam.near = perto; cam.updateProjectionMatrix(); };
// batida natural: bate 3 vezes, plana
const forca = s => .12 + .62 * sua(sin(s * 1.35 + .5) * 1.4 + .1);
export const CENAS = {
  // 1. ao lado da gaivota, cidade atrás
  perto: { hora: 'tarde', f(s, d) { const p = V(-14, 24 + sin(s * 1.3) * .12, 34 - s * 4.5); ave(0, p, -.06, .10 + sin(s * .9) * .05, .02, s * 1.9, forca(s)); ave(1, V(-7, 25.6, 25 - s * 4.5), -.05, -.08, 0, s * 2.1 + .4, forca(s + 1.3)); lente(56);
    cam.position.copy(p).add(V(-1.45 + s * .12, .42 + s * .10, -1.25 + s * .30)); cam.lookAt(p.x + .12, p.y + .10, p.z + .02); } },
  // 2. atrás dela, mergulhando para a orla
  atras: { hora: 'tarde', f(s, d) { const k = s / d, p = V(mist(-20, 14, sua(k)), mist(30, 13, sua(k)), 95 - s * 17); ave(0, p, mist(-.45, .12, sua(k)), mist(-.42, .22, sua(k)), -.12, s * 2, forca(s + .9) * .8); ave(2, p.clone().add(V(3.4, 1.6, -5)), -.3, -.3, -.05, s * 2.2 + .3, forca(s + 2)); lente(58);
    cam.position.copy(p).add(V(mist(-.45, .3, k), .66, 1.75)); cam.lookAt(p.x + 1.0, p.y - .35, p.z - 6); } },
  // 3. rasante no calçadão
  rasante: { hora: 'tarde', f(s, d) { const z = 70 - s * 21, p = V(33 - .00021 * (z < 0 ? z * z : 0), 8.6 + sin(s * 1.1) * .5, z); ave(0, p, .03, sin(s * 1.2) * .22, 0, s * 2.3, forca(s + 2)); lente(64); cam.position.copy(p).add(V(-.3, .55, 1.75)); cam.lookAt(p.x + 1.5, p.y + .1, p.z - 7); } },
  // 4. a luz muda: câmera quase parada, tempo acelerado
  luz: { hora: 'tarde', muda: ['anoitecer', 'noite'], f(s, d) { lente(56, 1); cam.position.set(16 + s * .5, 30 + s * .35, 60 - s * 1.6); cam.lookAt(54, 26, -90); if (s < d * .35) ave(3, V(26 + s * 3, 33 + s * .4, 38 - s * 6), -.5, -.2, .05, s * 2, .6); } },
  // 5. visor da câmera varrendo os prédios
  visor: { hora: 'amanhecer', f(s, d) { lente(mist(44, 34, sua(s / d)), 1); const z = -30 - s * 5; cam.position.set(30, 17 + s * .8, z + 36); cam.lookAt(88, 24 + s * 1.1, z - 16); } },
  // 5b. passeio de dia na areia, visto pelo celular
passeio: { hora: 'dia', f(s, d) { lente(54, 1); const z = 60 - s * 7; cam.position.set(60, 17 + s * .35, z); cam.lookAt(69 + s * .5, 9 + s * .9, z - 42); ave(0, V(61.5 + s * .5, 17.6 + s * .45, z - 7 - s * .8), -.15, -.25, .05, s * 2.2, forca(s + 1)); } },
  // 6. final: a gaivota vai embora para o sol
  fim: { hora: 'tarde', f(s, d) { const p = V(-34 + s * 1.1, 26 + s * .7, 60 - s * 9); ave(0, p, .25, .12 + sin(s) * .1, .05, s * 1.9, forca(s + .4)); for (let i = 1; i < 5; i++) ave(i, p.clone().add(V([4, -5, 8, -9][i - 1], [2, 3.4, 5, 1.4][i - 1], -9 - i * 4)), .2, .1, 0, s * (1.8 + i * .1) + i * .3, forca(s + i)); lente(54);
    cam.position.set(p.x + .5, p.y + .35, 61.9 - s * 8.6); cam.lookAt(p.x + .1, p.y + .35, p.z - 6); } }
};
let atual;
window.filmar = async (nome, s, d, dt, t) => {
  const c = CENAS[nome]; if (atual !== nome) { atual = nome; await U.mudar(c.hora, 0); }
  aves.forEach(a => a.visible = false); c.f(s, d);
  if (c.muda) { const i = s < d * .10 ? -1 : s < d * .54 ? 0 : 1; if (i >= 0) await U.mudar(c.muda[i], d * .38); }
  U.passo(dt, t); comp.render();
  const g = teste.r.getContext(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4));
};
comp.passes[1].setSize(innerWidth * .5, innerHeight * .5); // sombra de contato em meia resolução
window.filmePronto = true;
