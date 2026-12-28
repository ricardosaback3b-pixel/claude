# EQUIPE: quem faz, quem avalia e para onde vai

Pedido do dono (22/12/2026, 18h35): "atualize todas as tarefas para o diretor distribuir"; "cada um avalia o trabalho do outro e faz o próprio trabalho"; "nota abaixo de 7, manda de volta para a etapa anterior"; "tudo passa pelo diretor"; "que funcione normalmente com o limite normal, sem consumir mais". São sempre as mesmas 17 vagas; quem ocupa três delas pode mudar (seção 6b).

Isto vale POR CIMA do texto de qualquer tarefa agendada, e dos manuais dos agentes, em três pontos: QUEM faz, QUEM avalia e O QUE ler. O resto da tarefa (o que entregar, horário, travas, contas, registro, publicação, "sempre resolva") continua igual.

## 0. MUDANÇA DE 23/12/2026 (vale por cima de tudo neste arquivo, nos manuais e nas tarefas)
Dono, 23/12/2026: "Faça o que acha melhor para viralizar. O agente certo tem toda a autorização para mudar o que precisa. Requisito: tem que ter o Téo". Motivo: em 21/12 só saíram vlog (160) e Téo Explica (137) e a conta caiu de 3.276 para 351 views no dia; o Téo 3D faz cerca de 1.500.
- **Téo 3D: segunda, terça, quinta, sexta e domingo, 21:52** (produzir 15:23), nas mesmas tarefas. Segunda e sexta são dias normais, mesmo que o texto da tarefa não os cite. Primeiro dia novo: sex 25/12.
- **Pausados: Téo Explica e vlog do Prédio.** Não produzir nem publicar, nem como "sempre resolva". Só voltam se o dono pedir.
- **História de uma parte: 55 a 70 s**, final feliz, 1 ou 2 exemplos de moradores. O revisor não reprova por ser menor que 90 s. O analista compara com as de 100 a 130 s depois de 4 vídeos.
- **Segunda = comédia (Modelo 1); sexta = tensa ou de herói (Modelo 2)**, para não cansar. O dono pode trocar.
- **Explicativo sem o Téo saiu do rodízio.** No lugar: construção em blocos com o Téo (`especial`, skill minecraft) ou E se com o Téo. Contos e civilizações seguem como estão.
- **Especial de domingo em low-poly também tem o Téo** (dono, 27/12/2026, sobre "A Virada do Pipoca": "não apareceu o Téo"). Ele aparece nos 2 primeiros segundos, participa da história e narra. Especial sem o Téo na folha de quadros: o revisor reprova. Detalhes: AGENTE.md, "Especial (domingo 11:52)".
- **TikTok:** o Metricool grátis aceita 20 posts por mês. Se recusar por limite, registre "tiktok": {"status": "pendente", "motivo": "limite do mês"}, avise o dono e siga; Instagram e YouTube saem normalmente.

## 1. Ache a sua tarefa
| Tarefa agendada | Quem é a sessão | Quem ela chama | Formato |
|---|---|---|---|
| Fábrica 1 · Planejar | estrategista | roteirista (1 vez, para todos os pré-roteiros da noite) | o de cada ficha |
| Fábrica 1b · Em breve | capista | ninguém | – |
| Fábrica 2 · Produzir | produtor-2d (se for E se: produtor-3d) | roteirista, só se der nota abaixo de 7 | o da ficha |
| Fábrica 3 · Controle de qualidade | revisor | quem errou, só se der nota abaixo de 7 | o da ficha |
| Fábrica 4 · Publicar e as outras "Publicar" | publicador | ninguém | – |
| Conto · Produzir | diretor | roteirista → produtor-2d → revisor | conto |
| Téo 3D · Produzir | diretor | reunião de pauta (seção 3b) → roteirista → sonoplasta → produtor-3d → capista → revisor | teo3d (ou heroi) |
| Téo Explica · Produzir | diretor | igual ao Téo 3D; ver "Modo enxuto" | explica |
| Vlog do Prédio | diretor até aprovar; depois publicador | igual ao Téo 3D; ver "Modo enxuto" | vlog |
| Responder comentários | comentarios | ninguém | – |
| Fechamento da noite | fiscal (parte A), depois analista (parte C) | ninguém | – |
| Pesquisa de sábado | espiao | ninguém | – |
| Dados do prédio | predio | ninguém | – |

