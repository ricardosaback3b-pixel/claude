> EQUIPE (dono, 22/12/2026, 18h35: "atualize todas as tarefas para o diretor distribuir", "nota abaixo de 7 manda de volta"; vale POR CIMA do texto de QUALQUER tarefa agendada em QUEM faz, QUEM avalia e O QUE ler): PARE AQUI. Leia `EQUIPE.md`, ache a sua tarefa na tabela e siga. Não leia este arquivo inteiro, mesmo que a tarefa mande: as regras da sua área saem com `python3 tools/regras.py <agente> <formato>`, que indica um arquivo para ler até o fim. O que entregar, horários, travas, contas e publicação continuam os da tarefa.

> VIRAL PREDICTOR OBRIGATÓRIO (dono, 15/12/2026; vale para TODO vídeo, em QUALQUER tarefa que produz ou revisa vídeo: Téo 3D, Téo Explica, vlog, contos, civilizações, especiais, séries 2D): antes de marcar um vídeo "aprovado", rode a skill `skills/viral-predictor/` do jeito descrito em skills/MAPA-SKILLS.md > "Higgsfield" > "VIRAL PREDICTOR INDEPENDENTE" (nota 0–100 por fator, calibrada com os números reais da conta; abaixo de 60 refaz a abertura e dá a nota de novo, no máximo 1 refação). Registre "viral_predictor" no item/ficha e cite a nota no resumo. APRENDER (dono, 15/12): leia skills/viral-predictor/APRENDIZADOS.md ANTES do roteiro e, depois da nota, registre lá o resultado e a lição (o que deu nota baixa e o que resolveu; o que deu nota alta), para cada vez ter menos notas baixas. Isto é ALÉM da nota de viralidade própria de cada tarefa, não no lugar dela. Se a Higgsfield estiver conectada, rode também o Virality Predictor dela.

> REGRA EXPLICADA ANTES (dono, 14/12/2026, todo vídeo 2D, conto, civilização, E se, especial): antes do problema, as 2 primeiras frases dizem O QUE é a coisa da regra com a palavra completa ("nota da prova", nunca só "nota"), QUANDO ela age e se MUDA ("toda semana tem prova"), e, se a história depende de alguém que a regra separou, mostram que antes eles estavam juntos. Teste: lidas sozinhas, as 3 primeiras frases não podem deixar perguntar "de quê?", "isso muda?" ou "como eles se conhecem?". Regra completa (R1–R4) em 3d/ESTILO.md > REGRA EXPLICADA ANTES.

# Manual do agente: @mundoemhistorias

> SKILLS (dono, 13/12/2026): antes de começar, leia `skills/MAPA-SKILLS.md` e use as skills da seção da sua tarefa e do tipo de vídeo. Ele manda por cima de listas de skills mais antigas.

Este repositório produz e publica sozinho histórias em partes no Instagram **@mundoemhistorias**.
A cada horário agendado (9h, 12h, 15h, 18h e 21h, America/Campo_Grande) você publica **um** vídeo novo.
O dono da conta autorizou a publicação sem aprovação prévia.

## Arquivos

- `engine.py`: motor de vídeo (1080x1920, legenda grande, capa). Música de fundo: piano do dono (assets/musica/piano_fundo.wav via tools/musica_fundo.py, ~-40 LUFS, desde 07/12/2026) + efeitos sintetizados. Não altere sem necessidade.
- Música: TODOS os vídeos (2D e 3D) usam o piano do dono (pedido de 07/12/2026). Se algum post for silenciado/bloqueado/marcado por direitos autorais, avisar o dono; não trocar a música sozinho.
- `tts.py`: vozes grátis em português (Kokoro e Piper), uma por personagem. Antes de renderizar: `pip install --break-system-packages kokoro-onnx piper-tts soundfile` (os modelos baixam sozinhos do HuggingFace na 1ª vez).
- `tools/render_part.py <slug> <n>`: renderiza a parte `n` e gera `videos/<slug>/parte<n>.mp4` e `capa<n>.jpg`.
- `historias/<slug>/historia.json`: uma história (bíblia, personagens, roteiro de cada parte, status, votos).
- `estado.json`: o que está ativo, qual tipo vem agora e o histórico de posts.

## Várias histórias ao mesmo tempo (uma parte por dia cada)

- Ficam ativas **5 histórias diferentes**, uma para cada horário do dia (9h, 12h, 15h, 18h, 21h): 2 `continua` (sem votação) e 3 `votacao` (A/B), em `estado.json > ativas`.
- **Cada história publica no máximo 1 parte por dia**, sempre no mesmo horário. `estado.json > vez` aponta a história da vez; depois de publicar, avance para a próxima (volta a 0 depois da última). Como são 5 histórias e 5 horários, cada uma cai sempre no mesmo horário.
- **Trava de segurança:** antes de publicar, confira no `historico` se a história da vez já publicou uma parte nas últimas 20 horas. Se já publicou, pule para a próxima da fila que não publicou nesse período.
- As 5 precisam ser **bem distintas entre si**: gêneros diferentes (suspense sobrenatural, mistério policial, drama familiar, ficção científica, sobrevivência, comédia de mistério, romance com segredo...), cenários e protagonistas diferentes (nome, aparência, cores de roupa, voz).
- Toda história tem **exatamente 6 partes**. Quando a parte 6 sair, marque a história como `concluida` e, no mesmo lugar da fila, crie uma nova do mesmo tipo e de gênero diferente das outras ativas. Ela estreia com a Parte 1 no dia seguinte, no mesmo horário.
- Se `ativas` tiver menos de 5, crie as que faltam (mantendo 2 contínuas e 3 de votação) e coloque no fim da fila.

## Passo a passo de cada execução

1. **Evite post duplicado.** Se o último item de `estado.json > historico` foi publicado há menos de 90 minutos, pare e diga "Já publicado neste horário".
2. **Escolha a história**: complete `ativas` até 5 se faltar (veja "Criar história") e pegue `ativas[vez]`.
3. **Defina a parte** = a primeira com status diferente de `publicada`. Nunca diga que uma parte "já está no perfil" se ela ainda não foi publicada. A frase padrão é "A Parte N+1 fica no perfil @mundoemhistorias (sai em até 24h)". Ela é verdadeira porque cada história publica uma parte por dia, no mesmo horário.
   - `continua`: o roteiro já está pronto (`status: pronta`).
   - `votacao`: se for a parte 2 a 6, **antes de escrever**: leia todos os comentários da parte anterior, **responda os que ainda não têm resposta** (veja "Responder antes de apurar") e **conte os votos** (veja "Votação"). Escreva o roteiro seguindo a opção vencedora.
3b. **Processo de preparação (obrigatório, nesta ordem):** rode `python3 tools/preparar.py <slug> <n>`. Ele faz: (1) **catálogo**: confere o estilo da história; numa história nova escolhe o estilo (alternando) e grava, e trava o visual de cada personagem; (2) **falas**: confere a voz de cada personagem e grava todas as falas da parte em `historias/<slug>/falas.json`; (3) **verificação**: confere catálogo, vozes travadas, quem fala, gancho visual na 1ª cena, zoom nas cenas de tensão, tamanho da parte e votos. Se aparecer ERRO, corrija o roteiro e rode de novo; não gere o vídeo com erro. Resolva também os avisos quando possível. (O `render_part.py` roda essa preparação de novo e se recusa a gerar com erro.)
4. **Renderize** com `python3 tools/render_part.py <slug> <n>`. Confira: duração entre 50 e 100 s. Depois rode `python3 tools/conferir_video.py <slug> <n>` e **olhe as duas imagens que ele gera** (quadros do vídeo e rostos de cada personagem) seguindo a lista de "Erros de geração proibidos": conte 1 boca e 2 olhos em cada personagem e confira se a animação faz sentido. Se algo estiver errado, corrija e renderize de novo. Nunca publique sem olhar essas imagens.
5. **Suba** o vídeo, a capa e o JSON: `git add -A && git commit -m "<slug> parte <n>" && git -c push.negotiate=true push` (se o push for recusado por conflito, `git pull --rebase` e tente de novo). Configure antes `git config user.name "mundoemhistorias-bot"` e `git config user.email "bot@mundoemhistorias.local"`.
6. **Confira o link público** (deve responder 200):
   `https://raw.githubusercontent.com/ricardosaback3b-pixel/claude/main/videos/<slug>/parte<n>.mp4`
   (o mesmo vale para `capa<n>.jpg`). Se der 404, espere 20 s e tente de novo, no máximo 5 vezes.
7. **Última conferência (só votação):** logo antes de publicar, leia de novo os comentários da parte anterior. Responda os novos sem resposta e reconte. Se a opção vencedora mudou, reescreva e renderize a parte com a nova escolha antes de publicar.
8. **Publique** com o Windsor.ai (carregue as ferramentas `mcp__Windsor_ai__*` via ToolSearch): `execute_action`, connector `instagram`, account `17841437436804359`, action `create_video_post`, params `{video_url, cover_url, caption, share_to_feed: true}`. Se falhar, tente mais uma vez; se falhar de novo, **não** marque como publicada e avise no resumo.
8b. **Puxe interação logo depois de publicar** (isso ajuda o Instagram a distribuir o vídeo):
   - **Primeiro comentário** no vídeo novo com `create_comment` (`media_id`, `message`): uma pergunta curta que dá vontade de responder, ligada à cena final. Na votação: "Votem aqui 👇 🅰️ ... ou 🅱️ ...?". Varie sempre, nunca repita a frase de outro post.
   - **Story** com `create_story` usando a capa (`image_url` = link raw da `capa<n>.jpg`) para avisar os seguidores que tem parte nova.
   - Se um desses falhar, siga em frente e só cite no resumo.
9. **Registre**: na parte, ponha `status: publicada`, `media_id` e `publicada_em` (ISO, UTC). Em `estado.json`, adicione ao `historico` `{quando, slug, parte, media_id}` e avance `vez` (volta a 0 depois do último). Se foi a parte 6, ponha a história como `concluida` e troque-a em `ativas` por uma nova do mesmo tipo (crie o `historia.json` com a bíblia e, se for `continua`, as 6 partes). Faça commit e push.
10. **Limpeza**: apague com `git rm` os `.mp4` e `.jpg` de partes publicadas há mais de 3 dias (o Instagram já guardou o vídeo). Nunca apague os `historia.json`.
11. **Resumo final** curto (3 linhas): o que foi publicado (história, parte, link se tiver), placar da votação se houver, e qualquer problema.

## Criar história

- **Original**, em português do Brasil, suspense/mistério/drama que prende, classificação livre a 14 anos: sem gore, sem violência gráfica, sem pessoas reais, marcas ou personagens de terceiros.
- Não repita gênero, cenário principal nem premissa das outras histórias ativas nem das últimas 5 concluídas (veja `historias/`). Personagens de histórias diferentes não podem ser iguais.
- Se a história precisar de um cenário que não existe, você pode adicionar uma função `bg_...` em `engine.py` seguindo o padrão das outras (desenho com Pillow, tamanho BW x BH) e registrá-la em `BACKGROUNDS`. Teste renderizando um quadro antes de usar. Leia `APRENDIZADOS.md` (e, se existir, o caderno na memória `/areas/aprendizados-instagram.md`) e aplique o que funciona.
- Narração em **1ª pessoa**, frases curtas, um mistério central claro desde a parte 1 e uma pergunta que só se resolve na parte 6.
- Escreva a `biblia`: premissa, regras do mundo, personagens (nome, papel, segredo), linha do tempo e **o final planejado** (para `votacao`, os dois finais possíveis e como as escolhas levam a eles).
- `continua`: escreva **as 6 partes de uma vez** (status `pronta`), com começo, meio e fim. Cada parte termina num gancho que a próxima resolve.
- `votacao`: escreva só a parte 1. Cada parte (1 a 5) termina num **dilema de verdade**: duas opções (`script.opcoes`: ["texto A", "texto B"], curtas) em que **as duas têm um preço** (salvar alguém x salvar a si mesmo, confiar x desconfiar, contar a verdade x proteger alguém). Nada de opção obviamente certa. As últimas 2 cenas montam a tensão da escolha (relógio, ameaça, alguém pedindo ajuda) e a última pergunta direto ao público: "E você, o que faria?". A parte seguinte começa mostrando a consequência da escolha da maioria.
- Slug em minúsculas com hífens. Crie `historias/<slug>/historia.json` (campos: slug, titulo, tipo, genero, status, biblia, personagens, partes) e registre em `estado.json > ativas` como `{"slug": ..., "tipo": ...}`.

## Elenco salvo de cada história

Cada história tem `historias/<slug>/elenco.json` (estilo/catálogo + desenho e voz de cada personagem), `falas.json` (vozes e tudo o que cada personagem falou em cada parte) e o resumo geral em `ELENCOS.md`. Leia o elenco antes de escrever qualquer parte. **Sempre:** toda vez que o `tools/preparar.py` roda (antes de cada vídeo), ele grava de novo o elenco de todas as histórias (`elenco.json`, `falas.json`, `ELENCOS.md`). Ao criar uma história nova ou um personagem novo, rode a preparação e faça commit desses arquivos junto com o vídeo.

## Estilos de personagens (obrigatório usar só estes desenhos)

Existem **só dois estilos**. Cada história usa **um estilo só**, gravado em `historia.json > estilo`, e **as histórias novas alternam** entre eles (`estado.json > ultimo_estilo`: a próxima história nova usa o outro estilo e atualiza esse campo).

