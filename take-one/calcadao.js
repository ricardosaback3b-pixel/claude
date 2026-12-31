// Passeio livre pelo calçadão, com a rua viva em volta.
import { barrador, criarAndar } from './andar.js';
import { motor } from './inicio.js';
import { criarVivos } from './vivos.js';
import { dobra } from './cena.js';
export async function montarCalcadao(andamento) {
  const { cena } = motor, u = cena.userData, toque = matchMedia('(pointer:coarse)').matches, hora = u.hora, p = dobra(49.6, 84), q = dobra(49.6, 60);
  u.povo.vivos = await criarVivos({ quantos: Math.round((toque ? 8 : 16) * Math.min(1, .25 + .75 * (motor.N?.lod ?? 1))), hora, semente: Math.floor(Date.now() / 864e5) % 9973 * 31, cena, folhagem: u.folhagem, andamento }); u.foco(p.x, p.z, 26);
  const chao = x => x > 44.6 ? 2.02 : u.chao(x), livre = e => { barra(e); }; const barra = barrador([12, -760, 54.6, 200], [], [], .25), andar = criarAndar({ barrar: livre, chao: (x, z) => 2.02, x: p.x, z: p.z, olha: [q.x, 3.5, q.z], passada: 1.9 }); void chao;
  let n = 0; andar.passoLugar = (dt, cam) => { if (n++ % (toque ? 3 : 2) === 0) u.segue(cam.position.x, cam.position.z); }; motor.guia = (dt, cam) => { andar.passo(dt, cam); andar.passoLugar(dt, cam); }; motor.medir(); return andar;
}