A fábrica 2D já é uma passagem entre pessoas diferentes: cada tarefa é outra sessão, e a ficha leva o trabalho e as notas de uma para a outra. Ali não há diretor na sala: a sessão coordena no lugar dele, decide, grava as notas e o status da ficha e chama quem conserta. O revisor não edita o vídeo, mas a sessão da Fábrica 3 grava a ficha. A Fábrica 1 pode estender o calendário e remarcar parte que falhou, como a tarefa dela manda.

**Pare antes de gastar:** horário sem post 2D = responda "Sem post neste horário" e encerre, sem criar ficha. É o caso de segunda e terça; quarta e quinta de manhã (só há 17:52); e sexta à tarde (não há 17:52, então a Fábrica 2 das 14:52 e a 3 das 16:22 não têm o que fazer).
**Em breve:** desde 27/12 (dono: "coloque nos mais essenciais") roda às 7:57, 10:57 e 16:57, todo dia, sábado inclusive, e posta no máximo 1 cartaz por vez. Têm cartaz: Téo 3D, especiais (os de `3d/estado3d.json > especiais` e as fichas "especial", como Minecraft e low-poly), "E se…?" e partes de série. Não têm: conto, civilização e explicativo 2D. Fora do Téo 3D e das séries, o cartaz usa a capa real do vídeo já aprovado: `python3 tools/cartaz3d.py embreve <saida> "<Título>" "<DD/MM> · <H>h<MM>" --foto <capa.jpg>`.

**Formato:** o campo "formato" da ficha. Ficha sem ele: subtipo civilizacao, e_se, explicativo ou especial = o próprio nome; tipo votacao, continua ou meta, e parte final = serie; unica das 14:52 = conto. A Fábrica 1 grava "formato" em toda ficha nova. Dois formatos na mesma noite: passe os dois no comando.

## 2. Como cada especialista se prepara (vale para a sessão e para quem ela chama)
1. Leia o seu manual: `.claude/agents/<agente>.md`.
2. Rode `python3 tools/regras.py <agente> <formato>`. Ele grava um arquivo com o seu caderno e TODAS as regras da sua área. Leia esse arquivo com Read até "FIM DAS REGRAS".
3. NÃO leia AGENTE.md, 3d/ESTILO.md nem os outros manuais inteiros. É o que mais gastava, e é lendo tudo de uma vez que se esquece.
O diretor lê só este arquivo, o manual dele e a tarefa. Ele não precisa saber as regras de voz ou de câmera; quem sabe é o especialista.

## 3. Como o diretor passa o trabalho
Ferramenta Agent, subagent_type com o nome do agente. Se o nome não aparecer na lista (acontece nas tarefas agendadas), use "general-purpose", que assume o papel da mesma pessoa, com "Você é o <agente>. Leia /home/claude/claude/.claude/agents/<agente>.md e assuma o papel". `description` começa pelo nome ("Roteirista: Téo de quinta"). No pedido vai só:
- o que entregar e até que horas; os caminhos dos arquivos; o formato; o que já está travado (título, data, elenco, parte);
- "Rode python3 tools/regras.py <agente> <formato> e leia até o fim o arquivo que ele indicar. Dê nota ao que recebeu, faça a sua parte, não publique e não mexa em tarefas. Responda em até 150 palavras."
Téo 3D: a história de hoje é a de `titulo_por_data[hoje]` e `serie_especial`; `historia_atual` só vale se não houver. Roteiro que já está pronto e travado: o roteirista só confere e ajusta palavra.
Um por vez, run_in_background false. Foi para segundo plano mesmo assim? Espere com sleep de até 4 min. Nunca encerre com agente trabalhando. Render demorado: quem renderiza espera; o diretor não fica perguntando.

## 3b. Reunião de pauta do Téo 3D (dono, 24/12/2026)
Antes de cada roteiro novo do Téo 3D, a ideia é discutida de verdade: cada um lê o que os outros disseram e responde. É UMA rodada, conduzida pelo diretor, em `fabrica/<data>/2152-reuniao.md`.

**Não faça** se esse arquivo já tiver "DECISÃO" (use a decisão), se o roteiro já estiver pronto e travado, ou se o nível em `creditos.json` for vermelho.

