# Realismo em 3D: peça a técnica pelo nome

Tirado de três vídeos que o dono mandou (28/12/2026): motoboy na chuva, avião no Rio e herói de capa planando na orla. Entra na etapa 5 (visual), depois que o jogo já funciona.

## O método
1. "Deixa mais realista" não diz nada. Transforme em técnicas com nome, uma por vez.
2. **Nesta ordem: forma → superfície → luz → movimento → cor.** Efeito em cima de caixa lisa continua caixa lisa. Antes de brilho e chuva, a cena precisa de forma: prédio com janela, calçada, poste, fio, placa.
3. Depois de cada passo, compare com a foto anterior, na mesma câmera. Não melhorou: tire.
4. Guarde uma foto de cada passo. O antes e depois vira vídeo para o canal.
5. Meça os quadros por segundo a cada passo. Ficou abaixo de 30 no celular: tire o último ou use a versão leve.

## Receita A · Rua, cidade, corrida
| # | Técnica | O que pedir | three.js | Celular |
|---|---|---|---|---|
| 1 | Ruído procedural | asfalto com grão, manchas e desgaste, sem repetição visível | textura em canvas ou `ImprovedNoise` | sim |
| 2 | Normal map | buraco, remendo e rachadura que pegam luz | `normalMap` | sim |
| 3 | Roughness | poça e lataria brilham; borracha e asfalto seco, foscos | `roughnessMap` (rua molhada não é metal) | sim |
| 4 | Céu HDRI | a cena toda iluminada por um céu na hora certa | `HDRLoader` + `PMREMGenerator` em `scene.environment` | sim, 1K |
| 5 | Bloom | brilho só em letreiro, farol e lanterna | `UnrealBloomPass` | leve: halo pintado em plano transparente |
| 6 | Reflexo planar | rua espelhando letreiros, quebrado pelas poças | `Reflector` (desenha a cena de novo) | leve: risco de luz colorida embaixo de cada letreiro |
| 7 | Partículas | chuva e água do pneu, mais fortes com a velocidade | `Points` ou `InstancedMesh`, reaproveitados | sim, poucas |
| 8 | Luz volumétrica | feixe no farol e no poste | cone transparente com degradê | sim, poucos |
| 9 | Motion blur | bordas borram com a velocidade; jogador sempre nítido | `ShaderPass` radial | leve: riscos de velocidade + câmera abrindo |
| 10 | Color grading | sombra azulada, luz quente, contraste de cinema | tone mapping + `LUTPass`; feche com `OutputPass` | leve: só tone mapping |

## Receita B · Lugar de verdade, paisagem, voo
| # | Técnica | O que pedir | Celular |
|---|---|---|---|
| 1 | Relevo real (LiDAR ou modelo de elevação) | trocar os morros inventados pela malha do relevo do lugar | sim, malha reduzida longe da câmera |
| 2 | Ortofoto | vestir o relevo com a foto aérea, alinhada nas mesmas coordenadas | sim, em pedaços |
| 3 | Altura das copas | a mata ganhar volume pelo mapa de altura das árvores | `InstancedMesh`, só perto |
| 4 | Extrusão dos prédios | subir o contorno de cada prédio até a altura real | juntar por quarteirão |
| 5 | Fachada 3D | janela recuada, cortina e varanda para fora | só nos prédios perto; longe, textura |
| 6 | Sombra projetada | sol baixo, com a sombra atravessando a rua | sombra pronta na textura |
| 7 | Reflexo no metal | lataria e asa refletindo o céu | sim, mesmo HDRI da receita A |
| 8 | Ondas em 3 tamanhos | misturar onda grande, média e pequena para quebrar o reflexo liso | 2 normal maps correndo em direções diferentes |

Feche com névoa ao longe: dá escala e esconde onde o cenário acaba.

