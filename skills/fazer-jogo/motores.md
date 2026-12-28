# Motores: Godot, Unity, Unreal e Roblox

Leia só a seção do motor escolhido. O caminho de cada guia é `guias/<nome>/GUIA.md`.

## Qual escolher
| A pessoa quer | Motor |
|---|---|
| jogo que abre por link no celular, feito todo aqui | navegador (ver `SKILL.md`) ou Godot |
| jogo maior, com editor visual grátis, para link, Android ou PC | Godot |
| jogo de celular ou PC com loja de recursos prontos | Unity |
| 3D muito realista para PC | Unreal |
| jogo dentro do Roblox, com amigos | Roblox |

A pessoa disse o motor: use esse. Não disse: navegador. Projeto que já existe continua no motor e na versão dele.

## O que dá para fazer em cada um
| Motor | Na nuvem (sem o computador da pessoa) | No computador da pessoa |
|---|---|---|
| Godot | criar, testar, exportar para a web e entregar o link | nada é obrigatório |
| Unity | escrever scripts e conferir com os verificadores | Unity instalado, para montar cenas, testar e exportar |
| Unreal | escrever C++ e explicar Blueprint passo a passo | Unreal instalado, para tudo que é visual, testar e exportar |
| Roblox | escrever os scripts Luau | Roblox Studio (Windows ou Mac) e conta, para montar, testar e publicar |

- Antes de começar em Unity, Unreal ou Roblox, diga em uma linha o que a pessoa precisa instalar e pergunte se o computador dela tem.
- Sem o editor, o que foi escrito está **não testado**. Diga isso; nunca escreva "testado".
- Editor conectado ao Claude (MCP do próprio motor): use-o para montar e testar. Não instale por conta própria; conta, licença e pagamento são da pessoa.

## Godot 4
Na nuvem (testado em 28/12/2026 com a 4.8):
1. Baixe de `github.com/godotengine/godot/releases/download/4.8-stable/`: `Godot_v4.8-stable_linux.x86_64.zip` (67 MB) e `Godot_v4.8-stable_export_templates.tpz` (1,3 GB). Do segundo, extraia só `version.txt` e `web_nothreads_*` para `~/.local/share/godot/export_templates/4.8.stable/` e apague o resto.
2. `project.godot` com `renderer/rendering_method="gl_compatibility"`; em `export_presets.cfg`, plataforma Web e `variant/thread_support=false` (assim abre no GitHub Pages).
3. `godot --headless --import` e `godot --headless --export-release Web out/index.html`.
4. Abra por servidor local e jogue com toque em 390 px. O jogo pesa cerca de 32 MB: avise que o primeiro carregamento no celular demora.

| Etapa ou problema | Guia |
|---|---|
| código, erro de script | `godot-gdscript` (C#: `godot-csharp`) |
| cenas, criar inimigos e tiros | `godot-nodes-scenes`; ligar uma peça à outra: `godot-signals-groups` |
| andar e pular em 2D | `godot-2d-movement` |
| fases de blocos | `godot-tilemap` |
| 3D, luz, tela preta | `godot-3d-essentials` |
| colisão | `godot-physics` |
| menu e placar | `godot-ui-control` |
| animação | `godot-animation` |
| som | `godot-audio` |
| efeito visual | `godot-shaders` |
| itens e inimigos como dados | `godot-resources` |
| jogar com amigos | `godot-multiplayer` |
| testar sozinho | `godot-gdscript-headless-testing` |
| exportar | `godot-export` |

## Unity 6
| Etapa ou problema | Guia |
|---|---|
| código | `unity-csharp-scripting` |
| toque, teclado, controle | `unity-input-system` |
| colisão, cair pelo chão | `unity-physics` |
| fases em 2D | `unity-tilemap-2d` |
| animação | `unity-animation` |
| inimigo que persegue | `unity-navmesh` |
| itens e cartas como dados | `unity-scriptableobjects` |
| exportar | `unity-build-pipeline` |
| jogo pesado demais | `unity-build-size` |

## Unreal 5
| Etapa ou problema | Guia |
|---|---|
| lógica visual (padrão para iniciante) | `unreal-blueprints` |
| código C++ | `unreal-cpp-gameplay` |
| controles | `unreal-enhanced-input` |
| inimigos | `unreal-behavior-trees` |
| fogo, fumaça, faísca | `unreal-niagara` |
| exportar | `unreal-packaging` |

## Roblox
| Etapa ou problema | Guia |
|---|---|
| onde fica cada coisa e como testar | `roblox-studio-workflow` (comece por ele) |
| código | `roblox-luau` |
| personagem, renascer, correr | `roblox-characters` |
| menu, loja, placar | `roblox-ui` |
| física, veículos | `roblox-physics` |
| conversa entre servidor e jogador, trapaça | `roblox-networking` |
| salvar progresso | `roblox-datastores` |
| simulador, tycoon, preços e renascimento | `roblox-simulator-economy` |

Dinheiro, dano e prêmio são decididos no servidor, nunca no aparelho do jogador. Robux e itens pagos: só com pedido da pessoa e seguindo as regras do Roblox para menores.

## Para qualquer motor
Efeito visual (a técnica): `shader-programming`. Inimigo com decisões complexas: `ai-behavior-trees-utility-ai`. Publicar: `itch-publish` ou `steam-publish`, só com o ok da pessoa.
