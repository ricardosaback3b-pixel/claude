# (quem, texto, pausa_depois_s) — especial "Téo apresenta o Prédio Claude" (vlog, 13/12/2026, pedido do dono)
# quem: teo | cam (cameraman, voz grave) | agente (robô, efeito do Tico) | recep (recepcionista robô)
FALAS = [
 ("cam", "Tá gravando! Pode ir, Téo!", 1.9),                                   # 0  cameraman entrega o celular
 ("teo", "Valeu! A partir daqui, é comigo.", 0.9),                         # 1  vira a câmera, cameraman dá tchau
 ("teo", "Gente. Esse prédio, inteiro, trabalha pra mim.", 0.15),          # 2  gancho
 ("teo", "E ninguém aqui dentro é humano.", 0.35),                         # 3
 ("teo", "Bem-vindos ao Prédio Claude!", 0.6),                             # 4  entra pela porta
 ("teo", "Aqui é a recepção. Todo personagem das minhas histórias chega por essa porta antes de gravar.", 0.15),  # 5
 ("teo", "E vai embora depois da estreia.", 0.2),                          # 6
 ("teo", "Eu? Eu nunca saio daqui.", 0.25),                                # 7
 ("teo", "Olha lá! Chegou gente nova do elenco.", 0.5),                                 # 8  convidada entra com mala
 ("recep", "Bom dia, Téo.", 0.3),                                          # 9
 ("teo", "Bora pro elevador!", 0.7),                                        # 9
 ("teo", "Seis andares. Cada andar, um nicho.", 0.15),                     # 10
 ("teo", "O dois e o três ainda estão vazios. Depois eu conto o que vai ter lá.", 0.9),  # 11 sobe
 ("teo", "Sexto andar! O andar do canal!", 0.15),                          # 12
 ("teo", "Dezesseis agentes. Cada um com uma função e um horário.", 0.3), # 13
 ("teo", "Aqui nascem os meus vídeos em 3D. Roteiro, voz e render. Tudo feito por agentes.", 0.15),  # 14
 ("teo", "Olha, ele tá renderizando o próximo Téo... que sou eu.", 0.3),  # 15
 ("teo", "Ali é a Fábrica 2D. Sai civilização, sai E se, sai de tudo.", 0.15),  # 16
 ("teo", "Toda segunda, eu explico como uma coisa funciona. É aqui.", 0.15),  # 17
 ("teo", "Quarta e sábado, tem conto com final feliz.", 0.3),             # 18
 ("teo", "E esse aqui responde os comentários de vocês. Sim, ele lê tudo.", 0.2),  # 19
 ("teo", "E aí, muito comentário hoje?", 0.25),                            # 20
 ("agente", "Pediram pra você parar de gritar HUSS.", 0.45),               # 21
 ("teo", "Não vou parar.", 0.4),                                           # 22
 ("teo", "Esse faz os cartazes de EM BREVE dos stories.", 0.25),
 ("teo", "E esse aqui estuda tudo que viraliza. Ele me julga.", 0.3),         # 23
 ("teo", "Essa TV mostra quem está trabalhando agora. De verdade.", 0.6), # 24
 ("teo", "Quinto andar. A sala de descanso. Café, jogos, e um sofá muito chique.", 0.2),  # 25
 ("teo", "Esse aqui joga desde ontem.", 0.3),
 ("teo", "Intervalo. Não acorda ele.", 0.6),                               # 26
 ("teo", "E no quarto andar... o set de filmagem.", 0.3),                  # 27
 ("teo", "Luz! Câmera! Ação!", 0.4),
 ("teo", "É aqui que eu passo o dia gravando pra vocês.", 0.5),            # 28
 ("teo", "Quer entrar no prédio, andar por ele e ver quem está trabalhando agora?", 0.15),  # 29
 ("teo", "Link na bio.", 0.3),                                             # 30
 ("teo", "Mas não demora. Eu já tenho que voltar pro set!", 0.2),         # 31
]
PIPER = lambda t: t.replace('HUSS', 'RÚSS').replace('EM BREVE', 'em breve').replace('Link na bio', 'Línque na bío').replace('Téo', 'Téo').replace('3D', 'três dê').replace('2D', 'dois dê')
