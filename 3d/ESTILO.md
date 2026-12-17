> CARTAZES DE PARTE DE SÉRIE (dono, 16/12/2026 21h: "você deveria colocar parte 2 da cidade dividida... e talvez um subtítulo, senão eu não sei que é a mesma história"; VALE PARA TODA SÉRIE EM PARTES, a Cidade Dividida inclusive, POR CIMA dos prompts das tarefas): nos stories de parte de série use SEMPRE `--serie "<NOME DA SÉRIE>" --parte "N/T"` no tools/cartaz3d.py. EM BREVE: `python3 tools/cartaz3d.py embreve <saida> "" "<dd/mm · HHhMM>" --serie "Cidade dividida" --parte "3/3"` (só o nome da série + "PARTE N" grandes em cima, SEM subtítulo: dono 16/12 21h11 "não tem outro nome"). ESTREOU: `python3 tools/cartaz3d.py estreou <saida> "<título da parte>" <capa> --serie "Cidade dividida" --parte "2/3"` (faixa só "PARTE 2 SAIU!"; o cartaz mostra "PARTE 2", "PARTE 3", sem "/3" e sem repetir o nome da série na faixa: dono 16/12 21h08 "deixa normal, parte 2, parte 3, o nome da história"). Confira a imagem com Read antes de postar.
> SÉRIE ESPECIAL "CIDADE DIVIDIDA" — 15, 16 e 17/12/2026 (dono, 15/12/2026 12h48, na conversa; VALE POR CIMA DE TUDO NESTE ARQUIVO E NOS PROMPTS DAS TAREFAS, SÓ NESTAS 3 DATAS): se 3d/estado3d.json > serie_especial > partes tiver a data de hoje, a história de hoje é essa parte (slug cidade-dividida-p1/p2/p3), NÃO historia_atual nem a fila. Roteiro, elenco, capa, legenda e as EXCEÇÕES ficam em 3d/historias/cidade-dividida.md (leia inteiro): série em 3 partes ("PARTE N/3" na capa e no cartão final), ANTERIORMENTE de 1 frase nas partes 2 e 3, SEM final feliz (o final da P3 é o do roteiro), tema "duas ideias" (Lado Livre x Lado Igual) JUSTO COM OS DOIS LADOS, SEM NUNCA escrever ou falar "capitalismo"/"comunismo" (nem na legenda, cartão final ou comentários: regra do dono 16/12 21h10, ver topo de 3d/historias/cidade-dividida.md) e sem políticos, partidos, países ou símbolos reais. Modelo 2. Use as falas do roteiro (pode ajustar só palavras que o Piper pronuncia mal, sem mudar o sentido). Na P1 (15/12), quando a capa estiver pronta, poste também um story EM BREVE com o título novo (python3 tools/cartaz3d.py embreve ... "Nessa cidade, um muro separa dois sistemas" "15/12 · 21h52"; Windsor create_story), porque o cartaz da manhã anunciou outra história, que passou para domingo 20/12. No TikTok/YouTube, título = "Cidade Dividida (Parte N/3)" (dono 16/12: a série não tem outro nome). O QC não reprova por falta de final feliz nem por ser parte de série. Na resposta a comentários destes vídeos, a parte seguinte sai no dia seguinte às 21:52 (P3 é o final).

> VIRAL PREDICTOR OBRIGATÓRIO (dono, 15/12/2026; vale para TODO vídeo, em QUALQUER tarefa que produz ou revisa vídeo: Téo 3D, Téo Explica, vlog, contos, civilizações, especiais, séries 2D): antes de marcar um vídeo "aprovado", rode a skill `skills/viral-predictor/` do jeito descrito em skills/MAPA-SKILLS.md > "Higgsfield" > "VIRAL PREDICTOR INDEPENDENTE" (nota 0–100 por fator, calibrada com os números reais da conta; abaixo de 60 refaz a abertura e dá a nota de novo, no máximo 1 refação). Registre "viral_predictor" no item/ficha e cite a nota no resumo. APRENDER (dono, 15/12): leia skills/viral-predictor/APRENDIZADOS.md ANTES do roteiro e, depois da nota, registre lá o resultado e a lição (o que deu nota baixa e o que resolveu; o que deu nota alta), para cada vez ter menos notas baixas. Isto é ALÉM da nota de viralidade própria de cada tarefa, não no lugar dela. Se a Higgsfield estiver conectada, rode também o Virality Predictor dela.

> SKILLS (dono, 13/12/2026): antes de começar, leia `skills/MAPA-SKILLS.md` e use as skills da seção da sua tarefa e do tipo de vídeo. Ele manda por cima de listas de skills mais antigas.

> Leia também `skills/VIRAL.md` (as partes mais virais de todas as ferramentas, dono 11/12/2026).

# Estilo dos vídeos 3D do Téo (regra do dono, 30/11/2026)

O dono mandou 3 vídeos de referência (histórias "Nesta cidade..." em 3D de blocos) e pediu: "quero nesse estilo, com a musiquinha de fundo do primeiro, mas histórias que terminam felizes".
Copiar TUDO o que faz as referências viralizarem (formato, estrutura, ritmo, cortes, closes, legenda, câmera, números na tela, final emocionante, música baixinha). Nunca copiar premissa, falas, nomes, personagens ou cenas delas (a música é sempre o piano do canal, ver Música): isso é do outro criador e o Instagram pode derrubar o vídeo por conteúdo repetido. Tudo é original e quem conta é sempre o Téo.

## Título travado pelo cartaz EM BREVE (regra do dono, 10/12/2026)
O cartaz EM BREVE da manhã já mostra o título da história do dia. Ele fica em 3d/estado3d.json > titulo_por_data[hoje] = {slug, titulo}. A produção usa EXATAMENTE essa história e esse título (capa, legenda e 1ª frase coerentes com ele); nunca troca de história nem de título depois que o cartaz saiu. Nunca usar só "NOVA HISTÓRIA DO TÉO" sem o título.

## Formato
- Cada vídeo 3D é uma HISTÓRIA COMPLETA num vídeo só: 90 a 150 s (alvo 110–130 s, 280–360 palavras faladas). Não existe "Parte N", votação, "anteriormente" nem "continua".
- Narração em 1ª pessoa pelo Téo, do começo ao fim, em tom ALEGRE de quem conta uma aventura (ver C4), com pausas curtas só antes das viradas. Outros personagens falam pouco: frases curtas de 2 a 8 palavras.
- Final SEMPRE FELIZ e emocionante (regra do dono). Pode ter susto ou perigo no meio, mas a virada final resolve com afeto, coragem ou amizade.

