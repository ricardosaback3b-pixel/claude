# MAPA DE SKILLS — qual skill cada tarefa e cada tipo de vídeo usa

Pedido do dono (13/12/2026): "pegue todas as skills que a gente baixou até agora e coloque nas regras de cada tipo de vídeo, que use cada uma. Se tiver alguma que não vai usar, não precisa usar. Coloque na regra de cada geração ou de cada tarefa pra usar tal skill."

Este arquivo MANDA por cima de qualquer lista de skills/kits mais antiga (AGENTE.md, 3d/ESTILO.md, prompts das tarefas). A tabela "Mapa: formato → skill" do AGENTE.md continua valendo; aqui ela fica completa.

## Como usar (vale para toda tarefa)
1. No começo, ache a seção da SUA tarefa abaixo e use só as skills dela. Não carregue skill de outra tarefa.
2. Carregue cada skill com a ferramenta Skill (`anthropic-skills:<nome>`) SÓ na etapa em que vai usá-la (economia de créditos, pedido do dono). Se a skill não aparecer na sessão, use a cópia do repositório em `skills/<nome>/SKILL.md` (os kits de vídeo estão lá); se não houver cópia, siga sem ela e diga no resumo.
3. As regras da fábrica (AGENTE.md, 3d/ESTILO.md, skills/VIRAL.md, travas de personagens e vozes, piano do dono) vêm SEMPRE antes do que a skill disser. A skill ensina o COMO; a fábrica decide O QUÊ. Se as duas brigarem, vale a fábrica.
4. Registre na ficha/episódio o campo `"skills"` com as skills usadas.
5. Skill NOVA de fora (GitHub ou outro lugar): nunca instalar sozinho. Anote em "Ideias para o dono" e, quando o dono aprovar, rode antes o SkillSpector (NVIDIA): `skillspector scan <pasta> --no-llm`.

## Skills de base (todas as tarefas com várias etapas)
- `roteador-de-skills` — no começo: escolher skill e decidir se um pedaço vai para um ajudante mais barato (haiku/sonnet) sem gastar mais.
- `video-making` — em TODA tarefa que renderiza vídeo: desenhar e olhar alguns quadros em tamanho real ANTES do render completo; um arquivo por cena juntado com concat `-c copy`; mudar só a cena com erro em vez de renderizar tudo de novo.

## Por tarefa agendada

### Fábrica 1 · Planejar cronograma
- `content-strategy` — ao estender o calendário e escolher temas: variar assunto, não repetir tema, puxar temas de busca.
- Escolha do kit de cada formato pela tabela "Por tipo de vídeo" abaixo (grave em `"skill"` na ficha).

### Fábrica 2 · Produzir vídeos (2D) e Fábrica 4 · Publicar (quando precisar produzir na hora)
- `video-making` (base).
- `kokoro-tts` — vozes Kokoro do motor 2D e dos formatos novos: pronúncia em pt-br, dividir textos longos, conferir a fala.
- Kit do formato da ficha (tabela "Por tipo de vídeo").
- `gsap-core` — textos, etiquetas, contadores e cartões nos kits em HTML/three.js (timeline `paused: true` + `tl.seek(t)` por quadro).
- `video-use` — só para CONSERTAR um vídeo já renderizado (cortar silêncio, trocar um trecho, queimar legenda) sem refazer tudo.

### Fábrica 3 · Controle de qualidade
- `video-use` — consertar trechos (cortes, silêncio, legenda) sem re-render completo.
- Virality Predictor da Higgsfield (`higgsfield-generate`, ver seção "Higgsfield").

### Conto · Produzir e revisar (qua/sáb)
- `video-making`, `kokoro-tts`; motor 2D da fábrica (`tools/render_part.py`).
- `video-use` para consertar trechos na revisão.
- Virality Predictor (seção "Higgsfield").

### Téo 3D · Produzir história
- `video-making` (base).
- `remotion-best-practices` — o motor 3D é Remotion + three.js: consulte a regra específica quando criar composição/efeito novo ou quando um render travar (não leia tudo).
- Virality Predictor (seção "Higgsfield").

### Téo Explica · Produzir (seg/sex)
- `video-making`, `remotion-best-practices` (como no Téo 3D).
- Pesquisa dos fatos: WebSearch/WebFetch (sem skill).
- Virality Predictor (seção "Higgsfield").

### Vlog do Prédio (segunda)
- `video-making`, `remotion-best-practices`.
- `video-use` para cortes finos e legendas sem novo render.
- Virality Predictor (seção "Higgsfield").

