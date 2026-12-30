// Regras do começo da história. Só contas e textos: sem tela, sem IA, dá para testar sozinho (testa-historia.mjs).
export const reais = v => 'R$ ' + v.toLocaleString('pt-BR');
export const KITS = {
  tripe: { nome: 'Tripé + segundo celular', preco: 1250, foto: 'assets/kit-tripe.webp', texto: 'Um celular grava parado no tripé enquanto você filma com o outro. Imagem firme e duas cenas de uma vez.' },
  drone: { nome: 'Drone de entrada', preco: 1990, foto: 'assets/kit-drone.webp', texto: 'Filma a varanda por fora e o mar visto de cima. 25 minutos de bateria. Vento forte atrapalha.' }
};
// etapas: proposta -> (sumiu -> voltou) -> loja -> entrega -> sair -> fim
export const novoJogo = (sorte = Math.random()) => ({ etapa: 'proposta', olhou: false, hora: '8h12', saldo: 1750, oferta: 600, limite: 700 + Math.floor(sorte * 4) * 50, pedidos: 0, recusas: 0, valor: 0, kit: null, aviso: '' });
export const podeNegociar = j => j.etapa === 'proposta' && j.pedidos < 2 || j.etapa === 'voltou' && !j.pedidos;

export function aceitar(j) {
  if (!['proposta', 'voltou'].includes(j.etapa)) return;
  j.valor = j.oferta; j.sinal = Math.floor(j.valor / 2); j.saldo += j.sinal; j.hora = j.etapa === 'voltou' ? '10h45' : '8h40'; j.etapa = 'loja';
  j.aviso = `Fechado por ${reais(j.valor)}. O sinal de ${reais(j.sinal)} já caiu na sua conta.`; return true;
}
export function negociar(j, v) {
  if (!podeNegociar(j) || !(v > j.oferta) || v % 50) return;
  j.pedidos++; const pediu = reais(v);
  if (v <= j.limite) { j.oferta = v; aceitar(j); j.aviso = `Renato aceitou ${pediu}. O sinal de ${reais(j.sinal)} já caiu na sua conta.`; return true; }
  if (j.etapa === 'voltou' || j.pedidos > 1) j.aviso = `Renato não paga ${pediu}. O valor final é ${reais(j.oferta)}.`;
  else { const perto = v <= j.limite + 150; j.oferta = perto ? j.limite - 50 : j.oferta + 50; j.aviso = perto ? `${pediu} ele não paga, mas subiu para ${reais(j.oferta)}.` : `Renato achou ${pediu} alto demais. Subiu só para ${reais(j.oferta)}.`; }
  return true;
}
export function recusar(j) {
  if (j.etapa !== 'proposta' && j.etapa !== 'voltou') return;
  if (j.etapa === 'proposta' && !j.recusas++) { if (j.oferta < j.limite) j.oferta += 50; j.aviso = `Renato insistiu. A oferta agora é ${reais(j.oferta)}.`; return true; }
  j.etapa = 'sumiu'; j.aviso = 'Renato foi procurar outro videomaker.'; return true;
}
export function esperar(j) { // recusar tem consequência, mas nunca trava o jogo
  if (j.etapa !== 'sumiu') return;
  j.etapa = 'voltou'; j.hora = '10h30'; j.oferta = 550; j.pedidos = 0; j.aviso = `O outro videomaker desistiu. Renato voltou com ${reais(550)}.`; return true;
}
export function comprar(j, id) { // id vazio: vai só com o celular que já tem
  if (j.etapa !== 'loja' || (id && !(KITS[id]?.preco <= j.saldo))) return;
  j.kit = id || 'nenhum'; if (id) j.saldo -= KITS[id].preco; j.hora = '11h30'; j.etapa = id ? 'entrega' : 'sair'; j.aviso = id ? 'Comprado. A loja do bairro já entregou.' : 'Você vai só com o seu celular.'; return true;
}
export const pegar = j => j.etapa === 'entrega' && !!(j.etapa = 'sair');
export const sair = j => j.etapa === 'sair' && !!(j.etapa = 'fim');