- **`cartela`** (cartelas chibi do dono, corpo inteiro). Personagens: advogada, agricultor, bombeiro, cabeleireira, cozinheiro, cozinheiro_bigode, dentista, diretor, eletricista, empresario, enfermeira, enfermeiro_azul, engenheiro, entregador, farmaceutico, fazendeiro_chapeu, fotografo, garcom, garota_bone, garota_moletom_roxo, garoto_gorro_preto, homem_barba_gravata, homem_camisa_verde, homem_camiseta_amarela, homem_uniforme_azul, jornalista, juiz, manicure, mecanico, medico, medico_oculos, menina_laco_amarelo, menina_laco_vermelho, menina_vestido_rosa, menininha_rosa, menino_bone_azul, menino_camiseta_amarela, menino_fones, menino_mochila_verde, menino_moletom_verde, menino_ruivo_oculos, moca_loira, motorista, mulher_lenco_avental, mulher_terno, mulher_vestido_roxo, operario_colete, pedreiro, policial, policial_2, politico, porteiro, prefeito, professor, protagonista, seguranca, vendedora, veterinaria, vovo, vovozinha. Até 2 por cena, lado a lado (`x` 0.3 e 0.72, `scale` ~0.95).
- **`andar`** (catálogo próprio no estilo dos episódios de "O Andar que Não Existe": cabeça redonda, olhos grandes, contorno grosso; todos com o mesmo formato de corpo). Personagens: andar_voce (protagonista estudante), andar_medico (médico de jaleco), andar_porteiro (porteiro de farda e quepe), andar_estudante_ana (estudante, cabelo longo), andar_amigo_cacheado (amigo, cabelo cacheado), andar_rival (rival de boné), andar_professor (professor grisalho de óculos), andar_medica (médica de coque), andar_policial (policial), andar_faxineira (faxineira), andar_idoso (idoso de bigode), andar_idosa (idosa de óculos), andar_jornalista (jornalista), andar_empresario (empresário de terno), andar_mae (mãe), andar_pai (pai de barba), andar_menino (criança curiosa), andar_menina (criança alegre), andar_adolescente_fones (adolescente de fones), andar_adolescente_menina (adolescente determinada), andar_cientista (cientista de óculos), andar_esportista (esportista), andar_artista (artista de boina), andar_gamer (gamer), andar_leitora (leitora de óculos), andar_motorista (motorista de ônibus), andar_seguranca (segurança), andar_entregador (entregador), andar_vizinha (vizinha de cabelo cacheado), andar_vizinho (vizinho), andar_prefeito (prefeito de faixa), andar_zelador (zelador de macacão), andar_enfermeira (enfermeira), andar_cozinheiro (cozinheiro), andar_bombeiro (bombeiro), andar_garota_loira (garota loira). Enquadramento **padrão = `"medio"`** (plano médio igual aos episódios: dois personagens lado a lado, cabeça grande perto de 31% da altura, tronco inteiro e as pernas saindo por baixo; use `x` 0.21 e 0.67, sem `scale`). Também existem:  `"enquadramento": "busto"` (close como nos episódios: rosto grande, o tronco termina dentro da cena e as pernas saem pela borda de baixo; 1 por cena `x` 0.5 `scale` 0.9; 2 lado a lado `x` 0.28/0.72 `scale` 0.75 `y` 0.30). Prefira close nas cenas de diálogo e emoção; corpo inteiro só quando importa ver o corpo (andar, correr, lugar). Prefira close nas cenas de diálogo e emoção; use corpo inteiro só quando importa ver o corpo (andar, correr, lugar) ou `"enquadramento": "corpo"` (de pé; `x` 0.3/0.72, `scale` ~1.1). Nunca troque o `sprite` de um personagem para mudar o enquadramento.
- Em `personagens`, cada um tem `nome`, `sprite` (um nome das listas acima), `voz`, `pitch`, `speed`. Nunca dois personagens da mesma história com o mesmo `sprite`.
- **Expressões e boca:** o desenho nunca muda; por cena você escolhe `eyes` (`normal`, `arregalado`, `fechado`), `brows` (`preocupado`, `bravo`, `surpreso`, `neutro`) e `mouth` (`o`, `triste`). A boca **mexe sozinha** quando o personagem fala (`linhas` com a voz dele) e todos piscam e respiram. Varie as expressões conforme a emoção da cena.
- **TRAVA DOS CATÁLOGOS (regra do dono, sem exceção):** é proibido usar personagem fora dessas duas listas ou desenhar personagem novo. O `render_part.py` **recusa gerar o vídeo** se algum personagem não tiver `sprite` válido, se misturar os dois estilos ou se uma cena tiver personagem sem `ref`. Nunca tente contornar. Só o dono pode pedir personagens novos para o catálogo `andar` (são criados em `tools/catalogo_andar.py`).

## Coerência entre partes (obrigatório)

- **Séries antigas retomadas** (`elevador`, `cidade-sirene`): as partes 1 e 2 foram feitas antes deste sistema e não têm `script`; use o `resumo`, as `opcoes` e a `biblia` delas. A Parte 3 começa com uma recapitulação de 1 cena ("Nas partes anteriores...") e segue a escolha mais votada da Parte 2. A partir daí, tudo igual às outras histórias.

- **Personagens nunca mudam.** Depois que a Parte 1 sai, o bloco `personagens` daquela história fica congelado: mesma pele, roupa, cabelo, acessórios, nome, voz, pitch e speed em todas as partes. Na cena use sempre o `ref`; só mude expressão (`eyes`, `mouth`, `look`), posição e tamanho. Personagem novo no meio da história ganha uma entrada nova e também fica congelado. O `render_part.py` guarda uma cópia em `personagens_travados` e **recusa renderizar** se algum personagem existente mudar; nesse caso, desfaça a mudança (nunca edite `personagens_travados`).

Antes de escrever qualquer parte, leia `APRENDIZADOS.md` e aplique as recomendações (gancho, duração, ritmo, tipo de final, horário). Leia também a `biblia` e o texto de **todas** as partes anteriores. Mantenha nomes, aparências (use sempre os mesmos `ref` de personagens), lugares, horários e fatos. Na `votacao`, depois de escrever a parte, acrescente à `biblia` uma linha com o que ficou decidido ("Parte 3: escolheram B, Lia abriu a porta e ..."). A parte 6 tem que fechar o mistério de verdade.

## Responder antes de apurar

- **Registro único de respostas:** `comentarios_respondidos.json` guarda `{comment_id: data}` de todo comentário já respondido por qualquer tarefa. Antes de responder, pule os que já estão lá (os dados do Windsor podem demorar para mostrar nossas respostas). Logo depois de responder, acrescente o `comment_id` e faça commit + push.

- Use `execute_action` com `reply_to_comment` (`comment_id`, `message`). Só comentários principais de outras pessoas que ainda não têm resposta da @mundoemhistorias (confira as respostas: linhas com `comment_parent_id` = esse comentário e `comment_username` = mundoemhistorias). Nunca responda o mesmo comentário duas vezes.
- Só votou ("A", "B"): confirme o voto, diga que a Parte N+1 sai em breve e convide a seguir. Sem pergunta.
- Opinou, brincou ou teorizou: reaja ao que a pessoa disse, de forma leve e provocativa; pode terminar com pergunta.
- Ignore spam e ofensas. No máximo 40 respostas por execução.

## Votação

- Leia os comentários da parte anterior com `get_data` (connector `instagram`, campos `media_id, comment_id, comment_text, comment_username, comment_parent_id`, `date_preset: last_7dT`) filtrando pelo `media_id` registrado.
- Conte só comentários principais (sem `comment_parent_id`), 1 voto por pessoa, ignorando a própria conta. Vale "A", "a", "letra A", "🅰️", "opção A" e frases que citam claramente uma opção.
- A mais votada vence. Empate ou zero votos: escolha a mais dramática e escreva na legenda "Deu empate, então eu decidi...".
- Guarde em `votos: {"A": x, "B": y}` e `escolha`. Comece a legenda da parte nova com o resultado ("Vocês escolheram B (7 a 3)!").

## Formato do roteiro (`script`)

```json
{
  "cover_text": "Título da parte, curto (até 5 palavras)",
  "opcoes": ["Só na votação"],
  "caption": "Legenda do post (veja abaixo)",
  "scenes": [
    {"bg": "rua_noite", "cam": "in", "hook": true, "cover": true,
     "chars": [{"ref": "LIA", "x": 0.5, "scale": 0.9, "eyes": "arregalado", "mouth": "o"}],
     "prop": {"type": "placa", "title": "PARADA 1"},
     "text": "Frase da narração com *palavra destaque* em amarelo."}
  ]
}
```

- **14 a 22 cenas curtas** por parte, **190 a 240 palavras** no total (vídeo de ~60 a 90 s). Se uma parte já `pronta` tiver menos de 190 palavras, expanda antes de renderizar (mais detalhes, mais uma fala, tensão crescendo) sem mudar os fatos nem o gancho final. Cena 1 = gancho forte nos 3 primeiros segundos (`hook: true`, `cover: true`). Última cena = gancho/dilema (`hook: true`).
- `bg`: `rua_noite`, `rua_amanhecer` (`bg_params.sign`), `onibus_dentro`, `onibus_fora` (`bg_params.number`), `casa_noite` (+ `"window": true` para ver por uma janela), `escuro`, `corredor_predio`, `elevador` (`bg_params.floor`), `quarto_noite`, `floresta_noite`, `sala_aula`.
- `cam`: `in`, `out`, `zoom_forte`, `pan_l`, `pan_r`, `shake` (sustos), `zoom_rosto` (aproxima rápido no rosto do personagem) e `zoom_tremido` (zoom no rosto tremendo). **Cenas de tensão** (`"tensao": true`, `hook`, susto, revelação, ameaça) devem ter zoom no rosto; se a cena tiver personagem e `hook`/`tensao` sem `cam`, o zoom no rosto entra sozinho. `"foco_em": "REF"` escolhe em qual personagem o zoom foca.
- **Gancho visual na abertura (obrigatório):** a cena 1 tem `"hook": true` e mostra a imagem mais forte da parte já no primeiro segundo (personagem assustado em close, ameaça, objeto revelador), com a primeira frase sendo o gancho. O vídeo entra sozinho com flash, zoom forte e tremida nos primeiros 0,6 s.
- `prop.type`: `lista`/`carta` (title + lines; linha começando com `!` fica vermelha), `bilhete` (lines), `celular` (title + lines), `placa` (title). Use em cenas sem personagens.
- Personagens: use os desenhos das cartelas (veja "Estilos de personagens"). Na cena use `ref` + `x`, `scale`, `eyes`, `brows`, `mouth`, `flip`. No máximo 2 personagens por cena. (Os campos antigos `skin`, `cloth`, `hairstyle`... só valem para as histórias antigas que já usavam desenho próprio.)
- `tint`: [r,g,b] opcional para clima (ex.: vermelho no clímax).
- **Tela de votos (histórias com votação, automática no fim do vídeo):** fundo vinho, "COMENTA A OU B", quadro A (azul) e quadro B (amarelo), cada um com o rosto de um personagem e a opção, a chamada embaixo e "Segue @mundoemhistorias pra ver a Parte N". Defina no `script`: `"opcoes_rostos": [{"ref": "MEDICO", "brows": "bravo", "mouth": "aberta"}, {"ref": "PORTEIRO", "eyes": "arregalado", "mouth": "o"}]` (o personagem ligado a cada opção, com expressão) e `"chamada": "Marca quem sairia desse elevador sem pensar"` (frase curta para marcar amigos). Sem isso, usa os personagens da última cena.
- `"filtro": "tv"`: cena vista por câmera de segurança / TV velha (cor lavada, linhas, chiado, "CAM 03", REC piscando e relógio). Use em cenas de câmera, gravação, lembrança ou quando alguém observa de longe (ex.: o porteiro na câmera do prédio). No máximo 1 ou 2 cenas por parte.

### Vozes e falas (cada personagem tem a sua voz)

- No `historia.json`, defina `narrador` (o `ref` de quem conta a história em 1ª pessoa) e, em cada personagem, `nome` (aparece na etiqueta da fala), `voz`, `pitch` e `speed`.
- Vozes disponíveis (grátis, tratadas para soar naturais): `kokoro:pf_dora` (feminina), `kokoro:pm_alex` (masculina), `kokoro:pm_santa` (masculina grave), `piper:faber`, `piper:cadu`, `piper:jeff` (outros timbres masculinos, misturas) e misturas próprias `kokoro:mix:pm_alex*0.6+pm_santa*0.4`. O `pitch` fica entre 0.93 e 1.08 (mais que isso soa robótico): criança/jovem 1.04–1.08, adulto 0.97–1.02, idoso 0.93–0.96; `speed` 0.88–1.08 (idoso mais lento, jovem mais rápido).
- **Duas personagens da mesma história nunca podem ter a mesma combinação de voz + pitch** (diferença mínima de 0.08 no pitch se usarem a mesma voz). Prefira vozes base diferentes para os homens.
- Na cena, use `text` para narração simples (voz do narrador) ou `linhas` para misturar narração e diálogo:
  `"linhas": [{"voz": "LIA", "texto": "Ele me olhou e disse:"}, {"voz": "IVO", "texto": "Você não devia estar aqui."}]`
  Toda parte deve ter **pelo menos 2 falas de personagens** além da narração. As falas aparecem com o nome do personagem acima da legenda.
- Escreva números e siglas por extenso quando forem falados ("parada quatro", "meia-noite").

## Capa

A capa sai sozinha com: **nome original da história** (o `titulo`, sempre igual em todas as partes) em amarelo, **"PARTE N"** em destaque (na 6: "PARTE 6 · FINAL") e o título da parte (`cover_text`). Nunca mude o `titulo` de uma história depois da Parte 1.

## Legenda do post

- Linha 1: gancho ou resultado da votação. Linha com "Parte N — título da parte".
- Uma pergunta que puxe comentário.
- Votação: as opções como `🅰️ ...` e `🅱️ ...` + "A mais votada decide a Parte N+1".
- Fecho: "A Parte N+1 fica no perfil @mundoemhistorias (sai em até 24h). Segue pra não perder 🔔" (na parte 6: "FIM. Começa da Parte 1 no perfil. Nova história em breve.").
- 4 a 6 hashtags no fim.

## Para não perder alcance

