// Entrar com Google e Apple pelo Firebase. O jogo nunca vê nem guarda senha.
import { firebase, comApple } from './config-login.js';
import { motor } from './inicio.js';

const $ = id => document.getElementById(id), SDK = 'https://www.gstatic.com/firebasejs/13.5.1/', local = ['127.0.0.1', 'localhost'].includes(location.hostname);
const RECADOS = {
  'auth/popup-closed-by-user': 'Você fechou a janela antes de terminar.', 'auth/cancelled-popup-request': '', 'auth/user-cancelled': 'Você cancelou a entrada.',
  'auth/popup-blocked': 'O navegador bloqueou a janela. Libere os pop-ups deste site e tente de novo.',
  'auth/network-request-failed': 'Sem conexão com a internet. Tente de novo.', 'auth/too-many-requests': 'Muitas tentativas seguidas. Espere um pouco.',
  'auth/account-exists-with-different-credential': 'Este e-mail já entrou por outra opção. Use a mesma da primeira vez.', 'auth/user-disabled': 'Esta conta foi desativada.'
};
const recado = t => $('recado').textContent = t;

let auth, ligou, abriuNuvem; export const nuvem = new Promise(f => abriuNuvem = f); // o app do Firebase, para quem guarda dados
const ligada = new Promise(f => ligou = f);
export const usuario = () => auth?.currentUser;
// quem precisa de conta chama isto: devolve a pessoa, ou nada se ela desistir
export async function exigir() {
  await Promise.race([ligada, new Promise(f => setTimeout(f, 6000))]);
  if (usuario()) return usuario();
  const t = $('login-t').textContent, p = $('login-p').textContent; $('login-t').textContent = 'Primeiro, entre no jogo'; $('login-p').textContent = 'Assim sua carreira fica no seu nome.';
  abrirLogin(); if (!auth) recado('O login não abriu. Confira sua internet e recarregue a página.');
  await new Promise(f => $('login').addEventListener('close', f, { once: true }));
  $('login-t').textContent = t; $('login-p').textContent = p; return usuario();
}

async function ligar() {
  const [{ initializeApp }, A] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js')]);
  await window.aberta; // o login liga depois da abertura, para não travar a animação
  const app = initializeApp(firebase); auth = A.getAuth(app); abriuNuvem({ app, local }); auth.languageCode = 'pt-BR';
  if (local) A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  const google = new A.GoogleAuthProvider(), apple = new A.OAuthProvider('apple.com'); google.setCustomParameters({ prompt: 'select_account' }); apple.addScope('name'); apple.addScope('email');

  const fazer = async f => { // trava os botões durante a ação e explica o erro
    recado(''); const b = [...$('login').querySelectorAll('.marca,.perigo')]; b.forEach(x => x.disabled = true);
    try { await f(); return true; } catch (e) { recado(RECADOS[e.code] ?? 'Não deu certo agora. Tente de novo em instantes.'); if (!(e.code in RECADOS)) console.error(e); } finally { b.forEach(x => x.disabled = false); }
  };
  const entrar = async p => { if (await fazer(() => A.signInWithPopup(auth, p))) $('login').close(); };
  $('google').onclick = () => entrar(google); $('apple').onclick = () => entrar(apple); $('apple').hidden = !comApple;
  $('sair').onclick = async () => { if (await fazer(() => A.signOut(auth))) $('login').close(); };
  let certeza = false;
  $('apagar').onclick = async () => {
    if (!certeza) { certeza = true; $('apagar').textContent = 'Toque de novo para apagar de vez'; return; }
    const u = auth.currentUser, p = u.providerData[0]?.providerId === 'apple.com' ? apple : google;
    const id = u.uid; if (await fazer(async () => { await (await import('./mural.js')).apagarTudo(null, true); await A.deleteUser(u).catch(async e => { if (e.code !== 'auth/requires-recent-login') throw e; await A.reauthenticateWithPopup(u, p); await A.deleteUser(u); }); })) { try { localStorage.removeItem('takeone_carreira_' + id); } catch {} recado('Conta apagada.'); dispatchEvent(new Event('conta')); }
  };
  $('login').addEventListener('close', () => { recado(''); certeza = false; $('apagar').textContent = 'Apagar minha conta'; });

  A.onAuthStateChanged(auth, u => {
    const nome = u && (u.displayName || u.email || 'Jogador'), b = $('conta'); $('fora').hidden = !!u; $('dentro').hidden = !u; $('login').setAttribute('aria-labelledby', u ? 'ola' : 'login-t');
    b.replaceChildren(); // nome e foto vêm de fora: só textContent, nunca HTML
    if (u) {
      const inicial = document.createElement('b'), s = document.createElement('span'); inicial.textContent = nome[0].toUpperCase(); s.textContent = nome.split(/[ @]/)[0]; b.append(inicial, s); b.setAttribute('aria-label', 'Minha conta: ' + nome);
      if (/^https:\/\/lh3\.googleusercontent\.com\//.test(u.photoURL)) { const f = new Image(32, 32); f.alt = ''; f.referrerPolicy = 'no-referrer'; f.onload = () => inicial.isConnected && inicial.replaceWith(f); f.src = u.photoURL; }
      $('ola').textContent = 'Olá, ' + nome.split(/[ @]/)[0]; $('email').textContent = u.email || '';
    } else { b.textContent = 'Entrar'; b.removeAttribute('aria-label'); }
    b.hidden = false; ligou(); dispatchEvent(new Event('conta'));
  });
}
$('login').addEventListener('close', () => motor.pausar(false));
const abrirLogin = () => { motor.pausar(true); $('login').showModal(); // a cidade para enquanto a janela do login está aberta
  if (/Instagram|FBAN|FBAV|TikTok|musical_ly|Bytedance/i.test(navigator.userAgent)) recado('O Google não deixa entrar por dentro deste aplicativo. Abra o jogo no Chrome ou no Safari.'); };
$('conta').onclick = e => { e.stopPropagation(); abrirLogin(); };
if (firebase) ligar().catch(e => console.error('login', e));
