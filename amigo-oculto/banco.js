// Guarda cada papelzinho no Firestore já cifrado. A chave vai só no link, então o banco não lê os nomes.
import { PROJETO, CHAVE_WEB } from './firebase.js';

export const TEM_BANCO = !!PROJETO;
const RAIZ = `projects/${PROJETO}/databases/(default)/documents`;
const API = `https://firestore.googleapis.com/v1/${RAIZ}`;
const DIA = 864e5;

const b64 = (bytes) => btoa(String.fromCharCode(...bytes));
const paraUrl = (bytes) => b64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64 = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const sorteado = (n) => crypto.getRandomValues(new Uint8Array(n));
const chaveAes = (bytes, uso) => crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, [uso]);

async function gravar(writes) {
  const r = await fetch(`${API}:commit?key=${CHAVE_WEB}`, { method: 'POST', body: JSON.stringify({ writes }) });
  if (!r.ok) throw new Error(`Firestore ${r.status}`);
}

// O link vale até 30 dias depois do encontro, ou 180 dias se não houver data.
export function validade(data, agora = Date.now()) {
  const dia = Date.parse(`${data}T12:00`);
  const fim = Number.isNaN(dia) ? agora + 180 * DIA : Math.max(dia, agora) + 30 * DIA;
  return new Date(Math.min(fim, agora + 395 * DIA)).toISOString();
}

// Guarda todos de uma vez (ou nenhum) e devolve o código de cada link e o segredo que apaga o sorteio.
export async function guardar(lista, data) {
  const segredo = paraUrl(sorteado(16));
  // Em hexadecimal porque o base64 das regras do Firestore usa outro alfabeto.
  const trava = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(segredo)))].map((n) => n.toString(16).padStart(2, '0')).join('');
  const expira = validade(data);
  const codigos = [];
  const writes = await Promise.all(lista.map(async (dados, i) => {
    const [id, chave, iv] = [paraUrl(sorteado(16)), sorteado(16), sorteado(12)];
    const cifra = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await chaveAes(chave, 'encrypt'), new TextEncoder().encode(JSON.stringify(dados)));
    codigos[i] = `${id}.${paraUrl(chave)}`;
    return {
      update: {
        name: `${RAIZ}/papelzinhos/${id}`,
        fields: { cifra: { stringValue: `${b64(iv)}.${b64(new Uint8Array(cifra))}` }, trava: { stringValue: trava }, expira: { timestampValue: expira } },
      },
      currentDocument: { exists: false },
    };
  }));
  await gravar(writes);
  return { codigos, segredo };
}

export const apagar = (codigos, segredo) => gravar(codigos.map((c) => ({
  update: { name: `${RAIZ}/papelzinhos/${c.split('.')[0]}`, fields: { cifra: { stringValue: '' }, segredo: { stringValue: segredo } } },
  updateMask: { fieldPaths: ['cifra', 'segredo'] },
  currentDocument: { exists: true },
})));

// Texto JSON do papelzinho; '' se foi apagado ou venceu; erro se faltou internet ou o link veio cortado.
export async function buscar(codigo) {
  const [id, chave] = codigo.split('.');
  const r = await fetch(`${API}/papelzinhos/${encodeURIComponent(id)}?key=${CHAVE_WEB}`);
  if (r.status === 403 || r.status === 404) return '';
  if (!r.ok) throw new Error(`Firestore ${r.status}`);
  const { fields } = await r.json();
  if (!fields.cifra.stringValue) return '';
  const [iv, cifra] = fields.cifra.stringValue.split('.').map(deB64);
  try {
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await chaveAes(deB64(chave), 'decrypt'), cifra));
  } catch {
    return 'cortado';
  }
}