## REGRA EXPLICADA ANTES (dono, 14/12/2026 — obrigatória em TODO vídeo: Téo 3D, 2D, contos, civilizações, E se, Minecraft)
O dono, sobre o Trem ("a nota decide o seu vagão"): "ficou difícil de entender no começo. Cada nota, será que era nota musical? Nota de dinheiro? [...] No começo dava a entender que nunca mudava, então como é que ele era melhor amigo de uma pessoa que nunca conseguiu ver na vida? Sempre dá uma explicada antes."
Antes do problema (antes do "caiu", "perdeu", "sumiu"), as 2 primeiras frases têm que deixar claro, sem o espectador adivinhar:
- R1 O QUE é a coisa da regra, com a palavra completa: nunca uma palavra que tem vários sentidos sozinha ("nota" → "a nota da PROVA"; "ponto" → "ponto da prova"; "luz", "conta", "carga" idem).
- R2 QUANDO e COMO a regra age e se ela MUDA: "toda semana tem prova, e a nota que você tira decide o seu vagão até a próxima". Se a regra muda com o tempo, dizer de quanto em quanto tempo; se nunca muda, dizer isso.
- R3 Se a história depende de uma relação que a regra separou (amiga, avó, irmão), mostrar que ANTES eles estavam juntos: "até semana passada a gente sentava lado a lado no vagão 3". Ninguém pode ser "melhor amigo" de quem o espectador acha que ele nunca viu.
- R4 Teste do QC: leia só as 3 primeiras frases para alguém que não sabe nada da história. Se der para perguntar "nota de quê?", "isso muda?" ou "como eles se conhecem?", reescreva antes de gravar a voz. Vale também para a capa, a legenda e o 1º quadro do TikTok.
- Exemplo certo (Trem): "Nessa cidade, toda semana tem prova. E a nota que você tira decide o seu vagão no trem. Até semana passada, eu e a Bia, minha melhor amiga, éramos vizinhos de poltrona. Aí ela caiu pro último vagão... por meio ponto."
- R5 CONTINUA VIRAL (dono, 14/12/2026: "mas continue sendo viral"): explicar NÃO é deixar o começo lento. A 1ª frase continua sendo o gancho com algo pessoal em jogo e som/fala em 0,0 s; a explicação vai DENTRO das frases do gancho e na IMAGEM ao mesmo tempo (prova com a nota na mão, placa "PROVA TODA SEXTA", HUD "VAGÃO 3 → 12"), nunca como aula parada antes da ação. Plano novo a cada 1,5–2,5 s também nessa parte. Se ficar claro mas devagar, corte palavras; se ficar rápido mas confuso, acrescente a placa/HUD, não mais fala.
Isto vale por cima do limite "regra em 1 ou 2 frases" e dos 6 s do item 1 da Estrutura: pode usar até ~9 s se precisar para ficar claro. Gancho rápido, mas nunca confuso.

## Estrutura (o que faz esse estilo prender)
1. 0–6 s (até ~9 s se precisar, ver REGRA EXPLICADA ANTES), a REGRA DA CIDADE em 1 ou 2 frases: "Nessa cidade, [regra simples e visual]." + a consequência/preço. Primeiro quadro já mostra a regra acontecendo.
2. 6–25 s, 3 ou 4 EXEMPLOS RÁPIDOS e engraçados de moradores com nome ("O Seu Fulano fez X. Agora Y."), 1 frase cada, cada um com um número/detalhe concreto. Mostram como a cidade vive com a regra.
3. 25–40 s, O TÉO E O QUE ELE TEM A PERDER: uma pessoa ou bicho que ele ama, com um detalhe carinhoso e concreto (bolo de domingo, macarrão com almôndega, uma mania).
4. 40–90 s, O PROBLEMA E A ESCALADA: algo dá errado por causa da regra; 3 ou 4 passos, cada um pior; uma frase de outro personagem que volta depois (bordão da história).
5. 90–120 s, A VIRADA: alguém (ou algo) sabia mais / fez algo escondido por amor; a regra é usada de um jeito que ninguém pensou.
6. 120–130 s, FINAL FELIZ + ÚLTIMA FRASE que fecha o bordão ou a regra de um jeito novo (ex.: "Ninguém nessa cidade olha pra cima. Ele olha."). Sem pedir comentário na fala; o pedido vai na legenda do post.

## Imagem e montagem
- Mundo 3D de blocos (estilo do motor): cidade colorida, casas, ruas, muitos moradores ao fundo. Planos abertos da cidade inteira para a regra; closes de rosto nas emoções.
- Corte a cada 1–2,5 s acompanhando a frase (cada frase = 1 a 3 planos). Câmera sempre se movendo devagar (push-in, pan, travelling). Nunca imagem parada por mais de 2 s.
- O que a narração diz, a imagem mostra literalmente (objetos e números na tela quando a regra tem número: contador em cima da cabeça, relógio, placa).
- Expressões fortes nos rostos (olhos arregalados, sorriso grande). Sorriso é o padrão; tristeza só no ponto baixo antes da virada. Abraço e alegria no final.
- Legenda grande no centro, UMA palavra por vez (no máx. 2 se forem curtinhas), branca com contorno preto, a palavra-chave em AMARELO (ver C5).
- Sem faixa "PARTE N". Capa com o título da história e o Téo em close.

## Música (pedido do dono, 07/12/2026: "Quero essa música nos vídeos")
- A música de TODOS os vídeos (3D do Téo e séries 2D) é o PIANO que o dono enviou: assets/musica/piano_fundo.wav (loop sem emenda de 11,84 s). Não fazer mais trilha sintetizada (caixinha de música/pad/drone) e não trocar por outra música sem o dono pedir.
- O dono escolheu usar o áudio exato sabendo do risco de o Instagram/TikTok silenciar ou marcar o vídeo por direitos autorais. Se algum post for silenciado, bloqueado ou marcado como conteúdo não original, AVISAR o dono (não trocar a música por conta própria).
- No som.py do episódio, no lugar do bloco da trilha, use:
  `import sys; sys.path.insert(0, '/home/claude/claude/tools'); from musica_fundo import trilha`
  `music = trilha(DUR, sr=SR, mono=True)`  (já vem em loop, com fade de 1 s no começo e 2 s no fim)
- ABERTURA ALTA (dono 7/12: "quero a música de fundo alta no começo para chamar atenção"): nos primeiros 2,5 s o piano entra num volume MÉDIO (sem fade, ~12 dB abaixo da voz do gancho; dono 8/12: "nos próximos faça com um som médio" — o +20 dB do HUSS! ficou forte demais) e desce em 1,2 s para o nível baixinho. Use trilha(DUR, sr=SR, alvo_lufs=-44, mono=True, abertura_s=2.5, abertura_db=14) com a voz das falas em -18 LUFS antes do loudnorm final.
- BEM BAIXINHA depois da abertura (regra de 30/11 continua): música cerca de 26 dB abaixo da voz (voz ~-14 LUFS no final, música sozinha ~-40 LUFS). Debaixo da fala ela quase some; aparece um pouco nos respiros. Nunca usar "ducking" que suba a música nas pausas mais que 3 dB.
- Constante do primeiro ao último segundo, sem pausas; o final feliz continua com o mesmo piano (não precisa "abrir para maior").
- Efeitos sonoros curtos só nos momentos marcantes (estalo, buzina, porta, sino), também abaixo da voz.
- QC: meça a música sozinha DEPOIS dos 4,5 s (sem a abertura) com ebur128; se passar de -36 LUFS, abaixe e refaça o mix. Confira também que o piano está audível nos respiros (não pode sumir de vez).