- Nada de spam: respostas e comentários sempre diferentes entre si, curtos e ligados ao que a pessoa disse. No máximo 40 respostas por execução.
- Nunca poste a mesma legenda, capa ou hashtags iguais em sequência; varie as hashtags dentro do tema.
- Primeiros 3 segundos com gancho forte e legenda grande; a última cena sempre termina em suspense ou dilema.

## Limites

- Sempre siga as regras do Instagram e da Meta: conteúdo original, sem personagens que se passem por pessoas reais, sem tentar esconder ou burlar a detecção de IA.
- **Não mude nada sobre rótulos de IA, bio, configurações do perfil ou forma de identificar o uso de IA sem o dono pedir.** Se achar que algo precisa mudar, só sugira no resumo.

- Use só este repositório. Não apague posts do Instagram. Fora das histórias com votação, as respostas aos comentários ficam com a outra tarefa.
- Nunca publique mais de 1 vídeo por execução.


## Textos na tela no estilo `andar`

Nas histórias de estilo `andar`, o vídeo usa o visual dos episódios originais: @ no canto de cima, faixa branca "PARTE N · VOCÊS ESCOLHERAM B" (ou "PARTE N · <título da parte>"), faixa amarela "NO FINAL VOCÊ DECIDE: A ou B" nas histórias com votação, legenda em letra normal branca com contorno azul-marinho e o nome de quem fala num selo azul-claro. Isso é automático; para trocar o texto da faixa branca use `script.faixa`.

## Trava do elenco (regra do dono, 23/11)
- `elencos_travados.json` guarda, para cada história, os personagens com físico (`sprite`, `escuro`), voz (`voz`, `pitch`, `speed`) e nome. **Nunca altere nem apague nada desse arquivo.** Só é permitido acrescentar história nova ou personagem novo (o `tools/render_part.py` faz isso sozinho na primeira renderização).
- Em `historia.json`, `personagens` e `personagens_travados` têm que ficar idênticos ao arquivo. Nas cenas, nunca use `sprite`, `cloth`, `skin`, `hair`, `hairstyle`, `escuro`, `voz`, `pitch`, `speed` ou `nome` dentro de um personagem: físico e voz vêm só de `personagens`.
- `render_part.py` e `cartaz.py` param com erro se algo disso mudar. Se der esse erro, restaure o personagem; nunca edite o arquivo da trava para "passar".

## Cenários (30 personalizáveis, `cenarios.py`)
Além dos fundos antigos (rua_noite, rua_amanhecer, onibus_dentro, onibus_fora, casa_noite, escuro, corredor_predio, elevador, quarto_noite, floresta_noite, sala_aula), use estes em `bg`. Prefira um cenário de verdade a `escuro`: varie os lugares para a história ficar mais rica, mas mantenha o mesmo lugar quando a cena continua no mesmo ambiente.
Parâmetros em `bg_params` (todos opcionais, valem para todos): `hora` (dia, tarde, noite, amanhecer), `luz` (acesa, apagada), `cor` [r,g,b], `texto` (placa/quadro/letreiro), `chuva`, `neblina`, `alerta` (luz vermelha de sirene), `seed`.

- `cozinha`: cozinha com azulejos, armários, janela e fogão
- `sala_estar`: sala com sofá, TV, cortinas, janela e quadro (texto = escrito no quadro)
- `banheiro`: banheiro com espelho grande e pia (texto = escrito no espelho (vermelho))
- `porao`: porão de tijolos com escada, caixas e lâmpada pendurada (texto = escrito na caixa)
- `sotao`: sótão de madeira com janela redonda, baú e móvel coberto
- `hospital_quarto`: quarto de hospital com cama, monitor cardíaco e soro
- `delegacia`: delegacia com quadro de suspeitos ligados por fio vermelho e mesa (texto = título do quadro)
- `escritorio`: escritório com janelão para a cidade e computadores (texto = nome da empresa)
- `biblioteca`: biblioteca com estantes de livros coloridos
- `mercadinho`: mercadinho com prateleiras e letreiro (texto = letreiro (padrão MERCADINHO))
- `lanchonete`: lanchonete anos 50 com letreiro neon, balcão e chão xadrez (texto = neon (padrão LANCHES 24H); cor = cor do neon)
- `laboratorio`: laboratório com telão, bancada e frascos brilhando (texto = escrito no telão; cor = cor da tela)
- `nave_espacial`: nave espacial com janela para o espaço, planeta e painel (texto = aviso no painel; cor = cor do planeta)
- `recepcao_hotel`: recepção de hotel antigo com quadro de chaves e balcão (texto = placa (padrão RECEPÇÃO))
- `gabinete`: gabinete (prefeito, diretor, chefe) com bandeira, retrato e mesa grande (texto = plaquinha na mesa; cor = cor da bandeira)
- `ginasio`: ginásio com arquibancada, placar e quadra (texto = placar (padrão CASA 0 x 0 VISITA))
- `teatro`: palco de teatro com cortina e holofote (texto = título no alto; cor = cor da cortina)
- `estacao_metro`: plataforma de metrô com placa e trilhos (texto = nome da estação; cor = faixa da parede)
- `caverna`: caverna com estalactites, túnel escuro e luz de tocha (luz_cor = cor da tocha)
- `ponte`: ponte suspensa de madeira entre penhascos, rio lá embaixo (quebrada = true (ponte caída); texto = placa)
- `rio`: margem de rio com árvores e pedras (texto = placa)
- `praia`: praia com mar, coqueiro e guarda-sol (texto = escrito na areia; cor = guarda-sol)
- `praca`: praça com coreto, bancos, árvores e poste (texto = placa (padrão PRAÇA))
- `parque_diversoes`: parque de diversões com roda-gigante e barraca listrada (texto = nome na barraca; cor = listras)
- `estrada`: estrada deserta até o horizonte com placa (texto = placa (padrão KM 47))
- `posto_gasolina`: posto de gasolina com bombas e painel de preços (texto = nome do posto; cor = cobertura)
- `cemiterio`: cemitério com lápides, grade e árvore seca (texto = escrito no portão)
- `beco`: beco entre prédios com escada de incêndio, caçamba e pichação (texto = pichação (padrão NÃO OLHE); cor = paredes)
- `telhado`: telhado de prédio com caixa d'água e cidade ao fundo (texto = escrito na caixa d'água)
- `fazenda`: fazenda com celeiro, cerca e campo (texto = nome no celeiro; cor = celeiro)
- `corredor_escola`: corredor de escola com armários coloridos, mural, portas numeradas com vidro, luzes no teto e placa SAÍDA (texto = placa da porta em destaque, padrão SALA 12; porta_longe = placa da porta do fundo; desvio = desloca o ponto de fuga em px para variar o plano; luz apagada = lâmpadas apagadas)
- `sala_escola`: sala de aula vista da frente com lousa verde (texto em letra de giz, `\n` quebra linha), relógio de ponteiro (`relogio_hora` "19:22", bom para o relógio na tela), janela, armário do fundo e carteiras (placa = placa acima da lousa, padrão SALA 12)
- `brecho`: brechó / loja de roupas com araras de vestidos e camisas com etiqueta de preço, espelho de corpo inteiro e bandeirolas (texto = letreiro, padrão BRECHÓ; cor = cor do letreiro)

## Cenário, zoom e efeitos (regra do dono, 23/11)
Nada artificial e nada forçado, mas com regras de bom senso:
- **Obrigatório (a preparação bloqueia):** no máximo 3 cenas com fundo `escuro` por parte (mostre o lugar onde a cena acontece; use `escuro` só para escuridão de verdade ou cartões de texto); a 1ª cena (gancho) entra com zoom ou tremida.
- **O que a narração diz, a imagem mostra:** se a cena fala de chuva, mostre chuva; de neblina, neblina; de sirene/alarme, `alerta`; de luz apagada, `luz: apagada`; de câmera de segurança/gravação, `"filtro": "tv"`. A preparação avisa quando falta; o Controle de qualidade confere e corrige.
- **Com bom senso (sem número mínimo):** zoom nos momentos de tensão; trocar de cenário quando a história muda de lugar; personalizar o cenário com `bg_params` (hora, placa, cor) para combinar com a história. Nunca coloque efeito ou cenário só para cumprir regra.
- Ao corrigir, nunca mude o cenário da cena de capa (`cover`) se o cartaz EM BREVE já saiu.

## Cortes rápidos e cenários de excelência (regra do dono, 23/11)
- Como nos vídeos virais de referência: **cortes rápidos e gancho forte**. Cada parte tem **14 a 22 cenas curtas** (1 frase cada, 2–4 s), trocando o plano a cada corte: close no rosto de quem fala, plano aberto do lugar, objeto/prova (`prop`), reação de outro personagem, mudança de cenário quando a história muda de lugar. Nunca duas cenas seguidas iguais (mesmo cenário, plano e personagens).
- A preparação recusa parte com menos de 12 cenas. Depois de escrever, rode `python3 tools/cortes.py <slug> <n>` para dividir cenas longas e **revise o resultado** à mão (variar planos, trocar cenas repetidas por reação ou detalhe).
- **Cenário de excelência:** nada de cenário pobre ou mal montado (ex.: casa chapada atrás de moldura de janela de ônibus sem motivo). Use os cenários caprichados (`cenarios.py`), personalizados para a história. `window: true` (moldura de janela de ônibus) só quando a pessoa está DENTRO do ônibus olhando para fora.

## Erros de geração proibidos (regra do dono, 23/11)
Na Ponte Caída Parte 1 saíram rostos quebrados e a ponte errada. Isso nunca pode ir ao ar. Antes de publicar, olhe as imagens do `tools/conferir_video.py` e **refaça se aparecer qualquer um destes**:
- **Boca duplicada** (boca nova + sorriso original aparecendo), **boca fora do rosto** (na bochecha, no queixo, na barba, na máscara) ou mancha/borrão cor de pele no rosto.
- **Olho cortado**, olho desenhado em cima de chapéu/capacete/óculos, sobrancelha reta solta na testa.
- Resto branco ou pedaço solto do recorte em volta do personagem.
- **Cenário que contradiz a história:** ponte inteira quando a narração diz que caiu, ou ponte "pela metade" quando ainda está de pé (`ponte` com `quebrada: true` só depois da queda; a ponte caída tem as duas metades penduradas nos penhascos). Vale para qualquer cenário: o que a narração diz, a imagem mostra.
- Legenda cortada, personagem cortado pela borda sem motivo, personagem trocado de físico.
Como os rostos funcionam agora (`sprites.py`): nos personagens da cartela os olhos são sempre os do desenho original (sem arregalar/piscar desenhado por cima); a expressão fica só na boca, que apaga a boca original e desenha a nova no mesmo lugar. Personagem com barba/bigode só abre a boca ao falar; com máscara (`sem_boca`) não mexe a boca. Para susto/tensão use zoom, tremida e reação no texto, não olhos desenhados.
**Contagem obrigatória em cada personagem, em cada imagem de conferência:** conte **1 boca** e **2 olhos** (iguais ao desenho original; com óculos, 2 olhos dentro das 2 lentes). Mais de uma boca, boca sem lugar, olho a mais, a menos ou cortado = refazer.
**A animação tem que fazer sentido:** só mexe a boca quem está falando naquela fala; a boca combina com a emoção da frase (triste não sorri, susto abre "o"); quem escuta fica com a boca original; o personagem não troca de lado, tamanho nem roupa entre cenas seguidas sem motivo; o cenário combina com o que está sendo narrado naquele momento. Se algo não fizer sentido, corrija o roteiro (`mouth`, `chars`, `bg_params`) e renderize de novo.
Se um personagem novo mostrar erro na imagem de rostos, corrija a posição dos olhos/boca dele em `assets/personagens/rostos.json` (ou marque `sem_boca: true`) e confira de novo; não publique com o erro.

## Alerta e urgência R1–R8 (referência do dono, 25/11/2026: "use isso"; estava só nas tarefas, trazida para cá em 22/12)
Só a técnica, nunca o tema, as falas ou o visual da referência. Vale para os vídeos do motor 2D. As séries usam todas; civilização usa R1–R4; conto, R1 só se combinar com o tom leve, e nunca R5–R7.
- R1. Em 0,0 s, banner de alerta no terço de cima (remetente pequeno, título GRANDE de até 4 palavras, 1 linha de instrução) junto com a 1ª fala ou som. Alerta da própria história, sem imitar marca, app ou órgão real. O rosto do personagem aparece até 1,5 s. Vale como o "gancho escrito grande".
- R2. Falas de 2 a 6 palavras, urgentes, uma por cena; narração de no máximo 12 palavras por cena.
- R3. Câmera nunca parada; tremor leve só nas cenas de perigo.
- R4. O perigo atinge alguém com nome, visível na cena.
- R5. Com votação: cada opção é uma etiqueta na imagem com número concreto, as duas arriscadas, e cartão final de 2–3 s com dois botões. Sem votação: o prazo ou perigo vira etiqueta com número.
- R6. Duração de série: 45–60 s (até 65 s com o ANTERIORMENTE).
- R7. História nova pode ser em 2ª pessoa; série em andamento não muda.
- R8. "Manda pra quem..." na legenda.
Primeiro quadro (23/11): rosto em close + gancho escrito GRANDE (até 5 palavras, legível sem som) + fala em 0,0 s. Nunca cartão escuro, tela vazia ou 3 s de imagem parada. Sem faixas "VOCÊS ESCOLHERAM" ou "NO FINAL VOCÊ DECIDE" durante o vídeo.
META, partes 2+ (exceção do dono, 1/12): depois do gancho e do ANTERIORMENTE, pode mostrar cedo, em ~6–8 s, o resultado REAL da parte anterior (tools/meta.py) e 2–3 comentários gentis. É agradecimento, não pedido. Saldo quase zero: pule.