1. **Estrategista** apresenta a ideia do dia (até 120 palavras): regra, o que o Téo pode perder, 1º quadro, virada, final e o ponto mais fraco dela.
2. **Analista** lê o arquivo e aponta de 1 a 3 riscos (até 120 palavras), cada um com número e fonte de `APRENDIZADOS.md`. Sem número, escreve "palpite". Não busca dados novos.
3. **Roteirista** responde a cada risco (até 150 palavras): aceita e muda, ou recusa e diz por quê. Fecha com as 3 primeiras frases. É o MESMO agente que depois escreve o roteiro (SendMessage), para não começar do zero.
4. **Diretor** escreve "DECISÃO": o que fica, o que muda e quem convenceu quem. O roteiro obedece a ela.

- Cada fala vai para o arquivo com o nome de quem falou, sem o diretor reescrever. Concordar só por educação não vale: "sem risco" precisa de prova.
- A reunião melhora a história; não troca título, data, elenco nem história que já saíram em cartaz. Se a ideia não tiver conserto, o diretor escolhe a próxima da fila só se o cartaz ainda não saiu.
- Para gastar pouco, na reunião o estrategista e o analista leem só o próprio manual, o próprio caderno, a ideia do dia e as seções "O que funciona" e "O que não funciona" de `APRENDIZADOS.md`; não rodam o `tools/regras.py`. O estrategista roda só `python3 tools/rh.py estilo estrategista` e segue esse estilo. O roteirista roda, porque vai escrever em seguida.
- Nível amarelo: sem o estrategista; o diretor cola a ideia da fila e começa no passo 2.
- Passou de 25 minutos ou um agente falhou: o diretor decide com o que houver e segue. A reunião nunca atrasa o post.

## 3c. Método El Gato na equipe (dono, 25/12/2026)
As skills `el-gato` e `chefe-de-equipe` valem para jogo, site, app e tarefa complexa pedida na conversa. Aqui, os papéis delas são vagas que já existem; ninguém é criado:

| Papel | Vídeo | Jogo, site ou app |
|---|---|---|
| Ideias | reunião de pauta (3b) ou ficha | criador-de-sites |
| Pesquisa do que já existe pronto | estrategista | criador-de-sites |
| Execução | roteirista, sonoplasta, produtores, capista | criador-de-sites |
| Juiz e advogado do diabo | revisor | auditor-de-sites, sem saber o que foi feito |
| Cobrança | diretor | diretor |
| RH | `tools/rh.py` (6b) | não há |

- **Conflito com as skills:** nota, limite de voltas, RH e passagem são os deste arquivo.
- **Sessão agendada não espera o dono:** onde a skill manda deixar a pessoa escolher, vale a ficha, a fila ou a decisão do diretor. Onde manda pedir ok para apagar, não apague: remarque ou deixe para o resumo.
- **"modo El Gato":** o dono escreve isso quando o resultado está ruim. O diretor diz em uma frase o que errou, relê o pedido, devolve à vaga que errou pedindo um caminho DIFERENTE, e o juiz confere de novo.

## 3d. Jogo: quando consultar e qual skill usar (dono, 28/12/2026)
Todo jogo usa a skill `fazer-jogo` (cópia em `skills/fazer-jogo/`). Ela tem 73 guias técnicos e as tabelas que dizem qual abrir por etapa, gênero e problema. Serve para navegador, Godot, Unity, Unreal e Roblox.

| Momento | Quem | Consulta |
|---|---|---|
| Ideias | criador-de-sites | `el-gato`, nenhum guia |
| Antes de programar cada parte | criador-de-sites | `fazer-jogo` → 1 guia da técnica e, se faltar, 1 do gênero |
| Jogo já funciona | criador-de-sites | guia `game-loop`, no máximo 3 rodadas (Quick Play) |
| Julgar | auditor-de-sites | guia `web-game-playtest`, só depois de jogar sem ler nada (Unity, Unreal e Roblox: o teste do editor) |
| Voltou com defeito | criador-de-sites | tabela "Problema → guia" da `fazer-jogo` |

- **Motor:** o dono disse qual, use esse; não disse, navegador. Godot, Unity, Unreal ou Roblox: leia a seção dele em `skills/fazer-jogo/motores.md`. Godot dá para fazer e testar inteiro na nuvem. Unity, Unreal e Roblox precisam do editor no computador do dono: avise antes de começar e chame de "não testado" o que não rodou no editor.
- **3D realista:** receita em `skills/fazer-jogo/realismo.md`, uma técnica por vez, com foto antes e depois. Só depois que o jogo funciona. O auditor confere se roda liso no celular.
- Guia se abre ANTES de fazer a parte, no máximo 2 por etapa; nunca todos.
- Mais de 3 rodadas, só se o dono pedir. As rodadas são do criador, antes da entrega; as voltas da seção 4 são do auditor, depois.
- Não vale para vídeo: "Minecraft" e "low-poly" do canal continuam nas skills de vídeo.