## Medidas tiradas dos 3 vídeos de referência (30/11) — o QC compara com isto
| | Ref. 1 (números na cabeça) | Ref. 2 (botão de apagar) | Ref. 3 (cidade que flutua) |
|---|---|---|---|
| Duração | 159 s | 78 s | 118 s |
| Fala | ~3,6 palavras/s | ~3,2 palavras/s | ~3,8 palavras/s |
| Cortes | ~1 a cada 1,6 s | ~1 a cada 1,4 s | ~1 a cada 2,6 s (com câmeras longas em movimento) |
Alvo do Téo: 90–130 s, 3,2–3,8 palavras/s (ajuste o --length-scale do Piper só se a fala ficar abaixo de 3,0 palavras/s, sempre o mesmo valor para o Téo), 1 corte a cada 1,3–2,0 s (mínimo 50 cortes em 100 s).

O que as 3 têm em comum (copiar a técnica, nunca o conteúdo):
- Abertura: a regra é dita em 0,0 s sobre um plano que já mostra a regra (rosto em close ou a cidade inteira acontecendo). Nada de título, logo ou tela parada antes.
- Exemplos dos moradores: cada exemplo tem 1 plano próprio com o morador fazendo a coisa + 1 plano do resultado (número, objeto, reação). Números grandes na tela quando a regra tem número (contador em cima da cabeça, relógio, placa).
- Rostos: bonecos de blocos com rosto desenhado bem expressivo (olhos grandes, sobrancelha, boca que muda), corações nos olhos, gota de suor. Close de rosto só nos momentos de emoção (até ~20% do vídeo); o padrão é o plano médio da regra C6.
- Objetos que contam a história em close, legíveis em 1 s: calendário, carta escrita à mão, relógio, placa, tela de celular.
- Câmera: nunca parada; push-in lento nos closes, travellings e planos aéreos na cidade; cortes secos nas viradas.
- Luz e cor: cenário bem colorido e iluminado (dia ensolarado ou noite azul com janelas acesas), sombras suaves, fundo levemente desfocado nos closes.
- Legenda: UMA palavra por vez, branca com contorno preto grosso, palavra-chave em AMARELO, no centro da tela na altura da cintura dos personagens (sem cobrir o rosto).
- Fim: a última frase fecha a regra/bordão de um jeito novo e o vídeo corta logo em seguida para um cartão final de 2–3 s com @mundoemhistorias (sem música alta, sem pedir nada falado).
- Voz: um só narrador (o Téo) contando em 1ª pessoa, ritmo constante, sem gritar; falas dos outros personagens curtas e raras.
- Música: constante e baixa do primeiro ao último segundo, sem pausas; a voz sempre domina.

## Referências de poderes (2/12)
Pedido do dono em 2/12/2026, depois de 3 vídeos virais de poderes. Tire só a técnica; nunca copie mundo, tema, nomes, falas, golpes ou visual das referências.
- P1. SISTEMA DE PODERES numa frase só, em 0,0 s: "Nessa cidade, [algo com que você nasce ou que você faz] decide o seu poder." Depois, 3–4 tipos rápidos, cada um com um USO DO DIA A DIA engraçado ou fofo (não de luta) e uma cor de brilho própria na tela.
- P2. O TÉO É A EXCEÇÃO: o poder dele é diferente, escondido ou parece "não ter poder", com um mistério dito cedo ("ninguém sabe o que...", "nunca vi o meu").
- P3. PISTAS PLANTADAS: 2–3 detalhes estranhos no começo (um objeto, uma frase carinhosa de alguém da família, uma promessa) que voltam na virada e passam a fazer sentido.
- P4. PROMESSA OU REGRA QUE O TÉO QUEBRA no clímax, por um motivo bom (proteger alguém que ama).
- P5. VIRADA = a própria regra do poder, repetida, explica o final; o poder raro do Téo resolve tudo.
- P6. AÇÃO EM BATIDAS no clímax: nomes de poder/golpe em 2 palavras, falados e em legenda grande; uma frase curta por corte, ação → reação; câmera rápida e brilho da cor do poder.
- P7. FINAL FELIZ e caloroso (família, amigos, cidade), última frase que fecha a regra do começo. Sem cliffhanger sombrio.
- P8. Lutas leves, sem sangue, sem morte, sem violência gráfica.
- P9. Histórias de poderes podem ir até 150 s (360–420 palavras faladas), mantendo 1 corte a cada 1,3–2,0 s; o resto do QC continua igual.

## Regras tiradas das histórias do Custki (5/12)
Pedido do dono em 5/12/2026, depois de estudar 5 histórias do Custki. Só a técnica; nunca copiar personagens, mundos, nomes, falas ou visual dele. O Téo continua o protagonista, com o visual original.
- C1. COMEÇO SEMPRE ALEGRE (regra do dono): nada de começo triste. Proibido abrir com morte, doença, hospital, luto, orfanato, abandono ou família que odeia o Téo. Morte ou doença de pai, mãe ou parente nunca é o gancho nem o motivo da história. Os primeiros 25 s são a regra da cidade + o catálogo divertido.
- C2. TOM ALEGRE DO COMEÇO AO FIM: cenas de dia, céu azul, cores saturadas e brilho; personagens sorrindo como padrão. O drama pode existir (valentão, perigo, injustiça), mas a tristeza fica curta e só no ponto baixo antes da virada.
- C3. CATÁLOGO ENGRAÇADO: em toda história (não só nas de poderes), cada tipo/morador do catálogo ganha um uso bobo do dia a dia, que faz sorrir (ex. de técnica: o poder grandioso usado para algo pequeno de casa).
- C4. VOZ ANIMADA: o Téo narra como quem conta uma aventura, não tenso. Sem mexer na voz travada (Piper faber, mesmo --length-scale): o ritmo vem do roteiro — frases curtíssimas (5–10 palavras), exclamação nas frases de descoberta e de vitória, pausa entre frases de no máx. 0,25 s. Alvo 3,6–4,2 palavras/s.
- C5. LEGENDA DE UMA PALAVRA no centro, como na regra de Imagem; a palavra-chave da regra e o nome do poder em amarelo.
- C6. ENQUADRAMENTO: câmera na altura do peito; personagem de corpo inteiro ou dos joelhos para cima, centralizado; muitas vezes 2–4 personagens lado a lado no mesmo plano; plano aberto com o cenário cheio para cada novo lugar; close só em emoção.
- C7. PLANO NOVO A CADA 1,5–2,5 s, e cada plano mostra LITERALMENTE a frase (falou "caminhão", aparece o caminhão).
- C8. PODER/REGRA VISÍVEL NO CORPO: cada morador mostra a sua categoria num quadro só (brilho no peito, aura, olhos ou mãos brilhando na cor do tipo), para saber quem é quem sem explicação.
- C9. ELENCO COM PAPÉIS CLAROS (personagens sempre novos e originais): o campeão metido, uma dupla de implicantes, o amigo fraco e gentil, um adulto da família carinhoso que guarda um segredo. Arco: o Téo é a exceção, dá a volta por cima e, no fim, usa isso para defender o mais fraco.
- C10. VILÃO/CAMPEÃO COM APELIDO de 1–2 palavras e golpes com nome (ver P6). Lutas sempre leves (P8).
- Não usar: terminar sem final ou mandar o público para outra rede para ver o fim. A história é sempre completa e feliz.