### De onde tirar os dados
| Dado | Fonte |
|---|---|
| Relevo, prédios e foto aérea do Rio | DATA.RIO (data.rio) |
| Relevo a laser de São Paulo | GeoSampa |
| Relevo de outros lugares | IBGE (RJ) ou Copernicus GLO-30 |
| Contorno e altura de prédios no mundo | Overture Maps, OpenStreetMap |
| Altura das copas no mundo | mapa global de copas de 1 m |

- Confira a licença de cada camada antes de usar e escreva o crédito na tela de créditos. OpenStreetMap e Overture (prédios) são ODbL: crédito obrigatório. Nunca copie imagem do Google Maps ou do Google Earth.
- Em 28/12/2026 a nuvem abriu data.rio, GeoSampa e Overture; a API Overpass, do OpenStreetMap, não respondeu. Não baixou: peça o arquivo ao dono, com o link e o nome da camada. Nunca invente relevo e chame de real.
- Comece com um bairro, não com a cidade inteira.
- Monumento, avião, marca e empresa reais podem ter dono. Jogo público usa versão original, a não ser que a licença esteja clara.

## Receita C · Cidade inventada e personagem
Só o que as outras não têm. Depois dela, siga com 3, 7 e 8 da A.

| # | Técnica | O que pedir | three.js | Celular |
|---|---|---|---|---|
| 1 | Geometria procedural | cada bloco vira prédio por regra: base, andares repetidos, janela, sacada e topo diferente; a semente muda altura e estilo | peças em `InstancedMesh` | sim; longe, caixa com textura |
| 2 | Personagem com esqueleto | corpo, braços e roupa com ossos; poses de planar, virar, mergulhar e pousar, passando de uma para outra sem salto | `SkinnedMesh` + `AnimationMixer` (guia `threejs-gltf-loading`) | sim, 1 personagem detalhado |
| 3 | Simulação de tecido | capa presa nos ombros, que enche com a velocidade e cai quando para | malha de pontos (Verlet) atualizada a cada quadro | malha pequena, uns 12 x 12, ou ondulação no shader |
| 4 | Mapa emissivo | janelas e postes acesos à noite, umas sim e outras não, em tons diferentes | `emissiveMap` | sim: não é luz de verdade, por isso é barato |

- **Capa, cabelo, cachecol ou bandeira que reage à velocidade** dá mais sensação de voo que qualquer efeito de tela.
- Janela acesa não ilumina a rua. Pinte manchas de luz no chão ou use poucas luzes reais perto do jogador.
- **Noite esconde falta de detalhe** e deixa a cidade bonita com menos trabalho. Falta tempo: escolha noite com chuva.
- Herói, roupa, símbolo e nome são originais. Pediram um herói famoso: faça um personagem novo com a mesma sensação de jogo (planar, mergulhar, pousar), sem morcego no peito nem nome parecido.

## Escolher
- Mundo inventado: 1 e 4 da C para ter cidade, depois os passos da A que combinam.
- Personagem na tela o tempo todo (herói, corredor, piloto): 2 e 3 da C vêm antes de qualquer efeito.
- Lugar que existe: receita B primeiro (é a forma), depois 4, 7, 8 e 10 da A.
- Estilo cartoon, blocos ou low-poly: não use nenhuma das duas. Valem forma, cor e sombra simples (`game-visuals`).
- Godot, Unity e Unreal têm quase tudo isso pronto, com o mesmo nome. Reflexo e névoa volumétrica da Godot não funcionam na exportação web.

## O momento que a pessoa lembra
Dois dos jogos têm um lance só deles: costurar entre os ônibus na chuva e passar por baixo do bondinho. O terceiro fecha com o herói pousado, de costas, olhando o farol: uma pausa bonita no fim também marca. Crie um lance desses antes de caprichar no resto, e leve o jogador até ele no primeiro minuto. Uma segunda câmera (cabine, guidão) dá sensação de jogo caro por pouco trabalho.
