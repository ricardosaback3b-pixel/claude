// Abre as telas sozinhas, com o motor e os clientes de verdade. "Ir gravar" finge uma gravação boa no lugar da cena 3D.
import * as M from './mercado.js';
import { CLIENTES } from './clientes.js';
import { criarTelas } from './telas.js';

const pagina = new DOMParser().parseFromString(await (await fetch('index.html')).text(), 'text/html'), estilo = document.createElement('style');
estilo.textContent = pagina.querySelector('style').textContent; document.head.prepend(estilo); // mesmo estilo do jogo, sem copiar
const estado = M.novaCarreira(CLIENTES, { semente: 7 });
const telas = criarTelas({ abas: document.getElementById('pc-abas'), corpo: document.getElementById('pc-corpo'), estado, motor: M, clientes: CLIENTES, jogador: { nome: '<b>Rica</b>', personagem: 'ele' },
  aoGravar: p => { estado.gravacoes[p.id] = { cenas: [...p.quer], hora: p.hora, kits: [], estabilidade: .9 }; telas.abrir('galeria', p.id); } });
telas.abrir('propostas'); window.teste = { estado, telas };