## Temática "gostosa de assistir" (dono, 7/12/2026, depois do Téo do HUSS!: "quero que os próximos vídeos 3D tenham essa temática gostosa de assistir")
Regras gerais tiradas do episódio "cada HUSS! te dá um poder aleatório" (aprovado pelo dono). Valem para TODO Téo 3D daqui pra frente, junto com o resto deste arquivo:
- T1. TOM LEVE E ENGRAÇADO, de comédia do dia a dia: nada de medo, perda ou tristeza pesada. O "problema" é bobo e visual (um bolo gigante rolando, uma geladeira que recusa ajuda), nunca alguém em perigo de verdade.
- T2. REGRA DO MUNDO ABSURDA E ALEATÓRIA, com 3–4 exemplos de moradores em que o poder/efeito é inútil ou dá errado de um jeito engraçado e bem visual (voar só de ré, ficar invisível menos o cabelo, espirrar confete na prova). Um exemplo por plano, com etiqueta curta na tela.
- T3. BORDÃO SONORO: um som curto e marcante (de meme viral ou da própria história) que é o motor da história e volta 5–7 vezes: gancho, treino/tentativas, clímax e final. Sempre o MESMO áudio, com onda de choque na tela e a palavra GIGANTE na legenda em cada batida. Repetições em trio ("X-X-X... X-X-X") funcionam melhor que um som isolado.
- T4. O TÉO É A EXCEÇÃO ZOADA que insiste: tenta, falha ("... nada."), treina em lugares cada vez mais engraçados (antes da escola, depois, até no banho) com um contador na tela subindo.
- T5. PISTA FOFA que volta na virada (uma frase da mãe + um animal ou objeto que reage só ao Téo).
- T6. VIRADA ~45–50 s com um mistério curto ("Só que tinha uma coisa que ninguém sabia...") e troca forte de cenário/cor.
- T7. CLÍMAX EM BATIDAS rápidas (cada morador tenta, falha de um jeito engraçado) e a solução vem do esforço acumulado do Téo, num efeito grande e dourado.
- T8. FINAL: a cidade inteira copia o bordão do Téo (todos nas janelas/na praça) + uma última piada pequena com o animal ou um personagem secundário, e a última frase fecha a regra do começo.
- T9. (Ver também D1–D10 abaixo: nível de detalhe e atenção.) Meme sonoro: se o dono mandar um áudio de meme, use o áudio dele como bordão (ele aceita o risco). Sem áudio do dono, crie um som original curto e marcante; nunca baixe sons de vídeos de outros criadores por conta própria.

## Nível de detalhe e como prender a atenção (referência do dono, 8/12/2026: "veja o nível de detalhes e como chamam atenção")
Medidas da referência (135 s, ~107 cortes = 1 corte a cada ~1,3 s). Só a técnica, nada da história dela. Valem para todo Téo 3D, junto com T1–T9:
- D1. CADA FRASE TEM O SEU CENÁRIO PRÓPRIO, montado para ela: se a fala cita um lugar, um objeto ou uma pessoa, o plano mostra exatamente isso, com 3–6 objetos de cena que contam a frase (ex.: falou "horta" → canteiros, regador, lâmpada roxa, avental). Nunca reaproveitar o mesmo plano vazio para frases diferentes.
- D2. ABERTURA EM ESCALA DE MUNDO: o 1º plano é largo e misterioso (a cidade/o mundo inteiro, com um detalhe estranho no meio), câmera descendo ou avançando devagar, e em até 4 s um corte para um "mapa" que explica a regra (cidade em corte, níveis, ranking).
- D3. NÚMEROS E PLACAS EM TODO LUGAR: placas com número/nome em cada lugar ("ANDAR 50", "SETOR", "$$$"), e contadores de HUD na tela que SOBEM/DESCEM com seta verde ▲ ou vermelha ▼ e um "POF!" quando mudam. O público entende a regra pelos números sem precisar ouvir.
- D4. ILUMINAÇÃO DE CINEMA: luzes práticas na cena (lâmpadas penduradas, luminárias, neon), névoa leve, fundo mais escuro e personagem iluminado; cada ambiente com uma cor dominante (lugar ruim = marrom/escuro e quente; lugar bom = claro, verde e azul). A virada para o lugar bom vem com um FLASH BRANCO de 3–4 quadros.
- D5. CLOSES EXPRESSIVOS alternados com planos largos: a cada 3–4 cortes, um rosto em close com expressão forte (susto, choro, risada, olhar de lado); nos outros, plano médio/largo com 2–5 personagens fazendo algo.
- D6. MUNDO EM ESCALA/RANKING: regra que cria níveis do pior ao melhor (1 → 100, pobre → rico, fraco → forte) e mostra 3–4 níveis em sequência rápida, cada um mais caprichado que o anterior, terminando no "paraíso" que todo mundo deseja.
- D7. "DIZEM QUE..." + PROMESSA BOA DEMAIS: o lugar/prêmio do topo é descrito como perfeito, e logo depois uma frase quebra ("pelo menos é o que todo mundo acha... porque quem chega lá nunca mais..."). Isso vira o mistério do vídeo (~40 s).
- D8. PISTAS ESTRANHAS DO DIA A DIA que ninguém questiona (um tremor sempre na mesma hora, um cheiro que muda), mostradas com objeto/efeito na tela, e que explicam a virada.
- D9. LEGENDA DE UMA PALAVRA POR VEZ, grande, branca com contorno preto, logo abaixo do centro; palavra-chave em amarelo e palavra de perigo em vermelho ("NUNCA"). (Substitui as legendas de 1–3 palavras.)
- D10. PLANO "PROVA": quando a fala diz que algo é incrível ou absurdo, mostrar o detalhe que prova (piscina com boia de pato, sorvete que não acaba, rato do tamanho de um gato ao lado do gato), com humor visual.
- Final: diferente da referência (que corta no suspense), o Téo continua com FINAL FELIZ e fechado (regra do dono), mas pode guardar a última revelação para os 5–10 s finais.

