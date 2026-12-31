// As mesas da equipe no quarto: mesa, cadeira e notebook, com cada pessoa trabalhando de verdade no lugar dela.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { pedestre } from './vestir.js';
import { costura, fazPessoa } from './pessoa.js';
import { toca } from './gestos.js';
const { PI, sin, cos } = Math, LUGARES = [[-1.12, -1.6], [-.08, -1.6]];
const M = o => new T.MeshStandardMaterial(o);
function telaDe(k) { // linha do tempo de edição, desenhada na hora
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const foto = new Image(); foto.src = `assets/trab-${['casamento', 'orla'][k]}.jpg`; let v = 0;
  return { t, pinta(s) { if (s - v < .25 && v) return; v = s; g.fillStyle = '#15191e'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#20262d'; g.fillRect(10, 10, 130, 170); if (foto.complete && foto.naturalWidth) g.drawImage(foto, 150, 10, 352, 170); for (let l = 0; l < 4; l++) for (let x = 10, i = 0; x < 500; i++) { const w = 26 + (i * 37 + l * 53 + k * 91) % 70; g.fillStyle = ['#3f7fae', '#4d9a6c', '#c08a3a', '#7a5fae'][l]; g.fillRect(x, 194 + l * 29, Math.min(w, 500 - x) - 3, 24); x += w; } g.fillStyle = '#ff3b2f'; g.fillRect(10 + (s * 14) % 490, 188, 2, 124); t.needsUpdate = true; } };
}
function posto(k, sombra) {
  const g = new T.Group(), [x, z] = LUGARES[k], madeira = M({ color: '#a9794a', roughness: .55 }), ferro = M({ color: '#202327', roughness: .45, metalness: .6 }), tecido = M({ color: '#2f3a45', roughness: .95 }), cinza = M({ color: '#8d9297', roughness: .35, metalness: .7 }); g.position.set(x, 0, z);
  const p = (geo, m, a, b, c, pai = g) => { const o = new T.Mesh(geo, m); o.position.set(a, b, c); pai.add(o); return o; }; p(new RoundedBoxGeometry(.96, .032, .54, 3, .008), madeira, 0, .73, 0); for (const s of [-1, 1]) { for (const q of [-1, 1]) p(new T.BoxGeometry(.032, .715, .032), ferro, s * .44, .357, q * .23); p(new T.BoxGeometry(.032, .028, .44), ferro, s * .44, .7, 0); p(new T.BoxGeometry(.032, .028, .44), ferro, s * .44, .08, 0); }
  const t = telaDe(k), nb = new T.Group(); nb.position.set(0, .748, -.02); g.add(nb); p(new RoundedBoxGeometry(.34, .014, .235, 3, .006), cinza, 0, .007, 0, nb); p(new T.BoxGeometry(.29, .002, .1), M({ color: '#17191c', roughness: .7 }), 0, .015, -.035, nb); const tampa = new T.Group(); tampa.position.set(0, .013, -.115); tampa.rotation.x = -.3; nb.add(tampa); p(new RoundedBoxGeometry(.34, .225, .008, 3, .004), cinza, 0, .113, 0, tampa); const te = p(new T.PlaneGeometry(.322, .202), new T.MeshBasicMaterial({ map: t.t, toneMapped: false }), 0, .115, .0052, tampa); void te; p(new T.CylinderGeometry(.036, .031, .088, 24), M({ color: k ? '#c9543c' : '#e8e2d4', roughness: .4 }), .34, .79, .06); p(new T.BoxGeometry(.12, .018, .17), M({ color: '#3c4f63', roughness: .8 }), -.34, .757, .05);
  const c = new T.Group(); c.position.set(0, 0, .56); g.add(c); p(new RoundedBoxGeometry(.46, .07, .44, 4, .03), tecido, 0, .455, 0, c); const enc = p(new RoundedBoxGeometry(.42, .48, .055, 4, .025), tecido, 0, .8, .245, c); enc.rotation.x = .12; p(new T.BoxGeometry(.05, .3, .02), ferro, 0, .56, .25, c).rotation.x = .1; p(new T.CylinderGeometry(.026, .026, .3, 16), ferro, 0, .28, 0, c); for (let i = 0; i < 5; i++) { const a = i * PI * .4 + .3, b = p(new T.BoxGeometry(.27, .026, .04), ferro, cos(a) * .14, .1, sin(a) * .14, c); b.rotation.y = -a; p(new T.SphereGeometry(.03, 14, 10), ferro, cos(a) * .27, .03, sin(a) * .27, c); }
  const s = sombra.clone(); s.scale.set(1.3, 1.5, 1); s.position.set(0, .004, .3); g.add(s); return { g, tela: t };
}
export function criarEscritorio(cena, sombra) {
  const postos = [], gente = new Map(); let t = 0; const v = new T.Vector3();
  return {
    caixas: () => postos.map((_, k) => [LUGARES[k][0] - .48, -1.95, LUGARES[k][0] + .48, -.82]),
    async mobiliar(n, equipe = [], fora = []) { // quem está gravando na rua não aparece na mesa
      for (let k = postos.length; k < n; k++) { const p = posto(k, sombra); postos.push(p); cena.add(p.g); } const aqui = equipe.slice(0, n).filter(p => !fora.includes(p.id)); for (const [id, e] of gente) if (!aqui.some(p => p.id === id)) { e.c.grupo.removeFromParent(); e.c.solta(); gente.delete(id); }
      for (const p of aqui) if (!gente.has(p.id)) { const k = equipe.indexOf(p); let s = p.semente, o; do o = pedestre(s++, 'dia', 'trabalho'); while (o.ficha?.sexo && o.ficha.sexo !== p.sexo); gente.set(p.id, { c: null, p }); const c = await fazPessoa(await costura(o)); c.detalhe(true); c.grupo.position.set(LUGARES[k][0], 0, LUGARES[k][1] + .56); c.grupo.rotation.y = PI; for (const m of c.malhas) m.material.envMapIntensity = 1.1; cena.add(c.grupo); gente.set(p.id, { c, p, f: (p.id * .37) % 1 }); }
    },
    passo(dt, cam) { if (!postos.length) return; t += dt; postos.forEach(p => p.tela.pinta(t)); for (const e of gente.values()) { if (!e.c) continue; const x = { f: e.f, sexo: e.p.sexo, assento: .49 }, d = cam.position.distanceTo(e.c.grupo.position), olha = d < 1.9 && (t * .2 + e.f) % 1 < .45; if (olha) { x.olha = e.c.dentro.worldToLocal(v.copy(cam.position)); if (x.olha.z < .1) delete x.olha; } toca(e.c, 'digitar', t + e.f * 30, x); } }
  };
}
