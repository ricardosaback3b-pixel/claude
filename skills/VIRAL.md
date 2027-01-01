> EQUIPE (dono, 22/12/2026, 18h35: "atualize todas as tarefas para o diretor distribuir", "nota abaixo de 7 manda de volta"; vale POR CIMA do texto de QUALQUER tarefa agendada em QUEM faz, QUEM avalia e O QUE ler): PARE AQUI. Leia `EQUIPE.md`, ache a sua tarefa na tabela e siga. Não leia este arquivo inteiro, mesmo que a tarefa mande: as regras da sua área saem com `python3 tools/regras.py <agente> <formato>`, que indica um arquivo para ler até o fim. O que entregar, horários, travas, contas e publicação continuam os da tarefa.

> SKILLS (dono, 13/12/2026): antes de começar, leia `skills/MAPA-SKILLS.md` e use as skills da seção da sua tarefa e do tipo de vídeo. Ele manda por cima de listas de skills mais antigas.

# VIRAL.md — as partes mais virais, para TODA ferramenta de vídeo da fábrica
Pedido do dono (11/12/2026): "quero as partes mais virais nas regras das coisas que você usa para fazer os vídeos".
Vale para todos os kits de `skills/` (zach-d-films, minecraft, low-poly, kurzgesagt, stick-figure, explainroo), para o motor 2D (`tools/render_part.py`) e para o motor 3D (`3d/`). Leia ANTES do roteiro e confira de novo no Controle de qualidade. A seção 0 (tabela por categoria) manda por cima das seções 1–8: as seções 1–8 são o padrão geral, e onde a tabela marca ❌ para a categoria do vídeo, aquele item NÃO se usa. Fontes: insights da conta (APRENDIZADOS.md), referências virais do dono (regras gerais, nunca copiar tema, fala, nome ou cena) e as medidas tiradas com a skill rea-video. Quando APRENDIZADOS.md mudar, atualize esta página.

## 0. O QUE FUNCIONA EM CADA CATEGORIA (dono, 11/12: "tem coisas que funcionam em categorias, em outras não; veja qual funciona e qual não")
> CALIBRAR O VIRAL PREDICTOR (dono, 15/12/2026; tarefa Fechamento da noite, junto com esta tabela): para cada vídeo com 24h+ que tenha "viral_predictor" registrado, compare a nota com as views reais. Se a nota errou feio (nota 70+ e o vídeo foi abaixo da mediana da categoria, ou nota abaixo de 50 e foi bem), escreva em skills/viral-predictor/APRENDIZADOS.md > "Calibração" o que a nota não viu e ajuste a régua, e no Registro marque a linha com as views. Commit e push junto com esta tabela.

Legenda: ✅ funcionou NA CONTA nesta categoria · ❌ não funcionou nesta categoria · ⚖️ neutro ou misto · 🧪 sem dado ainda nesta categoria (vem de referência ou de outra categoria: usar como TESTE e medir) · — não se aplica.
Regra de uso: aplique os ✅ da categoria; nunca use os ❌ dela; no máximo 2 itens 🧪 por vídeo, registrados na ficha em "testes" para a análise da noite medir. Um ✅ de uma categoria NÃO vale automaticamente para outra: lá ele é 🧪 até ter dado.
Dados até 31/12/2026, 23:23 (APRENDIZADOS.md; Windsor com o plano Basic: reels do Instagram e TikTok com retenção). A análise da noite atualiza esta tabela por categoria.