## Regras dos virais (regra do dono, 23/11)
Tiradas dos 3 vídeos virais de referência e dos insights ruins da A Ponte Caída P1 e do Último Ônibus P2. Valem para TODO pré-roteiro e toda história nova:
1. Frase 1 = o conflito já acontecendo, com algo pessoal em jogo e um detalhe concreto (hora, número, prazo). Ex.: "Às 6h20 todos os celulares da cidade tocaram ao mesmo tempo." Nada de abrir com clima, nada de apresentação. Nas partes 2+, a retomada (máx. 3 s) já traz um fato NOVO.
2. Proibido apresentar personagem com currículo ("sou X há N anos", "trinta anos nessa escola", "essa é a fulana"). Cada personagem entra em 1 frase curta pelo que pode perder ou pelo prazo que tem. Ex.: "Tiago tem 17 horas. E uma avó que não sobrevive sem insulina."
3. Nos primeiros 15 s, cada cena traz um fato novo ou uma ameaça; nenhuma cena só descreve clima. Frases curtas (máx. 15 palavras por cena).
4. Relógio na tela: toda parte tem um prazo concreto (hora, contagem regressiva, "faltam N minutos", "puxada 38/40") mostrado NA IMAGEM em pelo menos 3 cenas (prop celular/placa com o horário), avançando até o fim. Toda história nova nasce com um prazo no centro (ex.: "17 horas até a nuvem chegar", "5 dias pra provar").
5. Pelo menos 1 cena de tela de celular ou papel para revelar informação (alerta de emergência, mensagem de número desconhecido, notas com "AS REGRAS", bilhete), legível em 1 segundo.
6. Final = virada que muda tudo, de preferência alguém que sabe mais que o protagonista (bilhete "Eu avisei.", voz no rádio, mensagem). Nunca terminar com resumo ou explicação.
7. Chamada final: em história SEM votação, a última frase é "Comenta PARTE N+1 pra saber [o mistério, em até 6 palavras]". Em história COM votação, cada opção A/B tem um custo claro ("ficar com o poder, sem saber o preço") e a chamada continua "Comenta A ou B".
8. Legenda: linha 1 = o gancho da parte; inclua uma linha "Manda pra quem..." ligada ao tema.
9. Histórias novas: prefira premissas em segunda pessoa ("você") ou com regras de sobrevivência ("Regra nº 1: ..."), que dão vontade de mandar pra um amigo.

## Final feliz nas partes finais (regra do dono, 29/11)
Vale para a ÚLTIMA parte de toda história (Parte 6, ou a parte marcada `final`), e está ACIMA das regras 6 e 7 dos virais nessa parte:
- A história **termina bem e fecha**: o mistério é respondido, o protagonista vence ou resolve o problema, quem estava em perigo fica bem, e o público sente alívio e alegria. Nada de gancho de "começou tudo de novo" (ex.: "tic, o ponteiro voltou", "acendeu o botão menos dois"), nada de final amargo, morte ou ameaça nova na última cena.
- Pode ter virada e emoção (alguém que sabe mais, reencontro, sacrifício que dá certo), mas a virada leva ao final feliz. A última cena é uma imagem de alegria ou paz (abraço, reencontro, festa, amanhecer, o protagonista sorrindo) com uma frase final calorosa ou engraçada, como no vídeo de referência da avó que "também tem 12" e "cola de mim na prova".
- Chamada final da última parte: sem "Comenta PARTE 7". Use algo como "Comenta qual parte foi a sua favorita" ou "Manda pra quem precisa de um final feliz hoje", e "Nova história em breve".
- Em história com votação, as duas versões da última parte terminam felizes; a escolha só muda COMO chega lá e o que custou.
- O Planejamento já escreve a bíblia e o arco com esse final feliz; a Produção e a Revisão conferem a última parte contra esta regra e corrigem antes de postar.

## Referências virais novas (enviadas pelo dono em 29/11)
1. "Nesse mundo, se você mente a sua idade, você fica com ela" (comédia, 70 s, história fechada): regra do mundo na 1ª frase; 3 exemplos rápidos e engraçados de outras pessoas; "Eu sou o Lipe, tenho 12 anos e um sonho"; 3 tentativas que escalam; contador na tela ("12 → 14", "12 → 80"); virada carinhosa com a avó; final feliz e engraçado.
2. "Nesta cidade, quem faz 16 anos tem que engolir uma pílula, dourada ou preta" (148 s): regra do mundo + escolha com custo na 1ª frase; exemplos de quem escolheu; motivo pessoal (mãe, irmã sumida); amigo que escolhe o contrário; bilhete de quem sabe mais ("Confia em mim, Lu. Bia"); contagem "dez, nove"; votação "a mais votada eu engulo na parte dois".
3. Enchente "A barragem rompeu" (47 s): alerta oficial na tela no 1º quadro; só diálogo curto e ação o tempo todo; distâncias na tela ("BARCO 30 m / LAJE 3 m"); fim com "O que você faria?" e duas opções com risco.
Padrões para copiar: abrir com a REGRA DO MUNDO ("Nesse mundo...", "Nesta cidade..."); exemplos rápidos de outras pessoas antes do protagonista; números e contadores na tela; legenda palavra por palavra com destaque amarelo; personagem que sabe mais.

## Histórias de META (formato do dono, 29/11)
- **SEM DINHEIRO NUNCA TRAVA A HISTÓRIA (regra do dono, 5/12): quando o saldo real não pagar uma compra, o protagonista NÃO fica sem; ela IMPROVISA ou faz normal mesmo, de um jeito criativo e alegre (troca de favor com a Rose, peça emprestada/ajustada no brechó , conserta com cola e fita, maquiagem com o batom velho da mãe, carona em vez de táxi...). Nunca mostrar o protagonista triste, derrotada ou desistindo por falta de dinheiro, e nunca culpar o público ('vocês não me deram', 'só tenho R$ 7'). O dinheiro das interações é sempre um BÔNUS que deixa tudo ainda melhor e cada real é comemorado ('com os R$ 2 de vocês comprei o grampo'), para nunca desanimar as pessoas de comentar. O saldo real continua contado com tools/meta.py (curtida R$ 1, comentário R$ 5, compartilhar R$ 20) e nunca é inventado; a barra mostra o saldo como progresso, sem frases de falta ('faltam R$ 393' fica fora da fala).** (vale para toda história de META; na Linda, Rose/Kel/brechó/mãe são os exemplos.)
Tipo novo de história (`"tipo": "meta"` em estado.json > ativas): o protagonista está sem dinheiro e tem uma meta concreta que dá pra bater (ex.: R$ 2.000 para a cirurgia da avó). O PÚBLICO faz o saldo crescer com as interações reais nos vídeos da história:
**curtida = R$ 1 · comentário = R$ 5 · compartilhamento = R$ 20** (dinheiro DA HISTÓRIA, fictício).
- Configure em historia.json `"meta": {"valor": 2000, "objetivo": "...", "valores": {"curtida": 1, "comentario": 5, "compartilhamento": 20}}`. Antes de cada parte, calcule o saldo com `python3 tools/meta.py <slug> calcular /tmp/insights.json` (dados reais do Windsor). **Nunca invente número de saldo.**
- Parte 1: a regra explicada em 1 frase logo no começo + etiqueta na tela com os valores; o protagonista em R$ 0 e o motivo pessoal da meta.
- Partes 2+: abre com o resultado real ("Vocês me deram R$ 87 ontem. Agora eu tenho R$ 312.") e o banner verde com o saldo; o saldo aparece na tela em pelo menos 3 cenas. A história mostra o que o dinheiro já conseguiu e o que ainda falta, com um problema novo em cada parte.
- Cada vídeo termina pedindo comentário com algo concreto (ex.: "Comenta o nome do cachorro que ele vai adotar", "Comenta SIM se ele deve gastar com isso") e lembrando que compartilhar vale R$ 20.
- A história continua até o saldo bater a meta (pode passar da Parte 6). A parte em que a meta é batida é a FINAL e segue a regra do final feliz.
- Legenda: linha 1 = saldo e o que falta; linha com os valores; "Manda pra quem..." (compartilhar vale mais).
- Proibido pedir dinheiro de verdade, Pix, doação ou link: é um jogo dentro da história. Se alguém perguntar, a resposta diz que o dinheiro é da história e que o que ajuda de verdade é comentar e compartilhar.
- **Jeitos de fazer (o dono quer variar):** (1) só meta: cada interação vira dinheiro até bater a meta; (2) meta + votação de como GASTAR: o público junta o dinheiro e vota no que ela faz primeiro (ex.: "🅰️ ARRUMAR O CABELO · R$ 120" ou "🅱️ VESTIDO NOVO · R$ 300"), cada escolha com um custo e uma consequência; (3) etapas: cada parte tem uma mini-meta (sapato, cabelo, vestido, maquiagem, táxi) até o grande dia.
- **Primeira história de META (ideia do dono, 29/11):** uma moça que está "toda acabada" (sem dinheiro, autoestima no chão) é convidada para o casamento da ex-melhor amiga que a traiu, e o casamento é em poucos dias (prazo na tela). O público junta o dinheiro com curtidas, comentários e compartilhamentos e vota no que ela faz primeiro (cabelo, roupa, sapato...). Final feliz no casamento: ela chega linda e confiante, e a virada é carinhosa (ex.: a ex-amiga pede desculpas, ou ela conhece alguém especial, ou percebe que não precisava provar nada). Use essa premissa na próxima história de META, com título, nomes e detalhes originais.

## Anteriormente nas partes 2+ (regra do dono, 30/11)
Vale por cima de qualquer regra que proíba recapitulação. Em todo pré-roteiro de parte 2 ou mais das séries (nunca na Parte 1 nem nos contos):
- Logo depois do 1º quadro de gancho (rosto em close + gancho escrito GRANDE ou banner, fala em 0,0 s), entra um bloco "ANTERIORMENTE...": 3 a 4 cenas rápidas (cerca de 1 s cada, máx. 5 s no total) com os mesmos personagens e cenários das partes anteriores, 1 frase curta de narração por cena (máx. 8 palavras), só os fatos que a pessoa precisa para entender a parte de hoje.
- Faixa "ANTERIORMENTE" no topo e filtro leve (sépia/desaturado): `"anteriormente": true` na cena (tools/sobreposicoes.py).
- Depois, a 1ª cena nova com fato NOVO. Isso substitui a "retomada do gancho (máx. 3 s)". Nunca abra o vídeo pelo recap.

## Contos de uma parte só (regra do dono, 30/11)
CONTO REMARCADO (dono, 5/12): se `fabrica/<amanhã>/1452.json` JÁ EXISTIR (conto remarcado pelo dono, campo "remarcado"), NÃO crie outro conto nem sobrescreva a ficha: só confira e ajuste o necessário. Quando AMANHÃ for QUARTA-FEIRA ou SÁBADO (Brasília), o Planejamento cria, além das fichas das séries, `fabrica/<amanhã>/1452.json`: um CONTO, história completa numa parte só. É um POST EXTRA; as séries continuam iguais nos horários delas. Nos outros dias, não crie 1452.json. (Exceção autorizada a "não invente histórias novas" e a "não crie 1452".)
- História NOVA e original a cada conto, LEVE, aconchegante ou engraçada, SEMPRE com FINAL FELIZ (nada de terror, morte, violência ou suspense pesado). Varie os temas (amizade, família, bicho de estimação, vizinhos, primeiro emprego, reencontro, gentileza que volta, surpresa de aniversário...). Não repita premissas (veja `estado.json > contos`).
- Duração 1,5 a 2 min: 28 a 40 cenas curtas (2–4 s), 230–320 palavras faladas, começo, meio e fim fechados no vídeo.
- SEM votação, SEM "Parte N", SEM "Comenta PARTE N+1" e sem cliffhanger. Capa com o título do conto (sem número de parte).
- Gancho forte (regras 1, 3 e 5 dos virais: 1ª frase com algo pessoal em jogo e detalhe concreto; cada cena dos primeiros 15 s traz fato novo; 1 cena de celular/papel). Prazo leve na tela ajuda ("faltam 2 horas pra festa"). Banner (R1) só se combinar com o tom leve. Ignore as regras 6 e 7 e R5–R7: final = virada FELIZ e emocionante; a última frase convida a mandar pra alguém ("Manda pra quem precisava ouvir isso hoje") ou a seguir o perfil.
- Personagens só dos catálogos permitidos, com voz escolhida e registrada (pode reusar personagens dos catálogos, nunca os protagonistas das séries ativas). Cenários caprichados.
- Legenda: 1ª linha com o tema em palavras de busca ("história curta com final feliz", "história de amizade"), uma linha "Manda pra quem...", no máx. 3 hashtags.
- Crie `historias/<slug>/historia.json` com `"tipo": "unica"` e uma só parte (n = 1), `elenco.json` e o registro em ELENCOS.md. NÃO coloque o conto em `estado.json > ativas` nem na fila; registre em `estado.json > contos` (slug, título, data, resumo de 1 linha).
- Ficha 1452.json: status "planejado", historia, parte 1, horario "14:52", tipo "unica", votacao false, `"em_breve": {"pulado": "conto: sem cartaz EM BREVE; a tarefa Conto 2 posta o story NOVA HISTÓRIA ao publicar"}`, e o pré-roteiro completo (cenas, falas, cenários, personagens, legenda, texto da capa).
- No resumo do Planejamento, inclua a linha do conto (14:52 → título, 1ª frase do gancho).
- COMENTÁRIO MAIS CURTIDO (dono, 10/12): se `comentarios_destaque.json` tiver a chave `<data>|1452`, a premissa do conto é a ideia desse comentário, com o balão no começo e a menção na legenda; todo conto termina com a faixa "O COMENTÁRIO MAIS CURTIDO VIRA O PRÓXIMO VÍDEO". Siga a seção V14 ("Regras de estilo dos virais V14").