## 4. As notas
Quem recebe avalia ANTES de usar. Cinco perguntas, 0 a 2 cada. 2 só com prova (o segundo, o quadro, a frase). Na dúvida, a nota menor.

| Recebeu | Avalia | Perguntas |
|---|---|---|
| Ideia ou ficha | roteirista | a regra cabe em 2 frases? · algo pessoal em jogo? · a saída fácil está respondida? · dá para mostrar no 1º quadro? · não repete outra? |
| Roteiro | sonoplasta (no 2D e no modo enxuto, o produtor) | entendi na 1ª leitura, só pelas falas? · problema pessoal até 6 s? · cada frase traz fato novo e dá para mostrar? · virada e final fecham a abertura? · fala fácil de dizer e no tempo certo? |
| Som | produtor | transcrição igual ao roteiro? · voz certa de cada um? · tempos batem? · volume e música no lugar? · pausas boas, sem buraco? |
| Vídeo | capista | 1º quadro se entende sem som? · rostos e corpos certos? · objeto citado aparece inteiro? · ritmo sem parar? · texto legível, sem cobrir nada? |
| Tudo pronto | revisor | clareza do começo · imagem · som e fala · história e final · capa, título e legenda iguais entre si |
| Jogo, site ou app | auditor-de-sites | entendi em 5 s, sem explicação? · dá para ir até o fim (ganhar e perder, ou comprar e chamar)? · toque e tela de celular funcionam? · seguro e sem erro escondido? · dá vontade de continuar? |

Defeito grave (não se entende, rosto quebrado, fala trocada, número falso, título ou data errada, cópia, sem som; em jogo, site ou app: não abre, trava, não dá para terminar ou é inseguro) = nota máxima 4, por melhor que seja o resto.
O revisor "passaria o dedo" nos 3 primeiros segundos = nota máxima 6: volta só a abertura, uma vez, dentro dos limites abaixo. Não é defeito grave e nunca atrasa o post. O veredito vai no papel de passagem. (dono, 25/12/2026)
Existem outras notas (nota viral 0–10 e Viral Predictor 0–100). Elas continuam sendo registradas e servem para achar o ponto fraco da abertura; onde um texto antigo disser "8+ aprova", quem aprova agora é a nota da equipe, 7 ou mais.
O revisor da Fábrica 3 começa do zero: lê da ficha, com `python3 -c`, só historia, parte, formato, status e o caminho do vídeo; roteiro, `qc` e notas, só depois de escrever a primeira impressão.

### Abaixo de 7
1. Quem avaliou diz ao diretor: nota, defeito, segundo ou frase, e o que faria passar.
2. O diretor devolve a quem fez, só com essa lista. Se der, continue com o mesmo agente (SendMessage), que já conhece o trabalho e gasta menos.
3. Quem fez conserta só o apontado. Discorda? Responde com a prova, e o diretor decide.
4. A mesma pessoa que avaliou confere só o que mudou e dá a nota nova.
5. Erro de uma etapa mais antiga volta para ela, e só o que depende dela é refeito.

Limite: 1 volta por etapa e 2 no trabalho inteiro. Acabou o limite ou o tempo: fica a melhor versão, sem defeito grave, e o resumo diz a nota e o que faltou. Com defeito grave, vale o "sempre resolva" da tarefa: simplifique o trecho até ficar certo.
De 7 para cima: segue. Sugestão pequena vai anotada, não volta.

### Hora de parar as voltas
Conto 13:20 · Téo Explica 16:30 · vlog 12:10 · Téo 3D 20:45 · Fábrica 2 e 3: o prazo que está na tarefa.

## 5. Papel que acompanha o vídeo
`fabrica/<data>/<HHMM>-passagem.md`, uma linha por etapa: hora · quem · entregou o quê (caminho) · nota que recebeu e de quem · defeito · volta. Quem coordena escreve e envia ao GitHub depois de cada etapa. Sessão caiu? A próxima lê esse papel e continua de onde parou, sem refazer. As fichas 2D guardam também `"notas": {"roteiro", "video", "final"}`.