| Técnica | Téo 3D (história) | Séries 2D (partes) | Conto | Civilização 2D | E se / Explicativo 2D / Especial | Téo Explica |
|---|---|---|---|---|---|---|
| Regra do mundo/"Nessa cidade" + protagonista nos 3 s | ✅ (4 de 4 acima de 1.400 views) | 🧪 | — | 🧪 | — | — |
| Gancho de 1 frase em até 1,5 s + texto/banner grande + rosto em 0,0 s | 🧪 (não medido isolado) | ⚖️ (Linda P4 pulo 21,3% x Shopping P1 24h pulo 49%; os dois ~119 views, sem ganho de alcance) | ⚖️ (A Festa 24h: 660 views mas pulo 34,5%, perto da conta) | ✅ n=1 (Hotel Estrela 24h: pulo 26,0% x ~40% da mediana 2D; 661 views) | 🧪 (Muralha 13/12 parcial: pulo 21,7%) | 🧪 |
| Gancho de 2 frases / 3 s+ | 🧪 | ❌ (Apagão P2: pulo 63%, o pior) | 🧪 | 🧪 | 🧪 | 🧪 |
| Bordão/som-assinatura em 0,0 s | ⚖️ (HUSS!: menor pulo, 20,8%, mas tempo médio 42 s; Poço 24h: pulo 27,7%, 316 views, sem ganho) | 🧪 | 🧪 | 🧪 | 🧪 | 🧪 |
| Tema leve x poderes | ⚖️ (rendem igual; a premissa + Téo é o que segura) | — | ✅ leve | — | — | — |
| Duração acima de ~105 s | ❌ (não aumenta o tempo assistido; teto ~60 s) | — | ⚖️ (A Festa ~96 s 665 x Piano 110 s 188 e Bilhetes 89 s 117, pulo 50,9%: os 2 contos mais recentes caíram com e sem duração longa; n=4, não é só a duração) | 🧪 | — | ⚖️ (elevador 144 s: 125 views, 9% assistido, n=1) |
| Vídeo curto de ~55–70 s | ✅ n=5 (Cidade P1 65 s: 1.538, 76% assistido; P2 66 s: 1.367, 66%; P3 58 s: 864, 89%; Toque P1 57,7 s: 1.719; Cubo das Salas 69,3 s (história completa, 25h): 1.540, pulo 22,1%, 45% assistido) | — | — | — | — | ⚖️ (avião 51 s: 252, 37% assistido; airbag 47,8 s: 137, pulo 42,6%, 19% assistido — curto não basta) |
| Teto rápido do Téo 3D (entrega quase tudo em ~2h; envios 0–1) | ⚖️ n=4 (30/12: Vila fechou ~22h com 1.375, pulo 24,5% — de 1.352 em 1h40 para 1.375; 29/12: Cidade Sem Cor 1.368, Espirro 1.378 — 1.350 em 1,5h e +2% em 22h —, todos ~9% abaixo da mediana 1.513 com pulo bom 24–30%: o que falta é envio; testar momento "isso é a cara de alguém" dentro da história) | — | — | — | — | — |
| Série curta do Téo (Parte N/3, um dia após o outro) | ❌ (25/12: 4 de 4 partes 2+ abaixo da mediana do Téo ~1.500; Cidade 1.542 → 1.371 → 865; Toque 1.719 → 810 → 624; a P3 fica com 40–56% da P1) | — | — | — | — | — |
| Modelo 2 (filme tenso, luz de cinema, CharR6) | ✅ quando a história faz sentido (3 de 4 na mediana ~1.510 ou acima: Toque P1 1.719, Cubo 1.540, Trem 1.513; exceção Poço 322) | — | — | — | — | — |
| Mundo que não faz sentido / furo óbvio sem resposta | ❌ (Poço da Luz 322 x Trem 1.505 no mesmo Modelo 2) | 🧪 | — | ❌ (regra criada por isso) | — | — |
| Pergunta no meio do vídeo | ⚖️ (Poço 24h: pulo 27,7%, 0 comentários, n=1) | 🧪 | 🧪 | 🧪 | 🧪 | 🧪 |
| Re-gancho aos 40–45 s | ⚖️ (Trem 24h: 53,5 s de 120 s = 45%, não passou do teto de ~58 s; n=1) | — | 🧪 | ⚖️ (Hotel Estrela 24h: 29,8 s de 87 s = 34%, n=1) | 🧪 | 🧪 |
| Final em loop | ⚖️ (neutro) | — | 🧪 | 🧪 | 🧪 | 🧪 |
| Mistério pessoal/família | 🧪 | ✅ (Último Ônibus: menor pulo das séries) | ✅ (A Carta 470; 47 Áudios do Vô 1.211, pulo 30,2%) | 🧪 | — | — |
| Abrir com o resultado/final em 0,0 s (imagem + frase do resultado) | 🧪 | — | 🧪 | 🧪 | ✅ n=1 (Pipoca "ESSE ANO ELE VIU OS FOGOS": 1.566, a maior da categoria) | — |
| Gancho com número estranho + hora ("47 áudios de zero segundos às 6h03") | 🧪 | — | ⚖️ n=2 (47 Áudios 1.213 x Pisca-Pisca "às 5h30… 214 metros" 30h: 200 views, pulo 37,4%, 24% de 96 s; o número estranho sozinho não basta — testar conto ≤60 s) | 🧪 | 🧪 | — |
| Votação A/B ou por palavra | — | ❌ (0–4 votos) | — | — | — | — |
| Parte 2+ abrindo com a regra/fato novo em 0,0 s (sem recap) | ❌ n=3 (Toque P2 sem recap: pulo 30,3% x 23,5% da P1; Toque P3 "MIL PESSOAS. ZERO SOM.": pulo 35,4%, 624 views; só a Cidade P3 melhorou o pulo, 21,3%) | 🧪 | — | — | — | — |
| Recap/exposição logo após o gancho | — | ❌ (Ponte P2: pulo 50%) | — | — | — | — |
| Pedido de curtida/saldo no começo | — | ❌ (Linda P1: 117 views) | — | — | — | — |
| Abrir com cenário parado | 🧪 | ❌ (Teleférico: pulo 41–53%) | 🧪 | 🧪 | 🧪 | 🧪 |
| Partes 2+ de série | — | ❌ (84–316 views; finais sem bump: Linda P5 FINAL 125, Shopping P2 FINAL 139; séries encerradas) | — | — | — | — |
| História completa numa parte só | ✅ | — | ✅ (A Carta 469; A Festa 660; mediana 2D ~130) | ❌ n=3, 2 abaixo (28/12: Relógio Parado 24h+ 163, pulo 45,6%, 10% de 81,6 s assistido; O Mar Devolve 59, pulo 45%; só o Hotel Estrela 665, pulo 26%; os de 78–82 s não seguram — próxima ≤60 s) | ✅ (formato) | 🧪 |
| "Manda pra quem…"/pedido de envio | ❌ (quase 0 envios; o único vídeo com envios em massa, Fala A 2.950, tinha o envio na PIADA, não no pedido) | ❌ | ❌ | 🧪 | 🧪 | 🧪 |
| Hashtags/palavras de busca na legenda | 🧪 (teste adiado: o Téo de 31/12 virou meme; vai no próximo Téo 3D de história) | ⚖️ (sem ganho, n=1) | 🧪 | 🧪 | 🧪 (Burj Khalifa 31/12 com 2ª linha de busca: 1.183 em ~5h30, medir com 48h) | 🧪 |
| Regra/premissa explicada antes do problema (R1–R4) | 🧪 | — | ⚖️ n=1 abaixo (Piano 24h: 187 views x mediana dos contos 469; pulo 27%, só 26% de 110 s assistido — a duração pesou mais) | 🧪 | 🧪 (E se moeda 24h: 280 views, pulo 34,1%, 44% assistido; 1º E se, sem mediana da categoria; ~2x a mediana 2D) | 🧪 |
| Explicação leiga → termo técnico → "Mas…" + rebobinar | — | — | — | — | 🧪 (referências do dono) | 🧪 (referências do dono) |
| Construção bloco por bloco (Minecraft) | — | — | — | — | ✅ n=3 (Muralha 1.195 / 1.340, pulo 19–26%; Pirâmide numa SEXTA 11:52: 1.211, pulo 28,8%, 38% de 36,9 s → o formato não depende do domingo) | — |
| Especial curto com fato real (low-poly, blocos ou 3D realista; história curta + fato na legenda) | — | — | — | — | ✅ n=7, qualquer dia (Motor em Chamas avião 3D realista COM rótulo de IA, segunda 11h, 24h+: 1.626 = o maior da categoria, mesmo com pulo 43,8%; Pipoca low-poly SEM o Téo: 1.567; Luz do Quiosque 1.447; Muralha 1.340/1.195; Pirâmide sexta 1.211). Realista feito com IA: sempre com rótulo (Instagram tira da recomendação os sem rótulo desde dez/2026) | — |
| Formato Muralha no Téo Explica (40–60 s, fato chocante em 0,0 s) | — | — | — | — | — | ⚖️ n=2 (avião 252, pulo 29% x airbag 137, pulo 42,6%; os 3 Téo Explica ficaram em 127–252, ~10x abaixo da Muralha do domingo) |
| Comédia curta de 20–25 s com áudio-meme + Téo Modelo 2 ("Ele só pediu pra falar A") | 🧪 | — | — | — | ✅ n=1, diferença gigante (Fala A 24h+: 43.975 views, 34 mil de alcance, 2.950 ENVIOS = 6,7/100 views, 109 salvos; pulo 33,6%, 43% assistido — a retenção foi comum, o envio da piada reconhecível é que explodiu; ~30x a mediana do Téo; seguidores ~30 → 88. Testes 2 e 3 no ar: Bailão 31/12 e Dormir cedo 1/1; vira ✅ firme se 2 de 3 passarem de 1.500) | — |
| Bastidores / tour / vlog do Prédio | — | — | — | — | ❌ (24h+: tour 189, pulo 43%; vlog 14/12 132, pulo 42,7%) | — |
| Vlog = história do Téo no prédio (V0, segunda 12:52) | — | — | — | — | ⚖️ n=1 (21/12 voz de esquilo: 160 views, pulo 35,9%, 14,2 s de 61 s = 23% x bastidores 134–220; melhorou o pulo, não o alcance) | — |
| Téo narrando/aparecendo em vídeo de outro formato | ✅ | 🧪 | 🧪 | 🧪 | ✅ no E se n=3 (Buraco 1.078, Bexigas 1.212 e Meia-Noite 1.259 com o Téo, pulo 30–37%, x E se moeda sem o Téo 282 = ~4x); ⚖️ no especial (Muralha COM 1.340 x SEM 1.195; Pipoca SEM 1.566 > Luz COM 1.447: o Téo não é o que puxa no especial) | ✅ (formato) |
| Herói-edit do Téo (especial curto de herói, 60–75 s) | — | — | — | — | ⚖️ n=2 (Heroína 66,9 s: 1.392, pulo 31,4%; Rei do Cristal Verde 71,8 s, premissa confusa "funeral": 748, pulo 42,4%, 28% assistido; vale só com premissa clara de 1 frase) | — |
| TikTok: 1º quadro com regra escrita + movimento | 🧪 (perde 40–55% entre 1 e 3 s; Cidade Sem Cor segurou 57% em 3 s e 31% assistido, parcial <48h) | — | — | — | — | ⚖️ (elevador: 58% em 3 s, o melhor do TikTok; conta nova, n=1) |