## Cronograma semanal (regras do dono, 1/12; vale por cima de horários antigos deste manual)
> MUDANÇA DE 23/12/2026, POR CIMA DE TUDO NESTA SEÇÃO (dono, 23/12/2026: "Faça o que acha melhor para viralizar. O agente certo tem toda a autorização para mudar o que precisa. Requisito: tem que ter o Téo"): segunda = só Téo 3D 21:52; sexta = 11:52 2D + Téo 3D 21:52. Téo Explica (17:52) e vlog (12:52) estão PAUSADOS. Nenhum horário novo de 2D: segunda, terça e sexta 17:52 continuam sem ficha.
Horários de Brasília. Posts por dia (contando contos e Téo 3D):
- Segunda: 2 (**12:52 VLOG DO PRÉDIO** a partir de 14/12, tarefa "Vlog do Prédio · Produzir e publicar"; **17:52 TÉO EXPLICA 3D a partir de 14/12**, sem post 2D e sem ficha; feito fora da fábrica pelas tarefas "Téo Explica · Produzir" e "Téo Explica · Publicar").
- Terça: 1 (**21:52 Téo 3D a partir de 8/12**, sem post 2D; feito fora da fábrica pelas tarefas "Téo 3D · Produzir história" e "Téo 3D · Publicar história").
- Quarta: 2 (14:52 conto + 17:52 série 2D).
- Quinta: 2 (17:52 série 2D + 21:52 Téo 3D, feito fora da fábrica).
- Sexta: 2 (11:52 série 2D + **17:52 TÉO EXPLICA 3D a partir de 18/12** (dono 13/12: "mais um Téo Explica na semana"), sem ficha 1752 na sexta; feito fora da fábrica pelas mesmas tarefas "Téo Explica · Produzir" e "Téo Explica · Publicar", que agora rodam segunda e sexta).
- Sábado: 3 (11:52 série 2D + 14:52 conto + 17:52 série 2D).
- Domingo: 3 (11:52 série 2D + 17:52 série 2D + 21:52 Téo 3D, fora da fábrica).
Nunca há post às 08:52 nem às 20:52. Se uma tarefa rodar num dia/horário sem post previsto e sem ficha, ela para na hora, sem criar nada.
- **Rodízio:** várias séries 2D correm ao mesmo tempo e se revezam; nunca a mesma série em 2 posts 2D seguidos nem 2 vezes no mesmo dia. O calendário (data → horário → história/parte) fica em `estado.json > cronograma_semanal > calendario` e em PLANO.md; o Planejamento segue o calendário toda noite.
- **Por quê (insights até 30/11):** Partes 1 rendem muito mais que partes 2+ → estreias espalhadas (uma nova série a cada ~6 dias); sem post o alcance de não seguidores vai a ~0 → todo dia tem post; público quase todo de não seguidores → a distância entre partes pesa pouco com o ANTERIORMENTE; finais não trazem alcance extra → finais espalhados, nunca vários no mesmo dia.
- Como as partes de uma série ficam a 2–5 dias de distância, o ANTERIORMENTE é obrigatório em toda parte 2+ e reconta o essencial para quem nunca viu; a legenda diz "Parte N" e a chamada final convida a seguir para não perder a próxima parte (nunca "em até 24h" nem "amanhã", a não ser que o calendário confirme).
- Parte que falhar vai para o próximo post livre e o resto do rodízio anda (nada é pulado, nunca 2 partes da mesma série seguidas); atualize o calendário.
- Linda Até Sábado termina na P6 (19/12; dia do casamento na história) com o final feliz, mesmo que o saldo real não bata a meta (quem sabe mais completa o que falta; barra "META BATIDA").
- Retomadas continuam exatamente de onde pararam (mesmo elenco e vozes); estreias seguem a fila de histórias novas. Quando a fila acabar, avisar o dono no resumo para liberar história nova.
- **Terça vira Téo 3D (pedido do dono em 2/12, antecipado por ele em 7/12 para valer já):** a partir de ter 8/12 nenhuma terça tem post 2D: nunca crie ficha 2D para terça nem planeje série 2D na terça. O Téo sai 3 vezes por semana (terça, quinta e domingo, 21:52). As séries 2D continuam em rodízio nos outros horários; o calendário foi refeito em 7/12 sem as terças (a última parte, Shopping P6, ficou para sáb 26/12). Ao encaixar histórias novas, nunca 2D na terça.
- Fichas: só para os horários 2D de amanhã (qua e qui 1752, nunca segunda nem terça; sex só 1152; sáb/dom 1152 + 1752) e, quando amanhã for quarta ou sábado, 1452 (conto). Téo 3D: sem ficha, sem personagens nem o nome "Téo" nas histórias 2D.
Nenhuma série é abandonada: cada uma termina com final feliz.
- **SEGUNDA VIRA TÉO EXPLICA (dono, 11/12):** a partir de seg 14/12 nenhuma segunda tem post 2D nem ficha (as tarefas da fábrica 2D nem rodam na segunda); às 17:52 sai o vídeo explicativo 3D do Téo (3d/ESTILO.md > "TÉO EXPLICA").
- **CIVILIZAÇÃO (dono, 11/12; vale por cima das datas acima):** a partir de sáb 12/12 os horários 2D alternam 1 história de civilização de uma parte só e 1 parte de série; o calendário foi refeito (séries terminam até 10/1) e NÃO há mais séries novas em partes. Veja a seção "Histórias de civilização de uma parte só".

## Vídeo teste, 2 por semana (dono, 22/12/2026: "2 vezes por semana poste um vídeo teste")
Quinta e sábado, 17:52, desde 24/12/2026. Usa o horário 2D que já existe: não é post a mais, não troca horário e segue o rodízio de formatos. No calendário, esses itens têm `"teste": true`; ao estender o calendário, marque também.
- O QUE É: um vídeo completo e caprichado, do formato daquele dia, em que UMA coisa muda de propósito para aprender (abertura, duração, estilo visual, tipo de história, final, legenda). O resto fica como nos vídeos comuns; se duas coisas mudam, não dá para saber qual funcionou. Exceção: estreia de formato ou estilo novo, em que o teste é o formato.
- DE ONDE VEM: `pesquisa/ACHADOS.md` (espião), "Testes a fazer" de APRENDIZADOS.md e comentários do público. O estrategista escolhe no Planejamento da véspera. Nunca repita teste já respondido em `pesquisa/TESTES.md`.
- NA FICHA: `"teste": {"pergunta", "o_que_muda", "comparar_com", "medida", "deu_certo_se"}`, decidido ANTES de postar. Ex.: pergunta "abrir pelo final prende mais?"; medida "pulo até 3 s"; deu certo se "ficar abaixo da mediana do formato".
- QUALIDADE: teste não é rascunho. Mesma revisão, nota 7 ou mais, final feliz e regras de personagem, voz e segurança iguais. O revisor não tira ponto por ser diferente, só por ser confuso ou malfeito.
- SEM AVISO: nada de "teste" no vídeo, na capa ou na legenda.
- RESULTADO: registre uma linha em `pesquisa/TESTES.md` ao planejar. O analista completa com 24 h no Instagram (48 h no TikTok, se saiu lá): deu certo, não deu ou não deu para saber. Um resultado bom é pista: repita no próximo teste do mesmo formato; com 3 na mesma direção vira regra em APRENDIZADOS.md. Muito ruim 2 vezes: abandone.
- REEL DE TESTE DO INSTAGRAM, AUTOMÁTICO AOS 200 SEGUIDORES (dono, 22/12/2026: "quando eu tiver 200 seguidores, comece a postar 2 vezes por semana e os testes"; já autorizado, não precisa perguntar de novo). É o Reel que só quem não segue vê primeiro. Exige conta pública, profissional e com 200 seguidores; em 20/12 tinha 25. Até lá, os dois saem como Reel normal.
  - Em todo post com `"teste"`, o publicador confere antes os seguidores do Instagram (`followers_count` no Windsor; se não der, Metricool; se não der, o último número com data em APRENDIZADOS.md) e anota na ficha. Com 200 ou mais: mesmo `create_video_post` de sempre, mais `trial_params: {"graduation_strategy": "SS_PERFORMANCE"}`, que libera sozinho para os seguidores se for bem. Não poste story nem anuncie esse vídeo, porque quem segue ainda não o vê. Menos de 200 ou sem número: Reel normal.
  - O Instagram recusou por ser teste (conta não aceita, limite de testes)? Com certeza de que não saiu, poste como Reel normal na mesma hora e registre o motivo.
  - Na ficha e em `pesquisa/TESTES.md`: `"reel_teste": true` ou `false`. O analista não compara Reel de teste com Reel normal: o alcance é diferente; compare com outros de teste, e nas proporções.
  - Na primeira vez que usar, avise o dono com destaque no resumo.
- NÃO DEU TEMPO de criar um teste bom? Sai o vídeo normal do dia, e a linha diz "sem teste".

