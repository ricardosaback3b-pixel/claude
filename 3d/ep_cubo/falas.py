# (quem, texto, pausa_depois_s) — "Nessa cidade, as salas trocam de lugar" (roteiro 3d/historias/cubo-das-salas.md). MODELO 2, uma parte.
# 'gancho' = 1ª frase na voz ElevenLabs (3d/audio/cubo-das-salas-gancho.mp3).
# 'cuco' = espaço da MUSIQUINHA DO CUCO (som-assinatura original 3d/audio/cubo-cuco.wav, mixado no som.py).
# A fala 4 do roteiro foi dividida em 2 linhas para o cuco tocar entre elas.
FALAS = [
 ("gancho", "Nessa cidade, as salas trocam de lugar a cada hora, com a gente dentro.", 0.3),          # r1
 ("teo", "Eu segurava a mão da Nina, minha irmã caçula, quando a sala dela foi embora.", 0.3),       # r2
 ("teo", "Em dez minutos, o cubo gira de novo e leva ela pra mais longe.", 0.3),                    # r3
 ("teo", "Antes de cada giro, o cuco toca uma musiquinha.", 0.05),                                   # r4a
 ("cuco", "♪", 0.1),
 ("teo", "Todos tapam os ouvidos. Menos a Nina: ela canta.", 0.3),                                          # r4b
 ("teo", "As paredes são de aço, e a saída nunca para no lugar.", 0.3),                              # r5
 ("teo", "Portinha trocada leva pra sala da segunda-feira de manhã: o seu Lauro pegou seis horas de fila.", 0.3),  # r6
 ("teo", "A sala da Nina subiu. Eu abri a portinha de cima.", 0.3),                                     # r7
 ("teo", "Caí na segunda-feira. Na frente de todos.", 0.3),                                         # r8
 ("teo", "Saí faltando um minuto. O cuco tocou.", 0.05),                                            # r9
 ("cuco", "♪", 0.1),
 ("teo", "Todo mundo tampou os ouvidos. Eu escutei.", 0.4),                                          # r10
 ("teo", "Cada portinha tem um sininho com uma nota da música.", 0.3),                               # r11 VIRADA
 ("teo", "A música era o mapa. E, graças à Nina, eu sabia de cor.", 0.3),                            # r12
 ("teo", "Fui de portinha em portinha, cantando mal.", 0.3),                                         # r13
 ("teo", "A última abriu na saída.", 0.3),                                                          # r14
 ("nina", "Demorou, hein, maninho!", 0.3),                                                          # r15
 ("teo", "Com ela, um velhinho com uma chave de corda gigante.", 0.3),                               # r16
 ("inventor", "Até que enfim alguém escutou!", 0.3),                                                # r17
 ("teo", "Ele girava o cubo como um quebra-cabeça, esperando alguém resolver.", 0.3),                # r18
 ("teo", "A saída dava num parque. E o inventor ganhou dois ajudantes.", 0.3),                      # r19
 ("teo", "Nessa cidade, as salas trocam de lugar. Mas quem escuta a música se encontra.", 0.3),     # r20
]
# ajustes só de pronúncia para o Piper (a legenda continua igual ao roteiro)
_P = {}
PIPER = lambda t: _P.get(t, t).replace('-', ' ')   # o Piper engolia a 2ª metade de 'segunda-feira' e 'quebra-cabeça'