## 1. Os 3 primeiros segundos (onde a conta mais perde gente)
- Fala começa em 0,0 s. Nada de tela vazia, cartão escuro ou clima.
- Gancho de UMA frase em até 1,5 s (gancho de 2 frases / 3 s+ derrubou: pulo de 63%). Melhor pulo da conta: 1 frase + texto grande + rosto/objeto principal em 0,0 s.
- 1º quadro já com o texto GRANDE do gancho (até 5 palavras) + algo em MOVIMENTO (no TikTok metade sai antes de 3 s).
- A 1ª frase tem algo PESSOAL em jogo ou um fracasso concreto com número ("Se você ___, ___ metros"). Nos mundos com regra: "Nessa cidade/Nesse mundo…" + a regra + quem é a exceção.
- Som curto e marcante em 0,0 s ajuda a segurar o começo (bordão/som-assinatura), mas sozinho não segura o meio.

## 2. O meio (onde os vídeos bons param: ~58–60 s de tempo médio)
- Informação NOVA a cada plano nos primeiros 15–20 s; cada frase com imagem própria que a ilustra literalmente.
- Corte ou mudança forte a cada 1,3–2,5 s; câmera nunca parada (a cada ~0,5 s algo muda dentro do plano).
- RE-GANCHO entre 40 e 45 s: frase curta que abre um mistério novo + troca forte de cenário/cor.
- Números e etiquetas na tela (contadores com ▲▼ e "POF!", cartões de dado, termo técnico em amarelo).
- Efeitos sonoros colados na ENTRADA dos textos: "ding" no termo/revelação, "pop" em etiqueta/número, ~1 a cada 6–8 s.
- Legenda de UMA palavra por vez, branca com contorno preto, palavra-chave colorida.