## Comentário mais curtido vira o próximo Téo (dono, 10/12/2026; regra completa: V14 no AGENTE.md)
- Se `comentarios_destaque.json` tiver a chave `<hoje>|2152`, a história de hoje é a ideia desse comentário, já travada pela tarefa da escolha em `titulo_por_data[hoje]` (slug, título "Nessa cidade, ...") e com a linha da história em fila_historias: escreva o roteiro a partir dela, seguindo todo este arquivo (modelo, final feliz, Téo).
- Balão: depois do vídeo final (depois do limpar_quadros), `python3 tools/comentario_destaque.py inicio <video> <saida> <usuario> "<texto>"` (canto superior esquerdo, 0,0–3,5 s, só @usuario + o comentário, nunca "ganhou"). A legenda termina com `💬 Ideia de @usuario` antes das hashtags.
- TODO Téo 3D termina com a faixa: `python3 tools/comentario_destaque.py final <video> <saida> 2.5` (fala e cartão continuam iguais; pedido só escrito, nunca falado). Registre no episódio `comentario_destaque` e `faixa_final`.

## Técnicas de atenção D11–D14 (referência do dono, 10/12/2026; ver V8–V13 no AGENTE.md)
Só a técnica. Valem para Modelo 1 e Modelo 2, junto com D1–D10, sem mudar a regra de não pedir comentário na fala.
- D11. NÚMERO EXATO NO GANCHO (V8): se a regra da cidade tem número, ele é quebrado e específico e aparece como contador de HUD girando até parar em até 1 s.
- D12. "VOCÊ... MAS O TÉO..." (V11): uma vez, entre 20 e 45 s, o espectador no comum e o Téo na exceção.
- D13. ESCADA + "E ISSO FOI SÓ O COMEÇO." (V12) entre 40 e 45 s, com troca forte de cenário/cor no mesmo corte (re-gancho antes da queda de ~45 s).
- D14. ESCRITA AO VIVO (V10) e BARRAS DE COMPARAÇÃO (V9) como objetos 3D de cena (placa/quadro/caderno onde a escrita aparece letra por letra; barras como blocos que crescem), no máx. 1 de cada por vídeo.

## DOIS MODELOS DE VÍDEO 3D (dono, 8/12/2026)
O dono definiu dois modelos para o Téo 3D. Antes de produzir, veja em 3d/estado3d.json > "modelo_por_data" se o dono escolheu o modelo do dia ("1" ou "2"). Se não escolheu, a fábrica decide pela história: história tensa/mistério → Modelo 2; comédia leve → Modelo 1. Registre no episódio "modelo".

### MODELO 1 — "o do HUSS!" (comédia gostosa de assistir)
- Visual: personagens de Scene.tsx (Char, TEO, com contorno preto/toon), cidade colorida de dia, como src/eps/Huss.tsx. Base de produção: 3d/ep_huss + src/eps/Huss.tsx.
- Tom: comédia leve do dia a dia, regras T1–T9 (bordão sonoro, poderes aleatórios inúteis, Téo zoado que treina, cidade copiando no final).

### MODELO 2 — "tenso e realista, com humor de boa" (aprovado em 8/12 depois dos testes TesteR6/TesteLuz)
- Visual: personagens de BLOCO de src/CharR6.tsx (CharR6, TEO_R6): tronco 2x2x1, braços COLADOS no tronco em 3 peças (braço, antebraço, mão) com linha fina de divisória e cotovelo que dobra; pernas 1x2x1 com botas e cadarço em X; roupa desenhada no corpo (zíper com dentes e argola, bolsos com tampa e costura, alças, cinto com fivela, listras, crachá, vincos e trama de tecido); cabelo em mechas de 3 tons com franja; capacete com lanterna; plástico liso sem contorno.
- Movimento: andar fluido do CharR6 (walk = t*5 + fase diferente para cada personagem; braços com atraso e "ease", corpo sobe/desce e balança). Parado: idle = t.
- Luz de cinema: fundo escuro com névoa, luz azul de recorte vindo de trás, uma luz quente principal de lado (spot com penumbra), lâmpadas práticas; ThreeCanvas com a prop shadows e gl.shadowMap PCFSoft; chão e paredes com receiveShadow. Lanternas dos capacetes SUAVES como no CharR6 atual (dono 8/12: "não reflita tanto a lanterna"): não aumentar intensidade, feixe quase invisível (opacidade ≤ 0,02), capacete fosco.
- Cenários: realistas e detalhados (madeira, pedra, metal, cabos, placas com números), como src/eps/TesteLuz.tsx; cada frase com seu cenário (D1).
- Tom: história TENSA e realista (mistério, perigo, lugar proibido, regra cruel do mundo — como a referência dos "andares" de 8/12), mas SEMPRE com um humor de boa: 1–2 piadas leves por minuto (um personagem engraçado, um comentário do Téo, um detalhe absurdo), nada de terror pesado, sangue ou morte. Regras D1–D10 em cheio (mundo em níveis/ranking, "dizem que...", promessa boa demais, pistas estranhas, contadores e placas, closes expressivos, flash na virada). Final FELIZ (pode guardar a revelação para os últimos 5–10 s).
- O Téo no Modelo 2 é o TEO_R6 (mesmo rosto, cores, moletom com o logo e punho azul).
- MODELO 2 COM FILMES (dono 8/12): as histórias do Modelo 2 mantêm o MESMO LUGAR de filmes tensos (prédio, trem, labirinto: para reconhecerem a referência) com uma PEQUENA ALTERAÇÃO no que move a regra (ex.: comida → luz do sol) e precisam ser interessantes (problema que dói, mistério, algo pessoal, virada), mudando também o motivo da regra e o final, sem nenhum nome, cena, fala ou personagem do filme e sem o nome do filme no vídeo/capa/legenda. Regras completas e fila em 3d/historias/fila/filmes-modelo2.md.

## REGRAS DAS HISTÓRIAS DO MODELO 2 BASEADAS EM FILMES (dono, 8/12/2026 — obrigatórias)
- F1. MESMO LUGAR DO FILME (confira na web qual é o lugar de verdade antes de escrever — O Poço é um poço vertical subterrâneo com níveis em volta de um vão, não um prédio): poço continua poço, trem continua trem, labirinto continua labirinto, cidade de câmeras continua cidade de câmeras. Quem assiste reconhece a referência no primeiro plano. Nunca trocar o tipo de lugar (nada de trem virar ônibus).
- F2. MOTOR TROCADO: mude só a coisa que move a regra por outra do dia a dia (ex.: em O Poço desce comida → na nossa desce a luz do sol; tempo de vida → minutos de recreio; monstro → caminhão do silêncio).
- F3. TEM QUE SER INTERESSANTE DE ASSISTIR. Sem estas 4 coisas a história não entra na fila nem é produzida:
  1. um problema que DÓI nos primeiros 3 s (escuro, fome, frio, alguém sumiu, perigo);
  2. uma PERGUNTA misteriosa que só se responde no final;
  3. algo PESSOAL em jogo para o Téo (irmã, amiga, avó, ele mesmo);
  4. uma VIRADA que muda o sentido da regra.
  O humor é alívio (1–2 piadas leves por minuto), nunca o motor. Nada de "vilão fofo" que resolve tudo sem tensão.
