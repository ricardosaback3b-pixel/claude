# Nessa cidade, a nota decide o seu vagão

Modelo: 2 (CharR6/TEO_R6, luz de cinema com sombras, cenário realista).
História completa do Téo, ideia de um trem em vagões por classe (F1: o lugar continua um TREM que nunca para, vagões numerados da frente ao fundo); motor trocado (F2): o seu vagão não é decidido por dinheiro, é decidido pela NOTA DA PROVA. Estreia: domingo 13/12/2026, 21:52 (Brasília). Título travado pelo cartaz EM BREVE de 13/12. Tom: tenso e misterioso, com humor de boa (boia de pato na piscina do trem, sanduíche "de ontem", ensaio de dança no fundão, "Vermelho. Claro.", pastel infinito). Gíria: "menos mil pontos de aura" / "mais mil pontos de aura" (Bia). Final feliz.
Narrador: Téo (voz travada). Gancho na voz do Téo: os créditos do ElevenLabs acabaram (sobravam 59 caracteres; o gancho + 20 pedia 60).

## As 4 coisas (F3)
1. Problema que DÓI nos primeiros 3 s: a melhor amiga do Téo, a Bia, caiu pro último vagão (o fundão) por MEIO PONTO.
2. PERGUNTA até o final: quem é o maquinista que ninguém nunca viu, e por que toda prova volta com o carimbo "ALGUÉM CONSEGUE LER ISSO?"
3. Algo PESSOAL: o Téo (vagão 11) só vê a Bia (vagão 12) pela janelinha da porta e vai pedir o meio ponto dela.
4. VIRADA: o maquinista, o vovô Vicente, não consegue ler o manual do freio (escrito à mão, letra feíssima). Ele separou o trem por nota para os melhores sentarem perto e lerem pra ele — a nota nunca foi prêmio, era um pedido de ajuda. Quem lê é a Bia, justamente a da "letra feia" que perdeu meio ponto.

## F7–F9
- F7 (entender a civilização / fugir): o Téo quer entender quem manda no trem e tirar a Bia do fundão; cada vagão traz uma pista (carimbo igual no 8, "quem chega no 1 nunca volta" no 4, porta nunca batida no 1).
- F8 (furo óbvio respondido em ~10 s): "Por que ninguém vai pra frente? A porta só abre com o crachá da nota certa." "E pra fora? Só com o trem parado. E ele nunca para." (placa SÓ ABRE PARADO + HUD VELOCIDADE 120 / PARADAS 0).
- F9 (tenta a saída óbvia e falha): o Téo encosta o crachá na porta → BIP, LED vermelho ("Vermelho. Claro."), então vai pelo duto do teto.

## Testes do dia (APRENDIZADOS.md)
- Algo pessoal já na 2ª frase (Bia caiu por meio ponto) + APITO original em 0,0 s.
- Re-gancho "E isso foi só o começo." com troca forte de cor (marrom → azul do duto) aos ~53 s (a montagem dos exemplos e de F8 empurrou para depois dos 40–45 s pedidos).
- D12: "Você esperaria a próxima prova. Eu fui pedir meio ponto pro maquinista."

## Pistas plantadas que voltam
- O carimbo "ALGUÉM CONSEGUE LER ISSO?" no verso de todas as provas (volta brilhando na virada).
- A "letra feia" da Bia (-0,5) — é ela quem lê o manual.
- A corda vermelha "NÃO PUXE" em todos os vagões — é o freio: "todo mundo puxa a corda junto".
- O "ensaio de dança" do fundão — vira a dança do trem inteiro na praia.

## Elenco
- Téo (TEO_R6), Bia (R6, jaqueta verde, tranças — mesma do Poço).
- NOVOS: vovô Vicente (maquinista; R6, macacão azul com alças, quepe azul-marinho, cabelo branco, crachá MAQ) e a Senhora do vagão 4 (R6, casaco verde-água, cabelo grisalho chanel). Vozes novas em estado3d.json > vozes.
- Moradores sem fala: VIZ1–VIZ4 e passageiros de roupão (ROUPAO, ROUPAO2) em src/eps/trem_parts.tsx.