## 3. Duração
- Histórias completas e explicativos longos: 100–115 s (mais longo não aumenta o tempo assistido).
- Formatos curtos (E se, especial, explicativo 2D): 30–75 s, sem enrolar.
- Contos: 90–120 s (renderam ~3x a mediana 2D).

## 4. Final
- Fecha a promessa do começo (a regra, a pergunta, o número da abertura). Final feliz nas histórias.
- Última frase curta; o vídeo acaba logo depois dela (sem cartão longo).
- Motivo para SEGUIR, dito de forma concreta ("história nova do Téo toda terça, quinta e domingo", "toda segunda um explicativo").

## 5. O que NÃO depender (dados da conta)
- Votação A/B ou por palavra: 0–4 votos por vídeo. Pode existir, mas o vídeo não pode depender dela.
- "Manda pra quem…" quase não gera envios: pode ficar na legenda, mas nunca no lugar de um final forte.
- Recap longo depois do gancho, pedido de curtida/saldo no começo, abrir com cenário parado: derrubam.
- Hashtags e palavras de busca na legenda: sem ganho medido.

## 6. Capa e TikTok
- Capa no pico da ação (objeto/personagem grande), título legível, tudo na faixa central 1080x1440 (quadradinho do perfil).
- TikTok: o 1º quadro é a capa; regra/pergunta escrita grande + personagem/objeto em movimento; título com pergunta direta.