- F4. Tudo o mais é nosso: personagens, nomes, cenas, falas, virada e FINAL FELIZ. Nunca usar nome, cena, fala, personagem ou símbolo do filme, e nunca escrever o nome do filme no vídeo, na capa ou na legenda.
- F5. Sem violência, sangue, morte ou terror pesado, mesmo que o filme tenha.
- F7. TEMA PRINCIPAL = ENTENDER A CIVILIZAÇÃO OU FUGIR DELA (dono, 11/12/2026). O Téo é sempre quem quer descobrir COMO aquele mundo funciona de verdade (quem manda, por que a regra existe, o que tem do outro lado) ou SAIR dele. Essa busca é o fio da história do começo ao fim, e não só um detalhe. Cada cena avança uma das duas coisas: uma pista nova sobre o mundo ou uma tentativa de fuga. A virada responde a pergunta "como esse mundo funciona?" e o final feliz é ele entender e mudar a regra, ou conseguir sair (e levar quem ele ama).
- F8. FURO ÓBVIO RESPONDIDO NOS PRIMEIROS ~10 s (lição do Poço da Luz, 11/12: 304 views contra 1.500 dos outros Téo). Antes de aprovar o roteiro, faça a pergunta de quem assiste: "por que ninguém simplesmente ___?" (sobe, desce, sai, desliga, conta pra alguém). A regra do mundo tem que impedir isso de forma clara e mostrada na tela (ex.: ninguém escolhe o andar, você é trocado de nível; a porta só abre por fora). No Poço da Luz, o Téo andava entre os andares e o sol ficava no alto, então todo mundo podia subir: REPROVADO.
- F9. O TÉO TENTA A SAÍDA ÓBVIA E FALHA. Na primeira metade ele tenta fugir ou quebrar a regra pelo caminho mais simples e vê na tela POR QUE não dá. Ele nunca fica parado esperando a história acontecer. O controle de qualidade do roteiro reprova se F7, F8 ou F9 faltarem.
- F6. A fila e os novos filmes ficam em 3d/historias/fila/filmes-modelo2.md; quando a fila baixar de 3, a produção busca filmes novos e só acrescenta os que passam em F1–F5.

## TÉO EXPLICA — vídeo explicativo semanal (dono, 11/12/2026; segunda 17:52)
> E0 — FORMATO MURALHA (dono, 14/12/2026, depois do 1º Téo Explica "elevador" ter 114 views, pulo 34%, tempo médio 12,6 s de 144 s, contra 1.329 do Especial da Muralha com o Téo, 39 s, pulo 25%). VALE POR CIMA de E2, E7, E8, E10, E14, E17 e E22:
> - DURAÇÃO 40–60 s (110–170 palavras), nunca mais. Só os 3–4 elos mais surpreendentes da corrente; o resto fica de fora.
> - ABERTURA = O FATO CHOCANTE em 0,0 s, dito pelo Téo e escrito grande, com a imagem acontecendo: "O cabo do elevador arrebentou… e ele não caiu." / "A Muralha foi colada com… arroz?". Nada de pergunta de aula ("Como um ___ consegue ___?") nem "se você fizesse o jeito óbvio" na 1ª frase.
> - Depois: "Sabe por quê?" e a corrente curta (explicação leiga → termo técnico no cartão amarelo), plano novo a cada 1–2 s.
> - RECAP de UMA frase (3–5 s) que volta ao fato da abertura, sem montagem longa e sem "PARABÉNS". Chamada final curta: "Segue que sexta tem outra." (sem as duas palavras para comentar).
> - Capa e 1ª linha da legenda = o fato chocante com "…?" (ex.: "O cabo arrebentou… e o elevador não caiu? 🛗"), não "Como funciona".
> - Continua valendo: pesquisa e números conferidos (E18), termo depois da explicação (E19), Téo aparecendo e narrando, música MC808, REGRA EXPLICADA ANTES e E15 (medir o recap).