## Histórias de civilização de uma parte só (regra do dono, 11/12/2026; vale por cima das regras de séries, do calendário antigo e das tarefas, só nestes vídeos)
Pedido do dono: "Quero que as 2D tenham temas parecidos [com o Téo 3D: entender a civilização ou fugir dela] e várias histórias de uma parte só." Ele escolheu: começar JÁ, intercaladas com as séries; os contos de quarta/sábado continuam LEVES como estão.
- CALENDÁRIO: a partir de sáb 12/12 os horários 2D (11:52/17:52) ALTERNAM 1 história de civilização e 1 parte de série (`estado.json > cronograma_semanal > calendario`, item `"historia": "civilizacao"`). As séries em andamento seguem até o fim (nenhuma é abandonada) e terminam até 10/1. NÃO crie mais séries em partes; quando as séries acabarem, todo horário 2D vira civilização. Isto é a liberação do dono para histórias novas (exceção a "não invente histórias novas").
- TEMA: um mundo/civilização com uma regra estranha ("Nesse mundo...", "Nessa cidade...", "Neste prédio..."), e a história inteira é o protagonista TENTANDO ENTENDER como aquela civilização funciona de verdade (quem manda, por que a regra existe, o que tem do outro lado) OU FUGIR dela. Cada cena traz uma pista nova sobre o mundo ou uma tentativa de fuga.
- TRAVAS (lição do Téo 3D Poço da Luz, 11/12, 304 views): (1) o FURO ÓBVIO respondido nos primeiros ~10 s: "por que ninguém simplesmente ___?" (sobe, sai, desliga, conta pra alguém) — a regra impede isso de forma clara e mostrada na imagem; (2) o protagonista TENTA A SAÍDA ÓBVIA e FALHA na primeira metade, e a gente vê por quê; (3) a virada responde "como esse mundo funciona?"; (4) FINAL FELIZ fechado: ele entende e muda a regra, ou sai levando quem ama. Sem cliffhanger. O Planejamento e o Controle de qualidade reprovam o roteiro sem essas 4 coisas.
- Pode ser inspirada num filme/série tenso (mesmo tipo de LUGAR, só o motor da regra trocado), como as regras F1–F5 de 3d/ESTILO.md, sem nome, cena, fala ou personagem do filme. Nada de violência, sangue, morte ou terror pesado; 1–2 respiros de humor leve. Começo nunca triste.
- NUNCA o Téo nem os personagens/nomes do 3D, e nunca repetir uma premissa do 3D (3d/estado3d.json > historias_publicadas e fila_historias) nem de outra civilização (`estado.json > civilizacoes`).
- FORMATO: 60 a 90 s, 20 a 28 cenas curtas (2–4 s), 200–260 palavras; regras dos virais 1–5, R1–R4, V1, V3, V4 valem; regras 6–7, R5–R7, V2, V5–V7, votação, META e ANTERIORMENTE NÃO se aplicam. SEM "Parte N", SEM "Comenta PARTE N+1", sem votação. 1ª frase = a regra do mundo + o problema pessoal; 3–4 exemplos rápidos da regra antes do protagonista. Última frase fecha a regra do começo + "Manda pra quem..." ou convite a seguir @mundoemhistorias para mais histórias.
- Personagens só dos catálogos permitidos (alternando os 2 estilos), nunca os protagonistas das séries ativas; vozes escolhidas e registradas como sempre.
- ARQUIVOS: `historias/<slug>/historia.json` com `"tipo": "unica"`, `"subtipo": "civilizacao"` e uma só parte (n = 1), `elenco.json`, ELENCOS.md; registre em `estado.json > civilizacoes` (slug, título, data, horário, regra do mundo em 1 linha). NÃO entra em `ativas` nem na fila de séries.
- FICHA `fabrica/<data>/<HHMM>.json` (1152 ou 1752, como o calendário): status "planejado", historia, parte 1, horario, tipo "unica", subtipo "civilizacao", votacao false, `"em_breve": {"pulado": "civilização: sem cartaz EM BREVE (o cartaz é de parte); o story ESTREOU! sai na publicação"}`, `"regras_civilizacao"` com o resumo das TRAVAS acima, `"instrucoes_estacoes": "CIVILIZAÇÃO de uma parte só: Produção, Controle de qualidade e Publicação seguem a seção 'Histórias de civilização de uma parte só' do AGENTE.md POR CIMA dos textos das tarefas (60–90 s; capa só com o título, sem Parte N; sem ANTERIORMENTE, votação ou chamada para a próxima parte; story ESTREOU!/NOVA HISTÓRIA!)"`, e o pré-roteiro completo (cenas, falas, cenários, personagens, legenda, texto da capa).
- PRODUÇÃO / CONTROLE DE QUALIDADE / PUBLICAÇÃO (fichas com `"subtipo": "civilizacao"`): sigam esta seção por cima dos textos das tarefas: duração 60–90 s; capa com o TÍTULO da história, sem "Parte N"; nada de ANTERIORMENTE, votação, chamada para a próxima parte ou "Segue pra não perder a Parte 2"; a nota viral item e) vale pela virada que explica o mundo + final feliz + "Manda pra quem..."; o QC também confere as 4 TRAVAS (reprova se faltar alguma). Story na publicação: `python3 tools/cartaz.py <slug> 1 estreou ...` (faixa "ESTREOU!"); se o cartaz mostrar "PARTE 1", poste a capa com a faixa "NOVA HISTÓRIA!" como nos contos. Comentários: como nos contos (nunca falar em parte seguinte).
- Legenda: linha 1 = a regra do mundo como gancho; uma linha "Manda pra quem..."; no máx. 3 hashtags (ex.: #historiacurta #nessemundo #misterio).

## Contexto antes do pedido (regra do dono, 1/12)
Vale por cima de qualquer regra deste manual (inclusive "Histórias de META", R1 e a regra 1 dos virais) quando falam de saldo ou interação no começo do vídeo. O dono achou a Linda P1 "horrível e sem sentido" porque aos 4 s ela já pedia curtida; as referências virais (Dona Cida, que precisa de minutos para ver a formatura do filho; Lia, que só fala as palavras que comentam pra ela) contam a história primeiro e só pedem ajuda depois.
1. Nunca abra o vídeo com pedido de curtida/comentário/compartilhamento, valores da interação, saldo ou "vocês me deram". O 1º quadro, o banner de 0,0 s e as cenas até ~55% da duração contam a HISTÓRIA: quem é, o que quer, o que perdeu, o problema novo (com o prazo na tela).
2. O pedido ao público vem SÓ depois de ~55% do vídeo, como resposta a um problema que a história mostrou (ninguém mais pôde ajudar → "aqui, vocês podem"), num bloco curto (2–3 cenas): a regra (curtida/comentário/compartilhar) + o saldo real + uma BARRA DE PROGRESSO na tela ("R$ X / R$ 400" ou equivalente; `cena.barra` em tools/sobreposicoes.py). Depois, a escolha A/B ou o pedido concreto e o cartão final.
3. Na META: o banner de 0,0 s é da história (convite, prazo, mensagem), nunca o saldo; o "Vocês me deram R$ X ontem" sai da abertura e vai para esse bloco do pedido. Partes 2+: gancho → ANTERIORMENTE → história → pedido. Legenda: linha 1 = gancho da HISTÓRIA (não o saldo); os valores vêm depois.
4. Histórias novas com interação do público: prefira uma moeda do próprio mundo (minutos, palavras, coragem, luz...) em vez de dinheiro, com a regra do mundo na 1ª frase ("Nesse mundo..."), 3–4 exemplos rápidos de outras pessoas e só depois o protagonista. Nunca soar como pedido de esmola.
5. Última frase = pergunta aberta ("Ela chega linda?") + a chamada.
Toda ficha registra `"contexto_antes_do_pedido": "pedido em ~X s de Y s"`.

## Regras de estilo dos virais (V1–V7, regra do dono)
As referências servem para tirar regra geral de estilo, nunca para copiar: nunca copie história, tema, nome, fala, número ou visual de um vídeo de referência, nem crie história para imitar uma referência. Valem por cima do resto do manual só nestes pontos, sem mudar história, parte, personagens, vozes nem fatos já planejados, e sem quebrar "Contexto antes do pedido" nem o ANTERIORMENTE.
- **V1. Fato vira objeto** (séries e contos): cada fato concreto da narração aparece na imagem na mesma cena, como objeto ou etiqueta legível em 1 s, tirado da nossa própria história (ficha, bilhete, lista, mapa, contador, seta com etiqueta, carimbo, tela de celular). Pelo menos 1 objeto novo a cada 2–3 cenas; nunca 2 cenas seguidas só com personagem parado.
- **V2. Placar fixo no topo** (séries com prazo ou contagem; não nos contos): faixa pequena e fixa no topo do vídeo inteiro (fora do ANTERIORMENTE) com o prazo, lugar ou hora da própria história, mudando de valor durante o vídeo e de parte em parte, no mesmo estilo em todas as partes da série (`historia.json > placar`; `script.placar` + `cena.placar` em tools/sobreposicoes.py). Não cobre rosto, banner do gancho nem legenda; conta como relógio na tela da regra 4. Na META, a barra de progresso continua só no bloco do pedido.
- **V3. Frases-martelo:** nos picos de tensão e no fim, 2–4 frases de 1–3 palavras, uma por corte. Nas séries de suspense, empilhe 2–3 sinais de que algo está errado antes da chamada final.
- **V4. Detalhe concreto** (histórias leves, META e contos): 2–3 detalhes específicos e visuais (um valor exato, um objeto com história, uma mensagem sem resposta) que façam rir ou doer, mostrados como objeto. Nunca humilhar ninguém; o protagonista é o lado que a gente torce.
- **V5. Momento emocional antes de pedir:** em toda parte com votação ou META, logo antes do pedido/escolha, 1 momento pequeno de coragem ou vulnerabilidade mostrado; só depois o pedido.
- **V6. Resultado da votação no começo** (partes 2+ com votação): dentro do ANTERIORMENTE (sem passar dos 5 s), ~1,5 s com o resultado da parte anterior em % real, só se teve 5 votos ou mais; com menos, só o fato da escolha, sem % nem contagem. Nunca faixa permanente.
- **V7. Votação por palavra** (fichas planejadas a partir de 2/12 à noite; as já planejadas ficam como estão): cada opção ganha uma palavra curta e fácil de escrever, tirada da própria história; cartão final em tela dividida (A vermelho, B azul) com a palavra grande de cada lado + "COMENTA UMA PALAVRA"; última frase: "[pergunta]? Comenta uma palavra: X ou Y." Internamente continua A/B (ficha com `palavra_A`/`palavra_B`); na contagem valem a palavra, a letra ou o emoji. Esse cartão substitui o "O QUE VOCÊ FARIA?" de R5 e a chamada "Comenta A ou B" da regra 7 (inclusive na Linda P3+). Teste: fichas com votação por palavra levam `"teste_voto_palavra": true` para o Fechamento comparar com a votação por letra (0–4 votos por vídeo até 2/12).

## Regras de estilo V8–V13 (referência do dono, 10/12/2026: reel de tutorial em tela dividida)
Só a técnica, como em V1–V7: nada do tema, das falas, dos números ou do visual do vídeo de referência. Valem para 2D e 3D (no 3D, ver também D11–D14 em 3d/ESTILO.md), sem quebrar "Contexto antes do pedido", o ANTERIORMENTE, o gancho de UMA frase em até 1,5 s nem o final feliz.
- **V8. Número exato e quebrado no gancho:** quando a 1ª frase tiver número, use um valor específico e não redondo, tirado da nossa história (3.265, 17h43, 41 dias, 9 de 10), nunca "mil", "trinta", "muitos". O número aparece na imagem em até 1 s como contador que gira até parar no valor (odômetro/placar), com um "tic" curto.
- **V9. Comparação em barras:** para mostrar um contraste (esforço, tempo, preço, tamanho), 3–4 barras com rótulo que entram uma por batida da narração, a última muito menor ou muito maior, com uma anotação à mão (seta + 1–2 palavras, ex.: "de longe!") riscando na tela. No máx. 1 vez por vídeo.
- **V10. Riscar e reescrever ao vivo:** quando algo muda (plano, lista, regra, bilhete), mostre o antigo riscado em vermelho e o novo sendo escrito na hora (letra por letra, caneta ou digitação) em verde. Informação nova revelada por escrita ao vivo prende mais que texto que já aparece pronto.
- **V11. "Você... Mas [protagonista]...":** 1 frase que põe o espectador no comum ("Você esqueceria isso no dia seguinte.") e logo a seguinte com o protagonista como exceção ("Mas o Téo lembrava de tudo."). Usar 1 vez, entre 20 s e 45 s.
- **V12. Escada de exemplos + "isso é só o começo":** os exemplos/usos vêm em ordem crescente de tamanho ou absurdo (pequeno → médio → enorme), e uma frase curta tipo "E isso foi só o começo." abre o nível seguinte da história. No 3D, ela cai na janela de 40–45 s (re-gancho dos aprendizados).
- **V13. Chamada demonstrada (só onde já existe chamada falada/cartão; no Téo 3D o pedido continua só na legenda):** no cartão final, além de pedir, MOSTRE a ação: caixa de comentário com a palavra sendo digitada e o botão "Publicar" tocado (1–1,5 s). Nunca mostrar número inventado de comentários ou curtidas nem comentários de pessoas falsas. Teste: fichas com isso levam `"teste_cta_demonstrado": true` para o Fechamento comparar comentários por 100 views.
Não usar desta referência: tela dividida com rosto do criador (o canal é de histórias) e "comenta X que eu te mando no direct" (a automação não envia DM).

## Regras de estilo dos virais V14 — COMENTÁRIO MAIS CURTIDO VIRA O PRÓXIMO VÍDEO (regra do dono, 10/12/2026)
Pedido do dono: "no final dos contos, episódios... coloque o comentário mais curtido, vai ser a ideia do próximo vídeo... avisa a pessoa... tenta marcar... no começo do vídeo, um ícone de comentário no canto superior esquerdo, aparece o nick da pessoa e o comentário dela, mas sem falar que ele ganhou". Vale para séries 2D, contos e Téo 3D, por cima do resto do manual só nestes pontos.
**Linhas** (o comentário de um vídeo vira a ideia do PRÓXIMO vídeo da mesma linha): série 2D → a próxima parte da MESMA série; conto → o próximo conto; Téo 3D → o próximo Téo 3D.
**1. Escolha (tarefa "Comentário mais curtido · escolher", 21:17, antes do Planejamento):** para o último vídeo publicado de cada linha que tem vídeo amanhã, puxe os comentários no Windsor (connector `instagram`, campos `media_id, comment_id, comment_text, comment_username, comment_like_count, comment_parent_id, comment_timestamp`) e rode `python3 tools/comentario_destaque.py escolher <media_id> <arquivo.json>`. Depois confira você mesmo: a ideia é segura, cabe no tom do canal (final feliz, nada pesado, nada de humilhar ninguém) e dá para virar história. Personagem/obra de outro criador (anime, filme, jogo, youtuber) vira ideia ORIGINAL inspirada no tema, nunca a cópia. Se não servir, pegue o próximo mais curtido. Sem nenhum comentário útil: a linha segue normal, sem balão (nunca invente comentário nem use comentário da própria conta).
Registre em `comentarios_destaque.json` > `"<AAAA-MM-DD>|<HHMM>"` (data e horário do vídeo que vai usar) = `{"linha", "comment_id", "usuario", "texto", "curtidas", "origem_media_id", "ideia": "<como a ideia entra, 1–2 frases>", "status": "escolhido"}`, e em `"usados"` o comment_id (nunca usar o mesmo comentário duas vezes).
**2. Como a ideia entra:** conto e Téo 3D: a ideia do comentário É a premissa do vídeo (no Téo, em "Nessa cidade, ..." com o Téo, seguindo 3d/ESTILO.md). Série 2D: a história, as partes, o elenco, as vozes e o final feliz planejado NÃO mudam; a ideia entra como um acontecimento, objeto ou fala da próxima parte que combine com a história (e, com votação, a opção votada continua mandando).
**3. Avisar e marcar a pessoa:** ao escolher, responda o comentário UMA vez com `reply_to_comment` ("Sua ideia vai virar o próximo vídeo 👀 fica de olho no perfil!", variando), só se ele ainda não está em `comentarios_respondidos.json` (registre lá). Na legenda do vídeo que usa a ideia, a última linha antes das hashtags é `💬 Ideia de @usuario` (a menção marca e avisa a pessoa).
**4. No vídeo que usa a ideia (Produção/QC):** depois do vídeo final pronto, rode `python3 tools/comentario_destaque.py inicio <video> <saida> <usuario> "<texto do comentário>"`: balão branco com o ícone de comentário no CANTO SUPERIOR ESQUERDO, de 0,0 s a 3,5 s, só com @usuario e o texto. NADA de "ganhou", "vencedor", curtidas ou narração sobre isso. Confira um quadro em 1 s (Read): balão legível, sem cobrir o rosto nem o gancho.
**5. No final de TODO vídeo (conto, parte de série, Téo 3D):** rode `python3 tools/comentario_destaque.py final <video> <saida> 2.5 [fim]`: faixa preta e amarela "O COMENTÁRIO MAIS CURTIDO VIRA O PRÓXIMO VÍDEO" nos 2,5 s finais. No 2D com cartão final (palavra/A-B ou tela @mundoemhistorias), `fim` = segundo em que o cartão começa, para a faixa ficar nos 2,5 s antes do cartão e nunca em cima dele. Não muda a fala nem a chamada final. Na última parte de uma série (sem próximo vídeo dela), a faixa vale para a próxima série nova; use mesmo assim.
**6. Registro:** na ficha (2D/conto) ou no episódio 3D, `"comentario_destaque": {"usuario", "comment_id", "balao": true}` e `"faixa_final": true`; em `comentarios_destaque.json` mude para `"status": "usado"` com o media_id quando publicar. Teste para o Fechamento: comparar comentários por 100 views antes e depois desta regra.

## Formatos novos dos horários 2D (regra do dono, 11/12/2026; vale por cima das regras de séries, do calendário antigo e dos textos das tarefas, só nestes vídeos)
Pedido do dono: "Quero que você coloque cada skill na regra de cada tipo de vídeo"; "no lugar dessas histórias por parte que estão só pra continuar postando todo dia, eu quero que você inove um pouquinho"; "use os que são normais mesmo: conto, E se, explicando as coisas". Ele escolheu: (1) as 6 séries em andamento terminam com UMA PARTE FINAL RÁPIDA cada; (2) as civilizações de uma parte só continuam no rodízio; (3) entram os formatos "E se…?" em 3D, Explicativo e, às vezes, Minecraft/low-poly.

### Calendário (estado.json > cronograma_semanal > calendario, refeito em 11/12)
> MUDANÇA DE 23/12/2026, POR CIMA DO RODÍZIO ABAIXO E DAS TAREFAS (dono, 23/12/2026: "Faça o que acha melhor para viralizar. O agente certo tem toda a autorização para mudar o que precisa. Requisito: tem que ter o Téo"): não planeje mais "explicativo". Rodízio: civilizacao → e_se (com o Téo) → "especial" com "skill": "minecraft" (construção em blocos, o Téo narra e aparece nos 2 primeiros segundos). Nunca dois vídeos de blocos no mesmo dia. Domingo 11:52 continua especial, SEMPRE com o Téo, também no low-poly (dono, 27/12/2026).
- Os horários 2D (11:52/17:52) a partir de sáb 12/12 trazem `"historia"`: `"civilizacao"`, `"e_se"`, `"explicativo"`, `"especial"` ou a PARTE FINAL de uma série (`"final": true`). Rodízio: civilizacao → e_se → explicativo; domingo 11:52 = especial. Contos (qua/sáb 14:52), Téo 3D e Téo Explica não mudam.
- Finais: Teleférico P4 (12/12 17:52), Último Ônibus P5 (13/12 17:52), Apagão P3 (17/12 17:52), Linda P5 (18/12 17:52), Ponte P5 (19/12 17:52), Shopping P2 (20/12 17:52). Depois disso, nenhuma série em partes; o Planejamento estende o calendário só com o rodízio acima.
- NUNCA crie séries novas em partes.

### VIRAL.md (dono, 11/12: "as partes mais virais nas regras das coisas que você usa")
Todo vídeo, em qualquer kit ou motor, segue `skills/VIRAL.md` (gancho, meio, duração, final, o que não depender, capa/TikTok, o que torna viral cada ferramenta e a nota viral). Planejamento, Produção e Controle de qualidade leem esse arquivo sempre.

### Mapa: formato → skill (os kits ficam em `skills/` deste repositório; também existem como skills salvas na conta do dono)
Mapa COMPLETO (todas as skills, por tarefa e por tipo de vídeo, com as novas opções de kit e o Virality Predictor): `skills/MAPA-SKILLS.md` (13/12/2026); ele vale por cima desta tabela.
| Formato | Skill / motor | Uso |
|---|---|---|
| Civilização (2D) | motor 2D da fábrica (`tools/render_part.py`) | seção "Histórias de civilização" |
| Conto (qua/sáb) | motor 2D da fábrica | seção "Contos de uma parte só" |
| Parte final de série | motor 2D da fábrica | abaixo, "Partes finais rápidas" |
| E se…? (3D cartoon) | `skills/zach-d-films` (three.js, câmera lenta, onda vermelha, legendas 1–3 palavras) | abaixo |
| Explicativo (2D) | `skills/kurzgesagt` (ciência, espaço, natureza), `skills/stick-figure` (dia a dia, corpo, dinheiro, história), `skills/explainroo` (como funciona: diagramas animados), `skills/minecraft` (CONSTRUÇÃO de coisas quadradas: ver "Construção em blocos") — alterne | abaixo |
| Especial (domingo 11:52) | `skills/minecraft` (construção bloco por bloco) OU `skills/low-poly` (retrô PS1) — alterne | abaixo |
| Téo 3D / Téo Explica | motor `3d/` (Remotion + three.js) | 3d/ESTILO.md (não muda) |
| Animação de textos, etiquetas, contadores e cartões (todos os kits em HTML/three.js e sobreposições) | `skills/gsap-core` (GSAP oficial, MIT; os kits já trazem o gsap em `kit/vendor/`) | "pop" com ease `back.out(2)` (~0,25 s), entrada palavra por palavra com `stagger`, contadores que sobem com `snap`, tremida curta no fracasso. Para renderizar quadro a quadro: timeline criada com `paused: true` e posicionada com `tl.seek(t)` em cada quadro (nunca depender do relógio do navegador), senão o vídeo sai pulando |
| Análise de referências virais | skill `rea-video` (conta do dono; CLI `pip install "rea-video[ocr] @ git+https://github.com/JuneYaooo/rea-video"`) | SEMPRE que o dono mandar vídeo de referência (dono, 11/12: "pode usar essa skill... só não pode copiar"): destrinchar ritmo, efeitos, textos, som; virar regra geral, nunca copiar |

COMO RODAR UM KIT: `KIT=skills/<nome>/kit; [ -d "$KIT/node_modules/three" ] || bash "$KIT/setup.sh"` (precisa de node e ffmpeg; os passos de cada formato estão no SKILL.md da pasta). Sem placa de vídeo: WebGL com `GL=swiftshader` (zach-d-films) ou o Chrome do sistema; o Minecraft levou ~4 min para 4 s de vídeo em 11/12. Copie o engine/template para `videos/<slug>/proj/` (nunca edite o kit para um vídeo). NUNCA versione node_modules, modelos de voz ou quadros (estão no .gitignore).

### Regras que valem para os 3 formatos novos
- História/fato ORIGINAL e em português do Brasil; nada copiado de canal de referência (o nome da skill é só o "estilo visual"). Nunca o Téo nem personagens do 3D, EXCETO: (1) nos vídeos de blocos (Minecraft), onde o Téo em blocos é o narrador (ver "Téo nos vídeos de blocos"), e no Especial low-poly, onde ele participa da história e narra (ver "Especial"); (2) no E se…?, onde o TÉO do Modelo 2 é o protagonista e narrador (ver "E se…? com o Téo no MODELO 2").
- FATOS CONFERIDOS: E se e Explicativo exigem 2–4 buscas na web (WebSearch) e cada número/nome técnico conferido; fontes em `"fontes"` na ficha. Nada inventado.
- VOZES FIXAS (registradas em estado.json > formatos > vozes; nunca mudam): E se = a VOZ DO TÉO (Piper faber `--length-scale 0.88`, igual à do Téo 3D/Téo Explica; desde 16/12/2026); Explicativo = `kokoro:pf_dora` (no explainroo: language `pt-br`, voz pf_dora; precisa de `apt-get install -y espeak-ng`); Especial = a VOZ DO TÉO, no Minecraft e no low-poly (low-poly desde 27/12/2026; antes era `kokoro:pm_santa`). Gere a voz com `tts.py` da raiz (o mesmo das séries) e entregue o wav ao kit como `audio/vo.wav` (zach-d-films) ou como gravação (explainroo); se o kit tiver Kokoro próprio, use `KOKORO_LANG=pt-br` com a mesma voz. Transcreva com faster-whisper e confira com o roteiro antes do render.
- PERSONAGENS: os bonecos que o próprio kit desenha em código (bonecos de palito do stick-figure, bichos/pessoas low-poly) são permitidos SÓ nestes formatos. PROIBIDO o boneco `makeHuman` do zach-d-films (o "boneco de teste" de macacão laranja e capacete branco) e as cabeças brancas do historias-3d-curtas em QUALQUER vídeo (dono, 16/12/2026: "não entendi esse estilo de boneco todo estranho e bigado"; ninguém reconhece, não é do canal). Na 1ª vez de cada formato, registre em estado.json > formatos > elenco o visual do narrador/apresentador (roupa, cores, cabelo) e repita sempre igual. Fora isso vale a trava de personagens das séries.
- MÚSICA: o piano do dono (`assets/musica/piano_fundo.wav`) via `tools/musica_fundo.py`, abertura em volume médio 2,5 s e depois baixinho (~26 dB abaixo da voz), como no 3D.
- GANCHO: em 0,0 s, texto GRANDE (até 5 palavras) + fala imediata + imagem em movimento; nada de tela vazia. Ritmo: corte ou mudança forte a cada 1,5–2,5 s. Legenda de 1–3 palavras no estilo do kit.
- 1080x1920, 30 fps (zach-d-films pode sair em 24 fps se a estimativa de render passar de 70 min), áudio -14 LUFS.
- SEM "Parte N", votação, ANTERIORMENTE ou chamada de próxima parte. Capa = só o título, bonita também no quadradinho do perfil (tudo na faixa central 1080x1440). Legenda: linha 1 = a pergunta/gancho; uma linha "Manda pra quem..."; máx. 3 hashtags.
- Tudo leve: sem sangue, morte, armas apontadas para pessoas ou terror; impactos só em objetos/bonecos de teste.

### E se…? com o Téo no MODELO 2 (dono, 16/12/2026 — vale POR CIMA de tudo sobre E se…? neste arquivo, nas fichas e nas tarefas)
Pedido do dono depois do 1º E se (moeda do arranha-céu, 165 views): o boneco de teste do kit "não é o Téo" e ele "não entendeu esse estilo de boneco todo estranho e bigado". Mandou um print da Cidade Dividida P1 (TEO_R6 / CharR6, cidade 3D com sol e sombras, HUD "ANO / LOJAS", etiqueta "+ LUCRO") e disse: "Quero nesse estilo". (Antes tinha dito "o do minecraft do téo" — era ESTE estilo de blocos, não a skill minecraft.) A partir do próximo E se…? (qua 23/12):
- MOTOR: o motor `3d/` do Téo, MODELO 2 (personagens CharR6 de blocos com braços articulados, roupas e cabelos detalhados, sol com sombras), igual à Cidade Dividida (`3d/src/eps/Divida*.tsx` + `divida_parts.tsx`: reaproveite cidade, elenco e HUD). Siga 3d/README.md e as regras de imagem/QC do Modelo 2 em 3d/ESTILO.md (2 olhos e 1 boca, folha de stills antes do render, limpar_quadros.py), versão curta 30–45 s.
- O TÉO (TEO_R6) É O PROTAGONISTA E NARRADOR, voz do Téo (Piper faber `--length-scale 0.88`): faz a pergunta em 0,0 s olhando para a câmera e VIVE a cena (solta a moeda, leva o susto, testa no fim). Outras pessoas = elenco CharR6 já usado (Bia, Chefe etc.), sempre iguais; nunca o `makeHuman`.
- TELA como na Cidade Dividida: HUD com números grandes que mudam (▲▼ e POF!), etiquetas coloridas grandes, legenda de uma palavra por vez; câmera lenta e flash no impacto; corte a cada 1,5–2,5 s.
- Estrutura igual à de baixo ("E se você ___?" → "muita gente acha" → "Mas…" → escalada → resposta + "Manda pra quem…"). QC: Téo visível nos primeiros 2 s e no final.
- Gasta mais que o 2D: continua 1 E se por semana no rodízio; se o limite da semana estiver apertado, a fábrica passa o E se para o próximo horário livre (não corta).

### E se…? (estrutura)
30–45 s, 80–115 palavras (~2,5 palavras/s), 8–12 planos. Estrutura: "E se você ___?" (pergunta curiosa e visual do dia a dia, ciência ou história) → "muita gente acha que ___" → "Mas…" (a virada) → 2–3 exemplos que crescem → o porquê em 1 frase → final que responde a pergunta de forma surpreendente + "Manda pra quem…". Use câmera lenta, a onda vermelha e cortes rápidos do kit; adeços novos em `src/props.js` da cópia do projeto. Nota viral (0–2 cada): parada do dedo; pergunta clara; virada "Mas"; escalada; resposta final.

### Explicativo (kurzgesagt / stick-figure / explainroo)
45–75 s, 120–190 palavras. "Por que ___?" ou "Como funciona ___?" — tema do dia a dia ou ciência que NUNCA saiu em estado.json > formatos > explicativo nem em 3d/estado3d.json > explicativos (Téo Explica). Estrutura: fato surpreendente com número em 0,0 s → o problema → passo a passo (3–5 passos, cada um com imagem própria e etiqueta) → "É por isso que…" → recapitulando em 1 frase → "Manda pra quem…". Escolha o kit pelo tema (tabela acima) e alterne entre os três ao longo das semanas.

### Termos técnicos e pesquisa nos explicativos (regra do dono, 11/12/2026 à noite; vale para Explicativo 2D, Construção em blocos e Téo Explica)
Pedido do dono, com um vídeo de referência: "usa termos técnicos para explicar para as pessoas leigas... quero que você utilize termos técnicos e que pesquise antes... ache tudo certinho para construir o que você quer no vídeo". Siga as regras E18–E22 de 3d/ESTILO.md (seção TÉO EXPLICA) também nos explicativos 2D:
- PESQUISA OBRIGATÓRIA antes do pré-roteiro (Planejamento) e conferida de novo na Produção: 6–10 buscas em fontes técnicas brasileiras; cada termo com o nome exato usado no Brasil, confirmado em 2 fontes; tabela "termo | o que faz | problema que resolve | número | fonte 1 | fonte 2" gravada na ficha em "pesquisa". Termo sem 2 fontes sai do vídeo.
- Estrutura: "Se você [jeito óbvio], [dá errado]" → corrente "Então você [solução em palavras leigas]" → "Esse/Essa é o/a [TERMO]" (cartão amarelo grande) → "Mas [problema novo]" (+ às vezes um refrão de fracasso ORIGINAL, criado para o tema e repetido só dentro daquele vídeo; nunca "e lá se vai..." nem frase de referência; ver E20) + rebobinar → 1–2 "É por isso que [algo que a pessoa já viu na rua]" → fecho em lista → "Parabéns, você construiu ___".
- No 2D curto (45–75 s): 4–6 termos. O QC confere cada termo e número contra a tabela da ficha; termo errado ou sem fonte = corrigir antes de aprovar.
- Tema da referência proibido (casa em morro/encosta e suas soluções); só a técnica.
- Ritmo, efeitos sonoros, textos e mixagem medidos na referência: regras E23–E26 de 3d/ESTILO.md (mundo contínuo com câmera viajante, rajada de cortes nos fracassos, "ding" no termo técnico e "pop" nas etiquetas, ~1 efeito a cada 6–8 s, música ~13 dB e efeitos ~14 dB abaixo da voz). Valem também no 2D, adaptadas ao kit.

### Construção em blocos com o Minecraft (regra do dono, 11/12/2026 à noite)
Pedido do dono: "quero que alguns vídeos de construção usem esse formato do Minecraft por causa da animação legal... de coisas mais quadradas; não um avião, porque ficaria muito diferente". (A animação é da própria skill `skills/minecraft`, em three.js, não do Blender.)
- QUANDO USAR: o tema é COMO SE CONSTRÓI ou COMO FUNCIONA uma coisa de formas retas e quadradas, que fica reconhecível em blocos: prédios, arranha-céus, casas, castelos, muralhas, torres, faróis, pontes retas, pirâmides, templos, represas/barragens, estádios, túneis, metrô, portos com contêineres, armazéns, silos, eclusas, fornos, poços, labirintos, cidades vistas de cima.
- QUANDO NÃO USAR: coisas curvas, finas ou orgânicas que ficam estranhas em blocos: aviões, carros, navios, foguetes, motores, relógios, corpo humano, animais, plantas, eletrônicos pequenos, ondas, nuvens. Nesses, use kurzgesagt, stick-figure ou explainroo.
- ONDE ENTRA: (1) no Explicativo, sempre que o tema for de construção quadrada (o Planejamento grava "skill": "minecraft"), até 1 vez por semana; (2) no Especial de domingo, nas semanas em que for Minecraft; (3) o Planejamento deve puxar temas assim de vez em quando (ex.: "Como se constrói um prédio de 50 andares?", "Por que as pirâmides não caíram?", "Como uma represa segura tanta água?").
- COMO MONTAR: 60–80 s (ver "EXPLICAR O NEGÓCIO INTEIRO", abaixo), 4–6 etapas da construção, uma por trecho da narração (fundação → estrutura → paredes → teto/detalhe → o "segredo" que faz funcionar), cada etapa caindo bloco por bloco com o tempo de queda do kit ("Make another build" do SKILL.md: copie `template.html` para o projeto e troque a lista de blocos; posição e escala só em função do tempo). Use cores de bloco diferentes para cada material (concreto, aço, vidro, terra, água) e etiquetas com seta + número real em cada etapa (altura, peso, anos, quantidade). Pode cortar a construção ao meio (visão em corte) para mostrar o segredo. Câmera girando devagar em volta; no fim, a construção pronta + a frase que junta os passos. Fatos conferidos na web, como todo explicativo.
- Texturas sempre desenhadas em código; nada da Mojang (sem logotipo, personagens, Creeper/Steve ou blocos copiados). Na legenda pode dizer "estilo blocos", nunca "Minecraft".

### Téo nos vídeos de blocos (dono, 13/12/2026, depois do especial "O Segredo da Muralha": "no começo não dá para entender nada, não parecia o Téo")
Vale para TODO vídeo feito com `skills/minecraft` (Especial de domingo e Construção em blocos), por cima das outras regras dos formatos novos:
- O TÉO EM BLOCOS É O NARRADOR E APARECE NA CENA. Modelo pronto em `fabrica/kits/teo_blocos.js` (moletom amarelo com o globo-livro, topete preto, relógio azul, calça azul, tênis preto; boca mexe com a voz; poses acena/aponta/abre/soco/cabeca/pensa/vibra; sempre virado para a câmera). Cole o arquivo no projeto antes do `window.renderAt` (exemplo completo: `videos/o-segredo-da-muralha/proj_teo/`). Ele fica ao lado da construção, sem tapar os blocos, e reage: chocado no fracasso, pensando na pergunta, vibrando no payoff.
- VOZ DO TÉO (não a do Especial): Piper faber com `--length-scale 0.88`, 1ª pessoa, tom alegre de aventura, frases curtas, pausas de no máx. 0,25 s (como `3d/ep_huss/voz.py`; modelo baixado como no 3d/README.md). Transcreva com faster-whisper: o Piper erra algumas palavras sozinhas ("torres" em "Por cima, torres…", "Arroz!" isolado); se a transcrição não bater, troque a frase (ex.: "Em cima, construíram torres…", "É o arroz!") e confira de novo.
- COMEÇO QUE SE ENTENDE: a 1ª frase diz O QUE É, com o nome ("Essa é a Muralha da China!"), e o 1º plano começa no Téo e abre mostrando a construção inteira (no caso de muralha/estrada/ponte longa: até o horizonte). Só depois vem a pergunta-choque e o número. Proibido abrir com charada sem dizer de que coisa se fala ("Essa muralha…") ou número em cima de campo vazio.
- LEGENDAS NO ESTILO DO TÉO: Poppins Bold, MAIÚSCULAS, 1–2 palavras, branco com contorno preto grosso e palavra-chave em amarelo; etiquetas e cartões também em Poppins Bold (layout BASIC, sem ligaduras). A fonte pixel do kit fica proibida para textos (troca "5" por "S" e junta "fi").
- EXPLICAR O NEGÓCIO INTEIRO (dono, 25/12/2026, sobre "O Segredo da Pirâmide", 37 s: "tá muito por cima; eu quero que explique o negócio inteiro, não só dizer que o segredo é água, porque não dá pra entender tudo"). VALE POR CIMA das durações e do "payoff de uma palavra" de "Construção em blocos" e do "Especial" (só nos de blocos; low-poly não muda):
  - DURAÇÃO 60–80 s, 200–260 palavras (a voz do Téo faz ~3,3 palavras/s). É teste: a análise da noite compara com a Muralha (39 s, 1.338 views).
  - A obra é contada do começo ao fim em 4–6 passos numerados e falados ("Passo um: o chão"), na ordem real da construção. Cada passo responde três coisas: qual era o problema, o que fizeram, POR QUE funciona. Citar um nome ou material sem dizer para que serve é proibido: explique ou corte.
  - O porquê aparece desenhado (corte lateral, zoom, setas), não só falado. Ex.: a água gruda um grão no outro, o monte some, o trenó desliza.
  - FINAL: uma frase que junta todos os passos, com cada peça acendendo na obra pronta. Nunca reduzir tudo a uma palavra.
  - O que os pesquisadores não sabem se diz como "o mais provável".
  - TESTE DO LEIGO (roteirista antes de entregar, revisor antes de aprovar): só com a narração, dá para recontar como a coisa foi feita, passo por passo? Se não, volta para o roteiro, mesmo com nota viral alta.
  - RENDER: se a estimativa passar de 75 min, 24 fps e menos objetos por plano; nunca cortar explicação.
  - Modelo de roteiro: `historias/o-segredo-da-piramide/roteiro-completo.md`.
- QC: conferir na folha de quadros que o Téo aparece nos primeiros 2 s e no final, e que o nome da construção está falado e escrito até 1,5 s.

### Especial (domingo 11:52: Minecraft ou low-poly, alternando)
MINECRAFT (60–80 s; vale "EXPLICAR O NEGÓCIO INTEIRO", acima): a construção inteira contada em 4–6 passos bloco por bloco (ex.: como se constrói um farol, um castelo, uma ponte), uma por trecho da narração, cada uma com um template próprio copiado de `template.html` (blocos com tempo de queda; ver "Make another build" no SKILL.md) e a frase final que junta os passos. Texturas sempre desenhadas em código; nada da Mojang. LOW-POLY (30–45 s): micro-história leve e emocionante com final feliz (bicho, viagem, reencontro), 3–5 cenas, legendas amarelas pequenas do kit; nunca reaproveite a cena de exemplo do kit (cachorro na estação) como história.
TÉO NO LOW-POLY (obrigatório; dono, 27/12/2026, sobre "A Virada do Pipoca": "não apareceu o Téo"): o Téo de `fabrica/kits/teo_blocos.js`, com o visual de sempre, aparece nos 2 primeiros segundos e no plano final, faz algo que muda a história (não só assiste) e narra em 1ª pessoa com a voz dele. Bicho e outras pessoas continuam próprios de cada história. Planejamento: ficha de especial sem o Téo no elenco e no plano 1 está incompleta. Controle de qualidade: folha de quadros sem o Téo = reprovado, mesmo com nota viral alta.
DEFEITOS QUE REPROVAM QUALQUER ESPECIAL, LOW-POLY OU MINECRAFT (dono, 27/12/2026: "ficou boa a história, mas ficou com bastante erros"; a nota 9 passou por cima deles). Olhe 2 quadros por segundo do vídeo inteiro e reprove se houver: personagem atravessando carro, parede ou grade; cena vazia depois que o personagem sai; rosto de quem age cortado, tapado ou escuro; a luz ou a câmera apontando para onde a fala não está; telhado ou parede tapando a tela; cabeça solta do corpo; texto cortado na borda ou em cima da legenda; parede piscando de cor; estrela que parece confete; furo na história (ex.: o dono achar o próprio cachorro "pela plaquinha"). Modelo certo: `videos/a-virada-do-pipoca-com-o-teo/proj/` (cena.js + monta.py + render.py, ~1 min de render).
QUALIDADE MAIOR NO PRÓXIMO (dono, 27/12/2026: "na próxima, faça com o Téo; e faça com melhor qualidade"): vale a partir do especial de qui 31/12. O produtor tira 2 quadros de cada cena ANTES do render final e conserta o que estiver na lista acima; o revisor olha o vídeo inteiro de novo e, com um defeito da lista, devolve, seja qual for a nota viral. O mínimo é a qualidade de imagem de `videos/a-virada-do-pipoca-com-o-teo/`.
NÃO PUBLICAR `videos/a-virada-do-pipoca-com-o-teo/` (dono, 27/12/2026: "eu não vou colocar outro agora"). Fica só como modelo; a versão original continua no ar.

### Ficha dos formatos novos
`fabrica/<data>/<HHMM>.json`: status "planejado", historia (slug novo), parte 1, horario, tipo "unica", subtipo "e_se" | "explicativo" | "especial", skill (ex.: "zach-d-films", "kurzgesagt", "minecraft"), votacao false, fontes, `em_breve`: em "e_se" e "especial" NÃO grave o campo (têm cartaz EM BREVE desde 27/12/2026, pedido do dono; a tarefa Em breve posta ~1 h antes, com a capa real aprovada, e grava o campo); em "explicativo", `"em_breve": {"pulado": "explicativo: sem cartaz EM BREVE; o story NOVO! sai na publicação"}`, `"instrucoes_estacoes": "FORMATO NOVO (<subtipo>): Produção, Controle de qualidade e Publicação seguem a seção 'Formatos novos dos horários 2D' do AGENTE.md POR CIMA dos textos das tarefas"`, e o pré-roteiro completo (frases, o que aparece em cada plano, legenda, texto da capa). Crie `historias/<slug>/historia.json` (tipo "unica", subtipo, uma parte) e registre em estado.json > formatos > <subtipo> (slug, título, data, tema). NÃO entra em `ativas`.
- PRODUÇÃO: segue o SKILL.md do kit + estas regras; vídeo em `videos/<slug>/<slug>.mp4` e capa `videos/<slug>/capa.jpg`; render até 75 min (se estimar mais, encurte ou baixe para 24 fps). "Sempre resolva": se o kit falhar, conserte; em último caso faça o mesmo roteiro no motor 2D da fábrica e anote em "problemas".
- CONTROLE DE QUALIDADE: folha de quadros + transcrição; confere fatos contra as fontes, voz fixa do formato, piano, legendas legíveis, nada piscando/preto, duração e nota viral do formato (8–10 aprova; 6–7 corrige uma vez; abaixo disso aprove a melhor versão e diga no resumo). As regras de séries (relógio na tela, ANTERIORMENTE, votação, V2/V5–V7) NÃO se aplicam.
- PUBLICAÇÃO: como civilização/conto: capa + legenda da ficha; story = capa com faixa amarela "NOVO!" (PIL, como a faixa de tools/cartaz.py, sem "PARTE"). Comentários: como nos contos (nunca falar em parte seguinte; convidar a seguir @mundoemhistorias).

### Partes finais rápidas das séries (dono, 11/12/2026: "Encerrar com final rápido")
- Cada série termina na parte marcada `"final": true` no calendário. Essa parte fecha TUDO: usa o final planejado da série (Teleférico: o operador não é funcionário do parque; Apagão: o aviso foi do porteiro, e ele sabe quem bate; Shopping: Jorge é o único funcionário que não aparece nas câmeras; Ônibus, Ponte e Linda: o final da bíblia em historia.json) e chega ao FINAL FELIZ na mesma parte. Sem votação nova: se a parte anterior teve votação, siga o voto vencedor (ou a versão padrão).
- Linda P5 é a final: a META fecha com a ajuda de Rose, Kel e Davi (cena "META BATIDA" na barra), como já previsto para a P6.
- Formato: gancho + ANTERIORMENTE (até 5 s) como sempre; 55–75 s; frases-martelo na virada; última frase = fecho da história + "Fim." + convite a seguir @mundoemhistorias para as histórias novas. Capa "Parte N · FINAL". Legenda com "FINAL" na 1ª linha. Comentários dessa parte: "é o final".
- A ficha da parte final leva `"final": true` e `"instrucoes_estacoes": "PARTE FINAL RÁPIDA: Produção, Controle de qualidade e Publicação seguem a seção 'Partes finais rápidas das séries' do AGENTE.md POR CIMA dos textos das tarefas (sem votação nova; NADA de 'Comenta PARTE N+1' nem próxima parte; última frase = fecho + Fim. + convite a seguir; capa Parte N · FINAL)"`.
- Ao planejar a parte final, o Planejamento APAGA de historia.json > partes as partes com número maior que a final (elas não vão existir) e grava `"parte_final": N`, para todas as tarefas (inclusive Responder comentários) saberem que é a última.
- Depois de publicada, marque a série como encerrada em historia.json (`"encerrada": true`) e tire-a de estado.json > cronograma_semanal > ativas.

### Rótulo de IA (dono, 16/12/2026)
"Não deixa com ele não, porque é só para os vídeos ultra realistas." Em TODA publicação: Instagram create_video_post/create_image_post/create_carousel_post SEM `is_ai_generated` (nunca true); TikTok `isAigc: false`; YouTube sem marcar conteúdo alterado/sintético. Exceção: só se um vídeo for ULTRA-REALISTA (parecendo filmagem real de pessoas/lugares), e mesmo assim perguntar ao dono antes. Animação 3D/2D/blocos do canal nunca leva rótulo.