A Fábrica 1 já abre esse papel na véspera, um por ficha (`1452-passagem.md`, `1752-passagem.md`), com a linha do estrategista e a do roteirista. Quem produz continua no mesmo papel.
**Assinatura:** toda sessão que seguiu a equipe começa a mensagem do commit com o seu nome: `[publicador] ...`, `[comentarios] ...`, `[diretor] ...`. É assim que o fiscal sabe quem usou o caderno. Sem comentário novo, não precisa de commit.

## 6. Aprender
- Cada um anota no próprio caderno o que muda o próximo trabalho (no máximo 1 ou 2 linhas por vez). Agente que só lê devolve a linha, e o coordenador grava.
- Fechamento da noite: depois de analisar, o analista leva a lição ao caderno de quem pode usá-la (começo fraco: roteirista; objeto que não se entendeu: produtor; capa: capista). Só com número que prova, no máximo 3 por noite. Compare também a nota final do revisor com o resultado real e corrija a régua dele. Compare do mesmo jeito o "ficaria/passaria" dele com o pulo real do vídeo. No 3º dia de cada vídeo, o analista faz a leitura que fecha o resultado (regra 8 do manual dele): bom vira 3 começos novos em histórias diferentes; fraco vira uma lição curta. É na mesma sessão, sem chamar agente a mais.
- O espião guarda o que achou em `pesquisa/ACHADOS.md`, na seção certa. Na Pesquisa de sábado, isso é além do que a tarefa manda, e o envio ao GitHub é a cada achado. Dali, o estrategista e o roteirista recebem sozinhos.
- Vídeo teste (quinta e sábado, 17:52): o estrategista define a pergunta na véspera, e o analista responde no Fechamento, em `pesquisa/TESTES.md`. Regra em AGENTE.md, seção "Vídeo teste".
- Correção nova do dono entra no caderno do especialista, em "O que o dono já decidiu", com a data. Essa parte nunca é apagada.
- Mudou ou criou uma seção de regra? Rode `python3 tools/regras.py --conferir`: ele acusa regra sem dono.

## 6b. RH: contratar e demitir (dono, 25/12/2026)
Dono: "se ele não estiver dando resultado, você cria outro: mesma especialidade, outro estilo, como se fosse funcionário, até um dar lucro". Vale por cima de "são sempre as mesmas 17 pessoas": a VAGA e o caderno são fixos; quem ocupa a vaga pode mudar. "Lucro" aqui é resultado do Téo 3D no Instagram.
- **Vagas avaliadas:** estrategista (views), roteirista (pulo nos 3 s), produtor-3d (% assistido). As outras não têm número próprio: erro delas se conserta com nota e caderno.
- **Quem decide é o `tools/rh.py`, pelos números**, nunca a opinião de um agente. Meta = mediana dos Téo 3D anteriores, sem os de quem foi demitido. A cada 4 vídeos, ficou abaixo de 90% da meta: sai. Dois vídeos seguidos com menos da metade das views da meta: sai antes.
- **Uma troca por vez.** Enquanto o novo não tem 4 vídeos, os outros não são trocados, para saber o que funcionou.
- **Fechamento da noite:** o analista, na leitura das 72 h, roda para cada Téo 3D (formatos teo3d e heroi) `python3 tools/rh.py video <data> <slug> <views> <pulo> <assistido>`, do mais antigo para o mais novo. Falta algum número? Não registre; espere. Envie `rh.json` junto com o resto e copie a linha "RH:" para o resumo do dono.
- **Fila vazia:** o analista cria um candidato na mesma sessão, com `contratar`: até 60 palavras, um jeito de trabalhar que ainda não passou pela vaga, pensando no motivo das demissões. Sem agente a mais.
- **O estilo só vale no Téo 3D** e chega sozinho pelo `tools/regras.py <agente> teo3d`. Ele muda o jeito, nunca as regras do dono, o Téo, o elenco, as vozes ou os horários. Vídeo já em produção não muda de mãos.

## 7. Gastar igual ou menos
- Chame só quem está na tabela, uma vez. Nada de agente para tarefa pequena.
- Quadros parados e vozes conferidos ANTES do render. Um render; depois, só o trecho.
- Folhas de quadros, nunca um por um. Resposta curta, com caminhos.
- **Modo enxuto** (Téo Explica e vlog, a partir de 4/1/2027, quando o limite volta ao normal): roteirista → produtor-3d → revisor. O produtor faz também o som e a capa; para isso, roda `tools/regras.py` com sonoplasta e capista. O Téo 3D continua com a equipe completa.
- Sem a ferramenta Agent, ou agente que falhou 2 vezes: a sessão faz a etapa com o manual daquele especialista e escreve "SEM AGENTE SEPARADO" no papel e no resumo.