Pedido do dono: "um horário por semana faça vídeos explicativos assim detalhados e com uma música bem legal" (2 referências: um porta-aviões e uma casa sendo construída, em 3D, explicados passo a passo). Ele escolheu: SEGUNDA 17:52 (no lugar do 2D), 3D COM O TÉO EXPLICANDO, e a MÚSICA ELE MANDA. Como sempre, das referências só sai a técnica: NUNCA fazer porta-aviões nem construção de casa, nem copiar frases, números ou cenas delas.
- E1. TEMA: "como funciona" algo real que todo mundo vê e ninguém sabe explicar (elevador, avião decolando, hidrelétrica, metrô, submarino, prédio no vento, descarga, geladeira, semáforo, freio do carro, ponte estaiada, foguete...). FATOS REAIS: confira na web (WebSearch) cada número e cada nome técnico antes de escrever; nada inventado. Registre as fontes em 3d/explica/<slug>.md. Nunca repita tema (3d/estado3d.json > explicativos).
- E2. ABERTURA (0,0 s): "Se você [fizesse o jeito óbvio], [dá errado de um jeito concreto, com número]." Ex. de forma: "Se você ___, ia precisar de ___ metros." Mostrado na tela com o fracasso acontecendo (cai, tomba, afunda, de um jeito leve e engraçado).
- E3. CORRENTE problema → solução: 6 a 9 elos. Cada elo: "Então você [solução, o Téo constrói/coloca na tela]" → "Esse é o/a [TERMO TÉCNICO]" (etiqueta grande com seta no objeto) → "Mas [problema novo]". O espectador "constrói" junto, em 2ª pessoa.
- E4. "É POR ISSO QUE...": 2–3 vezes, ligar a peça a algo que a pessoa já viu no dia a dia (o barulho, a rachadura, o lugar estranho onde fica).
- E5. COMPARAÇÕES DO DIA A DIA para todo número grande (campos de futebol, ônibus, carro popular, andares de prédio) e 1 metáfora simples por mecanismo ("como um estilingue ao contrário").
- E6. TELA: HUD com números grandes no topo que mudam (km/h, metros, segundos) com seta ▲▼ e "POF!"; etiquetas com linha apontando cada peça; X vermelho no que falha; marcadores numerados ①②③; visão em corte/raio-x quando a peça é escondida; legenda de UMA palavra por vez (D9).
- E7. RECAPITULANDO no fim: montagem rápida (1 corte por peça, ~10–15 s) passando a corrente inteira em ordem, e a última frase volta ao número da abertura.
- E8. CHAMADA FINAL: "Se você já sabia, comenta [PALAVRA A]. Se não sabia, comenta [PALAVRA B]." (duas palavras do próprio tema, ex.: uma profissão expert x aprendiz) + "Segue pra próxima explicação do Téo, toda segunda e sexta."
- E9. TÉO É O APRESENTADOR: ele narra em 1ª/2ª pessoa, aparece montando, apontando e se espantando (capacete ou boné do tema pode); humor leve (1 piada por minuto). Modelo 1 (cidade colorida, Char/TEO) com cenários limpos e objetos grandes e legíveis.
- E10. RITMO: 120–170 s (ou 55–80 s na versão rápida, E17), 2,8–3,4 palavras/s (380–520 palavras), 1 corte a cada 1,5–3 s, câmera sempre em movimento, o objeto principal crescendo peça por peça ao longo do vídeo.
- E11. CHECKLIST QUE ENCHE (referência 3, 11/12): no canto de cima, uma caixinha "KIT <NOME DO OBJETO> N/T" (ex.: "KIT ELEVADOR 3/7") que ganha um ✓ com o nome da peça a cada solução da corrente; o número sobe com "POF!". No RECAPITULANDO, a tela "TUDO JUNTO" mostra a lista crescendo item por item enquanto o objeto completo gira.
- E12. PALAVRA-TÍTULO DE CADA ETAPA: no topo, em letra grande estilo pixel/arcade (cor diferente por etapa), a palavra-chave da solução daquele trecho ("FREIO", "CONTRAPESO", "ESFRIA"), trocando a cada elo; a legenda de uma palavra continua embaixo.
- E13. DIAGRAMA EM CORTE com setas coloridas (azul = frio/entrada, laranja = quente/saída, linhas pontilhadas = caminho do ar/água/sinal) quando a explicação é de algo que não se vê; mini-telas de instrumento (radar, gráfico, painel) para mostrar o que um sensor "vê"; selo vermelho grande ("FRÁGIL", "PERIGO") no defeito da peça.
- E14. FINAL "PARABÉNS!": depois do recapitulando, faixa "PARABÉNS!" + "Você construiu um(a) <objeto>" sobre o objeto pronto, e só então a chamada das duas palavras.
- E15. MEDIR O RECAPITULANDO (dono, 14/12/2026: "depois de dar um bom tempo, ver se as pessoas estão assistindo a recapitulação, que é no final"): ao aprovar o explicativo, registre no item de 3d/estado3d.json > explicativos "recap_inicio_s" (segundo em que começa o "Recapitulando", tirado da transcrição com tempos do faster-whisper) e "duracao_s". Quem mede é a tarefa "Téo Explica · Publicar" (passo 0 dela), com o vídeo já tendo 3+ dias.
- E15. CASA/OBJETO EM CORTE "DE BONECA" (referência 4, 11/12): o objeto aberto de lado como casa de boneca, com o Téo e moradores em cada cômodo/parte, e a câmera passeando de um compartimento para o outro conforme a explicação; a peça nova acende/aparece no corte.
- E16. CARTÕES DE DADO na parte de baixo da tela: cartão escuro arredondado com rótulo pequeno + número enorme ("CHUVEIRO / 5.500 W"), barra de bateria/porcentagem que enche e esvazia, gráfico de linha que oscila, comparação lado a lado com duas cores ("NA SUPERFÍCIE 35 °C" vermelho x "A 2 METROS ~22 °C" azul), faixa dos dias da semana. Números SEMPRE conferidos (a referência errou o chuveiro: um chuveiro elétrico gasta uns 5.000–7.500 W, não 500 W).
- E17. DURAÇÃO: funciona também curto. Quando o tema tiver só 4–5 elos, faça a versão rápida de 55–80 s (mesma corrente, sem enrolar); com 6–9 elos, 120–170 s.
- REFERÊNCIA 5 (dono, 11/12 à noite: "usa termos técnicos para explicar para as pessoas leigas... quero que você utilize termos técnicos e que pesquise antes... ache tudo certinho"). Tema da referência PROIBIDO (casa em morro/encosta, pilotis, contenção de encosta); só a técnica abaixo vira regra:
- E18. PESQUISA ANTES DO ROTEIRO (obrigatória, nada de memória): 6–10 buscas (WebSearch + WebFetch das melhores páginas), priorizando fontes técnicas brasileiras: normas ABNT/órgãos públicos, manuais e catálogos de fabricantes, universidades, conselhos e associações de engenharia, livros técnicos; Wikipédia só como ponto de partida. Para CADA termo técnico, confirme em pelo menos 2 fontes independentes: o nome exato usado no Brasil, o que ele faz em 1 linha, o problema que resolve e 1 número real. Confirme também a ORDEM lógica da corrente (cada solução resolve de verdade o problema anterior, como um engenheiro faria). Grave tudo numa tabela no arquivo do roteiro ("termo | o que faz | problema que resolve | número | fonte 1 | fonte 2"). Termo sem 2 fontes = sai do vídeo. Nada inventado, nada "mais ou menos".
- E19. TERMO TÉCNICO SEMPRE DEPOIS DA EXPLICAÇÃO LEIGA: primeiro a solução em palavras do dia a dia, mostrada acontecendo ("Então você cava uma valeta que pega a água antes dela chegar"); só depois o nome certo ("Essa é a ___."). Nunca usar um termo antes de explicar. Versão longa: 7–10 termos reais; versão rápida: 4–6. O termo aparece falado e num CARTÃO GRANDE AMARELO com contorno preto, levemente inclinado, colado na peça, por ~1,5 s.
- E20. REFRÃO DE FRACASSO ORIGINAL (dono, 11/12 à noite: "não quero que você copie a frase de efeito... quero que você crie essa frase que fica se repetindo, depois do Mas; quero que seja original"): em alguns vídeos (não é obrigatório em todos), cada "Mas…" termina com uma frase curta de consequência CRIADA PARA AQUELE TEMA (3–6 palavras, engraçada, com a cara do objeto do vídeo), sempre a mesma dentro do vídeo e NUNCA repetida de outro vídeo nosso. PROIBIDO copiar ou imitar de perto a frase da referência ("e lá se vai a sua casa" ou "e lá se vai o/a ___"). Grave a frase do vídeo em estado.json > formatos > refraos (ou 3d/estado3d.json > explicativos) para nunca repetir. REBOBINAR EM TODO FRACASSO (com ou sem refrão, em todos os explicativos): o fracasso acontece na tela e logo depois um REBOBINAR rápido de ~0,6–1 s (a cena andando para trás acelerada, linhas de fita VHS, leve tremida e o ícone ◀◀ no canto, com som de fita voltando) leva de volta para antes do fracasso, onde entra a solução. O ciclo é sempre: explicação leiga → nome técnico → "Mas…" (+ refrão, quando houver) → continua.
- E21. TEMPO NA TELA: quando o problema leva tempo (anos, semanas de chuva, milhares de viagens), um ícone pequeno de relógio ou calendário no canto acelerando, com o número.
- E22. FECHO EM LISTA: depois da última solução da corrente, 2–3 detalhes finais rápidos sem "Mas" ("Coloque um ___ e um ___.") e então o PARABÉNS de E14.

