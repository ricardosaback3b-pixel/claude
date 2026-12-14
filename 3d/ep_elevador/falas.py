# (quem, texto, pausa_depois_s) — TÉO EXPLICA: "Como funciona o elevador" (14/12/2026). Só a voz do Téo (Piper faber 0.88).
# "refrao" = "Térreo expresso!" (refrão de fracasso original deste vídeo, E20).
FALAS = [
 ("teo", "Se o seu elevador fosse só uma caixa pendurada numa corda, bastava a corda arrebentar no décimo andar pra você cair trinta metros.", 0.1),   # 0
 ("teo", "Térreo expresso!", 0.8),                                                                   # 1
 ("teo", "Calma, foi só uma melancia. Vamos construir um elevador de verdade, peça por peça.", 0.15), # 2
 ("teo", "Primeiro, alguém tem que puxar essa caixa pra cima.", 0.1),                                 # 3
 ("teo", "Então você coloca lá em cima um motor, com uma roda que puxa os cabos.", 0.1),              # 4
 ("teo", "Essa é a máquina de tração.", 0.15),                                                        # 5
 ("teo", "Mas o motor teria que levantar sozinho a cabine inteira, mais todo mundo dentro. Ia precisar de um motor enorme.", 0.8), # 6
 ("teo", "Então você pendura, do outro lado do cabo, um bloco pesado que desce quando a cabine sobe. Igual uma gangorra.", 0.1),     # 7
 ("teo", "Esse é o contrapeso. Ele pesa o mesmo que a cabine, mais uns quarenta a cinquenta por cento da carga máxima.", 0.1),      # 8
 ("teo", "É por isso que o motor do elevador nem precisa ser gigante. Ele só precisa puxar a diferença.", 0.15),                             # 9
 ("teo", "Mas a cabine, pendurada, balança e bate nas paredes do poço.", 0.8),                        # 10
 ("teo", "Então você prende a cabine em trilhos de aço, do fundo até o topo.", 0.1),                  # 11
 ("teo", "Essas são as guias.", 0.15),                                                                 # 12
 ("teo", "Mas e se o cabo arrebentar?", 0.05),                                                        # 13
 ("teo", "Térreo expresso!", 0.8),                                                                   # 14
 ("teo", "Então você não usa um cabo só. Usa vários. E cada um aguenta muito mais do que precisa.", 0.1),  # 15
 ("teo", "Esses são os cabos de suspensão. Com três cabos ou mais, a norma pede que cada um aguente doze vezes a força que carrega.", 0.1), # 16
 ("teo", "Ou seja, um cabo sozinho já segura o elevador cheio. Com folga.", 0.1),                     # 17
 ("teo", "É por isso que, no poço de um elevador, você nunca vê um cabo só.", 0.15),                  # 18
 ("teo", "Mas e se, mesmo assim, a cabine começar a descer rápido demais?", 0.05),                    # 19
 ("teo", "Térreo expresso!", 0.8),                                                                   # 20
 ("teo", "Então você coloca lá em cima uma roda que sente a velocidade. Passou de cento e quinze por cento da velocidade normal, ela trava.", 0.1), # 21
 ("teo", "Esse é o limitador de velocidade.", 0.15),                                                  # 22
 ("teo", "Mas ele só percebe. Quem segura a cabine?", 0.1),                                           # 23
 ("teo", "Então, quando ele trava, puxa umas garras embaixo da cabine, que mordem as guias e param tudo.", 0.1), # 24
 ("teo", "Esse é o freio de segurança.", 0.15),                                                       # 25
 ("teo", "Quem mostrou isso foi o inventor Elisha Otis, em mil oitocentos e cinquenta e quatro, em Nova York. Ele subiu na plataforma e mandou cortar a corda.", 0.1), # 26
 ("teo", "A plataforma ficou lá. Corajoso, hein?", 0.1),                                              # 27
 ("teo", "É por isso que o nome Otis aparece até hoje em tanto elevador por aí.", 0.15),              # 28
 ("teo", "Mas e se a cabine passar do último andar lá embaixo?", 0.8),                                # 29
 ("teo", "Então você coloca, no fundo do poço, molas grossas pra amortecer.", 0.1),                    # 30
 ("teo", "Esse é o para-choque.", 0.15),                                                              # 31
 ("teo", "Agora é só colocar uma porta, os botões e aquela musiquinha.", 0.2),                        # 32
 ("teo", "Então, recapitulando:", 0.1),                                                                      # 33
 ("teo", "A máquina de tração puxa. O contrapeso equilibra. As guias seguram. Os cabos dividem o peso. O limitador percebe. O freio morde. E o para-choque amortece.", 0.2), # 34
 ("teo", "Parabéns! Você construiu um elevador.", 0.15),                                              # 35
 ("teo", "E aquela queda de trinta metros do começo? Agora tem quatro coisas no caminho.", 0.2),      # 36
 ("teo", "Se você já sabia, comenta TÉCNICO. Se não sabia, comenta PASSAGEIRO.", 0.1),                # 37
 ("teo", "Segue pra próxima explicação do Téo, toda segunda e sexta.", 0.6),                          # 38
]
PIPER = lambda t: t.replace('Térreo expresso!', 'Térrio, expresso!').replace('Nova York', 'Nova Iórque').replace('Elisha Otis', 'Elisha Ótis').replace('nome Otis', 'nome Ótis').replace('TÉCNICO', 'técnico').replace('PASSAGEIRO', 'passageiro')