### Fechamento da noite (fiscalizar + comentários + insights)
- `agent-reach` — na INOVAÇÃO (4b): ler referências virais (legenda, comentários, transcrição) no Instagram/TikTok/YouTube.
- `content-strategy` — ao escrever "Recomendações para o próximo vídeo".
- Leitura de muitos comentários: ajudante haiku pelo `roteador-de-skills`.

### Pesquisa de sábado
- `agent-reach` (ler e transcrever vídeos), `rea-video` (destrinchar como foi feito), `content-strategy` (regras por categoria).
- `find-skills` — só para PROCURAR skills novas de vídeo e anotar em "Ideias para o dono" (nunca instalar).

### Téo 3D/Conto/Téo Explica · Publicar, Fábrica 1b · Em breve, Responder comentários, Dados do prédio
- Nenhuma skill de vídeo. Se uma dessas tarefas precisar PRODUZIR um vídeo na hora ("sempre resolva"), use a seção da tarefa de produção correspondente.

## Por tipo de vídeo (kits)
| Tipo | Skill | Quando |
|---|---|---|
| Civilização 2D, Conto, Parte final de série | motor 2D da fábrica + `kokoro-tts` | sempre |
| E se…? | motor `3d/` MODELO 2 (TEO_R6, como a Cidade Dividida) + `remotion-best-practices` | sempre (dono, 16/12/2026). Nunca `makeHuman` nem as cabeças brancas do `historias-3d-curtas` |
| Explicativo 2D | `kurzgesagt` (ciência, espaço, natureza) · `stick-figure` (dia a dia, corpo, dinheiro, história) · `explainroo` (como funciona, diagramas) · `minecraft` (construção de coisas quadradas) | alterne como já está no AGENTE.md |
| Explicativo com números, gráficos, física ou passo a passo de cálculo | `manim-video` | quando o tema for mais de conta/gráfico do que de objeto |
| Explicativo "por dentro de um objeto" | `lemo-opuscar`, estilo Exploded Teardown | quando o tema for desmontar um aparelho/objeto peça por peça |
| Especial (domingo 11:52) | `minecraft` · `low-poly` · `cartoon-3d-short` | alterne os três, sempre com o Téo (dono, 27/12/2026) |
| Téo 3D (Modelos 1 e 2), Téo Explica, Vlog | motor `3d/` + `remotion-best-practices` | sempre |
| Vídeos de blocos com o Téo | `minecraft` com o Téo em blocos | regra "Téo nos vídeos de blocos" do AGENTE.md |
| Análise de referência que o dono manda | `rea-video` (+ `agent-reach` para link) | sempre; virar regra geral, nunca copiar |
| Animação de textos/HUD nos kits HTML | `gsap-core` | sempre que houver texto animado |

Personagens dos kits novos (`historias-3d-curtas`, `cartoon-3d-short`, `lemo-opuscar`, `manim-video`) seguem a mesma regra dos kits já usados: bonecos desenhados pelo próprio kit SÓ nos formatos novos, visual do narrador registrado em estado.json > formatos > elenco na 1ª vez e repetido sempre igual. Vozes e música continuam as da fábrica (voz fixa do formato + piano do dono). Se um kit novo travar no 1º uso, volte para o kit padrão do formato e anote em "problemas".