## 7. Por ferramenta (o que a torna viral)
- zach-d-films (E se…?): pergunta em 0,0 s; "muita gente acha…" → "Mas…"; impacto em câmera lenta + onda vermelha no pico; 1 corte a cada 1,5–2 s; resposta surpreendente no fim.
- minecraft (construção em blocos): a construção cai bloco por bloco NO RITMO da fala; cada etapa com etiqueta + número real; fracasso → rebobinar → solução; final com a frase que junta todos os passos e a obra pronta girando (60–80 s; AGENTE.md > EXPLICAR O NEGÓCIO INTEIRO).
- low-poly: micro-história com algo pessoal em jogo em 0,0 s; 3–5 cenas; virada emocional + final feliz; legenda amarela pequena do kit.
- kurzgesagt / stick-figure / explainroo (explicativos 2D): fato surpreendente com número em 0,0 s; explicação leiga → termo técnico (cartão amarelo + "ding") → "Mas…" + rebobinar; 1–2 "É por isso que…" ligados ao dia a dia; termos pesquisados em 2 fontes.
- Motor 2D (séries finais, civilizações, contos): banner + rosto em 0,0 s; fato vira objeto (V1); contexto antes de qualquer pedido; furo óbvio respondido cedo nas civilizações.
- Motor 3D (Téo): regras de 3d/ESTILO.md; Téo e a regra do mundo nos 3 primeiros segundos; re-gancho aos 40–45 s.

## 8. Nota viral (QC, 0–2 cada; 8+ aprova)
parada do dedo (0–1,5 s) · gancho de 1 frase com algo em jogo · ritmo e informação nova até 20 s · re-gancho/curiosidade no meio · final que fecha a promessa + motivo para seguir.
