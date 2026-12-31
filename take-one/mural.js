// O mural entre jogadores: guarda no Firebase a capa, a nota e o nome de perfil dos posts de quem escolheu participar. As regras ficam em firestore.rules.
import { LEGENDAS } from './mercado.js';
import { nuvem, usuario } from './conta.js';
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore-lite.js', VAGAS = 10, IMG = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/;
let banco, lista = null, lido = 0;
const abrir = () => banco ??= (async () => { const { app, local } = await nuvem, F = await import(SDK), db = F.getFirestore(app); if (local) F.connectFirestoreEmulator(db, '127.0.0.1', 8080); return { F, db }; })().catch(e => { banco = null; throw e; });
export const entrou = () => !!usuario(), meu = p => p.uid === usuario()?.uid;
const perfil = n => /^[a-z0-9][a-z0-9._]{2,39}$/.test(n) ? n : 'jogador.filma';
async function imagem(p) { // foto vai maior; capa de vídeo vai como está
  if (!p.foto) return p.capa; const u = await (await import('./fitas.js')).endereco(p.foto); if (!u) return p.capa; const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = 640; c.height = 360; c.getContext('2d').drawImage(i, 0, 0, 640, 360); for (const q of [.72, .5, .3]) { const d = c.toDataURL('image/jpeg', q); if (d.length < 88000) return d; } return p.capa;
}
let fila = Promise.resolve();
/** manda os posts que ainda não foram; os mais antigos dão lugar aos novos */
export const sincroniza = (j, nome) => fila = fila.catch(() => {}).then(async () => {
  const u = usuario(); if (!j.publico || !u) return 0; const novos = j.posts.filter(p => p.vagaOn == null && IMG.test(p.capa)).slice(0, VAGAS).reverse(); if (!novos.length) return 0; const { F, db } = await abrir();
  for (const p of novos) { const v = (j.vagaOn ?? -1) + 1, img = await imagem(p); if (!j.publico) return; await F.setDoc(F.doc(db, 'posts', `${u.uid}_${v % VAGAS}`), { uid: u.uid, nome: perfil(nome), tipo: p.tipo, legenda: Math.max(0, LEGENDAS[p.tipo].indexOf(p.legenda)), nota: p.nota, foto: !!p.foto, img, quando: F.serverTimestamp(), curtidas: 0, avisos: 0 }); j.vagaOn = v; p.vagaOn = v; lido = 0; } return novos.length;
});
export async function ler() { // guarda por três minutos, para não gastar leitura à toa
  if (lista && Date.now() - lido < 18e4) return lista; const { F, db } = await abrir(), r = await F.getDocs(F.query(F.collection(db, 'posts'), F.orderBy('quando', 'desc'), F.limit(24)));
  lista = r.docs.map(d => ({ id: d.id, ...d.data() })).filter(p => IMG.test(p.img) && LEGENDAS[p.tipo] && p.avisos < 3 && typeof p.nome === 'string' && Number.isFinite(p.nota)); lido = Date.now(); return lista;
}
export const chave = p => `${p.id}@${p.quando.toMillis()}`;
export async function curtir(j, p) {
  const { F, db } = await abrir(), u = usuario(), sim = !(j.curtiuOn ??= []).includes(chave(p)), b = F.writeBatch(db), m = F.doc(db, 'curtidas', `${p.id}_${u.uid}`); b.update(F.doc(db, 'posts', p.id), { curtidas: F.increment(sim ? 1 : -1) }); sim ? b.set(m, { uid: u.uid, post: p.id, do: p.quando }) : b.delete(m); await b.commit(); p.curtidas += sim ? 1 : -1; j.curtiuOn = sim ? [chave(p), ...j.curtiuOn].slice(0, 200) : j.curtiuOn.filter(x => x !== chave(p)); return sim;
}
export async function avisar(j, p) { const { F, db } = await abrir(), u = usuario(), b = F.writeBatch(db); b.update(F.doc(db, 'posts', p.id), { avisos: F.increment(1) }); b.set(F.doc(db, 'avisos', `${p.id}_${u.uid}`), { uid: u.uid, post: p.id, do: p.quando }); await b.commit(); j.avisouOn = [chave(p), ...(j.avisouOn ?? [])].slice(0, 100); }
/** tira tudo que a pessoa pôs no mural; com `tudo`, apaga também as curtidas e os avisos dela */
export async function apagarTudo(j, tudo) {
  const u = usuario(); if (!u) return; if (j) j.publico = false; await fila.catch(() => {}); const { F, db } = await abrir(); for (let v = 0; v < VAGAS; v++) await F.deleteDoc(F.doc(db, 'posts', `${u.uid}_${v}`));
  if (tudo) for (const c of ['curtidas', 'avisos']) { const r = await F.getDocs(F.query(F.collection(db, c), F.where('uid', '==', u.uid))); for (const d of r.docs) { const { post, do: q } = d.data(), b = F.writeBatch(db); b.delete(d.ref); { const p = await F.getDoc(F.doc(db, 'posts', post)); if (p.exists() && p.data().quando.isEqual(q)) b.update(p.ref, { [c]: F.increment(-1) }); } await b.commit(); } }
  if (j) { delete j.vagaOn; for (const p of j.posts) delete p.vagaOn; } lista = null;
}
