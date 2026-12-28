---
name: fazer-jogo
description: "Use ao criar, melhorar, consertar ou testar um jogo (navegador, celular, 2D, 3D, Godot, Unity, Unreal, Roblox): diz qual dos 73 guias técnicos abrir em cada etapa. Junto com el-gato e chefe-de-equipe. Não use para site, vídeo ou app comum."
---

# Fazer jogo

`chefe-de-equipe` cuida da ordem, `el-gato` das ideias e da crítica, `ponytail` do código. Esta diz **qual guia abrir e quando**. Os guias ficam em `guias/<nome>/GUIA.md`; os caminhos `references/` e `scripts/` citados neles são da pasta do próprio guia.

## Regras de consulta
1. Abra o guia **antes** de programar aquela parte, não depois que deu errado.
2. No máximo **2 guias por etapa**: um da técnica e, se faltar, um do gênero. Nunca leia todos. `references/` só quando o guia mandar e a dúvida for essa.
3. Diga em uma linha qual abriu: "Usando `platformer` para o pulo".
4. Já abriu nesta conversa? Não releia.
5. Conserto pequeno: só o guia do problema, sem passar pelas etapas.

## Etapas de um jogo novo
| Etapa | Abrir | Pronto quando |
|---|---|---|
| 1. Ideias | nenhum (`el-gato`) | a pessoa escolheu, ou mandou decidir |
| 2. Regra do jogo | o guia do gênero (abaixo) | está escrito o que faz, como ganha, como perde e por que joga de novo |
| 3. Versão mínima | o guia da tecnologia + `input-systems` se o controle for mais que um toque | dá para ganhar, perder e recomeçar no celular |
| 4. Ficar gostoso | `game-feel`; depois `level-design` se tiver fases | cada ação tem resposta na tela e o erro parece justo |
| 5. Visual e som | `game-visuals`; `create-game-assets` só para criar arquivos de arte; `audio-design` para som. 3D realista: `realismo.md` primeiro | tudo parece do mesmo jogo |
| 6. Melhorar jogando | `game-loop`, no esforço **Quick Play** | até 3 rodadas, ou antes se não houver o que melhorar |
| 7. Testar e entregar | `web-game-playtest` | jogou do começo ao fim em 390 px com toque, sem erro no console. Em Unity, Unreal e Roblox, o teste é no editor (`motores.md`) |

## Tecnologia
O padrão é jogo de navegador, que abre por link no celular. **Pediu Godot, Unity, Unreal ou Roblox, ou o projeto já é de um deles:** leia só a seção desse motor em `motores.md`; as etapas acima continuam iguais, trocando o guia da tecnologia pelo do motor.

| Jogo | Usar | Guia |
|---|---|---|
| Simples (um toque, quebra-cabeça, cartas) | um arquivo HTML com Canvas | nenhum |
| 2D com fases, inimigos e física | Phaser | `phaser-core`; colisão e pulo: `phaser-arcade-physics` |
| 3D | three.js | `threejs-scene-setup`; luz e material: `threejs-materials-lighting`; modelo pronto: `threejs-gltf-loading` |

## Gênero
| Jogo de | Guia |
|---|---|
| pular e correr | `platformer` |
| quebra-cabeça | `puzzle` |
| cartas | `card-game` |
| defender a base | `tower-defense` |
| masmorra que muda a cada partida | `roguelike` + `procedural-gen` |
| herói, nível e itens | `rpg` |
| coletar e construir | `survival-crafting` |
| tiro em primeira pessoa | `fps-shooter` |
| história com escolhas | `visual-novel` + `dialogue-systems` |
| corrida ou outro | nenhum; use `physics-tuning` e `camera-systems` |

## Problema → guia
| Problema | Guia |
|---|---|
| pulo ou batida sem graça | `game-feel` |
| trava ou fica lento | `performance-optimization` |
| atravessa parede, física estranha | `physics-tuning` |
| câmera ruim | `camera-systems` |
| inimigo burro | `game-ai` |
| menu, placar ou botão confuso | `game-ui-ux` |
| toque ou controle falha | `input-systems` |
| salvar progresso ou recorde | `save-systems` |
| fase chata ou injusta | `level-design` |
| jogo feio ou sem unidade | `game-visuals` |
| "deixa mais realista", 3D com cara de maquete | `realismo.md` (na pasta desta skill) |

## Quando o guia e as regras da pessoa brigam
Valem as regras da pessoa:
- O `game-loop` manda começar sem perguntar e usa até 8 rodadas. Aqui, primeiro as ideias, e no máximo **3 rodadas**. Arcade, Overdrive, Insane ou Ultra só se a pessoa pedir pelo nome, com limite de tempo: gastam muito.
- Nome, personagem e arte são originais. Arte ou som de fora, só com licença livre.
- Se houver `EQUIPE.md`, quem faz, quem julga e a nota são os de lá.

## Fora daqui
Bevy, Defold, LÖVE, pygame e Ebitengine não vieram. Se a pessoa pedir um deles, pegue só aquele guia em github.com/gamedev-skills/awesome-gamedev-agent-skills, com o SkillSpector antes.

## Origem
Guias copiados sem mudança no texto (só `SKILL.md` virou `GUIA.md` e saíram os `agents/openai.yaml`) de gamedev-skills/awesome-gamedev-agent-skills, commit 07bce98, licença Apache 2.0 (`LICENSE` e `NOTICE`). SkillSpector em 28/12/2026: nenhum código malicioso.