## Roteiro (117.6 s de fala + cartão 2,8 s; 392 palavras) — cenário e objetos de cada frase (D1)
| Fala | Cenário e objetos (D1) |
|---|---|
| "Nessa cidade, a nota decide o seu vagão." (Téo — gancho) | Trem inteiro de 12 vagões numerados no fim de tarde, visto do alto (escala de mundo), árvores passando; corte para a lateral do vagão 1 com o número grande |
| "E a minha melhor amiga caiu pro último, por meio ponto." | Fundão (vagão 12): Bia de jaqueta verde com a prova na mão; close da prova 4,5 com círculo vermelho e '-0,5 LETRA?'; HUD VAGÃO 12 ▼ / NOTA 4,5 ▼ |
| "A cidade é um trem. São doze vagões. E ele nunca para." | MAPA 2D: o trem de cima a baixo, vagões 1→12 do dourado ao marrom, 'NOTA 10 · PISCINA' ... 'NOTA <5 · FUNDÃO', MAQUINISTA ???, setas TÉO▶ (11) e BIA▶ (12); corte para o trem passando rápido |
| "Nota dez vai no vagão um. Tem piscina. Com boia de pato." | Vagão 1: piscina dentro do vagão, gente de roupão, plantas, espreguiçadeiras; close da BOIA DE PATO (prova, D10); HUD VAGÃO 1 ▲ / NOTA 10 ▲ |
| "Abaixo de cinco, o fundão: janela emperrada, sanduíche de ontem e ensaio de dança." | Fundão: beliches, lâmpada fraca, janela com fita 'EMPERRADA' e um passageiro empurrando, sanduíche com etiqueta 'ONTEM', passageiros dançando de braços pra cima |
| "Por que ninguém vai pra frente? A porta só abre com o crachá da nota certa." | Porta da frente do vagão com leitor de crachá 'NOTA 5' e LED que fica VERMELHO quando uma passageira encosta o crachá |
| "E pra fora? Só com o trem parado. E ele nunca para." | Porta lateral com placa vermelha 'SÓ ABRE / PARADO'; câmera de fora, rente ao trilho, trem a 120 km/h; HUD VELOCIDADE 120 / PARADAS 0 |
| "Eu tirei cinco, raspando. Vagão onze." | Vagão 11: Téo com a prova 5,0; plano do vagão com a placa 'VAGÃO 11'; HUD VAGÃO 11 / NOTA 5,0 |
| "A Bia tirou quatro e meio. Ela sabia tudo. Mas ninguém entendeu a letra dela." | Bia no fundão com a prova; close dela; close da prova com a letra rabiscada |
| Bia: "Mano, menos mil pontos de aura." | Close da Bia chorando de brincadeira; HUD AURA -1000 ▼ POF! |
| "Agora, a gente só se vê pela janelinha." | Téo encostado na porta; contraplano: o rosto da Bia pela janelinha de vidro da porta |
| "Mas tinha coisas estranhas." | Close do Téo desconfiado, luz azulada |
| "E ninguém nunca viu o maquinista. As provas voltam por um buraco no teto." | Locomotiva de fora com '???' na lateral e janelas escuras; buraco 'PROVAS' no teto com provas caindo girando |
| "No verso de todas, o mesmo carimbo: alguém consegue ler isso?" | Prova em close virando: no verso o carimbo vermelho 'ALGUÉM CONSEGUE LER ISSO?'; Téo espantado com o verso na mão |
| "E uma corda vermelha cruza todos os vagões. Placa: não puxe." | Corda vermelha correndo pelo teto do vagão inteiro; close da placa 'NÃO PUXE' |
| "Eu tentei a porta pra buscar a Bia." | Téo encosta o crachá na porta |
| (BIP de erro) | BIP de erro: LED vermelho, flash vermelho, tremida |
| "Vermelho. Claro." | Close do Téo, cara de 'claro' |
| "Você esperaria a próxima prova. Eu fui pedir meio ponto pro maquinista." | Passageiros do 11 esperando com as provas; close do Téo decidido |
| "E isso foi só o começo." | RE-GANCHO (troca forte de cor: marrom → azul): Téo entra no duto de metal do teto, grades com luz do vagão de baixo |
| "Eu entrei no duto do teto. Passei o dez. O nove. O oito." | Duto: placas amarelas '10', '9', '8' passando; HUD VAGÃO 10 ▲ 9 ▲ 8 ▲ |
| "No oito, todo mundo com a mesma prova. E o mesmo carimbo." | Vagão 8 (biblioteca, estantes de livros) visto do duto: todo mundo segurando a prova com o mesmo carimbo vermelho |
| Senhora: "Quem chega no vagão número um, nunca mais volta." | Vagão 4: uma senhora de casaco verde-água cochicha olhando pro teto; HUD VAGÃO 4 ▲ |
| "Eu cheguei no primeiro. E entendi por quê." | Vagão 1 com FLASH dourado: Téo chega de boca aberta; close feliz; HUD VAGÃO 1 ▲ |
| "Piscina, massagem e pastel infinito. Ninguém queria voltar mesmo." | Piscina com gente boiando; cadeira 'MASSAGEM' tremendo; pilha de pastéis com placa 'PASTEL ∞'; passageiros de roupão felizes |
| "E ninguém nunca tinha batido na porta do maquinista." | Porta do maquinista com teia de aranha e placa 'NÃO BATA?' |
| "Eu bati." | Téo batendo na porta; close 'TOC TOC' com tremida |
| (TOC TOC) | (som do toc-toc) |
| "Lá dentro, um vovô tremendo, segurando um caderno." | Cabine: painel com relógios, '120 km/h', alavanca 'FREIO', para-brisa com o trilho; o vovô Vicente tremendo com o caderno 'MANUAL DO FREIO' |
| Vicente: "Finalmente! Você consegue ler isso?" | Close do Vicente aliviado: 'Finalmente!' |
| "O manual do freio. Escrito à mão. Com a letra mais feia do mundo." | Close do caderno: capa 'MANUAL DO FREIO' → página com rabiscos ilegíveis e '???'; Téo espantado |
| "Ele separou por nota pros melhores sentarem perto e lerem pra ele." | Quadro verde na parede da cabine: 'NOTA 10 = PERTO = LÊ PRA MIM (NINGUÉM BATEU)'; Vicente apontando |
| "Mas ninguém nunca leu." | Close do Vicente triste |
| "A nota nunca foi um prêmio. Era um pedido de ajuda." | VIRADA com FLASH BRANCO: close do Téo; o carimbo 'ALGUÉM CONSEGUE LER ISSO?' volta brilhando (pista que volta) |
| "E eu sabia quem entende letra feia." | Close do Téo com cara de quem sabe |
| "O vovô abriu todas as portas. A Bia correu do fundão até a frente." | Vicente aperta o botão (luz verde); leitor fica VERDE e a porta abre; a Bia corre do fundão, passa pelo vagão 1 ao lado da piscina |
| Bia: "Fácil! Aqui diz: todo mundo puxa a corda junto!" | Bia lendo o manual na cabine; turma em volta (Téo, Vicente) |
| "A corda vermelha. Doze vagões puxaram juntos." | Passageiros de todos os vagões puxando a corda vermelha juntos; HUD VELOCIDADE 120 → 60 ▼ |
| "E pela primeira vez, o trem parou. Bem na praia." | Trem freando com faíscas; plano aéreo: o trem parado na beira da PRAIA; HUD VELOCIDADE 0 / PARADAS 1 |
| (APITO) | Apito: vapor saindo da locomotiva na praia |
| Vicente: "Areia! Eu nunca tinha pisado na areia!" | Vicente na areia de braços pra cima; pés andando na areia |
| "O fundão ensinou a dança pro trem inteiro. E a Bia ganhou mais mil pontos de aura." | Todo o trem dançando na areia (a dança do fundão); close da Bia feliz; HUD AURA +1000 ▲ |
| "Nessa cidade, a nota decide o seu vagão. Mas agora, toda sexta, o trem para na praia." | Turma na areia (Vicente, Bia, Téo, a senhora, amigo) com o trem atrás no pôr do sol; câmera sobe e mostra a praia inteira; cartão @mundoemhistorias |

## Legenda do post
Nessa cidade, a nota decide o seu vagão. 🚆
A minha melhor amiga caiu pro último vagão por meio ponto… até eu descobrir quem dirige esse trem.

Manda pra quem tem a letra mais feia que você conhece ✍️

#historiacurta #animacao3d #nessacidade

## Capa
Téo no corredor do vagão 11, com a prova do carimbo "ALGUÉM CONSEGUE LER ISSO?" na mão e o LED vermelho da porta lá atrás; caixa azul-escura "NESSA CIDADE..." e o título grande "A NOTA DECIDE O SEU VAGÃO".
