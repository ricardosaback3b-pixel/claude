// Lógica pura do sorteio e do link secreto. Testes em sorteio.test.mjs.

export const PESO = { menos: 0.25, nunca: 0 };

export const aleatorio = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;

export function embaralhar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// pesos[i][j] é a chance relativa de i tirar j: 1 normal, 0 proibido.
export function montarPesos(pessoas, regras) {
  const pos = new Map(pessoas.map((p, i) => [p.id, i]));
  const pesos = pessoas.map((_, i) => pessoas.map((_, j) => (i === j ? 0 : 1)));
  for (const r of regras) {
    const a = pos.get(r.a);
    const b = pos.get(r.b);
    pesos[a][b] = Math.min(pesos[a][b], PESO[r.tipo]);
    if (r.dois) pesos[b][a] = Math.min(pesos[b][a], PESO[r.tipo]);
  }
  return pesos;
}

// Devolve quem cada um tirou (índices), ou null se as regras tornam o sorteio impossível.
export function sortear(pesos) {
  const todos = pesos.map((_, i) => i);
  // Aceita um embaralhamento com probabilidade igual ao produto dos pesos: respeita as chances exatamente.
  for (let t = 0; t < 20000; t++) {
    const tirou = embaralhar(todos);
    if (tirou.every((j, i) => pesos[i][j] === 1 || aleatorio() < pesos[i][j])) return tirou;
  }
  return emparelhar(pesos);
}

// shortcut: com regras demais as chances ficam aproximadas aqui; os "não pode" continuam valendo sempre.
function emparelhar(pesos) {
  const dono = Array(pesos.length).fill(-1);
  const tentar = (i, vistos) => {
    const ordem = pesos[i]
      .map((p, j) => ({ j, k: p && aleatorio() ** (1 / p) }))
      .filter((o) => pesos[i][o.j] > 0)
      .sort((x, y) => y.k - x.k);
    for (const { j } of ordem) {
      if (vistos.has(j)) continue;
      vistos.add(j);
      if (dono[j] < 0 || tentar(dono[j], vistos)) {
        dono[j] = i;
        return true;
      }
    }
    return false;
  };
  for (const i of embaralhar(pesos.map((_, i) => i))) if (!tentar(i, new Set())) return null;
  const tirou = [];
  dono.forEach((i, j) => (tirou[i] = j));
  return tirou;
}

// O link leva só os dados de uma pessoa, depois do "#", parte que o navegador não envia ao servidor.
export function codificar(dados) {
  const bytes = new TextEncoder().encode(JSON.stringify(dados));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export const LIMITES = [40, 40, 40, 10, 20, 200]; // de, para, grupo, data, valor, recado

export function decodificar(texto) {
  try {
    const bin = atob(texto.replace(/-/g, '+').replace(/_/g, '/'));
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    const ok = Array.isArray(d) && d.length === 6 && d[0] && d[1]
      && d.every((v, i) => typeof v === 'string' && v.length <= LIMITES[i]);
    if (!ok) return null;
    const [de, para, grupo, data, valor, recado] = d;
    return { de, para, grupo, data, valor, recado };
  } catch {
    return null;
  }
}

// '' = sem número (o WhatsApp deixa escolher o contato); null = número inválido.
export function telefone(texto) {
  const n = texto.replace(/\D/g, '').replace(/^0+/, '');
  if (!n) return '';
  if (texto.trim().startsWith('+')) return n.length >= 8 && n.length <= 15 ? n : null;
  if (n.length === 10 || n.length === 11) return '55' + n;
  return n.startsWith('55') && (n.length === 12 || n.length === 13) ? n : null;
}
