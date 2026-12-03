# Estilo dos vídeos 3D do Téo (regra do dono, 30/11/2026)

O dono mandou 3 vídeos de referência (histórias "Nesta cidade..." em 3D de blocos) e pediu: "quero nesse estilo, com a musiquinha de fundo do primeiro, mas histórias que terminam felizes".
Copiar TUDO o que faz as referências viralizarem (formato, estrutura, ritmo, cortes, closes, legenda, câmera, números na tela, final emocionante, música baixinha). Nunca copiar premissa, falas, nomes, personagens, cenas ou a música delas: isso é do outro criador e o Instagram pode derrubar o vídeo por conteúdo repetido. Tudo é original e quem conta é sempre o Téo.

## Formato
- Cada vídeo 3D é uma HISTÓRIA COMPLETA num vídeo só: 90 a 150 s (alvo 110–130 s, 280–360 palavras faladas). Não existe "Parte N", votação, "anteriormente" nem "continua".
- Narração em 1ª pessoa pelo Téo, do começo ao fim, em tom de quem conta um causo (calmo, seco, com pausas curtas antes das viradas). Outros personagens falam pouco: frases curtas de 2 a 8 palavras.
- Final SEMPRE FELIZ e emocionante (regra do dono). Pode ter susto ou perigo no meio, mas a virada final resolve com afeto, coragem ou amizade.

## Estrutura (o que faz esse estilo prender)
1. 0–6 s, a REGRA DA CIDADE em 1 ou 2 frases: "Nessa cidade, [regra simples e visual]." + a consequência/preço. Primeiro quadro já mostra a regra acontecendo.
2. 6–25 s, 3 ou 4 EXEMPLOS RÁPIDOS e engraçados de moradores com nome ("O Seu Fulano fez X. Agora Y."), 1 frase cada, cada um com um número/detalhe concreto. Mostram como a cidade vive com a regra.
3. 25–40 s, O TÉO E O QUE ELE TEM A PERDER: uma pessoa ou bicho que ele ama, com um detalhe carinhoso e concreto (bolo de domingo, macarrão com almôndega, uma mania).
4. 40–90 s, O PROBLEMA E A ESCALADA: algo dá errado por causa da regra; 3 ou 4 passos, cada um pior; uma frase de outro personagem que volta depois (bordão da história).
5. 90–120 s, A VIRADA: alguém (ou algo) sabia mais / fez algo escondido por amor; a regra é usada de um jeito que ninguém pensou.
6. 120–130 s, FINAL FELIZ + ÚLTIMA FRASE que fecha o bordão ou a regra de um jeito novo (ex.: "Ninguém nessa cidade olha pra cima. Ele olha."). Sem pedir comentário na fala; o pedido vai na legenda do post.

## Imagem e montagem
- Mundo 3D de blocos (estilo do motor): cidade colorida, casas, ruas, muitos moradores ao fundo. Planos abertos da cidade inteira para a regra; closes de rosto nas emoções.
- Corte a cada 1–2,5 s acompanhando a frase (cada frase = 1 a 3 planos). Câmera sempre se movendo devagar (push-in, pan, travelling). Nunca imagem parada por mais de 2 s.
- O que a narração diz, a imagem mostra literalmente (objetos e números na tela quando a regra tem número: contador em cima da cabeça, relógio, placa).
- Expressões fortes nos rostos (olhos arregalados, lágrimas, sorriso grande). Lágrima e abraço no final.
- Legenda grande no centro-baixo, 1 a 3 palavras por vez, branca com contorno preto, a palavra-chave em AMARELO.
- Sem faixa "PARTE N". Capa com o título da história e o Téo em close.

## Música (pedido do dono, 30/11: "uma música suave de fundo, bem baixinha")
- Trilha ORIGINAL feita no som.py (nunca usar a música das referências).
- SUAVE: caixinha de música / sininho com notas espaçadas + pad macio. Sem bateria, sem batida marcada, sem grave forte, sem nada que chame atenção.
- BEM BAIXINHA: a música fica cerca de 26 dB abaixo da voz (voz em ~-14 LUFS no final, música sozinha em ~-40 LUFS). Debaixo da fala ela quase some; aparece um pouco só nos respiros entre as frases. Nunca usar "ducking" que suba a música nas pausas mais que 3 dB.
- Constante do primeiro ao último segundo, ~95–105 BPM, melodia simples de 4 compassos que se repete. Nos últimos 15–20 s a harmonia abre para maior, com o mesmo volume baixinho.
- Efeitos sonoros curtos só nos momentos marcantes (estalo, buzina, porta, sino), também abaixo da voz.
- Guarde a trilha base em 3d/public/trilha_base.wav na 1ª vez e reuse em todos os vídeos (identidade do canal), mudando só a duração e o final em maior.
- QC: meça a música sozinha (antes do mix) com ebur128; se passar de -36 LUFS, abaixe e refaça o mix.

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
- Rostos: bonecos de blocos com rosto desenhado bem expressivo (olhos grandes, sobrancelha, boca que muda), lágrimas visíveis, corações nos olhos, gota de suor. Metade do vídeo é close de rosto.
- Objetos que contam a história em close, legíveis em 1 s: calendário, carta escrita à mão, relógio, placa, tela de celular.
- Câmera: nunca parada; push-in lento nos closes, travellings e planos aéreos na cidade; cortes secos nas viradas.
- Luz e cor: cenário bem colorido e iluminado (dia ensolarado ou noite azul com janelas acesas), sombras suaves, fundo levemente desfocado nos closes.
- Legenda: CAIXA ALTA, 1–3 palavras por vez, branca com contorno preto grosso, palavra-chave em AMARELO, posicionada no terço de baixo do centro (sem cobrir o rosto).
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