- MEDIDAS DA REFERÊNCIA 5 (tiradas com a skill rea-video em 11/12; só técnica):
- E23. MUNDO CONTÍNUO E CÂMERA VIAJANTE: um único cenário 3D que evolui o vídeo todo (o objeto vai ganhando peças), com planos médios de ~3–4 s em que a câmera NÃO para: a cada ~0,5 s muda algo (aproxima, gira, desce para a peça nova, etiqueta entra). Nos fracassos, uma RAJADA de cortes curtíssimos (0,1–0,5 s cada, 6–10 cortes) com o estrago + o rebobinar (E20); depois volta ao ritmo calmo.
- E24. EFEITOS SONOROS NOS TEXTOS: ~1 efeito a cada 6–8 s (uns 20–25 num vídeo de 3 min, 10–16 sons diferentes), sempre colados na ENTRADA de um texto: "ding" quando o cartão amarelo do termo técnico aparece, "pop" quando entra etiqueta/número, "click" em contadores. Não em toda palavra da legenda. Sons criados ou de bibliotecas livres, nunca tirados de outro vídeo.
- E25. TEXTOS: legenda de UMA palavra branca com contorno preto (~4,4% da altura da tela) que entra com "pop"; o TERMO TÉCNICO em amarelo com contorno preto, um pouco maior (~4,6%), entrando com "pop" + "ding"; etiquetas com número em caixa vermelha seguindo o objeto quando for um dado (velocidade, altura).
- E26. MIXAGEM: voz (narração calma, ritmo médio) em -14 LUFS; música de fundo ~13 dB abaixo da voz; efeitos ~14 dB abaixo da voz (presentes mas nunca mais altos que a fala).

- MÚSICA (definida em 11/12): "MC808" (Koi-discovery, CC0, sem crédito obrigatório) em assets/musica/explicativo.mp3, escolhida por ser a mais parecida com a da referência do porta-aviões (batida eletrônica com 808, ~112 bpm). Use SEMPRE em todo Téo Explica: `from musica_fundo import trilha, ARQ_EXPLICA, LUFS_EXPLICA; music = trilha(DUR, sr=SR, alvo_lufs=-44, mono=True, abertura_s=2.5, abertura_db=14, arquivo=ARQ_EXPLICA, lufs_base=LUFS_EXPLICA)` (abertura em volume médio, depois baixinha sob a voz). O piano continua só nos outros vídeos. Se o dono mandar outra música, ela substitui esta.
- Capa: o Téo + o objeto grande + "COMO FUNCIONA" pequeno e o nome do objeto GRANDE (ex.: "O ELEVADOR"), tudo dentro da faixa central 1080x1440. Legenda: linha 1 = a pergunta ("Como um ___ consegue ___?"), uma linha "Manda pra quem...", #comofunciona #curiosidades #animacao3d.

## VLOG DO PRÉDIO — toda segunda 12:52 (dono, 13/12/2026)
> V0 — O VLOG VIRA HISTÓRIA (dono, 14/12/2026, depois de 3 vídeos de bastidores fracos: tour 13/12 172 views, pulo 46%; vlog 14/12 122 views, pulo 42%, 11,8 s). VALE POR CIMA de "Formato", "Conteúdo da semana" e "CONVERSAR" abaixo:
> - Toda segunda é uma HISTÓRIA CURTA do Téo (60–90 s, Modelo 1, mesmo nível dos Téo 3D) que SE PASSA dentro do prédio, com os agentes como personagens: um problema com algo em jogo na 1ª frase ("O agente das respostas sumiu… e o vídeo de hoje sai em 10 minutos."), escalada, virada e final feliz. Segue a Estrutura e a REGRA EXPLICADA ANTES (quem são os agentes e o que é o prédio, em meia frase).
> - Não é tour, não é bastidor narrado, não é selfie de vlog, não fala de views nem de "IA que trabalha pra mim" no começo.
> - "Link na bio" só no FINAL, natural, ligado à história ("quer ver ele trabalhando agora? Link na bio") + letreiro "LINK NA BIO" nos últimos 2 s.
> - Reaproveita os cenários do prédio (Predio.tsx) e as vozes dos agentes; tema escolhido na segunda, nunca repetido.

Pedido do dono: "uma vez por semana tenha um vlog: o Téo passa, anda e coloca sempre link na bio", para atrair gente para o link (hoje o Prédio Claude; depois o curso de como fazer vídeos com IA). O 1º vlog é o "Tour no Prédio Claude" (videos/especiais/predio-claude.mp4, aprovado pelo dono em 13/12).
- Base de código: src/eps/Predio.tsx (cenários prontos: fachada, recepção, elevador, 6º andar com as 6 salas, TV ao vivo, sala de descanso, set) e 3d/ep_predio/ (falas.py, voz.py, tempos.py, som.py). Copie para src/eps/Vlog<AAAAMMDD>.tsx e 3d/ep_vlog_<AAAAMMDD>/ e troque só falas, rota e planos. NUNCA construa cenários do zero.
- Formato: Téo de blocos (TEO_R6) filmando em selfie com o celular (braço aparecendo, tremidinho de mão, viradas de câmera com "whip"), interface REC + etiqueta de andar, legenda de UMA palavra. 60–90 s. Voz do Téo no Piper (sem ElevenLabs). Piano do canal.
- Conteúdo da semana (nunca repetir o vlog anterior): bastidores REAIS do que a fábrica fez na semana (vídeos que saíram, o que deu mais certo em views APROXIMADAS "em torno de…", algo novo no prédio, uma curiosidade de como o vídeo é feito com IA). Uma conversa curta e engraçada com um agente (piada recorrente: o agente das Respostas e o HUSS). Começa com gancho em 0,0 s; termina SEMPRE com o Téo dizendo "Link na bio" + o letreiro gigante "LINK NA BIO".
- Seguir as correções do dono no 1º vlog: celular passa de mão em mão de verdade; portas com moldura e vidro, personagens atravessando a porta; selfie sem rosto colado (selfie() com d*2 e fov 64; POV com fov+18).
- PRÉDIO INTEIRO PRONTO (dono 13/12): a "Pesquisa de sábado" completa o prédio 3D (lista em 3d/vlog/predio-3d.md). O TEMA do vlog NÃO é planejado antes: é escolhido na segunda, na hora, para nunca ficar repetitivo.
- CONVERSAR COM AS PESSOAS DE DENTRO (dono 13/12: "quero que ele converse com as pessoas dentro, que seja bem legal e atrativo"): o vlog é o Téo CONVERSANDO com os agentes e o elenco que está no prédio, não um tour narrado. 3 a 5 conversas curtas por vlog (2–4 falas cada), cada agente com a sua voz e a sua mania, com reação engraçada, fofoca de bastidor, uma surpresa ou um desafio. Variar o FORMATO toda semana (ex.: entrevista relâmpago, "um dia com…", desafio entre andares, chegada de elenco novo, pergunta do público respondida pelos agentes, "o que deu errado essa semana"), nunca repetir o formato nem as piadas das 2 semanas anteriores.
- Economia: falas conferidas com faster-whisper antes; folha de stills (node 3d/stills.mjs) antes do render; um render só; limpar_quadros.py depois do mux.