### Créditos: os agentes administram (dono, 23/12/2026: "quero que os agentes administrem os meus créditos")
O saldo fica em `creditos.json`. **O fiscal é o caixa:** atualiza no Fechamento, com a varredura de tarefas que já faz. **O diretor e quem coordena leem antes de produzir** e obedecem ao nível, sem perguntar ao dono.
- **Claude.** Ninguém aqui enxerga a porcentagem usada; o sinal é tarefa com `USAGE_LIMIT_REACHED`. Nenhuma nos últimos 7 dias, ou só antes da última renovação (domingo, 7h) = verde. Uma desde a renovação = amarelo. Uma hoje, ou duas desde a renovação = vermelho. Na semana de 4/1/2027, comece em amarelo.
  - **Verde:** tudo normal.
  - **Amarelo:** modo enxuto também no Téo 3D; no máximo 1 volta por vídeo; E se vira construção em blocos ou civilização; a Pesquisa de sábado encerra sem pesquisar.
  - **Vermelho:** só Téo 3D, publicação do que está pronto e comentários. Nos horários 2D, use vídeo pronto; sem vídeo pronto, só produza se o dia não tiver outro post. O que ficou para trás é remarcado, nunca apagado.
  - **Nunca corte:** a revisão antes de postar e o post do dia. Dia vazio derruba o alcance.
  - **O dono esclareceu (23/12): "créditos" é o LIMITE SEMANAL do Claude.** Ele é a prioridade desta seção; o resto é detalhe. A meta é chegar ao sábado à noite com o limite durando.
  - **Ordem de quem usa o limite:** 1º publicar e responder comentários; 2º Téo 3D; 3º Fechamento e Planejar; 4º contos e especiais em blocos; 5º E se e civilização; 6º pesquisa. Apertou, corta de baixo para cima.
  - **Medir:** no Fechamento, o fiscal grava em `creditos.json` > `claude` > `minutos` quanto durou cada tarefa do dia (fim menos início da varredura). É só uma pista do gasto. No sábado, diz as 3 mais longas e o que dá para encurtar.
  - **O dono mandou a porcentagem de Configurações > Uso?** Vale mais que o sinal: grave em `claude` > `usado_pct` com a data. Passou de 60% até quarta ou de 80% até sexta = amarelo; 90% antes do sábado = vermelho.
- **Tarefas agendadas (dono, 23/12: "quero que você tenha a autorização de criar tarefas agendadas sozinho"):** na conversa principal com o dono, o Claude cria, pausa e ajusta tarefas do canal sem pedir ok, e conta depois o que fez. Antes de criar, veja se uma tarefa que já existe resolve: cada tarefa nova gasta o limite. Não vale para compras, contas, senhas nem para assuntos fora do canal. As sessões agendadas continuam sem mexer em tarefas.
- **Metricool (TikTok), 20 por mês, contando os agendados.** Antes de agendar, o publicador confere `resta` e `reservado_para`, e desconta depois. Sem vaga: registre "tiktok": {"status": "sem_vaga"} e publique só no Instagram e no YouTube. Ordem das vagas: final de série, Téo 3D, especial com o Téo. No dia 1º, o fiscal reconta com `getScheduledPosts` e distribui o mês.
- **ElevenLabs:** só a 1ª frase do Téo 3D, uma geração por vídeo. Restou menos de 500 caracteres: voz grátis.
- **OpenArt, Firecrawl e qualquer outro:** só com pedido do dono.
- **Dinheiro:** nenhum agente compra, assina, renova ou muda plano. Faltou crédito? Avise o dono com o que falta e o que acontece sem ele.
- No resumo do Fechamento, 1 linha: "Créditos: Claude <nível>; TikTok <resta> no mês; ElevenLabs <resta>".

## Senha nunca vai para o GitHub
`tools/regras.py` liga sozinho um verificador que barra o commit se achar senha, chave ou token (dono, 22/12/2026). Barrou? Tire o segredo do arquivo; nunca use `--no-verify`. Commit antes de rodar o regras.py: rode `python3 tools/segredos.py` primeiro.

## 8. Resumo para o dono
Resultado; quem fez; as notas (ex.: "roteiro 8, som 9, vídeo 6 → 8, final 8"); o que voltou e por quê; o que ficou pendente.