## Higgsfield (Virality Predictor e geração por IA)
- VIRAL PREDICTOR INDEPENDENTE (dono, 15/12/2026: "pega a Viral Predictor, que ela não gasta muitos créditos e funciona"): skill `skills/viral-predictor/` (namanwtf/brand-marketing-team, SkillSpector 7/100 LOW). Vale em TODA revisão de vídeo (Téo 3D, Téo Explica, vlog, contos, 2D), junto com a Higgsfield quando ela estiver conectada e NO LUGAR dela quando não estiver. ATENÇÃO: o agent.py da skill é falso (a nota dele é o tamanho do texto, por isso não foi copiado); quem dá a nota é você, seguindo os fatores do config.yaml. Como usar:
  1. Monte o pacote do vídeo final: a 1ª frase falada, o texto grande da tela nos 3 primeiros segundos, a folha de quadros de 0,0 / 1,0 / 2,5 / 5 / 10 / 15 s (olhe com Read), duração, capa e 1ª linha da legenda.
  2. Dê 0–100 em cada fator do Instagram Reels (hook_strength, novelty_score, emotional_resonance, visual_appeal, timing_factor) e do TikTok (first_3_seconds, comment_potential, shareability, completion_rate_estimate; music_trend_fit = música do canal), com 1 linha de motivo cada, e a "viral_probability" final.
  3. CALIBRAÇÃO com resultados reais da conta (seja duro; na dúvida, nota menor): Trem/HUSS!/primeira-palavra (~1.500 views, fato pessoal na 1ª frase, Téo em 0,0 s) ≈ 80; Muralha com o Téo (1.329, fato chocante, 39 s) ≈ 75; contos e civilizações de uma parte (470–660) ≈ 55; Téo Explica elevador (114, abertura de aula, 144 s) e vlog de bastidores (122) ≈ 25; partes de série (~130) ≈ 30. Vídeo com mais de 60 s sem história ≤ 40.
  0. ANTES do roteiro, leia skills/viral-predictor/APRENDIZADOS.md e aplique (não repita erro que já deu nota baixa; use o que deu nota alta).
  4. viral_probability < 60 = refaça a abertura (e o que o fator mais fraco apontar) e dê a nota de novo; ainda < 50 depois de 1 refação = aprove a melhor versão e diga no resumo. Registre "viral_predictor": {viral_probability, fatores, fator_mais_fraco, refeito}. DEPOIS, atualize skills/viral-predictor/APRENDIZADOS.md (Registro + lição se a nota foi baixa ou alta), commit e push — é assim que a fábrica aprende e as notas baixas diminuem.
- Skills: `higgsfield-generate` (inclui o Virality Predictor), `higgsfield-faceless-video`, `higgsfield-video-explainer`, `higgsfield-youtube-thumbnail`, `higgsfield-soul-id`, `higgsfield-product-photoshoot`, `higgsfield-marketplace-cards`, `higgsfield-brandkit`, `higgsfield-websites` (verificadas com o SkillSpector em 13/12/2026; só valem depois que o dono salvar as skills E conectar a Higgsfield no Claude).
- VIRALITY PREDICTOR (pedido do dono, 23/11 e 13/12: "use antes de postar cada vídeo; se não der bom, faz novo"): se as ferramentas da Higgsfield estiverem disponíveis na sessão, mande os PRIMEIROS 15 s do vídeo final (o limite dele é 15 s) antes de aprovar. Registre em `"virality_predictor"`: nota viral, nota do gancho, retenção. Nota do gancho baixa = refaça a abertura; nota viral muito baixa = refaça o vídeo (no máximo 1 refação, depois aprove a melhor versão e diga no resumo). Se a Higgsfield não estiver conectada, use a nota viral própria da tarefa e escreva no resumo "Virality Predictor indisponível (Higgsfield não conectada)".
- Geração de vídeo/imagem por IA (Kling etc.) gasta créditos: só quando o dono pedir (ex.: tour do Airbnb). Nunca nas tarefas automáticas sem ordem dele.

## Jogos
- Jogo novo, melhoria, conserto ou teste: `fazer-jogo` (`skills/fazer-jogo/SKILL.md`), junto com `chefe-de-equipe`, `el-gato` e `ponytail`. Quando consultar cada guia: `EQUIPE.md`, seção 3d. (dono, 28/12/2026)
- Godot, Unity, Unreal e Roblox: seção do motor em `skills/fazer-jogo/motores.md`. (dono, 28/12/2026)
- Abra só o guia da etapa em `skills/fazer-jogo/guias/<nome>/GUIA.md`, antes de programar, no máximo 2 por etapa.

## Skills que NÃO entram na fábrica de vídeos (e por quê)
- `voicestudio` — precisa do programa aberto no computador do dono; as tarefas rodam na nuvem.
- `resemble-chatterbox` — clonagem de voz; as vozes dos personagens são travadas (Piper/Kokoro).
- `blender-film` — render realista pesado, sem placa de vídeo na nuvem.
- OpenArt (`openart:*`) — só para o canal em inglês "World in Stories", quando a OpenArt estiver conectada.
- Sites: `fazer-site`, `biblioteca-react-bits`, `biblioteca-magic-ui`, `biblioteca-threeui`, `refactoring-ui`, `top-design`, `microinteractions`, `gsap-scrolltrigger`, `web-design-guidelines`, `seo-audit`, `ai-seo` (usar quando o dono pedir site, inclusive o Prédio Claude e a página do link na bio).
- Negócio: `pricing` (quando for definir o preço do curso do link na bio).
- Outras: `ponytail` (código), `caveman`, `grill-me`, `skill-creator`, `docs`/`docx`/`pdf`/`pptx`/`xlsx` — só quando o dono pedir algo desse tipo.
