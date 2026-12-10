# Nessa cidade, o sol é dividido por andar

Modelo: 2 (CharR6/TEO_R6, luz de cinema com sombras, lanternas suaves, cenário realista).
História completa do Téo, ideia do poço vertical de níveis (F1: o lugar continua um POÇO subterrâneo com andares em volta de um vão); motor trocado (F2): pelo vão não desce comida, desce a LUZ DO SOL, de espelho em espelho. Estreia: quinta 10/12/2026, 21:52 (Brasília). Tom: tenso e misterioso, com humor de boa (Osmar de protetor no nariz, cachorro de óculos escuros, cueca secando no raio de sol, o Téo mandando "OI" de trás pra frente). Gíria: "Mano... Sinistro." (Bia). Final feliz.
Narrador: Téo (voz travada). Gancho (1ª frase) na voz do narrador do canal (ElevenLabs).

## As 4 coisas (F3)
1. Problema que DÓI nos primeiros 3 s: a irmãzinha do Téo, a Lili, tem medo do escuro e só ganha 1 minuto de luz por dia.
2. PERGUNTA até o final: quem manda a luzinha que pisca "três longas, duas curtas" toda noite pelo poço? ("dizem que é fantasma do andar 27, vazio há dez anos")
3. Algo PESSOAL: a lanterna da Lili quebra e ela fica no escuro; o Téo sobe pelo poço por ela.
4. VIRADA: no 27 mora a vovó Zezé, sozinha há 10 anos; ela virou os espelhos de propósito para mandar a luz dela pra baixo — o minuto de luz da família do Téo vinha DELA. O sinal era um "OI" esperando resposta.

## Testes do dia (APRENDIZADOS.md)
- PERGUNTA NO MEIO (~40%, 48,8 s): "Quem você acha que manda essa luz? Comenta antes do final." + faixa amarela na tela.
- SOM-ASSINATURA (Modelo 2): bipe original do código "OI" (3d/audio/poco-sinal-oi.wav) em 0,0 s e mais 5 vezes (32,7 / 69,2 / 93,7 trocado "IO" / 97,8 / 112,7 s todos juntos).
- Re-gancho aos ~45–52 s: espelhos virados + a lanterna da Lili quebra.

## Pistas plantadas que voltam
- O código "— — — • •" (OI) que pisca subindo pelo poço; o Téo anota no caderno "TODA NOITE ?".
- Os espelhos do 27 "virados".
- Os desenhos de sol da Lili na parede.

## Elenco
- Téo (TEO_R6), Bia (versão R6, jaqueta verde, tranças), seu Osmar (versão R6, camisa listrada azul, boné, NARIZ BRANCO de protetor).
- NOVOS: Lili (irmã do Téo; R6 escala 0,72, pijama rosa listrado, coque) e vovó Zezé (R6, cardigã lilás com avental bege, coque branco). Vozes novas em estado3d.json > vozes.
- Moradores sem fala: VIZ1–VIZ4 em src/eps/Poco.tsx; cachorro de óculos escuros.

## Roteiro (116,6 s de fala + cartão 2,8 s; 361 palavras) — cenário e objetos de cada frase (D1)
| Fala | Cenário e objetos (D1) |
|---|---|
| (ElevenLabs) "Nessa cidade, o sol é dividido por andar." + SINAL | Poço visto de cima (grama, mureta, árvores, placa POÇO), 10 andares descendo para o escuro, luzinha piscando lá no fundo; corte para o buraco visto de baixo, céu branco e sol |
| "E a minha irmã só ganha um minuto por dia." | Quarto do 47: Lili de pijama, lâmpada pendurada, timer vermelho na parede 01:00 → 00:59 |
| "A cidade é um poço. Cinquenta andares, debaixo da terra." | Vão com andares empilhados, placas ANDAR N; MAPA 2D do poço (50 níveis do amarelo ao preto, raio de sol em zigue-zague, etiquetas 1 / 27 ??? / 47 / TÉO ▶) |
| "O sol entra por um buraco lá em cima e desce de espelho em espelho." | Buraco na grama visto de cima; espelho de canto brilhando no andar 3 |
| "No primeiro andar, é sempre de dia. O seu Osmar passa protetor até no nariz." | Andar 1 claro: guarda-sol, espreguiçadeira, caixa "FPS 90", plantas; Osmar de nariz branco (close) |
| "No quinto andar, até o cachorro usa óculos escuros." | Andar 5 com plantas, vizinha; close do cachorro de óculos escuros (prova, D10) |
| "No trinta, a luz já chega cansada." | Andar 30 marrom, varal, moradora com cara de cansada |
| "E no quarenta e sete, onde eu moro, cada família tem um minuto de lâmpada por dia." / "O resto é lanterna." | Andar 47 escuro: Téo com lanterna, portas 47A–D com timer 01:00, lâmpada "1 MIN"; moradores com lanterna e capacete |
| "A Lili, minha irmã, tem medo do escuro. Ela conta cada segundo." / Lili: "Cinquenta e oito... cinquenta e nove..." / "Apagou." | Quarto: Lili e Téo, desenhos de sol na parede, timer 00:57 → 00:58 → 00:59 → 00:00; tudo apaga (só luz azul) |
| "Mas toda noite, acontece uma coisa estranha." + SINAL / "Uma luzinha pisca, subindo pelo poço. Sempre igual. Três longas, duas curtas." | Téo no parapeito à noite; vão escuro com a luzinha subindo; close do Téo; caderno com "— — — • •  TODA NOITE ?" |
| "Dizem que é um fantasma do andar vinte e sete. Que está vazio há dez anos." / Bia: "Mano, fantasma de lanterna? Sinistro." | Vizinhos cochichando com lanternas; andar 27 com placa vermelha, porta pregada com tábuas e "VAZIO"; Bia com a lanterna no queixo |
| "E tem mais. Os espelhos do vinte e sete são todos virados." | Espelhos tortos do 27 + placa "VIRADOS?" |
| "Quem você acha que manda essa luz? Comenta antes do final." | Close do Téo + faixa "QUEM MANDA A LUZ? COMENTA ANTES DO FINAL"; luzinha no vão |
| "Naquela noite, a lanterna dela quebrou." / Lili: "Téo, tá muito escuro!" | Lanterna piscando no criado-mudo, "POF!"; Lili chorando no escuro azul |
| "Então eu fiz o que ninguém faz. Subi pelo poço." / "Quarenta e seis. Quarenta. Trinta e cinco. Cada andar mais claro." | Téo com lanterna subindo a escada de serviço do vão; HUD ANDAR 46 ▲ 40 ▲ 35 ▲, LUZ 0 → 2 → 6 min |
| "No trinta e dois, um vizinho secava a cueca no raio de sol." | Vizinho de braços pra cima no varal; close da cueca rosa de bolinhas no raio de sol |
| "Até que eu cheguei no vinte e sete. Escuro. Silêncio." + SINAL / "E a luzinha piscou. Bem na minha cara." | Andar 27 empoeirado, planta seca, cadeira no parapeito; HUD 27 / LUZ ???; flash do sinal no rosto do Téo |
| "Não era fantasma. Era a vovó Zezé." / Zezé: "Oi, menino! Finalmente alguém subiu!" | Silhueta com caco de espelho piscando → lâmpada acende: vovó Zezé sorrindo, acenando |
| "Sozinha há dez anos, ela mandava um oi com um caco de espelho. Todo dia. Esperando resposta." | Parede de risquinhos "3.650 DIAS", bule, fotos; caco de espelho piscando na mão dela; Zezé de costas olhando o vão |
| "E os espelhos virados? Ela virou de propósito." / Zezé: "Aqui em cima sobra luz. Eu mando pra baixo, escondido." | Zezé empurrando o espelho com um cabo de vassoura; raio de luz descendo pelo vão até o 47 |
| VIRADA (flash branco): "O nosso minuto de luz não vinha da cidade. Vinha dela." | Quarto da Lili com o raio entrando pela janela; close do Téo emocionado |
| "Eu peguei a lanterna e respondi." + SINAL trocado / "Eu errei. Mandei de trás pra frente." / Zezé: "Quase, menino!" + SINAL certo | Téo levanta a lanterna; placa "IO" vermelha; Zezé rindo; Téo pisca OI certo, ela comemora |
| "No dia seguinte, os cinquenta andares arrumaram os espelhos juntos." | Vão claro com moradores em todos os andares ajeitando espelhos; Osmar de nariz branco ajudando |
| "E pela primeira vez, o sol chegou no fundo do poço." / Lili: "Olha! Luz de verdade!" | Flash; câmera desce até o andar 50 com mancha de sol no chão; HUD ANDAR 50 / SOL ▲; Lili pulando no raio de sol |
| "A vovó Zezé ganha visita todo dia. Até do seu Osmar. De nariz branco." | Andar 27 claro com plantas: Zezé, Téo, Lili, Bia; close do Osmar de nariz branco |
| "E toda noite, o poço inteiro pisca oi." + SINAL (todos) | Vão à noite com luzes em todos os andares piscando o código juntas |
| "Nessa cidade, o sol, é dividido por andar. Agora, ele é dividido com todo mundo." | Turma no parapeito do 27 na luz; câmera sobe pelo vão até o céu; cartão @mundoemhistorias |

## Legenda do post
Nessa cidade, o sol é dividido por andar. ☀️
A minha irmã só ganhava um minuto de luz por dia… até eu descobrir quem mandava aquela luzinha.

Manda pra quem divide até o último pedaço com você 💛

#historiacurta #animacao3d #nessacidade

## Capa
Close do Téo com a lanterna no vão escuro do poço, luz vinda de cima; caixa azul-escura "NESSA CIDADE..." e o título grande "O SOL É DIVIDIDO POR ANDAR".
